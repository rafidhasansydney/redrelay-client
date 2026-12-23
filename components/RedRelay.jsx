"use client";

import React, { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import { ChatPreview, RequestDetailsPreview } from "./PreviewExtras";
import { useSession, uploadAvatar, postAuth } from "../lib/session";
import locations from "../lib/locations.json";
import {
  ArrowRight, ArrowUpRight, ArrowLeft, HeartPulse, HeartHandshake, Search, Droplet,
  MapPin, CalendarDays, Clock, Menu, X, ChevronDown, Mail, Phone, ShieldCheck,
  UserRound, Plus, LayoutDashboard, ListChecks, Users, Wallet, LogOut, MessageCircle,
  Send, Eye, EyeOff, CheckCircle2, CircleHelp, Hospital, Filter, ChevronRight,
  ClipboardList, HandHeart, ChartNoAxesCombined
} from "lucide-react";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];


function Brand({ light = false }) {
  return <Link href="/" className={"brand " + (light ? "brand-light" : "")}><Image src="/images/brand-mark.png" width={40} height={40} alt="" /><span>Red<span className="brand-accent">Relay</span></span></Link>;
}

function Button({ children, href, variant = "primary", className = "", type = "button", ...props }) {
  const classes = "button button-" + variant + " " + className;
  if (href) return <Link href={href} className={classes} {...props}>{children}</Link>;
  return <button type={type} className={classes} {...props}>{children}</button>;
}

function Reveal({ children, className = "", delay = 0 }) {
  const reduced = useReducedMotion();
  return <motion.div className={className} initial={reduced ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

function Nav() {
  const path = usePathname();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const { user, logout, status } = useSession();
  const router = useRouter();
  const links = [["/", "Home"], ["/donation-requests", "Blood requests"], ["/search", "Find donors"], ...(user ? [["/funding","Funding"]] : [])];
  async function signOut() { try { await logout(); setOpen(false); router.push("/"); } catch { setOpen(false); router.push("/dashboard"); } }
  const isActive = href => href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
  return <header className="nav-shell">
    <div className="nav-container">
      <Brand />
      <nav className="desktop-nav" aria-label="Main navigation">
        {links.map(([href, label]) => <Link key={href} href={href} className={isActive(href) ? "nav-active" : ""} aria-current={isActive(href) ? "page" : undefined}>
          {label}
          {isActive(href) && <motion.span className="nav-indicator" layoutId={reduced ? undefined : "primary-nav-indicator"} transition={reduced ? {duration:0} : {type:"spring",stiffness:350,damping:32}} aria-hidden="true" />}
        </Link>)}
      </nav>
      <div className="nav-actions">{user ? <details className="account-menu"><summary><Avatar user={user}/><span>{user.name}</span><ChevronDown size={15}/></summary><div><Link href="/dashboard">Dashboard</Link><Link href="/dashboard/profile">My profile</Link><button onClick={signOut}>Log out</button></div></details> : status === "loading" ? <span className="muted">Checking account...</span> : <><Link className="login-link" href="/login">Log in</Link><Button href="/register">Join as a donor <ArrowRight size={16}/></Button></>}</div>
      <button className="icon-btn mobile-menu" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>{open ? <X /> : <Menu />}</button>
    </div>
    <AnimatePresence>{open && <motion.nav className="mobile-nav" initial={reduced ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? {opacity:1} : { opacity: 0, y: -6 }} aria-label="Mobile navigation">
      {links.map(([href, label]) => <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={isActive(href) ? "mobile-nav-active" : ""} onClick={() => setOpen(false)}>{label}</Link>)}
      {user ? <><Link href="/dashboard" onClick={()=>setOpen(false)}>Dashboard</Link><Button onClick={signOut} variant="outline">Log out</Button></> : <><Link href="/login" onClick={() => setOpen(false)}>Log in</Link><Button href="/register" onClick={() => setOpen(false)}>Join as a donor</Button></>}
    </motion.nav>}</AnimatePresence>
  </header>;
}

function Footer() {
  return <footer className="footer"><div className="container footer-grid"><div><Brand light /><p>Connecting people who need blood with those willing to donate.</p></div><div><h4>Explore</h4><Link href="/">Home</Link><Link href="/donation-requests">Blood requests</Link><Link href="/search">Find donors</Link></div><div><h4>Get involved</h4><Link href="/register">Become a donor</Link><Link href="/login">Your account</Link><Link href="/funding">Support the network</Link></div><div><h4>Need assistance?</h4><p>Contact your treating hospital for urgent medical needs.</p><Link href="/#contact">Contact us <ArrowUpRight size={13} /></Link></div></div><div className="container footer-bottom"><span>© 2026 RedRelay.</span><span>Blood donation network · Bangladesh</span></div></footer>;
}

function Home() {
  const [contactMessage, setContactMessage] = useState("");
  return <main>
    <section className="hero-wrap container">
      <div className="hero">
        <div className="hero-image"><Image src="/images/hospital-hero.webp" alt="Blood donation stations in a hospital, with donors and medical staff" fill priority sizes="(max-width: 800px) 100vw, 65vw" /></div>
        <div className="hero-copy">
          <div className="hero-kicker"><span className="status-dot" /> A blood donation network for Bangladesh</div>
          <h1>Be there when<br className="desktop-break" /> someone needs<br className="desktop-break" /> <span>your blood.</span></h1>
          <p>Find a blood donor near you, respond to a request, or join a community committed to helping others when it matters most.</p>
          <div className="hero-actions"><Button href="/register">Join as a donor <ArrowRight size={18} /></Button><Button variant="outline" href="/search"><Search size={18} /> Search donors</Button></div>
          <div className="hero-foot"><ShieldCheck size={17} /><span>Connect with donors. Coordinate with the hospital.</span></div>
        </div>
        <div className="hero-photo-note"><span className="photo-note-dot" /> Voluntary blood donation</div>
      </div>
    </section>
    <section className="container quick-section">
      <Reveal className="quick-grid">
        <Link href="/search" className="quick-card"><div className="round-icon"><Search size={22} /></div><div><h3>Find a donor</h3><p>Search by blood group and location.</p></div><ArrowUpRight className="quick-arrow" size={20}/></Link>
        <Link href="/donation-requests" className="quick-card"><div className="round-icon"><Droplet size={22} /></div><div><h3>Respond to a request</h3><p>See active blood donation requests.</p></div><ArrowUpRight className="quick-arrow" size={20}/></Link>
        <Link href="/login" className="quick-card"><div className="round-icon"><HeartHandshake size={22} /></div><div><h3>Request blood</h3><p>Create a request for someone in need.</p></div><ArrowUpRight className="quick-arrow" size={20}/></Link>
      </Reveal>
    </section>
    <section className="section container">
      <Reveal className="section-heading"><span className="section-kicker">How RedRelay works</span><h2>Help starts with a connection.</h2><p>Request blood, find a willing donor, and coordinate the donation at the hospital.</p></Reveal>
      <div className="story-grid">
        <Reveal className="story-card"><div className="story-photo"><Image src="/images/donor-checkin.webp" alt="A donor speaking with hospital staff at check-in" fill sizes="(max-width: 750px) 100vw, 42vw"/></div><div className="story-copy"><div className="round-icon"><ClipboardList size={24}/></div><h3>Connect with the right donor.</h3><p>Create a blood request with the recipient&apos;s hospital, blood group and location. Registered donors can view pending requests and respond.</p><Link href="/donation-requests" className="text-link">View blood requests <ArrowRight size={16}/></Link></div></Reveal>
        <Reveal className="story-card" delay={0.08}><div className="story-photo"><Image src="/images/donor-care.webp" alt="A donor reclining at a donation station with a healthcare worker" fill sizes="(max-width: 750px) 100vw, 42vw"/></div><div className="story-copy"><div className="round-icon"><HeartPulse size={24}/></div><h3>Make your donation count.</h3><p>Respond to a request and arrange a visit to the specified hospital. Medical professionals assess whether donation is appropriate.</p><Link href="/register" className="text-link">Join the network <ArrowRight size={16}/></Link></div></Reveal>
      </div>
    </section>
    <section className="section-tint"><div className="container groups-section"><Reveal><span className="section-kicker">Find the right blood group</span><h2>Every blood group matters.</h2><p>Choose a blood group to start your donor search.</p></Reveal><Reveal className="blood-grid">{bloodGroups.map(group => <Link href={"/search?group=" + encodeURIComponent(group)} className="blood-tile" key={group}><Droplet size={20}/><strong>{group}</strong><ArrowRight size={15}/></Link>)}</Reveal></div></section>
    <section className="section container contact-grid" id="contact"><Reveal><span className="section-kicker">Contact us</span><h2>Let’s make it easier to help.</h2><p>Have a question about using RedRelay? Send a message to the platform team.</p><div className="contact-note"><CircleHelp size={22}/><span>For urgent medical needs, contact the treating hospital directly.</span></div></Reveal><Reveal className="form-card"><form onSubmit={e => { e.preventDefault(); setContactMessage("Preview only — message delivery will be enabled with the backend."); }}><div className="form-grid"><Field label="Name" required placeholder="Your name"/><Field label="Email" type="email" required placeholder="you@example.com"/></div><Field label="Message" textarea required placeholder="How can we help?"/><Button type="submit">Send message <Send size={16}/></Button>{contactMessage && <p className="form-hint" role="status">{contactMessage}</p>}</form></Reveal></section>
    <section className="container final-cta"><Reveal className="cta-panel"><div><HeartHandshake size={36}/><h2>One decision can make a difference.</h2><p>Be part of the network when someone needs help.</p></div><Button variant="light" href="/register">Become a donor <ArrowRight size={18}/></Button></Reveal></section>
  </main>;
}

function Field({ label, textarea, options, type = "text", children, ...props }) {
  return <label className="field"><span>{label}{props.required && <small className="required"> *</small>}</span>{textarea ? <textarea rows={4} {...props}/> : options ? <select {...props}><option value="">Select {label.toLowerCase()}</option>{options.map(option => <option key={option} value={option}>{option}</option>)}</select> : <input type={type} {...props}/>} {children}</label>;
}

function LocationFields({ district, setDistrict, required = true, initialUpazila = "" }) {
  return <><Field label="District" name="district" options={Object.keys(locations)} value={district} onChange={e => setDistrict(e.target.value)} required={required}/><Field key={district} label="Upazila" name="upazila" options={locations[district] || []} defaultValue={initialUpazila} disabled={!district} required={required}/></>;
}

function Avatar({user,large=false}) {
  const [failed,setFailed]=useState(false);
  let url;
  try { const candidate=new URL(user?.image); if(candidate.protocol==="https:" && candidate.hostname==="i.ibb.co") url=candidate.href; } catch {}
  return <div className={large?"profile-avatar":"avatar"}>{url && !failed ? <Image src={url} alt="Profile photo" width={large?86:36} height={large?86:36} unoptimized onError={()=>setFailed(true)}/> : <UserRound size={large?40:19}/>}</div>;
}

function Auth({ register }) {
  const [district, setDistrict] = useState("");
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [busy,setBusy]=useState(false);
  const {refresh}=useSession();
  const router=useRouter();
  async function submit(e){
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    const email=String(data.get("email")).trim();
    const password=String(data.get("password"));
    if(register && password!==data.get("confirmPassword")) {setMessage("Passwords do not match.");return;}
    setBusy(true);setMessage("");
    try {
      if(register) {
        const image=await uploadAvatar(data.get("avatar"));
        await postAuth("sign-up/email",{email,password,name:String(data.get("name")).trim(),image,bloodGroup:data.get("bloodGroup"),district:data.get("district"),upazila:data.get("upazila")});
      } else await postAuth("sign-in/email",{email,password});
      const user=await refresh();
      if(!user) {setMessage("Account session could not be confirmed. Please try signing in.");return;}
      const requested=new URLSearchParams(window.location.search).get("next");
      router.replace(requested && /^\/(dashboard(?:\/[^?#]*)?|funding|donation-requests\/[^?#]+)$/.test(requested) && !requested.includes("\\") ? requested : "/dashboard");
    } catch(error){setMessage(error.message || "Could not complete your request.");}
    finally{setBusy(false);}
  }
  return <main className="auth-layout container">
    <div className="auth-art"><Image alt="" src="/images/abstract.webp" fill sizes="(max-width: 850px) 1px, 40vw"/><div className="auth-art-copy"><Brand/><h2>{register ? "Help when it matters." : "Good to see you again."}</h2><p>{register ? "Become part of a community connecting donors with people in need." : "Your next act of kindness begins here."}</p></div></div>
    <div className="auth-form"><Link href="/" className="back-link"><ArrowLeft size={16}/> Back to home</Link><h1>{register ? "Join RedRelay" : "Welcome back"}</h1><p className="muted">{register ? "Create your donor account." : "Sign in to manage requests and your donor profile."}</p>
    <form onSubmit={submit}>
      {register && <Field label="Full name" name="name" required maxLength={100} autoComplete="name" placeholder="Your full name"/>}
      <Field label="Email address" name="email" type="email" required autoComplete="email" placeholder="you@example.com"/>
      {register && <><Field label="Profile photo (JPEG, PNG or WebP)" name="avatar" type="file" accept="image/jpeg,image/png,image/webp" required/><small className="muted">Your profile photo is uploaded to ImgBB and can be displayed on your account.</small><div className="form-grid"><Field label="Blood group" name="bloodGroup" options={bloodGroups} required/><LocationFields district={district} setDistrict={setDistrict}/></div></>}
      <div className="password-field"><Field label="Password" name="password" required type={visible ? "text" : "password"} minLength={8} maxLength={128} autoComplete={register?"new-password":"current-password"} placeholder="Enter your password"/><button type="button" className="password-toggle" aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div>
      {register && <Field label="Confirm password" name="confirmPassword" required type={visible ? "text" : "password"} minLength={8} maxLength={128} autoComplete="new-password" placeholder="Confirm password"/>}
      <Button type="submit" className="full-width" disabled={busy}>{busy?"Please wait...":register ? "Create donor account" : "Log in"} <ArrowRight size={17}/></Button>
      {message && <p className="form-hint" role="alert">{message}</p>}
    </form><p className="auth-switch">{register ? "Already have an account?" : "New to RedRelay?"} <Link href={register ? "/login" : "/register"}>{register ? "Log in" : "Create an account"}</Link></p></div>
  </main>;
}
function PageTitle({ title, description, eyebrow, action }) {
  return <div className="page-title"><div>{eyebrow && <span className="section-kicker">{eyebrow}</span>}<h1>{title}</h1><p>{description}</p></div>{action}</div>;
}
function Empty({ icon: Icon = Search, title, description, children }) {
  return <div className="empty"><div className="empty-icon"><Icon size={32}/></div><h3>{title}</h3><p>{description}</p>{children}</div>;
}
function DonorSearch() {
  const params = useSearchParams();
  const [selectedGroup, setGroup] = useState(null);
  const queryGroup = params.get("group");
  const group = selectedGroup ?? (bloodGroups.includes(queryGroup) ? queryGroup : "");
  const [district, setDistrict] = useState("");
  const [searched, setSearched] = useState(false);

  return <main className="container inner-page"><PageTitle eyebrow="Donor directory" title="Find blood donors" description="Search for potential donors by blood group and location."/><div className="form-card search-panel"><form className="search-form" onSubmit={e => {e.preventDefault();setSearched(true);}}><Field label="Blood group" options={bloodGroups} value={group} onChange={e => setGroup(e.target.value)} required/><LocationFields district={district} setDistrict={setDistrict}/><Button type="submit"><Search size={18}/> Search donors</Button></form></div><div className="result-panel"><Empty icon={Search} title={searched ? "Donor data is not connected yet" : "Start your donor search"} description={searched ? "This is the interface preview. Live matching will be available after server integration." : "Select the blood group, district and upazila above to find matching donors."}/></div></main>;
}
function Requests() {
  return <main className="container inner-page"><PageTitle eyebrow="Blood requests" title="Someone may need your help." description="Explore pending blood donation requests and respond when you can help." action={<Button href="/login"><Plus size={18}/> Create a request</Button>}/><div className="filter-bar"><div className="filter-label"><Filter size={18}/> Pending requests</div><span className="muted">Live data not connected</span></div><div className="result-panel"><Empty icon={Droplet} title="No live requests to display" description="Blood donation requests will appear here when the application is connected to the backend."><Button variant="outline" href="/donation-requests/preview">Preview request details <ArrowRight size={16}/></Button></Empty></div></main>;
}

const donorLinks = [["/dashboard","Overview",LayoutDashboard],["/dashboard/profile","My profile",UserRound],["/dashboard/my-donation-requests","My requests",ClipboardList],["/dashboard/create-donation-request","Create request",Plus]];
const adminLinks = [["/dashboard","Overview",LayoutDashboard],["/dashboard/profile","My profile",UserRound],["/dashboard/all-users","All users",Users],["/dashboard/all-blood-donation-request","All requests",ListChecks]];

function Dashboard() {
  const path = usePathname(); const {user,logout}=useSession(); const router=useRouter(); const role=user.role[0].toUpperCase()+user.role.slice(1);
  const [sideOpen, setSideOpen] = useState(false);
  const links = role === "Donor" ? donorLinks : adminLinks.filter(l => role === "Admin" || l[0] !== "/dashboard/all-users");
  return <div className="dashboard"><aside className={"sidebar " + (sideOpen ? "sidebar-open" : "")}><Brand/><div className="side-caption">Workspace</div><nav>{links.map(([href,label,Icon]) => <Link key={href} href={href} onClick={() => setSideOpen(false)} className={path === href ? "side-active" : ""}><Icon size={19}/>{label}</Link>)}</nav><div className="side-bottom"><Link href="/funding"><Wallet size={19}/> Funding</Link><Link href="/"><ArrowLeft size={19}/> Back to website</Link><button className="sidebar-logout" onClick={async()=>{try{await logout();router.push("/");}catch{router.refresh();}}}><LogOut size={19}/> Log out</button></div></aside><div className="dashboard-main"><header className="dash-top"><div className="dash-breadcrumb"><button className="icon-btn dash-menu" aria-label="Open dashboard menu" onClick={() => setSideOpen(!sideOpen)}><Menu size={22}/></button><span>Dashboard</span><ChevronRight size={15}/><strong>{links.find(l => l[0] === path)?.[1] || "Overview"}</strong></div><div className="role-preview"><span>{role} · {user.status}</span><Avatar user={user}/></div></header><main className="dash-body">
    {!links.some(l=>l[0]===path) ? <Empty icon={ShieldCheck} title="Page unavailable" description="This page is not available for your current role."><Button href="/dashboard">Back to dashboard</Button></Empty> : path === "/dashboard/profile" ? <Profile/> : path.includes("create-donation-request") ? <CreateRequest/> : path.includes("all-users") ? <><PageTitle title="All users" description="Manage donor accounts, user status and roles."/><TablePreview title="User management" headers={["User","Email","Role","Status","Actions"]}/></> : path.includes("donation-requests") || path.includes("all-blood-donation-request") ? <><PageTitle title={path.includes("all-blood") ? "All blood donation requests" : "My donation requests"} description="Track, filter and manage requests." action={role === "Donor" ? <Button href="/dashboard/create-donation-request"><Plus size={17}/> New request</Button> : null}/><RequestTable/></> : <DashboardOverview role={role}/>}
  </main></div></div>;
}
function DashboardOverview({role}) {
  const {user}=useSession();
  return <><PageTitle eyebrow={role + " dashboard"} title={"Welcome, "+user.name} description="Manage blood donation activity from your workspace." action={role === "Donor" ? <Button href="/dashboard/create-donation-request"><Plus size={18}/> Create request</Button> : null}/>{role === "Donor" ? <div className="dash-welcome"><div><HeartHandshake size={38}/><h2>Help someone find the blood they need.</h2><p>Create a request or explore pending requests in the network.</p><Button variant="light" href="/donation-requests">Explore requests <ArrowRight size={16}/></Button></div><div className="dash-welcome-art"><Droplet size={104}/></div></div> : <div className="stat-grid">{[[Users,"Total donors"],[Wallet,"Total funding"],[Droplet,"Blood requests"]].map(([Icon,label]) => <div className="stat-card" key={label}><div className="round-icon"><Icon size={22}/></div><span>{label}</span><strong>—</strong><small>Awaiting live data</small></div>)}</div>}<div className="dash-section"><h2>{role === "Donor" ? "Recent activity" : "Donation activity"}</h2><div className="panel"><Empty icon={role === "Donor" ? ClipboardList : ChartNoAxesCombined} title="No live activity yet" description="The dashboard is currently in design preview. Real data and permissions will be connected to the backend."/></div></div></>;
}
function TablePreview({title,headers,filter}) {
  return <section className="panel"><div className="panel-head"><h2>{title}</h2>{filter}</div><div className="table-scroll"><table><thead><tr>{headers.map(h => <th key={h}>{h}</th>)}</tr></thead></table></div><Empty icon={ClipboardList} title="No live records" description="Records will appear after server integration."/></section>;
}
function RequestTable() {
  const [status,setStatus] = useState("");
  return <TablePreview title="Donation requests" filter={<select className="filter-select" value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option><option>Pending</option><option>In progress</option><option>Done</option><option>Canceled</option></select>} headers={["Recipient","Location","Blood group","Donation date","Time","Status","Actions"]}/>;
}
function Profile() {
  const {user,refresh}=useSession();
  const [edit,setEdit]=useState(false);
  const [message,setMessage]=useState("");
  const [district,setDistrict]=useState(user.district || "");
  const [busy,setBusy]=useState(false);
  async function save(e){
    e.preventDefault();setBusy(true);setMessage("");
    const data=new FormData(e.currentTarget);
    try {
      const fields={name:String(data.get("name")).trim(),bloodGroup:data.get("bloodGroup"),district:data.get("district"),upazila:data.get("upazila")};
      if(data.get("avatar")?.size) fields.image=await uploadAvatar(data.get("avatar"));
      await postAuth("update-user",fields);
      await refresh();
      setEdit(false);setMessage("Your profile has been updated.");
    }catch(error){setMessage(error.message || "Profile could not be saved.");}
    finally{setBusy(false);}
  }
  return <><PageTitle title="My profile" description="Review and update your donor information." action={<Button variant="outline" disabled={busy} onClick={()=>{setDistrict(user.district||"");setEdit(!edit);setMessage("");}}>{edit?"Cancel":"Edit profile"}</Button>}/><div className="form-card profile-card"><Avatar key={user.image} user={user} large/><form key={String(edit)+user.id+user.name+user.district+user.upazila+user.bloodGroup} onSubmit={save}><fieldset disabled={!edit || busy}><div className="form-grid"><Field label="Full name" name="name" defaultValue={user.name} required maxLength={100}/><Field label="Email address" type="email" value={user.email} disabled readOnly/><Field label="Blood group" name="bloodGroup" options={bloodGroups} defaultValue={user.bloodGroup} required/><LocationFields district={district} setDistrict={setDistrict} initialUpazila={district===user.district?user.upazila:""}/>{edit && <Field label="Profile photo" name="avatar" type="file" accept="image/jpeg,image/png,image/webp"/>}</div>{edit && <Button type="submit" disabled={busy}>{busy?"Saving...":"Save changes"} <CheckCircle2 size={16}/></Button>}</fieldset>{message && <p role="status" className="form-hint">{message}</p>}</form></div></>;
}function CreateRequest() {
  const [district,setDistrict] = useState(""); const [message,setMessage] = useState("");
  return <><PageTitle title="Create a new blood request" description="Provide the recipient’s location, hospital and donation details."/><div className="form-card"><form onSubmit={e=>{e.preventDefault();setMessage("Design preview — request has not been submitted.");}}><div className="form-grid"><Field label="Requester name" disabled placeholder="From your account"/><Field label="Requester email" disabled placeholder="From your account"/><Field label="Recipient name" required/><Field label="Blood group" options={bloodGroups} required/><LocationFields district={district} setDistrict={setDistrict}/><Field label="Hospital name" required/><Field label="Full address" required/><Field label="Donation date" type="date" required/><Field label="Donation time" type="time" required/></div><Field label="Request message" textarea required placeholder="Describe why blood is needed"/><Button type="submit">Create donation request <ArrowRight size={17}/></Button>{message && <p role="status" className="form-hint">{message}</p>}</form></div></>;
}
function Funding() {
  const [open,setOpen] = useState(false);
  return <main className="container inner-page"><PageTitle eyebrow="Funding" title="Support RedRelay" description="Contribute to the network and view the funding history." action={<Button onClick={() => setOpen(true)}><HandHeart size={19}/> Give fund</Button>}/><TablePreview title="Funding history" headers={["Contributor","Amount","Date"]}/><AnimatePresence>{open && <motion.div className="modal-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><motion.div className="modal" role="dialog" aria-modal="true" aria-label="Give fund" initial={{scale:.97,y:12}} animate={{scale:1,y:0}} exit={{scale:.97,y:12}}><button className="icon-btn modal-close" onClick={()=>setOpen(false)} aria-label="Close"><X/></button><div className="round-icon"><Wallet/></div><h2>Give fund</h2><p className="muted">Payment will be enabled after SSLCOMMERZ sandbox integration. No money will be collected in this preview.</p><Field label="Amount (BDT)" type="number" min="1" placeholder="500"/><Button variant="outline" className="full-width" onClick={()=>setOpen(false)}>Close</Button></motion.div></motion.div>}</AnimatePresence></main>;
}
function NotFound() {return <main className="container inner-page"><Empty icon={CircleHelp} title="Page not found" description="This page is not part of the current preview."><Button href="/">Go home</Button></Empty></main>;}

export default function RedRelay() {
  const path = usePathname();
  const reduced = useReducedMotion();
  const dashboard = path.startsWith("/dashboard");
  const {status,error,refresh}=useSession(); const router=useRouter();
  const privatePage=dashboard || path==="/funding";
  useEffect(()=>{if(privatePage && status==="anonymous") router.replace("/login?next="+encodeURIComponent(path));},[privatePage,status,router,path]);
  const auth = path === "/login" || path === "/register";
  let page = path === "/" ? <Home/> : auth ? <Auth key={path} register={path === "/register"}/> : path === "/search" ? <Suspense fallback={<main className="container inner-page"><p role="status">Loading donor search…</p></main>}><DonorSearch/></Suspense> : path === "/donation-requests" ? <Requests/> : path === "/donation-requests/preview" ? <RequestDetailsPreview/> : path === "/funding" ? <Funding/> : <NotFound/>;
  if(privatePage && status!=="authenticated") return <main className="container inner-page">{status==="error"?<Empty title="Connection unavailable" description={error}><Button onClick={refresh}>Try again</Button></Empty>:<p role="status">Checking your account...</p>}</main>;
  if (dashboard) return <Dashboard/>;
  return <><Nav/><motion.div key={path} className="route-content" initial={reduced ? false : {opacity:0,y:7}} animate={{opacity:1,y:0}} transition={{duration:.26,ease:"easeOut"}}>{page}</motion.div>{!auth && <><Footer/><ChatPreview/></>}</>;
}
