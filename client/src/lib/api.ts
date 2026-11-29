let csrfToken='';
export class ApiError extends Error {status:number;constructor(message:string,status:number){super(message);this.status=status;}}
async function csrf(){const response=await fetch('/api/auth/csrf',{credentials:'include'});if(!response.ok)throw new ApiError('Could not initialize security check',response.status);const data=await response.json();csrfToken=data.data.csrfToken;}
async function request<T>(path:string,init:RequestInit={},retry=true):Promise<T>{
  const method=(init.method||'GET').toUpperCase();const changing=!['GET','HEAD'].includes(method);
  if(changing&&!csrfToken)await csrf();
  const headers=new Headers(init.headers);if(init.body&&!headers.has('Content-Type'))headers.set('Content-Type','application/json');if(changing)headers.set('X-CSRF-Token',csrfToken);
  let response:Response;
  try{response=await fetch(`/api${path}`,{...init,method,credentials:'include',headers});}
  catch{throw new ApiError('Network unavailable. Check that the API server is running.',0);}
  if(response.status===403&&changing&&retry){await csrf();return request(path,init,false);}
  const payload=await response.json().catch(()=>({error:'Unexpected server response'}));
  if(!response.ok)throw new ApiError(payload.error||`Request failed (${response.status})`,response.status);
  return payload.data as T;
}
export const api={get:<T>(path:string)=>request<T>(path),post:<T>(path:string,body?:unknown)=>request<T>(path,{method:'POST',body:JSON.stringify(body??{})}),put:<T>(path:string,body:unknown)=>request<T>(path,{method:'PUT',body:JSON.stringify(body)}),patch:<T>(path:string,body:unknown)=>request<T>(path,{method:'PATCH',body:JSON.stringify(body)}),delete:<T>(path:string,body?:unknown)=>request<T>(path,{method:'DELETE',body:JSON.stringify(body??{})})};
export async function exportData(){const response=await fetch('/api/users/export',{credentials:'include'});if(!response.ok)throw Error('Export failed');const blob=await response.blob();const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='dopamine-reset-data.json';a.click();URL.revokeObjectURL(url);}
