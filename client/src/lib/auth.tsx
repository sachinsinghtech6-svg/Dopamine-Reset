import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {api,ApiError} from './api';
import type {User} from './types';
interface AuthState{user:User|null;loading:boolean;setUser:(user:User|null)=>void;logout:()=>Promise<void>}
const AuthContext=createContext<AuthState|null>(null);
export function AuthProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null);const [loading,setLoading]=useState(true);const queryClient=useQueryClient();
 useEffect(()=>{let mounted=true;api.get<{user:User}>('/auth/me').then(v=>{if(mounted)setUser(v.user)}).catch(error=>{if(!(error instanceof ApiError&&error.status===401))console.error('Authentication check failed:',error)}).finally(()=>{if(mounted)setLoading(false)});return()=>{mounted=false};},[]);
 const logout=async()=>{try{await api.post('/auth/logout')}finally{setUser(null);queryClient.clear();}};
 return <AuthContext.Provider value={{user,loading,setUser,logout}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const ctx=useContext(AuthContext);if(!ctx)throw Error('AuthProvider required');return ctx;}
