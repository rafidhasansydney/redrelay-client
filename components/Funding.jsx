"use client";

import { useEffect, useRef, useState } from "react";
import { HandHeart, Wallet, X, ShieldCheck, CheckCircle2, RefreshCw } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { apiRequest } from "../lib/api";
import { useSession } from "../lib/session";

const money=n=>new Intl.NumberFormat("en-BD",{style:"currency",currency:"BDT"}).format(n);
const date=v=>new Date(v).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Dhaka"});
const validId=id=>typeof id==="string"&&/^[a-f0-9]{24}$/.test(id);
function safeCheckout(value){
  const url=new URL(value);
  if(url.protocol!=="https:"||url.hostname!=="sandbox.sslcommerz.com"||url.username||url.password||url.port)throw new Error("Unexpected checkout address.");
  return url.href;
}

export default function Funding(){
  const params=useSearchParams();
  const transaction=validId(params.get("transaction"))?params.get("transaction"):null;
  const hint=params.get("payment");
  const {user}=useSession();
  const dialog=useRef(null);
  const [page,setPage]=useState(1);
  const [revision,setRevision]=useState(0);
  const [history,setHistory]=useState({data:null,error:"",loading:true});
  const [payment,setPayment]=useState({data:null,error:"",loading:!!transaction});
  const [amount,setAmount]=useState("500");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [checking,setChecking]=useState(false);

  useEffect(()=>{
    const controller=new AbortController();
    let active=true;
    const timer=setTimeout(async()=>{
      setHistory(h=>({...h,loading:true,error:""}));
      try{
        const data=await apiRequest("funds?page="+page,{auth:true,signal:controller.signal});
        if(active)setHistory({data,error:"",loading:false});
      }catch(e){if(active)setHistory({data:null,error:e.message||"Could not load funding.",loading:false});}
    },0);
    return ()=>{active=false;controller.abort();clearTimeout(timer);};
  },[page,revision]);

  useEffect(()=>{
    if(!transaction)return;
    const controller=new AbortController();
    let active=true;
    const timer=setTimeout(async()=>{
      try{
        let result=await apiRequest("funds/status/"+transaction,{auth:true,signal:controller.signal});
        if(result.transaction?.status==="pending"||result.transaction?.status==="review"){
          try{result=await apiRequest("funds/status/"+transaction+"/reconcile",{auth:true,method:"POST",signal:controller.signal});}catch{/* Show verified database status; allow manual recheck. */}
        }
        if(active){
          setPayment({data:result.transaction,error:"",loading:false});
          if(result.transaction?.status==="paid")setRevision(v=>v+1);
        }
      }catch(e){if(active)setPayment({data:null,error:e.message||"Could not verify payment.",loading:false});}
    },0);
    return ()=>{active=false;controller.abort();clearTimeout(timer);};
  },[transaction]);
  async function refreshPayment(){
    setChecking(true);
    try{
      const result=await apiRequest("funds/status/"+transaction+"/reconcile",{auth:true,method:"POST"});
      setPayment({data:result.transaction,error:"",loading:false});
      setRevision(v=>v+1);
    }catch(e){setPayment(p=>({...p,error:e.message||"Could not verify payment."}));}
    finally{setChecking(false);}
  }
  function open(){
    setError("");setAmount("500");
    dialog.current?.showModal();
  }
  async function submit(e){
    e.preventDefault();setBusy(true);setError("");
    try{
      const result=await apiRequest("funds/session",{auth:true,method:"POST",body:{amount}});
      if(!result.sandbox)throw new Error("Sandbox checkout was not confirmed.");
      window.location.assign(safeCheckout(result.gatewayUrl));
    }catch(e){setError(e.message||"Could not open the sandbox checkout.");setBusy(false);}
  }

  const entries=history.data?.items||[];
  const status=payment.data?.status;
  return <main className="container inner-page">
    <div className="page-title"><div><span className="section-kicker">Funding</span><h1>Support RedRelay</h1><p>Contribute to the network and view the funding history.</p></div>
      <button className="d-btn button button-primary" onClick={open} disabled={!history.data?.configured||user?.status!=="active"}><HandHeart size={19}/> Give fund</button>
    </div>
    <div className="funding-notice"><ShieldCheck size={22}/><div><strong>SSLCOMMERZ sandbox</strong><p>Payments on this page are simulated. Use only the gateway’s test payment credentials; no real money is collected.</p>{history.data&&!history.data.configured&&<p>The sandbox store is not configured yet.</p>}</div></div>
    {transaction&&<section className="panel payment-result" aria-live="polite">
      <h2>{status==="paid"?<><CheckCircle2 size={23}/> Test payment verified</>:status==="review"?"Payment under review":payment.loading?"Checking payment status":status==="session_error"?"Checkout was not created":hint==="cancel"?"Checkout canceled":hint==="fail"?"Checkout did not complete":"Payment not yet confirmed"}</h2>
      {payment.data&&<p>{money(payment.data.amount)} · {status==="paid"?"Verified by payment gateway":status==="review"?"Held for review; not counted in funding":"Not counted until the gateway confirms payment"}</p>}
      {payment.error&&<p className="form-hint">{payment.error}</p>}
      {!payment.loading&&status!=="paid"&&status!=="session_error"&&<button className="d-btn button button-outline" onClick={refreshPayment} disabled={checking}><RefreshCw size={16}/> {checking?"Checking...":"Check payment status"}</button>}
      {status==="paid"&&<p className="muted">Your test contribution has been recorded in the funding history.</p>}
    </section>}
    <section className="panel"><div className="panel-head"><h2>Funding history</h2><span className="muted">{history.data?.total??0} verified test {history.data?.total===1?"contribution":"contributions"}</span></div>
      {history.loading?<p className="live-loading" role="status">Loading funding history...</p>:history.error?<div className="empty"><h3>Unable to load funding</h3><p>{history.error}</p><button className="d-btn button button-outline" onClick={()=>setRevision(v=>v+1)}>Try again</button></div>:!entries.length?<div className="empty"><div className="empty-icon"><Wallet size={30}/></div><h3>No verified contributions yet</h3><p>Successful sandbox payments will appear here.</p></div>:<div className="table-scroll"><table><thead><tr><th>Contributor</th><th>Amount</th><th>Date</th><th>Status</th></tr></thead><tbody>{entries.map(row=><tr key={row.id}><td>{row.donorName}</td><td>{money(row.amount)}</td><td>{date(row.date)}</td><td><span className="d-badge status-pill done">Verified · test</span></td></tr>)}</tbody></table></div>}
      {history.data?.pages>1&&<div className="page-controls"><button className="d-btn button button-outline" disabled={page===1} onClick={()=>setPage(p=>p-1)}>Previous</button><span>Page {page} of {history.data.pages}</span><button className="d-btn button button-outline" disabled={page>=history.data.pages} onClick={()=>setPage(p=>p+1)}>Next</button></div>}
    </section>
    <dialog ref={dialog} className="fund-dialog" aria-labelledby="fund-title" onCancel={e=>{if(busy)e.preventDefault();}}>
      <div className="modal"><button className="icon-btn modal-close" onClick={()=>dialog.current?.close()} disabled={busy} aria-label="Close"><X/></button><div className="round-icon"><Wallet/></div><h2 id="fund-title">Give fund</h2><p className="muted">Choose a test contribution amount. You will continue to SSLCOMMERZ’s hosted sandbox checkout.</p>
        <form onSubmit={submit} className="fund-form"><label className="field"><span>Amount (BDT)</span><input type="number" min="10" max="100000" step="0.01" required value={amount} onChange={e=>setAmount(e.target.value)} autoFocus disabled={busy}/></label>
          <div className="fund-presets">{["100","500","1000"].map(v=><button type="button" key={v} className={"button button-outline "+(amount===v?"selected-amount":"")} onClick={()=>setAmount(v)} disabled={busy}>{v} BDT</button>)}</div>
          {error&&<p role="alert" className="form-hint">{error}</p>}
          <button className="d-btn button button-primary full-width" type="submit" disabled={busy}>{busy?"Connecting to sandbox...":"Continue to test checkout"}</button>
        </form>
      </div>
    </dialog>
  </main>;
}


