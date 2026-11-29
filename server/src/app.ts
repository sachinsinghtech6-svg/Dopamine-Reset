import express,{type ErrorRequestHandler} from 'express';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {existsSync} from 'node:fs';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import {ZodError} from 'zod';
import {env,isAllowedClientOrigin} from './config/env.js';
import {csrfGuard} from './middleware/security.js';
import {authRouter} from './routes/auth.js';
import {userRouter} from './routes/user.js';
import {activitiesRouter} from './routes/activities.js';
import {dashboardRouter} from './routes/dashboard.js';
export const app=express();
app.disable('x-powered-by');app.use(helmet());app.use(cors({origin:(origin,callback)=>callback(null,Boolean(origin&&isAllowedClientOrigin(origin))),credentials:true}));app.use(express.json({limit:'48kb'}));app.use(cookieParser());
app.get('/api/health',(_req,res)=>res.json({data:{status:'ok'}}));
app.use('/api',csrfGuard);
app.use('/api/auth',authRouter);
app.use('/api/users',userRouter);
app.use('/api',activitiesRouter);
app.use('/api/dashboard',dashboardRouter);
app.use('/api',(_req,res)=>res.status(404).json({error:'API route not found'}));
if(env.NODE_ENV==='production'){
  const webDist=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../client/dist');
  if(existsSync(webDist)){app.use(express.static(webDist));app.get(/.*/,(_req,res)=>res.sendFile(path.join(webDist,'index.html')));}
}
const errorHandler:ErrorRequestHandler=(err,req,res,next)=>{
  if(res.headersSent)return next(err);
  if(err instanceof ZodError)return res.status(400).json({error:'Please review the submitted information.',details:err.issues.map(x=>({field:x.path.join('.'),message:x.message}))});
  if(err?.code===11000)return res.status(409).json({error:'This record already exists.'});
  if(err?.name==='CastError')return res.status(400).json({error:'Invalid record identifier'});
  console.error(`${req.method} ${req.path}`,err);res.status(500).json({error:'Something went wrong. Please try again.'});
};app.use(errorHandler);
