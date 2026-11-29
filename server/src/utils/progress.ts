export type DayStatus='achieved'|'missed'|'partial'|'unrecorded';
export interface DatedResult{date:string;met:boolean|null;recorded:boolean}
export function toDayStatus(record?:DatedResult):DayStatus{
  if(!record||!record.recorded)return 'unrecorded';
  return record.met===null?'partial':record.met?'achieved':'missed';
}
export function previousDay(date:string):string {const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10);}
export function streakStats(records:DatedResult[],today:string){
  const byDay=new Map(records.map(r=>[r.date,r]));
  let date=today;let current=0;
  // An unrecorded current day is not a failed day: calculate from yesterday.
  if(!byDay.has(today)||['unrecorded','partial'].includes(toDayStatus(byDay.get(today))))date=previousDay(date);
  while(toDayStatus(byDay.get(date))==='achieved'){current++;date=previousDay(date);}
  const ascending=[...records].sort((a,b)=>a.date.localeCompare(b.date));
  let longest=0,sequence=0,previous='';
  for(const r of ascending){
    if(toDayStatus(r)!=='achieved'){sequence=0;previous=r.date;continue;}
    sequence=previous&&previousDay(r.date)===previous?sequence+1:1;
    longest=Math.max(longest,sequence);previous=r.date;
  }
  return {current,longest,successfulDays:records.filter(r=>r.met===true).length,trackedDays:records.filter(r=>r.recorded).length};
}
export interface GoalSnapshot{kind:'time_limit'|'abstinence'|'habit';platform:string;targetMinutes?:number;_id?:unknown}
export function evaluateGoal(goal:GoalSnapshot|undefined, usage:{platform:string;minutes:number}[],habitGoalMet?:boolean|null):boolean|null{
  if(!goal)return null;
  if(goal.kind==='habit')return habitGoalMet??null;
  const relevant=goal.platform==='all'?usage:usage.filter(x=>x.platform.toLowerCase()===goal.platform.toLowerCase());
  if(!relevant.length)return null;
  const sum=relevant.reduce((acc,x)=>acc+x.minutes,0);
  return goal.kind==='abstinence'?sum===0:sum<=(goal.targetMinutes??0);
}
export function usageTotal(xs:{minutes:number}[]){return xs.reduce((acc,x)=>acc+x.minutes,0)}
export function percentReduced(baseline:number,actual:number){if(!baseline)return null;return Math.round((baseline-actual)/baseline*100)}
