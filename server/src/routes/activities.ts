import {Router} from 'express';
import {z} from 'zod';
import {Goal,GoalDay,CheckIn,Journal,RoadmapProgress,UrgeLog,FocusSession,ChallengeProgress} from '../models/index.js';
import {goalPayload,checkInPayload,journalPayload,localDate,mongoId} from '../utils/validation.js';
import {requireAuth} from '../middleware/security.js';
import {evaluateGoal} from '../utils/progress.js';
import {stages,challenges} from '../data/lessons.js';
// Protect only known activity namespaces so unknown /api paths reach the 404 handler.
export const activitiesRouter=Router();
activitiesRouter.use(['/goals','/goal-days','/check-ins','/journal','/roadmap','/urges','/focus','/challenges'],requireAuth);
// Goals
activitiesRouter.get('/goals',async(req,res)=>res.json({data:await Goal.find({userId:req.userId}).sort({createdAt:-1}).lean()}));
activitiesRouter.post('/goals',async(req,res)=>{
  const input=goalPayload.parse(req.body);if(input.isPrimary)await Goal.updateMany({userId:req.userId},{$set:{isPrimary:false}});
  const hasPrimary=await Goal.exists({userId:req.userId,isPrimary:true,status:'active'});
  const created=await Goal.create({...input,userId:req.userId,isPrimary:input.isPrimary||!hasPrimary});res.status(201).json({data:created});
});
activitiesRouter.patch('/goals/:id',async(req,res)=>{
  const id=mongoId.parse(req.params.id);const goal=await Goal.findOne({_id:id,userId:req.userId});if(!goal)return res.status(404).json({error:'Goal not found'});
  const input=goalPayload.partial().parse(req.body);
  if(input.isPrimary)await Goal.updateMany({userId:req.userId},{$set:{isPrimary:false}});
  Object.assign(goal,input);await goal.save();res.json({data:goal});
});
activitiesRouter.delete('/goals/:id',async(req,res)=>{
  const id=mongoId.parse(req.params.id);const goal=await Goal.findOneAndDelete({_id:id,userId:req.userId});if(!goal)return res.status(404).json({error:'Goal not found'});
  await GoalDay.deleteMany({userId:req.userId,goalId:id});res.json({data:{deleted:true}});
});
activitiesRouter.put('/goals/:id/days/:date',async(req,res)=>{
  const id=mongoId.parse(req.params.id),date=localDate.parse(req.params.date);const {completed}=z.object({completed:z.boolean()}).parse(req.body);
  if(!await Goal.exists({_id:id,userId:req.userId}))return res.status(404).json({error:'Goal not found'});
  const record=await GoalDay.findOneAndUpdate({userId:req.userId,goalId:id,date},{$set:{completed}},{upsert:true,new:true});res.json({data:record});
});
activitiesRouter.get('/goal-days',async(req,res)=>res.json({data:await GoalDay.find({userId:req.userId}).lean()}));
// Daily check-ins — immutable goal evaluation snapshots preserve historical metrics when goals are edited.
activitiesRouter.get('/check-ins',async(req,res)=>{const from=typeof req.query.from==='string'?localDate.parse(req.query.from):'0000-01-01';const to=typeof req.query.to==='string'?localDate.parse(req.query.to):'9999-12-31';res.json({data:await CheckIn.find({userId:req.userId,date:{$gte:from,$lte:to}}).sort({date:-1}).limit(400).lean()});});
activitiesRouter.put('/check-ins/:date',async(req,res)=>{
  const date=localDate.parse(req.params.date);const input=checkInPayload.parse(req.body);
  if(date!==input.date)return res.status(400).json({error:'Date in URL must match form date'});
  const goal=await Goal.findOne({userId:req.userId,isPrimary:true,status:'active'}).lean()??await Goal.findOne({userId:req.userId,status:'active'}).sort({createdAt:1}).lean();
  const goalMet=evaluateGoal(goal?{kind:goal.kind as 'time_limit'|'abstinence'|'habit',platform:goal.platform,targetMinutes:goal.targetMinutes??undefined}:undefined,input.platformUsage,input.habitGoalMet);
  const evaluation=goal?{kind:goal.kind,goalId:String(goal._id),targetMinutes:goal.targetMinutes,platform:goal.platform,met:goalMet}:{met:null};
  const {habitGoalMet:_ignored,...toStore}=input;void _ignored;
  const record=await CheckIn.findOneAndUpdate({userId:req.userId,date},{$set:{...toStore,goalEvaluation:evaluation}},{upsert:true,new:true,runValidators:true});res.json({data:record});
});
activitiesRouter.delete('/check-ins/:date',async(req,res)=>{const date=localDate.parse(req.params.date);await CheckIn.deleteOne({userId:req.userId,date});res.json({data:{deleted:true}});});
// Journal entries
activitiesRouter.get('/journal',async(req,res)=>{const page=Math.max(1,Number(req.query.page)||1);const limit=20;const filter={userId:req.userId};const [entries,total]=await Promise.all([Journal.find(filter).sort({date:-1,createdAt:-1}).skip((page-1)*limit).limit(limit).lean(),Journal.countDocuments(filter)]);res.json({data:{entries,total,page,pages:Math.ceil(total/limit)}});});
activitiesRouter.post('/journal',async(req,res)=>{const input=journalPayload.parse(req.body);res.status(201).json({data:await Journal.create({...input,userId:req.userId})});});
activitiesRouter.get('/journal/:id',async(req,res)=>{const record=await Journal.findOne({_id:mongoId.parse(req.params.id),userId:req.userId}).lean();if(!record)return res.status(404).json({error:'Entry not found'});res.json({data:record});});
activitiesRouter.patch('/journal/:id',async(req,res)=>{const input=journalPayload.partial().parse(req.body);const record=await Journal.findOneAndUpdate({_id:mongoId.parse(req.params.id),userId:req.userId},{$set:input},{new:true,runValidators:true});if(!record)return res.status(404).json({error:'Entry not found'});res.json({data:record});});
activitiesRouter.delete('/journal/:id',async(req,res)=>{const result=await Journal.deleteOne({_id:mongoId.parse(req.params.id),userId:req.userId});res.json({data:{deleted:result.deletedCount>0}});});
// Roadmap
activitiesRouter.get('/roadmap',async(req,res)=>{const progress=await RoadmapProgress.find({userId:req.userId}).lean();res.json({data:{stages,progress}});});
activitiesRouter.put('/roadmap/:stageId/lessons/:lessonId',async(req,res)=>{
  const stageId=Number(req.params.stageId),lessonId=String(req.params.lessonId);const stage=stages.find(s=>s.id===stageId);
  if(!stage||!stage.lessons.some(l=>l.id===lessonId))return res.status(404).json({error:'Lesson not found'});
  const {completed}=z.object({completed:z.boolean()}).parse(req.body);
  const record=await RoadmapProgress.findOneAndUpdate({userId:req.userId,stageId},completed?{$addToSet:{completedLessons:lessonId}}:{$pull:{completedLessons:lessonId}},{upsert:true,new:true});res.json({data:record});
});
// Urges
activitiesRouter.get('/urges',async(req,res)=>res.json({data:await UrgeLog.find({userId:req.userId}).sort({createdAt:-1}).limit(100).lean()}));
activitiesRouter.post('/urges',async(req,res)=>{const input=z.object({feeling:z.string().min(1).max(50),activity:z.string().min(1).max(120),reflection:z.string().max(700).default(''),feltBetter:z.boolean().nullable().optional()}).parse(req.body);res.status(201).json({data:await UrgeLog.create({...input,userId:req.userId})});});
// Focus sessions
activitiesRouter.get('/focus',async(req,res)=>res.json({data:await FocusSession.find({userId:req.userId}).sort({completedAt:-1}).limit(150).lean()}));
activitiesRouter.post('/focus',async(req,res)=>{const input=z.object({title:z.string().trim().max(120).default('Focus session'),durationMinutes:z.number().int().min(1).max(240),completedAt:z.coerce.date()}).parse(req.body);if(input.completedAt.getTime()>Date.now()+60000)return res.status(400).json({error:'Completion time cannot be in the future'});res.status(201).json({data:await FocusSession.create({...input,userId:req.userId})});});
// Challenges
activitiesRouter.get('/challenges',async(req,res)=>res.json({data:{challenges,progress:await ChallengeProgress.find({userId:req.userId}).lean()}}));
activitiesRouter.post('/challenges/:id/join',async(req,res)=>{const challenge=challenges.find(c=>c.id===req.params.id);if(!challenge)return res.status(404).json({error:'Challenge not found'});const {startDate}=z.object({startDate:localDate}).parse(req.body);const record=await ChallengeProgress.findOneAndUpdate({userId:req.userId,challengeId:challenge.id},{$set:{startDate,completedDates:[],status:'active'}},{upsert:true,new:true});res.json({data:record});});
activitiesRouter.put('/challenges/:id/days/:date',async(req,res)=>{const challenge=challenges.find(c=>c.id===req.params.id);if(!challenge)return res.status(404).json({error:'Challenge not found'});const date=localDate.parse(req.params.date);const {completed}=z.object({completed:z.boolean()}).parse(req.body);const progress=await ChallengeProgress.findOne({userId:req.userId,challengeId:challenge.id});if(!progress)return res.status(404).json({error:'Join the challenge first'});const diff=Math.round((new Date(date+'T12:00:00Z').getTime()-new Date(progress.startDate+'T12:00:00Z').getTime())/86400000);if(diff<0||diff>=challenge.days)return res.status(400).json({error:'Date outside challenge period'});progress.completedDates=completed?[...new Set([...progress.completedDates,date])]:progress.completedDates.filter(x=>x!==date);progress.status=progress.completedDates.length>=challenge.days?'completed':'active';await progress.save();res.json({data:progress});});
