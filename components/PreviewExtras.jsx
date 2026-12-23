"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, CalendarDays, Clock, Droplet, Hospital, MapPin, MessageCircle, Send, ShieldCheck, UserRound, X } from "lucide-react";

export function RequestDetailsPreview() {
  const [confirm,setConfirm]=useState(false);
  const [notice,setNotice]=useState("");
  const reduced=useReducedMotion();
  return <main className="container inner-page">
    <Link href="/donation-requests" className="back-link"><ArrowLeft size={16}/> Back to blood requests</Link>
    <div className="detail-layout">
      <section className="panel detail-card">
        <div className="detail-top"><div className="detail-blood"><Droplet size={24}/><strong>A+</strong></div><div><span className="section-kicker">Illustrative request · UI preview</span><h1>Example blood request</h1><p>This sample is for design review only, not an active request.</p></div></div>
        <span className="status-pill pending">Pending</span>
        <div className="detail-fields">
          {[[UserRound,"Recipient","Sample recipient"],[Hospital,"Hospital","Example hospital"],[MapPin,"Location","Sylhet Sadar, Sylhet"],[CalendarDays,"Donation date","To be scheduled"],[Clock,"Donation time","To be confirmed"],[Droplet,"Blood group","A+"]].map(([Icon,label,value])=><div className="detail-field" key={label}><Icon size={21}/><div><span>{label}</span><strong>{value}</strong></div></div>)}
        </div>
        <h2>Request message</h2><p>The requester’s message and full hospital address will be displayed here after backend integration.</p>
      </section>
      <aside className="panel detail-support"><div className="round-icon"><ShieldCheck size={24}/></div><h2>Can you help?</h2><p>Confirm your willingness to donate and coordinate with the medical facility.</p><button className="button button-primary full-width" onClick={()=>{setNotice("");setConfirm(true);}}>Donate blood <ArrowRight size={17}/></button><span className="form-hint">Preview only — no donor or recipient data will be submitted.</span></aside>
    </div>
    <AnimatePresence>{confirm && <motion.div className="modal-overlay" initial={reduced?false:{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setConfirm(false)}>
      <motion.div className="modal" role="dialog" aria-modal="true" aria-label="Confirm blood donation" initial={reduced?false:{scale:.97,y:10}} animate={{scale:1,y:0}} exit={{opacity:0}} onClick={e=>e.stopPropagation()}>
        <button className="icon-btn modal-close" onClick={()=>setConfirm(false)} aria-label="Close"><X size={20}/></button>
        <div className="round-icon"><Droplet size={24}/></div><h2>Confirm your donation</h2><p className="muted">Your account information will be attached to the donation request when the system is live.</p>
        <label className="field"><span>Donor name</span><input disabled placeholder="From your profile"/></label>
        <label className="field"><span>Donor email</span><input disabled placeholder="From your profile"/></label>
        <button className="button button-primary full-width" onClick={()=>setNotice("This is a design preview. The donation request was not modified.")}>Confirm donation</button>
        {notice && <p className="form-hint" role="status">{notice}</p>}
      </motion.div>
    </motion.div>}</AnimatePresence>
  </main>;
}

export function ChatPreview() {
  const [open,setOpen]=useState(false);
  const [draft,setDraft]=useState("");
  const [messages,setMessages]=useState([]);
  const reduced=useReducedMotion();
  function submit(e){e.preventDefault();const prompt=draft.trim();if(!prompt)return;setMessages(old=>[...old,{role:"user",text:prompt},{role:"assistant",text:"The chat interface is ready, but the AI service has not been connected yet. No question has been sent to an external provider."}]);setDraft("");}
  return <div className="chat-widget">
    <AnimatePresence>{open && <motion.section className="chat-panel" initial={reduced?false:{opacity:0,y:12,scale:.98}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:8,scale:.99}} aria-label="Blood donation assistant">
      <header className="chat-header"><div className="chat-bubble-icon"><MessageCircle size={21}/></div><div><strong>RedRelay assistant</strong><small>Educational support · Preview</small></div><button className="chat-close" onClick={()=>setOpen(false)} aria-label="Close assistant"><X size={20}/></button></header>
      <div className="chat-messages" aria-live="polite"><div className="chat-message assistant">Ask about blood donation, preparation, or using RedRelay. The AI connection will be enabled during backend integration.</div>{messages.map((m,i)=><div key={i} className={"chat-message "+m.role}>{m.text}</div>)}</div>
      <div className="chat-note">For personal medical advice, consult a healthcare professional.</div>
      <form className="chat-form" onSubmit={submit}><input aria-label="Message" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Ask a question"/><button className="button button-primary" type="submit" disabled={!draft.trim()} aria-label="Send message"><Send size={17}/></button></form>
    </motion.section>}</AnimatePresence>
    <button className="chat-toggle" onClick={()=>setOpen(!open)} aria-label={open?"Close blood donation assistant":"Open blood donation assistant"} aria-expanded={open}>{open?<X size={25}/>:<MessageCircle size={25}/>}</button>
  </div>;
}
