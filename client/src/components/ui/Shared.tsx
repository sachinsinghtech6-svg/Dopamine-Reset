import type {ReactNode} from 'react';
import {AlertCircle,ArrowRight,CheckCircle2,Loader2,RefreshCw} from 'lucide-react';
export function Spinner(){return <div className="center-screen"><Loader2 className="spin" size={30}/><span>Loading your space…</span></div>}
export function InlineLoader(){return <span className="inline-loader"><Loader2 size={15} className="spin"/> Saving…</span>}
export function Notice({children,kind='error'}:{children:ReactNode;kind?:'error'|'success'|'info'}){return <div role="status" className={`notice notice-${kind}`}>{kind==='error'?<AlertCircle size={18}/>:<CheckCircle2 size={18}/>}<span>{children}</span></div>}
export function SectionHeading({eyebrow,title,description,action}:{eyebrow?:string;title:string;description?:string;action?:ReactNode}){return <div className="section-heading"><div><span className="eyebrow">{eyebrow||'YOUR SPACE'}</span><h1>{title}</h1>{description&&<p>{description}</p>}</div>{action}</div>}
export function EmptyState({icon,title,text,action}:{icon?:ReactNode;title:string;text:string;action?:ReactNode}){return <div className="empty-state">{icon&&<div className="empty-icon">{icon}</div>}<h3>{title}</h3><p>{text}</p>{action}</div>}
export function LoadError({retry}:{retry:()=>void}){return <div className="panel"><Notice>Unable to load this section. Check your connection and try again.</Notice><button className="btn btn-secondary" onClick={retry}><RefreshCw size={16}/> Retry</button></div>}
export function ProgressBar({value}:{value:number}){return <div className="progress-track" aria-label={`${Math.round(value)}% completed`} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}><div style={{width:`${Math.min(100,Math.max(0,value))}%`}}/></div>}
export function PageLink({children}: {children:ReactNode}){return <span className="text-link">{children}<ArrowRight size={15}/></span>}
