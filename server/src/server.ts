import mongoose from 'mongoose';
import {app} from './app.js';
import {env} from './config/env.js';
async function start(){
  try{await mongoose.connect(env.MONGODB_URI,{serverSelectionTimeoutMS:10000});console.log('MongoDB connected');app.listen(env.PORT,()=>console.log(`API listening on http://localhost:${env.PORT}`));}
  catch(err){console.error('Startup failed: cannot connect to MongoDB. Check MONGODB_URI and your MongoDB server.',err);process.exitCode=1;await mongoose.disconnect();}
}
void start();
