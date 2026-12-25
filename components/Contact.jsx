"use client";
import { useEffect, useState } from "react";
import { Mail, Send, Phone } from "lucide-react";
import { apiRequest } from "../lib/api";

export function ContactNumber(){
  const phone=process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim();
  return phone&&/^\+?[0-9 ()-]{7,22}$/.test(phone)?<div className="contact-note"><Phone size={21}/><span>Platform support: <a href={"tel:"+phone.replace(/[^+\d]/g,"")}>{phone}</a></span></div>:null;
}
export function ContactForm(){
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const [success,setSuccess]=useState(false);
  async function submit(e){
    e.preventDefault();setBusy(true);setMessage("");setSuccess(false);
    const form=e.currentTarget;
    try{
      await apiRequest("contact",{method:"POST",body:Object.fromEntries(new FormData(form))});
      form.reset();setSuccess(true);setMessage("Your message has been received by the RedRelay support inbox.");
    }catch(error){setMessage(error.message||"Could not send the message. Please try again.");}
    finally{setBusy(false);}
  }
  return <form onSubmit={submit}>
    <fieldset disabled={busy}><div className="form-grid"><label className="field"><span>Name</span><input required name="name" maxLength={100} minLength={2} placeholder="Your name"/></label><label className="field"><span>Email</span><input type="email" required name="email" maxLength={254} placeholder="you@example.com"/></label></div><label className="field"><span>Message</span><textarea required rows={4} name="message" minLength={10} maxLength={1200} placeholder="How can we help?"/></label>
      <label className="contact-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
      <p className="contact-privacy">For platform support only. Please do not include patient, medical or other sensitive details; submissions are visible to the project administrators.</p>
      <button className="d-btn button button-primary" type="submit">{busy?"Sending...":"Send message"} <Send size={16}/></button>{message&&<p className={success?"contact-success":"form-hint"} role="status">{message}</p>}
    </fieldset>
  </form>;
}
export default function ContactInbox(){
  const [page,setPage]=useState(1),[filter,setFilter]=useState("");
  const [revision,setRevision]=useState(0),[data,setData]=useState(null);
  const [loading,setLoading]=useState(true),[error,setError]=useState(""),[busy,setBusy]=useState("");
  useEffect(()=>{
    const controller=new AbortController();
    let active=true;
    const timer=setTimeout(async()=>{
      setLoading(true);setError("");
      try{const result=await apiRequest("contact/admin?"+new URLSearchParams({page:String(page),status:filter}),{auth:true,signal:controller.signal});if(active)setData(result);}
      catch(e){if(active)setError(e.message||"Could not load the inbox.");}
      finally{if(active)setLoading(false);}
    },0);
    return ()=>{active=false;clearTimeout(timer);controller.abort();};
  },[page,filter,revision]);
  async function markRead(id){
    setBusy(id);setError("");
    try{await apiRequest("contact/admin/"+id,{auth:true,method:"PATCH"});setRevision(v=>v+1);}
    catch(e){setError(e.message||"Could not mark message as read.");}
    finally{setBusy("");}
  }
  return <><div className="page-title"><div><h1>Contact inbox</h1><p>Review platform support messages from visitors.</p></div></div><section className="panel"><div className="panel-head"><h2>Messages</h2><label className="field"><span>Filter</span><select value={filter} onChange={e=>{setFilter(e.target.value);setPage(1);}}><option value="">All messages</option><option value="unread">Unread</option><option value="read">Read</option></select></label></div>
    {error&&<p role="alert" className="form-hint">{error}</p>}
    {loading?<div className="live-loading">Loading messages...</div>:!data?.items?.length?<div className="empty"><div className="empty-icon"><Mail size={28}/></div><h3>No messages</h3><p>Contact form messages will appear here.</p></div>:<div className="contact-inbox-list">{data.items.map(item=><article className="contact-inbox-item" key={item.id}><div><strong>{item.name}</strong><p className="muted">{item.email} · {new Date(item.createdAt).toLocaleDateString("en-GB",{timeZone:"Asia/Dhaka"})}</p></div><span className={"d-badge status-pill "+(item.status==="read"?"done":"pending")}>{item.status==="read"?"Read":"Unread"}</span><p className="contact-inbox-message">{item.message}</p>{item.status==="unread"&&<button className="d-btn button button-outline" disabled={!!busy} onClick={()=>markRead(item.id)}>{busy===item.id?"Saving...":"Mark as read"}</button>}</article>)}</div>}
    {data?.pages>1&&<div className="page-controls"><button className="d-btn button button-outline" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page} of {data.pages}</span><button className="d-btn button button-outline" disabled={page>=data.pages} onClick={()=>setPage(p=>p+1)}>Next</button></div>}
  </section></>;
}

