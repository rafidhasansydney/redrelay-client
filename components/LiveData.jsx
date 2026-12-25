"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, ClipboardList, Clock, Droplet, HeartHandshake, Hospital, MapPin, Plus, Printer, Search, UserRound, Users, Wallet, X, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { apiRequest } from "../lib/api";
import { useSession } from "../lib/session";
import locations from "../lib/locations.json";

const groups=["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const statuses=[["pending","Pending"],["inprogress","In progress"],["done","Done"],["canceled","Canceled"]];
const statusName=s=>statuses.find(([v])=>v===s)?.[1]||s;

function Header({title,description,action,eyebrow}) {
  return <div className="page-title"><div>{eyebrow&&<span className="section-kicker">{eyebrow}</span>}<h1>{title}</h1><p>{description}</p></div>{action}</div>;
}
function Btn({children,href,variant="primary",className="",type="button",...props}){
  const cls="d-btn button button-"+variant+" "+className;
  return href?<Link className={cls} href={href} {...props}>{children}</Link>:<button className={cls} type={type} {...props}>{children}</button>;
}
function Input({label,options,textarea,type="text",...props}){
  return <label className="field"><span>{label}{props.required&&<small className="required"> *</small>}</span>{textarea?<textarea rows={4} {...props}/>:options?<select {...props}><option value="">Select {label.toLowerCase()}</option>{options.map(v=><option value={v} key={v}>{v}</option>)}</select>:<input type={type} {...props}/>}</label>;
}
function LocationFields({district,setDistrict,initialUpazila=""}){
  return <><Input label="District" name="district" required options={Object.keys(locations)} value={district} onChange={e=>setDistrict(e.target.value)}/><Input label="Upazila" name="upazila" required options={locations[district]||[]} key={district} defaultValue={initialUpazila} disabled={!district}/></>;
}
function Portrait({user}){
  let valid=false;
  try {const u=new URL(user.image); valid=u.protocol==="https:"&&u.hostname==="i.ibb.co";}catch{}
  return <div className="avatar">{valid?<Image alt="" src={user.image} width={36} height={36} unoptimized/>:<UserRound size={19}/>}</div>;
}
function Empty({icon:Icon=ClipboardList,title,description,children}){
  return <div className="empty"><div className="empty-icon"><Icon size={30}/></div><h3>{title}</h3><p>{description}</p>{children}</div>;
}

function useData(path,auth=false){
  const [state,setState]=useState({data:null,loading:!!path,error:""});
  const [revision,setRevision]=useState(0);
  useEffect(()=>{
    if(!path)return;
    let active=true;
    const controller=new AbortController();
    const timer=setTimeout(async()=>{
      setState({data:null,loading:true,error:""});
      try {
        const data=await apiRequest(path,{auth,signal:controller.signal});
        if(active)setState({data,loading:false,error:""});
      }catch(error){if(active)setState({data:null,loading:false,error:error.message||"Connection failed."});}
    },0);
    return ()=>{active=false;clearTimeout(timer);controller.abort();};
  },[path,auth,revision]);
  return {...state,reload:()=>setRevision(v=>v+1)};
}
function Feedback({resource,empty,children}){
  if(resource.loading)return <div className="live-loading" role="status"><span className="d-loading d-loading-spinner d-loading-sm" aria-hidden="true"/>Loading records...</div>;
  if(resource.error)return <Empty title="Unable to load records" description={resource.error}><Btn variant="outline" onClick={resource.reload}>Try again</Btn></Empty>;
  if(!resource.data)return null;
  return empty||children;
}
function Pages({data,page,onChange}){
  if(!data||data.pages<=1)return null;
  return <div className="page-controls"><Btn variant="outline" disabled={page<=1} onClick={()=>onChange(p=>p-1)}>Previous</Btn><span>Page {page} of {data.pages}</span><Btn variant="outline" disabled={page>=data.pages} onClick={()=>onChange(p=>p+1)}>Next</Btn></div>;
}
function Status({value}){return <span className={"d-badge status-pill "+value}>{statusName(value)}</span>;}
function Confirmation({title,description,confirm,onConfirm,onClose,busy,fields=[]}){
  const dialog=useRef(null);
  useEffect(()=>{
    const element=dialog.current;
    if(element&&!element.open)element.showModal();
    return ()=>{if(element?.open)element.close();};
  },[]);
  return <dialog ref={dialog} className="fund-dialog confirm-dialog" aria-label={title} onCancel={e=>{e.preventDefault();if(!busy)onClose();}} onClick={e=>{if(e.target===dialog.current&&!busy)onClose();}}><div className="modal">
    <button className="icon-btn modal-close" onClick={onClose} disabled={busy} aria-label="Close"><X/></button><h2>{title}</h2><p className="muted">{description}</p>
    <form onSubmit={e=>{e.preventDefault();if(!busy)onConfirm();}} className="confirm-form">{fields.map(({label,value})=><Input key={label} label={label} value={value} readOnly/>)}<div className="live-modal-actions"><Btn variant="outline" onClick={onClose} disabled={busy} autoFocus>Go back</Btn><Btn type="submit" disabled={busy}>{busy?"Please wait...":confirm}</Btn></div></form>
  </div></dialog>;
}
export function LiveDonorSearch(){
  const params=useSearchParams();
  const [group,setGroup]=useState(groups.includes(params.get("group"))?params.get("group"):"");
  const [district,setDistrict]=useState("");
  const [query,setQuery]=useState("");
  const resource=useData(query);
  const rows=resource.data?.items||[];
  function submit(e){
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    const next="users/search?"+new URLSearchParams(data).toString();
    if(next===query)resource.reload();else setQuery(next);
  }
  return <main className="container inner-page"><Header eyebrow="Donor directory" title="Find blood donors" description="Search for registered active donors by blood group and location."/><div className="form-card search-panel"><form className="search-form" onSubmit={submit}><Input label="Blood group" name="bloodGroup" options={groups} value={group} onChange={e=>setGroup(e.target.value)} required/><LocationFields district={district} setDistrict={setDistrict}/><Btn type="submit"><Search size={18}/> Search donors</Btn></form></div>
    <div className="result-panel">{resource.data&&rows.length>0&&<div className="search-result-tools"><strong>{rows.length} matching {rows.length===1?"donor":"donors"}</strong><Btn variant="outline" onClick={()=>window.print()}><Printer size={16}/> Print / Save PDF</Btn></div>}{!query?<Empty icon={Search} title="Start your donor search" description="Select the blood group, district and upazila above."/>:<Feedback resource={resource} empty={resource.data&&!rows.length?<Empty icon={Search} title="No matching donors found" description="Try another blood group or location."/>:null}><div className="live-results-grid">{rows.map(row=><article className="panel live-result" key={row.id}><div className="live-person"><Portrait user={row}/><div><h3>{row.name}</h3><p className="muted"><MapPin size={14}/>{row.upazila}, {row.district}</p></div><span className="group-tag">{row.bloodGroup}</span></div><Btn href="/donation-requests" variant="outline">Browse blood requests <ArrowRight size={16}/></Btn></article>)}</div></Feedback>}</div>
    {resource.data&&rows.length>0&&<section className="donor-print-report"><h1>RedRelay — donor search results</h1><p>{[new URLSearchParams(query.split("?")[1]).get("bloodGroup"),new URLSearchParams(query.split("?")[1]).get("upazila"),new URLSearchParams(query.split("?")[1]).get("district")].filter(Boolean).join(" · ")}</p><p>{rows.length} matching registered active donors. Coordinate blood donation with the treating hospital.</p><table><thead><tr><th>Donor</th><th>Blood group</th><th>Location</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}><td>{row.name}</td><td>{row.bloodGroup}</td><td>{row.upazila}, {row.district}</td></tr>)}</tbody></table></section>}
  </main>;
}
export function LiveRequests(){
  const {user}=useSession();
  const [page,setPage]=useState(1);
  const resource=useData("requests/public?page="+page+"&limit=9");
  const rows=resource.data?.items||[];
  return <main className="container inner-page"><Header eyebrow="Blood requests" title="Someone may need your help." description="Explore pending blood donation requests and respond when you can help." action={<Btn href={user?"/dashboard/create-donation-request":"/login?next=%2Fdashboard%2Fcreate-donation-request"}><Plus size={18}/> Create a request</Btn>}/><div className="filter-bar"><span className="filter-label">Pending requests</span><span className="muted">{resource.data?resource.data.total+" requests":""}</span></div><div className="result-panel"><Feedback resource={resource} empty={resource.data&&!rows.length?<Empty icon={Droplet} title="No pending requests" description="New requests will appear here when registered users publish them."/>:null}><div className="live-results-grid">{rows.map(row=><article className="panel live-result" key={row.id}><div className="live-person"><span className="group-tag">{row.bloodGroup}</span><div><h3>{row.recipientName}</h3><p className="muted">{row.hospital}</p></div></div><p className="live-meta"><MapPin size={17}/>{row.upazila}, {row.district}</p><p className="live-meta"><CalendarDays size={17}/>{row.date} <Clock size={17}/>{row.time}</p><Btn href={"/donation-requests/"+row.id} variant="outline">View request <ArrowRight size={17}/></Btn></article>)}</div></Feedback><Pages data={resource.data} page={page} onChange={setPage}/></div></main>;
}
export function LiveHomeRequests(){
  const resource=useData("requests/public?page=1&limit=3");
  const rows=resource.data?.items||[];
  if(!rows.length)return null;
  return <section className="section container home-pending"><div className="section-heading"><span className="section-kicker">Blood requests</span><h2>People currently looking for a donor.</h2><p>These are the latest pending requests published by registered users.</p></div><div className="live-results-grid">{rows.map(row=><article className="panel live-result" key={row.id}><div className="live-person"><span className="group-tag">{row.bloodGroup}</span><div><h3>{row.recipientName}</h3><p className="muted">{row.hospital}</p></div></div><p className="live-meta"><MapPin size={17}/>{row.upazila}, {row.district}</p><p className="live-meta"><CalendarDays size={17}/>{row.date} <Clock size={17}/>{row.time}</p><Btn href={"/donation-requests/"+row.id} variant="outline">View request <ArrowRight size={17}/></Btn></article>)}</div><div className="home-pending-action"><Btn href="/donation-requests" variant="outline">See all pending requests <ArrowRight size={16}/></Btn></div></section>;
}
export function LiveDetails({id}){
  const {user}=useSession();const resource=useData("requests/"+id,true);
  const [confirm,setConfirm]=useState(false);const [busy,setBusy]=useState(false);const [notice,setNotice]=useState("");
  const record=resource.data?.request;
  async function accept(){setBusy(true);setNotice("");try{await apiRequest("requests/"+id+"/respond",{auth:true,method:"POST"});setNotice("Donation confirmed. Coordinate directly with the specified hospital.");setConfirm(false);resource.reload();}catch(e){setNotice(e.message);setConfirm(false);}finally{setBusy(false);}}
  return <main className="container inner-page"><Link className="back-link" href="/donation-requests"><ArrowLeft size={16}/> Back to blood requests</Link><Feedback resource={resource}>{record&&<div className="detail-layout"><section className="panel detail-card"><div className="detail-top"><div className="detail-blood"><Droplet size={24}/><strong>{record.bloodGroup}</strong></div><div><span className="section-kicker">Blood donation request</span><h1>{record.recipientName}</h1><p>{record.hospital}</p></div></div><Status value={record.status}/><div className="detail-fields">{[[UserRound,"Recipient",record.recipientName],[Hospital,"Hospital",record.hospital],[MapPin,"Location",record.upazila+", "+record.district],[CalendarDays,"Donation date",record.date],[Clock,"Donation time",record.time],[Droplet,"Blood group",record.bloodGroup],[MapPin,"Address",record.address],[UserRound,"Requester",record.requesterName],[UserRound,"Requester email",record.requesterEmail]].map(([Icon,label,value])=><div key={label} className="detail-field"><Icon size={21}/><div><span>{label}</span><strong>{value}</strong></div></div>)}</div><h2>Request message</h2><p>{record.message}</p></section><aside className="panel detail-support"><div className="round-icon"><ShieldCheck size={24}/></div><h2>Can you help?</h2><p>Confirm your willingness to donate. Medical staff will assess donor suitability and coordinate the donation.</p>{record.status==="pending"&&user?.status==="active"&&record.ownerId!==user.id?<Btn className="full-width" onClick={()=>setConfirm(true)}>Donate blood <ArrowRight size={17}/></Btn>:<Status value={record.status}/>} {notice&&<p className="form-hint" role="status">{notice}</p>}</aside></div>}</Feedback>{confirm&&<Confirmation title="Confirm your donation" description="Confirm only if you can coordinate with the hospital." fields={[{label:"Donor name",value:user.name},{label:"Donor email",value:user.email}]} confirm="Confirm donation" onConfirm={accept} onClose={()=>setConfirm(false)} busy={busy}/>}</main>;
}
export function LiveRequestEditor({id}){
  const {user}=useSession();const router=useRouter();
  const resource=useData(id?"requests/"+id:null,true);
  if(id)return <Feedback resource={resource}>{resource.data&&<RequestForm key={resource.data.request.id} record={resource.data.request} user={user} router={router}/>}</Feedback>;
  return <RequestForm user={user} router={router}/>;
}
function RequestForm({user,record,router}){
  const [district,setDistrict]=useState(record?.district||"");
  const [notice,setNotice]=useState("");const [busy,setBusy]=useState(false);
  async function submit(e){
    e.preventDefault();setBusy(true);setNotice("");
    try{const data=Object.fromEntries(new FormData(e.currentTarget));const result=await apiRequest("requests"+(record?"/"+record.id:""),{auth:true,method:record?"PATCH":"POST",body:data});router.push("/donation-requests/"+result.request.id);}catch(error){setNotice(error.message);}finally{setBusy(false);}
  }
  const disabled=user.status!=="active"||!["donor","admin"].includes(user.role)||(record&&record.status!=="pending")||(record&&user.role!=="admin"&&record.ownerId!==user.id);
  return <><Header title={record?"Update donation request":"Create a new blood request"} description="Provide the recipient's location, hospital and donation details."/><div className="form-card">{disabled&&<p className="form-hint">Your account or this request does not permit this action.</p>}<form onSubmit={submit}><fieldset disabled={disabled||busy}><div className="form-grid"><Input label="Requester name" value={record?.requesterName||user.name} disabled readOnly/><Input label="Requester email" value={record?.requesterEmail||user.email} disabled readOnly/><Input label="Recipient name" name="recipientName" required maxLength={120} defaultValue={record?.recipientName}/><Input label="Blood group" name="bloodGroup" options={groups} required defaultValue={record?.bloodGroup||""}/><LocationFields district={district} setDistrict={setDistrict} initialUpazila={district===record?.district?record.upazila:""}/><Input label="Hospital name" name="hospital" required maxLength={160} defaultValue={record?.hospital}/><Input label="Full address" name="address" required maxLength={350} defaultValue={record?.address}/><Input label="Donation date" name="date" type="date" required defaultValue={record?.date}/><Input label="Donation time" name="time" type="time" required defaultValue={record?.time}/></div><Input label="Request message" name="message" textarea required maxLength={2000} defaultValue={record?.message}/><Btn type="submit" disabled={disabled||busy}>{busy?"Saving...":record?"Update request":"Create donation request"} <ArrowRight size={17}/></Btn>{notice&&<p role="alert" className="form-hint">{notice}</p>}</fieldset></form></div></>;
}
export function LiveRequestTable({all=false,recent=false}){
  const {user}=useSession();const [page,setPage]=useState(1);const [filter,setFilter]=useState("");const [action,setAction]=useState(null);const [busy,setBusy]=useState(false);const [notice,setNotice]=useState("");
  const resource=useData("requests/"+(all?"all":"mine")+"?page="+page+"&limit="+(recent?3:10)+"&status="+filter,true);
  const rows=resource.data?.items||[];
  async function run(){
    setBusy(true);setNotice("");
    try{await apiRequest("requests/"+action.id+(action.kind==="delete"?"":"/status"),{auth:true,method:action.kind==="delete"?"DELETE":"PATCH",body:action.kind==="delete"?undefined:{status:action.kind}});setNotice(action.kind==="delete"?"Request deleted.":"Request status updated.");setAction(null);resource.reload();}catch(error){setNotice(error.message);setAction(null);}finally{setBusy(false);}
  }
  if(recent&&resource.data&&!rows.length)return null;
  return <section className="panel"><div className="panel-head"><h2>{recent?"Recent requests":all?"All blood donation requests":"My donation requests"}</h2>{!recent&&<select className="filter-select" aria-label="Filter by status" value={filter} onChange={e=>{setFilter(e.target.value);setPage(1);}}><option value="">All statuses</option>{statuses.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select>}</div>
    <Feedback resource={resource} empty={resource.data&&!rows.length?<Empty title="No matching requests" description="Create a request or change your filter."/>:null}><div className="table-scroll"><table><thead><tr>{["Recipient","Location","Blood group","Date","Time","Status","Donor","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(row=>{const canManage=user.status==="active"&&(user.role==="admin"||user.role==="donor"&&row.ownerId===user.id);const canStatus=user.status==="active"&&(canManage||user.role==="volunteer");return <tr key={row.id}><td><strong>{row.recipientName}</strong></td><td>{row.upazila}, {row.district}</td><td><span className="group-tag small">{row.bloodGroup}</span></td><td>{row.date}</td><td>{row.time}</td><td><Status value={row.status}/></td><td>{row.status==="inprogress"&&row.donor?<>{row.donor.name}<small className="table-email">{row.donor.email}</small></>:"—"}</td><td><div className="live-table-actions"><Link href={"/donation-requests/"+row.id}>View</Link>{canManage&&row.status==="pending"&&<Link href={"/dashboard/edit-donation-request/"+row.id}>Edit</Link>}{canStatus&&row.status==="inprogress"&&<><button onClick={()=>setAction({id:row.id,kind:"done"})}>Done</button><button onClick={()=>setAction({id:row.id,kind:"canceled"})}>Cancel</button></>}{canManage&&<button className="danger-action" onClick={()=>setAction({id:row.id,kind:"delete"})}>Delete</button>}</div></td></tr>;})}</tbody></table></div></Feedback>
    {recent&&rows.length>0?<div className="panel-footer"><Link className="text-link" href="/dashboard/my-donation-requests">View my all requests <ArrowRight size={17}/></Link></div>:<Pages data={resource.data} page={page} onChange={setPage}/>}
    {notice&&<p className="form-hint" role="status">{notice}</p>}{action&&<Confirmation title={action.kind==="delete"?"Delete donation request?":"Update request status?"} description={action.kind==="delete"?"This will permanently remove the selected request.":"Confirm the status change to "+statusName(action.kind)+"."} confirm={action.kind==="delete"?"Delete":"Confirm"} busy={busy} onConfirm={run} onClose={()=>setAction(null)}/>}
  </section>;
}
function RequestActivity({activity}){
  if(!Array.isArray(activity)||!activity.length)return null;
  const maximum=Math.max(1,...activity.map(item=>item.count));
  const total=activity.reduce((sum,item)=>sum+item.count,0);
  return <section className="panel dash-section weekly-panel"><div className="panel-head"><div><h2>Request activity</h2><p className="muted">Last 7 days · Bangladesh time</p></div><div className="weekly-total"><strong>{total}</strong><span>requests</span></div></div><div className="activity-chart" role="list" aria-label="Daily blood donation requests">{activity.map(item=><div className="activity-column" role="listitem" key={item.day} aria-label={item.day+": "+item.count+" requests"}><span className="activity-count">{item.count}</span><div className="activity-track"><div className="activity-bar" style={{height:(item.count/maximum)*100+"%"}}/></div><span className="activity-date">{new Date(item.day+"T00:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",timeZone:"UTC"})}</span></div>)}</div></section>;
}
export function LiveDashboardOverview(){
  const {user}=useSession();
  const isDonor=user.role==="donor";
  const resource=useData(isDonor?null:"dashboard/stats",true);
  const data=resource.data;
  return <><Header eyebrow={user.role+" dashboard"} title={"Welcome, "+user.name} description="Manage blood donation activity from your workspace." action={isDonor?<Btn href="/dashboard/create-donation-request"><Plus size={18}/> Create request</Btn>:null}/>
    {isDonor?<><div className="dash-welcome"><div><HeartHandshake size={38}/><h2>Help someone find the blood they need.</h2><p>Create a request or explore pending requests in the network.</p><Btn variant="light" href="/donation-requests">Explore requests <ArrowRight size={16}/></Btn></div><div className="dash-welcome-art"><Droplet size={104}/></div></div><div className="dash-section"><LiveRequestTable recent/></div></>:<Feedback resource={resource}>{data&&<><div className="stat-grid">{[[Users,"Total donors",data.donors],[Wallet, "Total funding (test)","BDT "+Number(data.totalFunding).toLocaleString()],[Droplet,"Blood requests",data.totalRequests]].map(([Icon,label,value])=><article className="stat-card" key={label}><div className="round-icon"><Icon size={22}/></div><span>{label}</span><strong>{value}</strong></article>)}</div><div className="panel dash-section chart-panel"><h2>Donation request status</h2>{statuses.map(([key,label])=><div className="status-chart-row" key={key}><span>{label}</span><div className="status-track"><motion.div className={"status-chart-bar "+key} initial={{width:0}} animate={{width:(data.totalRequests?100*(data.statusCounts[key]||0)/data.totalRequests:0)+"%"}}/></div><strong>{data.statusCounts[key]||0}</strong></div>)}</div><RequestActivity activity={data.activity}/></>}</Feedback>}
  </>;
}
export function LiveAdminUsers(){
  const {user}=useSession();const [page,setPage]=useState(1);const [filter,setFilter]=useState("");const [selected,setSelected]=useState(null);const [busy,setBusy]=useState(false);const [notice,setNotice]=useState("");
  const resource=useData("users/admin?page="+page+"&status="+filter,true);
  const rows=resource.data?.items||[];
  async function update(){
    setBusy(true);setNotice("");try{await apiRequest("users/admin/"+selected.id,{auth:true,method:"PATCH",body:selected.body});setNotice("Account permissions updated.");setSelected(null);resource.reload();}catch(error){setNotice(error.message);setSelected(null);}finally{setBusy(false);}
  }
  return <><Header title="All users" description="Manage donor accounts, user status and roles."/><section className="panel"><div className="panel-head"><h2>User management</h2><select className="filter-select" value={filter} aria-label="Filter user status" onChange={e=>{setFilter(e.target.value);setPage(1);}}><option value="">All statuses</option><option value="active">Active</option><option value="blocked">Blocked</option></select></div><Feedback resource={resource} empty={resource.data&&!rows.length?<Empty title="No matching accounts" description="Try a different status."/>:null}><div className="table-scroll"><table><thead><tr>{["User","Email","Role","Status","Actions"].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row.id}><td><div className="live-person"><Portrait user={row}/><strong>{row.name}</strong></div></td><td>{row.email}</td><td>{row.role}</td><td><span className={"d-badge status-pill "+(row.status==="active"?"done":"canceled")}>{row.status}</span></td><td>{row.id===user.id?<span className="muted">Your account</span>:<div className="live-table-actions"><button onClick={()=>setSelected({id:row.id,name:row.name,body:{status:row.status==="active"?"blocked":"active"},label:row.status==="active"?"Block user":"Unblock user"})}>{row.status==="active"?"Block":"Unblock"}</button>{row.role==="donor"&&<button onClick={()=>setSelected({id:row.id,name:row.name,body:{role:"volunteer"},label:"Make volunteer"})}>Make volunteer</button>}{row.role!=="admin"&&<button onClick={()=>setSelected({id:row.id,name:row.name,body:{role:"admin"},label:"Make admin"})}>Make admin</button>}</div>}</td></tr>)}</tbody></table></div></Feedback><Pages data={resource.data} page={page} onChange={setPage}/>{notice&&<p className="form-hint" role="status">{notice}</p>}</section>{selected&&<Confirmation title={selected.label+"?"} description={"This changes access permissions for "+selected.name+"."} confirm="Confirm" onConfirm={update} onClose={()=>setSelected(null)} busy={busy}/>}</>;
}





