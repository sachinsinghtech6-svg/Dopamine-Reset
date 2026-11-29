import {config} from 'dotenv';
import {fileURLToPath} from 'node:url';
// Resolves to server/.env from both src/config/env.ts and dist/config/env.js.
config({path:fileURLToPath(new URL('../../.env',import.meta.url))});
import { z } from 'zod';
const schema=z.object({NODE_ENV:z.enum(['development','production','test']).default('development'),PORT:z.coerce.number().default(4000),MONGODB_URI:z.string().default('mongodb://127.0.0.1:27017/reclaim'),CLIENT_ORIGIN:z.string().url().default('http://localhost:5173'),COOKIE_SECRET:z.string().min(32).refine(s=>!s.includes('replace-with-'),'Use a new, random COOKIE_SECRET'),SMTP_HOST:z.string().optional(),SMTP_PORT:z.coerce.number().default(587),SMTP_USER:z.string().optional(),SMTP_PASSWORD:z.string().optional(),SMTP_FROM:z.string().optional()});
const result=schema.safeParse(process.env);
if(!result.success){throw Error('Invalid environment configuration (server/.env): '+JSON.stringify(result.error.flatten().fieldErrors)+'. If COOKIE_SECRET is missing, create server/.env and set a unique random secret of at least 32 characters.');}
export const env=result.data;
const localDevClientOrigins=new Set([
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
]);
export function isAllowedClientOrigin(origin:string){
  return origin===env.CLIENT_ORIGIN||(env.NODE_ENV!=='production'&&localDevClientOrigins.has(origin));
}
export const smtpReady=Boolean(env.SMTP_HOST&&env.SMTP_USER&&env.SMTP_PASSWORD&&env.SMTP_FROM);
