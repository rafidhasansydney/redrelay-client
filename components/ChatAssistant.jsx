"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MessageCircle, Send, X } from "lucide-react";
import { apiRequest } from "../lib/api";

// Render a small, deliberately safe subset of generated Markdown. React escapes
// the text; provider responses cannot inject HTML, links or event handlers.
function emphasis(text){
  return text.split(/(\*\*[^*]+\*\*)/g).map((part,i)=>part.startsWith("**")&&part.endsWith("**")?<strong key={i}>{part.slice(2,-2)}</strong>:part);
}
function AssistantText({text}){
  const blocks=[];
  let current=null;
  for(const line of String(text).split(/\r?\n/)){
    const trimmed=line.trim();
    if(!trimmed){current=null;continue;}
    const bullet=trimmed.match(/^[-*•]\s+(.+)$/);
    const numbered=trimmed.match(/^\d+[.)]\s+(.+)$/);
    if(bullet||numbered){
      const kind=bullet?"ul":"ol";
      if(current?.kind!==kind){current={kind,items:[]};blocks.push(current);}
      current.items.push((bullet||numbered)[1]);
      continue;
    }
    current=null;
    blocks.push({kind:"p",text:trimmed.replace(/^#{1,6}\s+/,"")});
  }
  return <div className="assistant-copy">{blocks.map((block,i)=>block.kind==="p"?<p key={i}>{emphasis(block.text)}</p>:block.kind==="ul"?<ul key={i}>{block.items.map((item,k)=><li key={k}>{emphasis(item)}</li>)}</ul>:<ol key={i}>{block.items.map((item,k)=><li key={k}>{emphasis(item)}</li>)}</ol>)}</div>;
}

export default function ChatAssistant(){
  const [open,setOpen]=useState(false);
  const [draft,setDraft]=useState("");
  const [messages,setMessages]=useState([]);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [configured,setConfigured]=useState(null);
  const scroller=useRef(null);
  const reduced=useReducedMotion();
  useEffect(()=>{
    if(!open)return;
    const controller=new AbortController();
    apiRequest("chat/status",{signal:controller.signal}).then(data=>setConfigured(data.configured)).catch(()=>{});
    return ()=>controller.abort();
  },[open]);
  useEffect(()=>{if(scroller.current)scroller.current.scrollTop=scroller.current.scrollHeight;},[messages,busy,open]);
  async function submit(e){
    e.preventDefault();const prompt=draft.trim();if(!prompt||busy)return;
    setMessages(old=>[...old.slice(-18),{role:"user",text:prompt}]);
    setDraft("");setError("");setBusy(true);
    try{
      const result=await apiRequest("chat",{method:"POST",body:{question:prompt}});
      setMessages(old=>[...old,{role:"assistant",text:result.answer}]);
    }catch(e){setError(e.message||"The assistant is unavailable. Please try again.");}
    finally{setBusy(false);}
  }
  return <div className="chat-widget">
    <AnimatePresence>{open&&<motion.section className="chat-panel" initial={reduced?false:{opacity:0,y:12,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:8,scale:.99}} aria-label="Blood donation assistant">
      <header className="chat-header"><div className="chat-bubble-icon"><MessageCircle size={21}/></div><div><strong>RedRelay assistant</strong><small>Blood donation education</small></div><button className="chat-close" onClick={()=>setOpen(false)} aria-label="Close assistant"><X size={20}/></button></header>
      <div className="chat-messages" ref={scroller} role="log" aria-live="polite"><div className="chat-message assistant">Ask about general blood donation eligibility, preparation, the donation process or aftercare.</div>
        {!messages.length&&<div className="chat-suggestions">{["How should I prepare for blood donation?","What happens after donating blood?"].map(q=><button key={q} onClick={()=>setDraft(q)}>{q}</button>)}</div>}
        {messages.map((m,i)=><div key={i} className={"chat-message "+m.role}>{m.role==="assistant"?<AssistantText text={m.text}/>:m.text}</div>)}
        {busy&&<div className="chat-message assistant">Preparing a response...</div>}
        {error&&<div role="alert" className="form-hint">{error}</div>}
        {configured===false&&<p className="form-hint">The AI provider is not configured yet.</p>}
      </div>
      <div className="chat-note">General information only; ask a healthcare professional about individual eligibility. Questions may be sent to Google Gemini. Do not enter personal or medical details. <a href="https://www.who.int/campaigns/world-blood-donor-day/who-can-give-blood" target="_blank" rel="noopener noreferrer">WHO eligibility guidance.</a></div>
      <form className="chat-form" onSubmit={submit}><input aria-label="General blood donation question" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Ask a general question" maxLength={450} disabled={busy}/><button className="d-btn button button-primary" type="submit" disabled={!draft.trim()||busy} aria-label="Send message"><Send size={17}/></button></form>
    </motion.section>}</AnimatePresence>
    <button className="chat-toggle" onClick={()=>setOpen(!open)} aria-label={open?"Close blood donation assistant":"Open blood donation assistant"} aria-expanded={open}>{open?<X size={25}/>:<MessageCircle size={25}/>}</button>
  </div>;
}

