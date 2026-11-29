import {describe,it,expect} from 'vitest';
import {evaluateGoal,percentReduced,previousDay,streakStats,toDayStatus,usageTotal} from '../utils/progress.js';
describe('goal evaluation',()=>{
 it('does not pretend missing usage is zero',()=>{expect(evaluateGoal({kind:'abstinence',platform:'Instagram'},[])).toBeNull();expect(evaluateGoal({kind:'time_limit',platform:'all',targetMinutes:30},[])).toBeNull()});
 it('uses the configured platform and exact limit',()=>{const usage=[{platform:'Instagram',minutes:30},{platform:'YouTube',minutes:90}];expect(evaluateGoal({kind:'time_limit',platform:'Instagram',targetMinutes:30},usage)).toBe(true);expect(evaluateGoal({kind:'time_limit',platform:'all',targetMinutes:30},usage)).toBe(false)});
 it('handles abstinence and habit goals',()=>{expect(evaluateGoal({kind:'abstinence',platform:'YouTube'},[{platform:'YouTube',minutes:0}])).toBe(true);expect(evaluateGoal({kind:'habit',platform:'all'},[],true)).toBe(true);expect(evaluateGoal({kind:'habit',platform:'all'},[])).toBeNull()});
});
describe('streak calculation',()=>{
 const records=[{date:'2026-10-09',met:true,recorded:true},{date:'2026-10-10',met:true,recorded:true}];
 it('keeps the streak when today has not been logged',()=>expect(streakStats(records,'2026-10-11')).toMatchObject({current:2,longest:2,successfulDays:2,trackedDays:2}));
 it('resets current streak after a recorded missed goal',()=>expect(streakStats([...records,{date:'2026-10-11',met:false,recorded:true}],'2026-10-11').current).toBe(0));
 it('does not treat partial current day as failure',()=>expect(streakStats([...records,{date:'2026-10-11',met:null,recorded:true}],'2026-10-11').current).toBe(2));
 it('handles midnight and year boundary',()=>expect(previousDay('2026-01-01')).toBe('2025-12-31'));
 it('correctly labels unrecorded and partial days',()=>{expect(toDayStatus()).toBe('unrecorded');expect(toDayStatus({date:'2026-01-01',met:null,recorded:true})).toBe('partial')});
});
describe('analytics math',()=>{it('avoids baseline division by zero',()=>{expect(percentReduced(0,30)).toBeNull();expect(percentReduced(120,60)).toBe(50)});it('sums usage without made-up values',()=>expect(usageTotal([{minutes:25},{minutes:30}])).toBe(55))});
