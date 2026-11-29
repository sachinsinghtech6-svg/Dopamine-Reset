import {Router} from 'express';
import bcrypt from 'bcryptjs';
import {z} from 'zod';
import {rateLimit} from 'express-rate-limit';
import {User,Session,ActionToken} from '../models/index.js';
import {authPayload,registerPayload} from '../utils/validation.js';
import {clearSession,issueSession,newToken,requireAuth,tokenHash,issueCsrf} from '../middleware/security.js';
import {env,smtpReady} from '../config/env.js';
import {sendEmail} from '../services/email.js';
export const authRouter=Router();
const throttle=rateLimit({windowMs:15*60*1000,limit:35,standardHeaders:'draft-8',legacyHeaders:false,message:{error:'Too many attempts. Please try again later.'}});
authRouter.use(throttle);
authRouter.get('/csrf',issueCsrf);
function publicUser(user:any){return {id:String(user._id),name:user.name,email:user.email,emailVerified:user.emailVerified,timezone:user.timezone,notifications:user.notifications};}
async function openSession(userId:unknown,res:any){const raw=newToken();await Session.create({userId,tokenHash:tokenHash(raw),expiresAt:new Date(Date.now()+14*86400*1000)});issueSession(res,raw);}
async function createActionToken(userId:unknown,type:'password'|'verification'){
  await ActionToken.deleteMany({userId,type});const raw=newToken();await ActionToken.create({userId,tokenHash:tokenHash(raw),type,expiresAt:new Date(Date.now()+(type==='password'?30:24*60)*60000)});return raw;
}
authRouter.post('/register',async(req,res)=>{
  const input=registerPayload.parse(req.body);
  if(await User.exists({email:input.email}))return res.status(409).json({error:'An account with this email already exists'});
  const passwordHash=await bcrypt.hash(input.password,12);
  const user=await User.create({name:input.name,email:input.email,passwordHash,emailVerified:!smtpReady});
  if(smtpReady){try{const raw=await createActionToken(user._id,'verification');await sendEmail(user.email,'Verify your Dopamine Reset email',`Verify your email: ${env.CLIENT_ORIGIN}/verify-email?token=${raw}`);}catch(e){console.error('Could not send verification email',e);}}
  await openSession(user._id,res);res.status(201).json({data:{user:publicUser(user)}});
});
authRouter.post('/login',async(req,res)=>{
  const input=authPayload.parse(req.body);
  const user=await User.findOne({email:input.email}).select('+passwordHash');
  if(!user||!await bcrypt.compare(input.password,user.passwordHash))return res.status(401).json({error:'Incorrect email or password'});
  await openSession(user._id,res);res.json({data:{user:publicUser(user)}});
});
authRouter.get('/me',requireAuth,async(req,res)=>{const user=await User.findById(req.userId);if(!user)return res.status(401).json({error:'Account unavailable'});res.json({data:{user:publicUser(user)}});});
authRouter.post('/logout',requireAuth,async(req,res)=>{await Session.deleteOne({tokenHash:req.sessionHash});clearSession(res);res.json({data:{ok:true}});});
authRouter.post('/forgot-password',async(req,res)=>{
  const {email}=z.object({email:z.email()}).parse(req.body);
  if(!smtpReady)return res.status(503).json({error:'Password reset email is not configured. Contact the site administrator.'});
  const user=await User.findOne({email:email.toLowerCase()});
  if(user){const raw=await createActionToken(user._id,'password');try{await sendEmail(user.email,'Reset your Dopamine Reset password',`Reset your password within 30 minutes: ${env.CLIENT_ORIGIN}/reset-password?token=${raw}`);}catch(e){console.error('Password reset email failed',e);}}
  res.json({data:{message:'If this address has an account, a reset link will be sent.'}});
});
authRouter.post('/reset-password',async(req,res)=>{
  const {token,password}=z.object({token:z.string().min(20),password:z.string().min(10).max(200)}).parse(req.body);
  const action=await ActionToken.findOne({tokenHash:tokenHash(token),type:'password',expiresAt:{$gt:new Date()}});
  if(!action)return res.status(400).json({error:'Reset link is invalid or expired'});
  await User.updateOne({_id:action.userId},{$set:{passwordHash:await bcrypt.hash(password,12)}});
  await ActionToken.deleteMany({userId:action.userId,type:'password'});await Session.deleteMany({userId:action.userId});clearSession(res);
  res.json({data:{message:'Password changed. Sign in with your new password.'}});
});
authRouter.post('/verify-email',async(req,res)=>{
  const {token}=z.object({token:z.string().min(20)}).parse(req.body);
  const action=await ActionToken.findOne({tokenHash:tokenHash(token),type:'verification',expiresAt:{$gt:new Date()}});
  if(!action)return res.status(400).json({error:'Verification link is invalid or expired'});
  await User.updateOne({_id:action.userId},{$set:{emailVerified:true}});await ActionToken.deleteMany({userId:action.userId,type:'verification'});
  res.json({data:{message:'Your email is verified.'}});
});
authRouter.post('/resend-verification',requireAuth,async(req,res)=>{
  const user=await User.findById(req.userId);
  if(!user)return res.status(404).json({error:'Account not found'});
  if(user.emailVerified)return res.json({data:{message:'Email already verified.'}});
  if(!smtpReady)return res.status(503).json({error:'Email service is not configured'});
  const raw=await createActionToken(user._id,'verification');await sendEmail(user.email,'Verify your Dopamine Reset email',`Verify your email: ${env.CLIENT_ORIGIN}/verify-email?token=${raw}`);
  res.json({data:{message:'Verification link sent.'}});
});
