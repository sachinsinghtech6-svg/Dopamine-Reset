import nodemailer from 'nodemailer';
import {env,smtpReady} from '../config/env.js';
export async function sendEmail(to:string,subject:string,body:string){
  if(!smtpReady)throw Error('Email delivery is not configured');
  const transport=nodemailer.createTransport({host:env.SMTP_HOST,port:env.SMTP_PORT,secure:env.SMTP_PORT===465,auth:{user:env.SMTP_USER,pass:env.SMTP_PASSWORD}});
  await transport.sendMail({from:env.SMTP_FROM,to,subject,text:body});
}
