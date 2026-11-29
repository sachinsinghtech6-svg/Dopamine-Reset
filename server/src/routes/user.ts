import {Router} from 'express';
import bcrypt from 'bcryptjs';
import {z} from 'zod';
import {User,Onboarding,Goal,GoalDay,CheckIn,Journal,RoadmapProgress,UrgeLog,FocusSession,ChallengeProgress,Session,ActionToken} from '../models/index.js';
import {onboardingPayload} from '../utils/validation.js';
import {clearSession,requireAuth} from '../middleware/security.js';
export const userRouter=Router();userRouter.use(requireAuth);
userRouter.get('/onboarding',async(req,res)=>{const data=await Onboarding.findOne({userId:req.userId}).lean();res.json({data});});
userRouter.put('/onboarding',async(req,res)=>{const data=onboardingPayload.parse(req.body);const record=await Onboarding.findOneAndUpdate({userId:req.userId},{$set:data},{upsert:true,new:true,runValidators:true});res.json({data:record});});
userRouter.patch('/me',async(req,res)=>{
  const input=z.object({name:z.string().trim().min(2).max(90).optional(),timezone:z.string().min(2).max(80).refine(v=>{try{new Intl.DateTimeFormat('en',{timeZone:v});return true;}catch{return false;}},'Invalid timezone').optional(),notifications:z.boolean().optional(),currentPassword:z.string().optional(),newPassword:z.string().min(10).max(200).optional()}).refine(v=>!v.newPassword||!!v.currentPassword,{message:'Current password is required'}).parse(req.body);
  const user=await User.findById(req.userId).select('+passwordHash');if(!user)return res.status(404).json({error:'User unavailable'});
  if(input.newPassword){if(!await bcrypt.compare(input.currentPassword!,user.passwordHash))return res.status(400).json({error:'Current password is incorrect'});user.passwordHash=await bcrypt.hash(input.newPassword,12);}
  if(input.name!==undefined)user.name=input.name;if(input.timezone!==undefined)user.timezone=input.timezone;if(input.notifications!==undefined)user.notifications=input.notifications;
  await user.save();res.json({data:{user:{id:String(user._id),name:user.name,email:user.email,timezone:user.timezone,notifications:user.notifications,emailVerified:user.emailVerified}}});
});
userRouter.get('/export',async(req,res)=>{
  const userId=req.userId;const [profile,onboarding,goals,goalDays,checkIns,journal,roadmap,urges,focus,challenges]=await Promise.all([User.findById(userId).select('name email timezone notifications createdAt').lean(),Onboarding.findOne({userId}).lean(),Goal.find({userId}).lean(),GoalDay.find({userId}).lean(),CheckIn.find({userId}).lean(),Journal.find({userId}).lean(),RoadmapProgress.find({userId}).lean(),UrgeLog.find({userId}).lean(),FocusSession.find({userId}).lean(),ChallengeProgress.find({userId}).lean()]);
  res.set('Content-Disposition','attachment; filename="dopamine-reset-data.json"');res.json({exportedAt:new Date().toISOString(),profile,onboarding,goals,goalDays,checkIns,journal,roadmap,urges,focus,challenges});
});
userRouter.delete('/me',async(req,res)=>{
  const {confirmation}=z.object({confirmation:z.literal('DELETE MY ACCOUNT')}).parse(req.body);void confirmation;
  const userId=req.userId;
  await Promise.all([Onboarding.deleteMany({userId}),Goal.deleteMany({userId}),GoalDay.deleteMany({userId}),CheckIn.deleteMany({userId}),Journal.deleteMany({userId}),RoadmapProgress.deleteMany({userId}),UrgeLog.deleteMany({userId}),FocusSession.deleteMany({userId}),ChallengeProgress.deleteMany({userId}),Session.deleteMany({userId}),ActionToken.deleteMany({userId})]);
  await User.deleteOne({_id:userId});clearSession(res);res.json({data:{deleted:true}});
});
