import {beforeAll,describe,expect,it} from 'vitest';
import request from 'supertest';
import type {Express} from 'express';
let app:Express;
beforeAll(async()=>{process.env.COOKIE_SECRET='test-secret-that-is-longer-than-thirty-two-characters';process.env.NODE_ENV='test';process.env.CLIENT_ORIGIN='http://localhost:5173';({app}=await import('../app.js'))});
describe('public API security smoke tests',()=>{
 it('returns a health status',async()=>{const res=await request(app).get('/api/health');expect(res.status).toBe(200);expect(res.body.data.status).toBe('ok')});
 it('issues signed CSRF token and cookie',async()=>{const res=await request(app).get('/api/auth/csrf');expect(res.status).toBe(200);expect(res.body.data.csrfToken).toContain('.');expect(res.headers['set-cookie']).toBeDefined()});
 it('allows Vite fallback localhost origin in development',async()=>{const res=await request(app).get('/api/auth/csrf').set('Origin','http://localhost:5174');expect(res.status).toBe(200);expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5174');});
 it('rejects non-local request origins',async()=>{const res=await request(app).post('/api/auth/register').set('Origin','https://example.com').send({});expect(res.status).toBe(403);expect(res.body.error).toBe('Request origin not allowed');});
 it('rejects mutations without CSRF',async()=>{const res=await request(app).post('/api/auth/register').send({});expect(res.status).toBe(403)});
 it('does not reveal private endpoints to anonymous users',async()=>{const res=await request(app).get('/api/goals');expect(res.status).toBe(401)});
 it('returns safe unknown-route errors',async()=>{const res=await request(app).get('/api/unknown');expect(res.status).toBe(404);expect(res.body.error).toMatch(/not found/)});
 it('requires authentication on known activity routes',async()=>{for(const route of ['/api/goals','/api/check-ins','/api/journal','/api/roadmap','/api/focus']){const res=await request(app).get(route);expect(res.status,route).toBe(401);}});
});
