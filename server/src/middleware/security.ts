import type { Request,Response,NextFunction } from 'express';
import { createHmac,randomBytes,timingSafeEqual,createHash } from 'node:crypto';
import { Session } from '../models/index.js';
import { env,isAllowedClientOrigin } from '../config/env.js';

declare module 'express-serve-static-core' {
  interface Request {
    userId?: string;
    sessionHash?: string;
  }
}
const production=env.NODE_ENV==='production';
const secureCookie={secure:production,sameSite:'lax' as const,path:'/'};
export const tokenHash=(value:string)=>createHash('sha256').update(value).digest('hex');
export function issueSession(res:Response,token:string){res.cookie('reclaim_session',token,{...secureCookie,httpOnly:true,maxAge:14*86400*1000});}
export function clearSession(res:Response){res.clearCookie('reclaim_session',{...secureCookie,httpOnly:true});}
function signature(nonce:string){return createHmac('sha256',env.COOKIE_SECRET).update(nonce).digest('hex');}
export function issueCsrf(_req:Request,res:Response){const nonce=randomBytes(24).toString('hex');const csrf=nonce+'.'+signature(nonce);res.cookie('reclaim_csrf',csrf,{...secureCookie,httpOnly:false,maxAge:14*86400*1000});res.json({data:{csrfToken:csrf}});}
function safeEqual(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
export function csrfGuard(req:Request,res:Response,next:NextFunction){
  if(['GET','HEAD','OPTIONS'].includes(req.method))return next();
  const origin=req.get('origin');
  if(origin&&!isAllowedClientOrigin(origin))return res.status(403).json({error:'Request origin not allowed'});
  const header=req.get('x-csrf-token')??'';const cookie=req.cookies?.reclaim_csrf??'';
  if(!header||!cookie||!safeEqual(header,cookie))return res.status(403).json({error:'Security token missing or invalid. Refresh and try again.'});
  const [nonce,mac,...rest]=cookie.split('.');
  if(rest.length||!nonce||!mac||!safeEqual(signature(nonce),mac))return res.status(403).json({error:'Security token invalid'});
  next();
}
export async function requireAuth(req:Request,res:Response,next:NextFunction){
  const raw=req.cookies?.reclaim_session;
  if(!raw||typeof raw!=='string')return res.status(401).json({error:'Please sign in to continue'});
  const hash=tokenHash(raw);
  const session=await Session.findOne({tokenHash:hash,expiresAt:{$gt:new Date()}}).lean();
  if(!session)return res.status(401).json({error:'Session expired. Sign in again.'});
  req.userId=String(session.userId);req.sessionHash=hash;next();
}
export const newToken=()=>randomBytes(40).toString('hex');
