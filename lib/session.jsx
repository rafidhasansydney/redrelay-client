"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authRequest } from "./api";

const SessionContext = createContext(null);
export function SessionProvider({children}) {
  const [state,setState]=useState({status:"loading",user:null,error:""});
  const refresh=useCallback(async()=>{
    try {
      const result=await authRequest("get-session");
      const user=result?.user || null;
      setState({status:user?"authenticated":"anonymous",user,error:""});
      return user;
    } catch {
      setState({status:"error",user:null,error:"Unable to reach the authentication server. Please try again."});
      return null;
    }
  },[]);
  useEffect(()=>{ const timer=setTimeout(()=>refresh(),0); return ()=>clearTimeout(timer); },[refresh]);
  const logout=async()=>{
    await authRequest("sign-out",{method:"POST"});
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
