export const todayLocal=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
export const prettyDate=(date:string)=>new Date(date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
export const minutesLabel=(n:number|null|undefined)=>n===null||n===undefined?'—':n>=60?`${Math.floor(n/60)}h ${n%60}m`:`${n}m`;
export const sumMinutes=(values:{minutes:number}[])=>values.reduce((sum,v)=>sum+v.minutes,0);
export const PLATFORM_OPTIONS=['Instagram','YouTube','Facebook','Snapchat','X','Reddit','TikTok','Other'];
export const TRIGGER_OPTIONS=['Boredom','Stress','Loneliness','Procrastination','Before sleeping','After waking up','FOMO','Seeking validation','Social comparison','Avoiding difficult work'];
export const MOODS=['Great','Good','Okay','Low','Anxious'];
