"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { authRequest } from "./api";

const SessionContext = createContext(null);
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
export function SessionProvider({children}) {
  const [state,setState]=useState({status:"loading",user:null,error:""});
  const generation=useRef(0);
  const refresh=useCallback(async()=>{
    const current=++generation.current;
    setState(old=>old.user?old:{status:"loading",user:null,error:""});
    for(let attempt=0;attempt<2;attempt++){
      try {
        const result=await authRequest("get-session",{signal:AbortSignal.timeout(75_000)});
        const user=result?.user || null;
        if(current===generation.current)setState({status:user?"authenticated":"anonymous",user,error:""});
        return user;
      } catch(error) {
        if(current!==generation.current)return null;
        const transient=!error.status||[408,429,500,502,503,504].includes(error.status);
        if(transient&&attempt===0){await wait(2500);if(current!==generation.current)return null;continue;}
        setState(old=>({status:"error",user:old.user,error:"The authentication server may be starting or temporarily unavailable. Please try again."}));
        return null;
      }
    }
    return null;
  },[]);
  const invalidate=useCallback(()=>{generation.current++;},[]);
  useEffect(()=>{const timer=setTimeout(()=>refresh(),0);return ()=>{clearTimeout(timer);invalidate();};},[refresh,invalidate]);
  const logout=async()=>{
    await authRequest("sign-out",{method:"POST"});
    generation.current++;
    setState({status:"anonymous",user:null,error:""});
  };
  return <SessionContext.Provider value={{...state,refresh,logout}}>{children}</SessionContext.Provider>;
}
export function useSession(){ return useContext(SessionContext); }

export async function uploadAvatar(file) {
  if (!file || !["image/jpeg","image/png","image/webp"].includes(file.type) || file.size>3*1024*1024) {
    throw new Error("Choose a JPEG, PNG or WebP photo smaller than 3 MB.");
  }
  const response=await fetch("/api/uploads/avatar",{
    method:"POST", headers:{"Content-Type":file.type}, body:file, credentials:"same-origin",
  });
  const result=await response.json().catch(()=>null);
  if(!response.ok || !result?.url) throw new Error(result?.message || "Photo upload failed; please try again.");
  return result.url;
}
export function postAuth(path,body) {
  return authRequest(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
}
