import mongoose, { Schema } from 'mongoose';

const options = { timestamps: true } as const;
const userSchema = new Schema({
  name:{type:String,required:true,trim:true,maxlength:90},
  email:{type:String,required:true,unique:true,lowercase:true,trim:true,index:true},
  passwordHash:{type:String,required:true,select:false},
  emailVerified:{type:Boolean,default:false},
  timezone:{type:String,default:'UTC'},
  notifications:{type:Boolean,default:false},
},options);
export const User = mongoose.model('User',userSchema);

const sessionSchema = new Schema({ userId:{type:Schema.Types.ObjectId,ref:'User',required:true,index:true}, tokenHash:{type:String,required:true,unique:true}, expiresAt:{type:Date,required:true,index:{expires:0}} },options);
export const Session=mongoose.model('Session',sessionSchema);

const resetSchema = new Schema({userId:{type:Schema.Types.ObjectId,ref:'User',required:true,index:true},tokenHash:{type:String,required:true,unique:true},type:{type:String,enum:['password','verification'],required:true},expiresAt:{type:Date,required:true,index:{expires:0}}},options);
export const ActionToken=mongoose.model('ActionToken',resetSchema);

const onboardingSchema = new Schema({
  userId:{type:Schema.Types.ObjectId,ref:'User',required:true,unique:true},
  motivations:[String],platforms:[String],triggers:[String],
  baselineMinutes:{type:Number,min:0,max:1440,default:0},
  recoveryMode:{type:String,enum:['reduce','abstain','intentional'],default:'reduce'},
  targetMinutes:{type:Number,min:0,max:1440,default:60},
  commitment:{type:String,maxlength:600,default:''},completed:{type:Boolean,default:false},
},options);
export const Onboarding=mongoose.model('Onboarding',onboardingSchema);

const goalSchema = new Schema({
  userId:{type:Schema.Types.ObjectId,ref:'User',required:true,index:true},title:{type:String,required:true,maxlength:120},description:{type:String,default:'',maxlength:600},
  kind:{type:String,required:true,enum:['time_limit','abstinence','habit']},platform:{type:String,default:'all'},targetMinutes:{type:Number,min:0,max:1440},
  isPrimary:{type:Boolean,default:false},status:{type:String,enum:['active','paused','completed'],default:'active'},
  startDate:{type:String,required:true},endDate:{type:String,default:null},
},options);
export const Goal=mongoose.model('Goal',goalSchema);

const goalDaySchema = new Schema({userId:{type:Schema.Types.ObjectId,ref:'User',required:true,index:true},goalId:{type:Schema.Types.ObjectId,ref:'Goal',required:true},date:{type:String,required:true},completed:{type:Boolean,required:true}},options);
goalDaySchema.index({userId:1,goalId:1,date:1},{unique:true});
export const GoalDay=mongoose.model('GoalDay',goalDaySchema);

const checkInSchema = new Schema({
  userId:{type:Schema.Types.ObjectId,ref:'User',required:true,index:true},date:{type:String,required:true},
  mood:{type:String,default:''},platformUsage:[{platform:{type:String,required:true},minutes:{type:Number,required:true,min:0,max:1440},_id:false}],
  triggers:[String],reflection:{type:String,default:'',maxlength:1200},positiveAction:{type:String,default:'',maxlength:300},
  goalEvaluation:{kind:{type:String},goalId:{type:String},targetMinutes:{type:Number},platform:{type:String},met:{type:Boolean,default:null}},
},options);
checkInSchema.index({userId:1,date:1},{unique:true});
export const CheckIn=mongoose.model('CheckIn',checkInSchema);

const journalSchema = new Schema({userId:{type:Schema.Types.ObjectId,ref:'User',required:true,index:true},date:{type:String,required:true},title:{type:String,default:'',maxlength:140},content:{type:String,required:true,maxlength:10000},mood:{type:String,default:''},tags:[String]},options);
journalSchema.index({userId:1,date:-1});
export const Journal=mongoose.model('Journal',journalSchema);

const roadmapSchema = new Schema({userId:{type:Schema.Types.ObjectId,ref:'User',required:true},stageId:{type:Number,required:true},completedLessons:[String],completedExercises:[String]},options);
roadmapSchema.index({userId:1,stageId:1},{unique:true});
export const RoadmapProgress=mongoose.model('RoadmapProgress',roadmapSchema);

const urgeSchema = new Schema({userId:{type:Schema.Types.ObjectId,ref:'User',required:true,index:true},feeling:{type:String,required:true},activity:{type:String,required:true},reflection:{type:String,default:'',maxlength:700},feltBetter:{type:Boolean,default:null}},options);
export const UrgeLog=mongoose.model('UrgeLog',urgeSchema);

const focusSchema = new Schema({userId:{type:Schema.Types.ObjectId,ref:'User',required:true,index:true},title:{type:String,default:'Focus session'},durationMinutes:{type:Number,required:true,min:1,max:240},completedAt:{type:Date,required:true}},options);
export const FocusSession=mongoose.model('FocusSession',focusSchema);

const challengeSchema=new Schema({userId:{type:Schema.Types.ObjectId,ref:'User',required:true},challengeId:{type:String,required:true},startDate:{type:String,required:true},completedDates:[String],status:{type:String,enum:['active','completed','paused'],default:'active'}},options);
challengeSchema.index({userId:1,challengeId:1},{unique:true});
export const ChallengeProgress=mongoose.model('ChallengeProgress',challengeSchema);
