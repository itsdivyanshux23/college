import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, Award, Bell, BriefcaseBusiness, CalendarDays,
  Check, ChevronDown, CircleHelp, Code2, Download, FileBadge, Filter, GraduationCap,
  LayoutDashboard, LogOut, Menu, Plus, Search, Send, ShieldCheck, Sparkles, Target,
  Trash2, TrendingUp, Users, X, Zap
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import jsPDF from "jspdf";
import { api } from "./api";
import type { Application, Certificate, Interview, MatchResult, Project, Skill, User } from "./types";

type Tab = "overview" | "applications" | "interviews" | "skills" | "certificates" | "projects" | "matcher";
type Entity = "applications" | "skills" | "certificates" | "interviews" | "projects";
const navigation: { id: Tab; label: string; icon: typeof LayoutDashboard; group: string }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, group: "Workspace" },
  { id: "applications", label: "Applications", icon: BriefcaseBusiness, group: "Workspace" },
  { id: "interviews", label: "Interviews", icon: CalendarDays, group: "Workspace" },
  { id: "skills", label: "Skills", icon: Zap, group: "Career profile" },
  { id: "certificates", label: "Certificates", icon: Award, group: "Career profile" },
  { id: "projects", label: "Projects", icon: Code2, group: "Career profile" },
  { id: "matcher", label: "Job matcher", icon: Target, group: "Tools" },
];
const colors: Record<string, string> = { Applied: "#818cf8", "In Review": "#38bdf8", Interview: "#c084fc", Offered: "#34d399", Rejected: "#fb7185", Withdrawn: "#64748b" };
const forms: Record<Entity, { title: string; fields: { name: string; label: string; type?: string; required?: boolean; placeholder?: string }[] }> = {
  applications: { title: "New application", fields: [
    { name: "company", label: "Company", required: true, placeholder: "e.g. Microsoft" },
    { name: "role", label: "Role", required: true, placeholder: "Software Engineering Intern" },
    { name: "location", label: "Location", placeholder: "Remote / Mumbai" },
    { name: "status", label: "Status", type: "status" },
    { name: "applied_on", label: "Applied on", type: "date" },
    { name: "job_url", label: "Job link", placeholder: "https://" },
    { name: "notes", label: "Notes", type: "textarea" },
  ] },
  skills: { title: "Add a skill", fields: [
    { name: "name", label: "Skill name", required: true, placeholder: "Python" },
    { name: "category", label: "Category", placeholder: "Technical / Soft skill" },
    { name: "proficiency", label: "Proficiency (1–5)", type: "number" },
  ] },
  certificates: { title: "Add a certificate", fields: [
    { name: "title", label: "Certificate title", required: true },
    { name: "issuer", label: "Issuer" },
    { name: "issued_on", label: "Issue date", type: "date" },
    { name: "credential_url", label: "Credential URL", placeholder: "https://" },
  ] },
  interviews: { title: "Schedule an interview", fields: [
    { name: "company", label: "Company", required: true },
    { name: "role", label: "Role", required: true },
    { name: "scheduled_at", label: "Date & time", type: "datetime-local", required: true },
    { name: "mode", label: "Format", type: "mode" },
    { name: "notes", label: "Preparation notes", type: "textarea" },
  ] },
  projects: { title: "Add a project", fields: [
    { name: "name", label: "Project name", required: true },
    { name: "description", label: "Description", type: "textarea" },
    { name: "tech_stack", label: "Tech stack (comma separated)", placeholder: "React, Python, SQLite" },
    { name: "github_url", label: "GitHub URL", placeholder: "https://" },
    { name: "live_url", label: "Live demo URL", placeholder: "https://" },
  ] },
};

const formatDate = (value?: string | null) => {
  if (!value) return "Not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};
const initials = (name: string) => name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase();
const errorText = (error: unknown) => error instanceof Error ? error.message : "Something went wrong";

function AuthScreen({ onAuth }: { onAuth: (mode: "login" | "register", values: Record<string, string>) => Promise<void> }) {
  const [mode, setMode] = useState<"login" | "register">("register");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, string>;
    try { await onAuth(mode, values); } catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  }
  return <main className="auth-shell">
    <section className="auth-visual">
      <Brand/>
      <div className="auth-copy">
        <div className="eyebrow"><Sparkles size={14}/> YOUR CAREER, IN CONTROL</div>
        <h1>Turn your next<br/><span>opportunity</span> into a plan.</h1>
        <p>One focused workspace for every application, skill, interview and project that moves your career forward.</p>
        <div className="auth-proof"><div className="proof-icon"><ShieldCheck size={18}/></div><div><b>Private by account</b><small>Your records are scoped to your own login.</small></div></div>
      </div>
      <div className="auth-orbit orbit-one"/><div className="auth-orbit orbit-two"/>
      <div className="auth-bottom">CAREER DEVELOPMENT WORKSPACE <span>•</span> 01 / 07</div>
    </section>
    <section className="auth-panel"><form className="auth-card" onSubmit={submit}>
      <div className="mobile-brand"><Brand/></div><span className="eyebrow muted">GET STARTED</span>
      <h2>{mode === "register" ? "Build your career hub" : "Welcome back"}</h2>
      <p className="muted">{mode === "register" ? "Create your space. Your next step starts here." : "Sign in to pick up where you left off."}</p>
      {mode === "register" && <label>Full name<input name="name" autoComplete="name" placeholder="Your name" minLength={2} required/></label>}
      <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required/></label>
      <label>Password<input name="password" type="password" autoComplete={mode === "register" ? "new-password" : "current-password"} placeholder="At least 8 characters" minLength={8} required/></label>
      {error && <div className="error-box">{error}</div>}
      <button className="btn btn-primary btn-full" disabled={busy}>{busy ? "Please wait…" : mode === "register" ? "Create account" : "Sign in"} <ArrowUpRight size={16}/></button>
      <div className="auth-switch">{mode === "register" ? "Already have an account?" : "New to Campus Hub?"} <button type="button" onClick={() => { setMode(mode === "register" ? "login" : "register"); setError(""); }}>{mode === "register" ? "Sign in" : "Create account"}</button></div>
      <div className="auth-legal">By continuing, you agree to use this workspace responsibly.</div>
    </form></section>
  </main>;
}

function Brand() {
  return <div className="brand"><span className="brand-mark"><GraduationCap size={20}/></span><span>campus<span className="brand-accent">hub</span></span></div>;
}

function CreateModal({ entity, onClose, onCreate }: { entity: Entity; onClose: () => void; onCreate: (data: Record<string, unknown>) => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string, unknown>;
    for (const key of ["applied_on", "issued_on"]) if (values[key] === "") values[key] = null;
    if (entity === "skills") values.proficiency = Number(values.proficiency || 3);
    if (entity === "projects") values.tech_stack = String(values.tech_stack || "").split(",").map(value => value.trim()).filter(Boolean);
    try { await onCreate(values); onClose(); } catch (err) { setError(errorText(err)); } finally { setBusy(false); }
  }
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <form className="modal-card" onSubmit={submit}>
      <div className="modal-head"><div><span className="eyebrow muted">CAREER RECORD</span><h3>{forms[entity].title}</h3></div><button type="button" className="icon-btn" onClick={onClose}><X size={18}/></button></div>
      <div className="form-grid">{forms[entity].fields.map(field => <label key={field.name} className={field.type === "textarea" ? "span-two" : ""}>{field.label}
        {field.type === "textarea" ? <textarea name={field.name} placeholder={field.placeholder} rows={3}/> :
          field.type === "status" || field.type === "mode" ? <select name={field.name} defaultValue={field.type === "status" ? "Applied" : "Online"}>{(field.type === "status" ? ["Applied", "In Review", "Interview", "Offered", "Rejected", "Withdrawn"] : ["Online", "On-site", "Hybrid"]).map(value => <option key={value}>{value}</option>)}</select> :
          <input name={field.name} type={field.type || "text"} placeholder={field.placeholder} required={field.required} min={field.type === "number" ? 1 : undefined} max={field.type === "number" ? 5 : undefined} defaultValue={field.name === "proficiency" ? "3" : undefined}/>}
      </label>)}</div>
      {error && <div className="error-box">{error}</div>}
      <div className="modal-actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button disabled={busy} className="btn btn-primary">{busy ? "Saving…" : "Save record"} <Check size={15}/></button></div>
    </form>
  </div>;
}

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("cch_token"));
  const [user, setUser] = useState<User | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [mobileNav, setMobileNav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<Entity | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [jobDescription, setJobDescription] = useState("");
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [matching, setMatching] = useState(false);

  const refresh = useCallback(async (auth: string) => {
    const [a, s, c, i, p] = await Promise.all([
      api<Application[]>("/applications", auth), api<Skill[]>("/skills", auth),
      api<Certificate[]>("/certificates", auth), api<Interview[]>("/interviews", auth),
      api<Project[]>("/projects", auth),
    ]);
    setApplications(a); setSkills(s); setCertificates(c); setInterviews(i); setProjects(p);
  }, []);

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    let active = true;
    (async () => {
      try {
        const current = await api<User>("/auth/me", token);
        if (!active) return;
        setUser(current); await refresh(token);
      } catch {
        localStorage.removeItem("cch_token"); setToken(null); setUser(null);
      } finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [token, refresh]);

  async function authenticate(mode: "login" | "register", values: Record<string, string>) {
    const response = await api<{ access_token: string; user: User }>(`/auth/${mode}`, undefined, { method: "POST", body: JSON.stringify(values) });
    localStorage.setItem("cch_token", response.access_token); setUser(response.user); setToken(response.access_token);
  }
  function logout() {
    localStorage.removeItem("cch_token"); setToken(null); setUser(null);
    setApplications([]); setSkills([]); setCertificates([]); setInterviews([]); setProjects([]);
  }
  async function createRecord(entity: Entity, data: Record<string, unknown>) {
    if (!token) return;
    await api(`/${entity}`, token, { method: "POST", body: JSON.stringify(data) });
    await refresh(token); setNotice("Record saved successfully.");
  }
  async function deleteRecord(entity: Entity, id: number) {
    if (!token || !window.confirm("Delete this record? This cannot be undone.")) return;
    try { await api(`/${entity}/${id}`, token, { method: "DELETE" }); await refresh(token); setNotice("Record removed."); }
    catch (error) { setNotice(errorText(error)); }
  }
  async function updateStatus(item: Application, status: string) {
    if (!token) return;
    try { await api(`/applications/${item.id}`, token, { method: "PATCH", body: JSON.stringify({ status }) }); await refresh(token); }
    catch (error) { setNotice(errorText(error)); }
  }
  async function runMatcher() {
    if (!token || jobDescription.trim().length < 20) { setNotice("Paste a job description with at least 20 characters."); return; }
    setMatching(true); setMatchResult(null);
    try { setMatchResult(await api<MatchResult>("/match", token, { method: "POST", body: JSON.stringify({ job_description: jobDescription }) })); }
    catch (error) { setNotice(errorText(error)); } finally { setMatching(false); }
  }
  function exportReport() {
    const doc = new jsPDF();
    const lines = [
      "CAMPUS CAREER HUB — CAREER REPORT", "", `Name: ${user?.name || "Student"}`,
      `Generated: ${new Date().toLocaleDateString()}`, "", "APPLICATIONS",
      ...applications.map(item => `• ${item.company} — ${item.role} [${item.status}]`),
      "", "SKILLS", ...skills.map(item => `• ${item.name} — ${item.category} — ${item.proficiency}/5`),
      "", "CERTIFICATES", ...certificates.map(item => `• ${item.title} — ${item.issuer}`),
      "", "PROJECTS", ...projects.map(item => `• ${item.name} — ${item.tech_stack.join(", ")}`),
      "", "INTERVIEWS", ...interviews.map(item => `• ${item.company} — ${item.role} — ${formatDate(item.scheduled_at)}`),
    ];
    let y = 18;
    for (const line of lines) {
      const wrapped = doc.splitTextToSize(line, 180);
      if (y + wrapped.length * 7 > 280) { doc.addPage(); y = 18; }
      doc.text(wrapped, 15, y); y += wrapped.length * 7;
    }
    doc.save("campus-career-report.pdf");
  }

  const stats = useMemo(() => {
    const active = applications.filter(item => !["Rejected", "Withdrawn"].includes(item.status)).length;
    const advanced = applications.filter(item => ["Interview", "Offered"].includes(item.status)).length;
    return { total: applications.length, active, advanced, response: applications.length ? Math.round(advanced / applications.length * 100) : 0 };
  }, [applications]);
  const filteredApps = useMemo(() => applications.filter(item => `${item.company} ${item.role} ${item.status}`.toLowerCase().includes(search.toLowerCase())), [applications, search]);
  const statusData = useMemo(() => ["Applied", "In Review", "Interview", "Offered", "Rejected", "Withdrawn"].map(name => ({ name, value: applications.filter(item => item.status === name).length })).filter(item => item.value), [applications]);
  const activityData = useMemo(() => Array.from({ length: 6 }, (_, index) => {
    const date = new Date(); date.setMonth(date.getMonth() - (5 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return { month: date.toLocaleDateString("en-IN", { month: "short" }), count: applications.filter(item => (item.applied_on || "").startsWith(key)).length };
  }), [applications]);
  const upcoming = useMemo(() => interviews.filter(item => new Date(item.scheduled_at).getTime() >= Date.now() && item.status !== "Completed").sort((a, b) => +new Date(a.scheduled_at) - +new Date(b.scheduled_at)).slice(0, 3), [interviews]);

  if (loading) return <div className="loading-screen"><div className="loader"/><span>Loading your workspace…</span></div>;
  if (!token || !user) return <AuthScreen onAuth={authenticate}/>;

  const titles: Record<Tab, string> = { overview: "Overview", applications: "Applications", interviews: "Interview schedule", skills: "Skills & strengths", certificates: "Certificates", projects: "Project portfolio", matcher: "Job description matcher" };
  const subtitles: Record<Tab, string> = { overview: "A clear view of your career momentum.", applications: "Keep every opportunity organised, from applied to offer.", interviews: "Prepare well and stay ahead of every conversation.", skills: "Track the capabilities you're building.", certificates: "Keep your learning proof in one place.", projects: "Show the work behind your skills.", matcher: "Compare a role with your current skill set." };
  const addEntity = tab === "projects" ? "projects" : tab === "matcher" || tab === "overview" ? null : tab as Entity;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="brand"><span className="brand-mark"><GraduationCap size={20}/></span><span>campus<span className="brand-accent">hub</span></span><button className="mobile-close icon-btn" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-chip"><div className="workspace-avatar"><GraduationCap size={15}/></div><div><b>My workspace</b><small>Personal career space</small></div><ChevronDown size={14}/></div>
      {["Workspace", "Career profile", "Tools"].map(group => <div className="nav-group" key={group}><div className="nav-label">{group}</div>{navigation.filter(item => item.group === group).map(item => {
        const Icon = item.icon;
        return <button key={item.id} className={`nav-item ${tab === item.id ? "active" : ""}`} onClick={() => { setTab(item.id); setMobileNav(false); setNotice(""); }}>
          <Icon size={17}/><span>{item.label}</span>{item.id === "applications" && stats.active > 0 && <em>{stats.active}</em>}
        </button>;
      })}</div>)}
      <div className="sidebar-bottom">
        <div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={16}/></div><b>Small steps add up.</b><p>Keep your profile current and your next move visible.</p><div className="upgrade-progress"><span style={{ width: `${Math.min(100, (skills.length + projects.length + certificates.length) * 8)}%` }}/></div><small>{skills.length + projects.length + certificates.length} profile items added</small></div>
        <button className="nav-item" onClick={exportReport}><Download size={17}/><span>Export career report</span></button>
        <div className="profile-row"><div className="avatar">{initials(user.name)}</div><div className="profile-info"><b>{user.name}</b><small>{user.email}</small></div><button className="icon-btn" title="Sign out" onClick={logout}><LogOut size={16}/></button></div>
      </div>
    </aside>
    {mobileNav && <div className="mobile-scrim" onClick={() => setMobileNav(false)}/>}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-btn" onClick={() => setMobileNav(true)}><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> <b>{titles[tab]}</b></div><div className="top-actions"><div className="date-pill"><CalendarDays size={15}/>{new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</div><button className="icon-btn notification-btn" title="Notifications"><Bell size={17}/><i/></button><div className="avatar avatar-small">{initials(user.name)}</div></div></header>
      <div className="page-content">
        <div className="page-heading"><div><div className="eyebrow muted">CAREER WORKSPACE <span>•</span> {new Date().getFullYear()}</div><h1>{tab === "overview" ? `Welcome back, ${user.name.split(" ")[0]}.` : titles[tab]}</h1><p>{subtitles[tab]}</p></div><div className="heading-actions">{tab === "overview" ? <button className="btn btn-ghost" onClick={exportReport}><Download size={16}/> Export report</button> : addEntity ? <button className="btn btn-primary" onClick={() => setModal(addEntity)}><Plus size={17}/> Add {addEntity === "applications" ? "application" : addEntity === "projects" ? "project" : addEntity.slice(0, -1)}</button> : null}</div></div>
        {notice && <button className="notice" onClick={() => setNotice("")}>{notice}<X size={14}/></button>}

        {tab === "overview" && <>
          <section className="welcome-banner"><div className="banner-glow"/><div className="banner-content"><div className="banner-kicker"><span className="live-dot"/> YOUR NEXT MOVE STARTS HERE</div><h2>Progress is built<br/>one <span>application</span> at a time.</h2><p>Track the work you're putting in. Celebrate the steps forward.</p><button className="btn btn-light" onClick={() => setTab("applications")}>View applications <ArrowUpRight size={16}/></button></div><div className="banner-art"><div className="art-ring ring-a"/><div className="art-ring ring-b"/><div className="art-core"><Target size={42}/></div><div className="float-chip chip-top"><TrendingUp size={15}/> Keep moving</div><div className="float-chip chip-bottom"><Check size={15}/> Built for your growth</div></div></section>
          <section className="stats-grid">
            <Stat label="Total applications" value={stats.total} icon={Send} note="Opportunities tracked" tone="violet"/>
            <Stat label="Active pipeline" value={stats.active} icon={Activity} note="Still in progress" tone="blue"/>
            <Stat label="Interview stage" value={stats.advanced} icon={Users} note="Interview or offer" tone="purple"/>
            <Stat label="Response rate" value={`${stats.response}%`} icon={TrendingUp} note="Interview / offer stages" tone="green"/>
          </section>
          <section className="dashboard-grid">
            <div className="panel chart-panel"><PanelHead title="Application activity" subtitle="Your last six months"><span className="panel-tag"><span className="legend-dot"/> Applications</span></PanelHead><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={activityData} barSize={25}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#202a3d"/><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#8994a9", fontSize: 12 }}/><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#8994a9", fontSize: 12 }}/><Tooltip contentStyle={{ background: "#111a2d", border: "1px solid #29344c", borderRadius: 12, color: "#f2f5ff" }}/><Bar dataKey="count" name="Applications" fill="#8b83ff" radius={[7, 7, 2, 2]}/></BarChart></ResponsiveContainer></div></div>
            <div className="panel pipeline-panel"><PanelHead title="Pipeline breakdown" subtitle="Where things stand"><span className="panel-icon"><Filter size={16}/></span></PanelHead>{statusData.length ? <><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statusData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={4} stroke="none">{statusData.map(item => <Cell key={item.name} fill={colors[item.name] || "#64748b"}/>)}</Pie><Tooltip contentStyle={{ background: "#111a2d", border: "1px solid #29344c", borderRadius: 12, color: "#f2f5ff" }}/></PieChart></ResponsiveContainer><div className="donut-center"><b>{stats.total}</b><small>Total</small></div></div><div className="legend-list">{statusData.map(item => <div key={item.name}><span><i style={{ background: colors[item.name] }}/>{item.name}</span><b>{item.value}</b></div>)}</div></> : <EmptyInline text="Add an application to see your pipeline."/ >}</div>
          </section>
          <section className="bottom-grid"><div className="panel table-panel"><PanelHead title="Recent applications" subtitle="Your latest career moves"><button className="text-btn" onClick={() => setTab("applications")}>View all <ArrowUpRight size={14}/></button></PanelHead>{applications.length ? <div className="mini-table">{applications.slice(0, 5).map(item => <ApplicationRow key={item.id} item={item}/>)}</div> : <EmptyState icon={BriefcaseBusiness} title="Your pipeline starts here" text="Add your first internship or job application to see it here." action="Add application" onAction={() => setModal("applications")}/>}</div>
            <div className="panel upcoming-panel"><PanelHead title="Upcoming interviews" subtitle="Be ready for what's next"><button className="text-btn" onClick={() => setTab("interviews")}>All events <ArrowUpRight size={14}/></button></PanelHead>{upcoming.length ? upcoming.map(item => <div className="upcoming-item" key={item.id}><CalendarTile date={item.scheduled_at}/><div className="upcoming-copy"><b>{item.company}</b><span>{item.role}</span><small>{new Date(item.scheduled_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · {item.mode}</small></div><span className="event-dot"/></div>) : <EmptyInline text="No upcoming interviews scheduled." action="Add interview" onAction={() => setModal("interviews")}/>}</div>
          </section>
        </>}

        {tab === "applications" && <section className="panel full-panel"><div className="toolbar"><div className="search-box"><Search size={16}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search company, role or status…"/></div><span className="muted small">{filteredApps.length} records</span></div>{filteredApps.length ? <div className="data-table"><div className="table-header"><span>COMPANY & ROLE</span><span>DATE APPLIED</span><span>STATUS</span><span>LOCATION</span><span/></div>{filteredApps.map(item => <div className="table-row" key={item.id}><div className="company-cell"><div className="company-logo">{item.company.slice(0, 1).toUpperCase()}</div><div><b>{item.company}</b><small>{item.role}</small></div></div><span className="muted">{formatDate(item.applied_on)}</span><select className={`status-select status-${item.status.toLowerCase().replace(" ", "-")}`} value={item.status} onChange={event => updateStatus(item, event.target.value)}>{["Applied", "In Review", "Interview", "Offered", "Rejected", "Withdrawn"].map(value => <option key={value}>{value}</option>)}</select><span className="muted">{item.location || "—"}</span><button className="icon-btn danger-hover" onClick={() => deleteRecord("applications", item.id)} title="Delete application"><Trash2 size={16}/></button></div>)}</div> : <EmptyState icon={BriefcaseBusiness} title={search ? "No matching applications" : "No applications yet"} text={search ? "Try another search term." : "Capture every opportunity in one place and keep your pipeline moving."} action={search ? undefined : "Add application"} onAction={() => setModal("applications")}/>}</section>}

        {tab === "skills" && <section className="skills-layout"><div className="panel skill-panel"><PanelHead title="Your skill set" subtitle={`${skills.length} skills in your profile`}><span className="panel-icon"><Zap size={16}/></span></PanelHead>{skills.length ? <div className="skill-list">{skills.map(skill => <div className="skill-item" key={skill.id}><div className="skill-title"><div><b>{skill.name}</b><small>{skill.category}</small></div><div className="skill-level">{skill.proficiency}/5 <button className="icon-btn danger-hover" onClick={() => deleteRecord("skills", skill.id)}><Trash2 size={14}/></button></div></div><div className="skill-track"><span style={{ width: `${skill.proficiency * 20}%` }}/></div></div>)}</div> : <EmptyState icon={Zap} title="Map your strengths" text="Add the skills you can demonstrate. The job matcher will use this list." action="Add first skill" onAction={() => setModal("skills")}/>}</div>
          <div className="panel tip-panel"><div className="tip-icon"><Sparkles size={19}/></div><h3>Make skills count</h3><p>Keep proficiency honest. Interviewers may ask you to demonstrate anything listed on your resume.</p><div className="tip-divider"/><div className="tip-stat"><b>{skills.filter(item => item.proficiency >= 4).length}</b><span>Skills rated 4 or 5</span></div><div className="tip-stat"><b>{new Set(skills.map(item => item.category)).size}</b><span>Skill categories</span></div><button className="btn btn-secondary btn-full" onClick={() => setTab("matcher")}>Check a job match <ArrowUpRight size={15}/></button></div></section>}

        {tab === "certificates" && <section className="panel full-panel">{certificates.length ? <div className="certificate-grid">{certificates.map(item => <div className="certificate-card" key={item.id}><div className="certificate-icon"><FileBadge size={21}/></div><button className="icon-btn danger-hover" onClick={() => deleteRecord("certificates", item.id)}><Trash2 size={15}/></button><h3>{item.title}</h3><p>{item.issuer || "Issuer not added"}</p><small>Issued {formatDate(item.issued_on)}</small>{item.credential_url && <a href={item.credential_url} target="_blank" rel="noreferrer">View credential <ArrowUpRight size={13}/></a>}</div>)}</div> : <EmptyState icon={Award} title="Show what you've learned" text="Add certificates, course completions and credentials that support your skills." action="Add certificate" onAction={() => setModal("certificates")}/>}</section>}

        {tab === "interviews" && <section className="panel full-panel">{interviews.length ? <div className="interview-list">{[...interviews].sort((a, b) => +new Date(a.scheduled_at) - +new Date(b.scheduled_at)).map(item => <div className="interview-card" key={item.id}><CalendarTile date={item.scheduled_at} large/><div className="interview-info"><h3>{item.company}</h3><p>{item.role}</p><div className="interview-meta"><span><CalendarDays size={14}/>{new Date(item.scheduled_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</span><span><Users size={14}/>{item.mode}</span></div>{item.notes && <small className="interview-note">{item.notes}</small>}</div><div className="interview-actions"><span className={`pill ${item.status === "Completed" ? "pill-done" : "pill-active"}`}>{item.status}</span><button className="icon-btn danger-hover" onClick={() => deleteRecord("interviews", item.id)}><Trash2 size={16}/></button></div></div>)}</div> : <EmptyState icon={CalendarDays} title="Make room for the next opportunity" text="Schedule interviews and keep preparation notes close." action="Schedule interview" onAction={() => setModal("interviews")}/>}</section>}

        {tab === "projects" && <section className="project-grid">{projects.length ? projects.map(project => <div className="panel project-card" key={project.id}><div className="project-top"><div className="project-icon"><Code2 size={19}/></div><button className="icon-btn danger-hover" onClick={() => deleteRecord("projects", project.id)}><Trash2 size={15}/></button></div><h3>{project.name}</h3><p>{project.description || "Add a short description to explain the problem this project solves."}</p><div className="tech-chips">{project.tech_stack.map(tag => <span key={tag}>{tag}</span>)}</div><div className="project-links">{project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14}/></a>}{project.live_url && <a href={project.live_url} target="_blank" rel="noreferrer">Live demo <ArrowUpRight size={14}/></a>}</div></div>) : <div className="panel project-empty"><EmptyState icon={Code2} title="Your work deserves a home" text="Add projects with a clear summary, tech stack and links. Quality beats quantity." action="Add your first project" onAction={() => setModal("projects")}/></div>}</section>}

        {tab === "matcher" && <section className="matcher-layout"><div className="panel matcher-input"><PanelHead title="Paste a job description" subtitle="Compare it with the skills saved in your profile."><span className="panel-icon"><Target size={17}/></span></PanelHead><textarea className="job-textarea" value={jobDescription} onChange={event => setJobDescription(event.target.value)} placeholder={"Paste the role requirements here…\n\nExample: We need a developer with Python, SQL, React and Git experience. Strong communication and problem-solving skills are a plus."}/><div className="matcher-footer"><span>{jobDescription.length.toLocaleString()} / 12,000 characters · {skills.length} skills in your profile</span><button className="btn btn-primary" disabled={matching || jobDescription.trim().length < 20} onClick={runMatcher}>{matching ? "Analysing…" : "Analyse match"} <Zap size={16}/></button></div>{!skills.length && <div className="inline-tip"><CircleHelp size={15}/> Add skills first for a useful comparison. <button onClick={() => setTab("skills")}>Go to skills</button></div>}</div>
          <div className="panel match-result">{matchResult ? <><div className="match-score"><div className="score-ring" style={{ background: `conic-gradient(#8b83ff ${matchResult.score * 3.6}deg, #29334a 0deg)` }}><div><b>{matchResult.score}%</b><small>skill overlap</small></div></div><div><span className="eyebrow muted">YOUR MATCH SNAPSHOT</span><h3>{matchResult.message}</h3><p>This is a keyword comparison, not a hiring prediction.</p></div></div><div className="match-columns"><div><h4><Check size={15}/> Matching skills <b>{matchResult.matched.length}</b></h4>{matchResult.matched.length ? matchResult.matched.map(value => <span className="match-chip good" key={value}>{value}</span>) : <p className="muted small">No saved skills matched yet.</p>}</div><div><h4><ArrowDownRight size={15}/> Skills to build <b>{matchResult.missing.length}</b></h4>{matchResult.missing.length ? matchResult.missing.map(value => <span className="match-chip missing" key={value}>{value}</span>) : <p className="muted small">No gaps found in your saved list.</p>}</div></div></> : <div className="result-placeholder"><div className="placeholder-icon"><Target size={25}/></div><h3>Your match will appear here</h3><p>Paste a role description and analyse how it lines up with your current skills.</p><div className="placeholder-steps"><span><i>01</i> Add your skills</span><span><i>02</i> Paste role details</span><span><i>03</i> Review your gaps</span></div></div>}</div></section>}
      </div>
    </main>
    {modal && <CreateModal entity={modal} onClose={() => setModal(null)} onCreate={data => createRecord(modal, data)}/>}
  </div>;
}

function Stat({ label, value, icon: Icon, note, tone }: { label: string; value: number | string; icon: typeof Activity; note: string; tone: string }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className={`stat-icon ${tone}`}><Icon size={17}/></div></div><div className="stat-value">{value}</div><div className="stat-note"><span><ArrowUpRight size={13}/></span>{note}</div></div>;
}
function PanelHead({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return <div className="panel-head"><div><h3>{title}</h3><p>{subtitle}</p></div>{children}</div>;
}
function CalendarTile({ date, large = false }: { date: string; large?: boolean }) {
  const value = new Date(date);
  return <div className={`calendar-tile ${large ? "large" : ""}`}><b>{value.getDate()}</b><small>{value.toLocaleDateString("en-IN", { month: "short" })}</small></div>;
}
function ApplicationRow({ item }: { item: Application }) {
  return <div className="mini-row"><div className="company-logo">{item.company.slice(0, 1).toUpperCase()}</div><div className="mini-company"><b>{item.company}</b><small>{item.role}</small></div><span className={`status-dot status-text-${item.status.toLowerCase().replace(" ", "-")}`}>{item.status}</span><small className="muted row-date">{formatDate(item.applied_on)}</small></div>;
}
function EmptyInline({ text, action, onAction }: { text: string; action?: string; onAction?: () => void }) {
  return <div className="empty-inline"><p>{text}</p>{action && <button className="text-btn" onClick={onAction}>{action} <ArrowUpRight size={14}/></button>}</div>;
}
function EmptyState({ icon: Icon, title, text, action, onAction }: { icon: typeof Activity; title: string; text: string; action?: string; onAction?: () => void }) {
  return <div className="empty-state"><div className="empty-icon"><Icon size={22}/></div><h3>{title}</h3><p>{text}</p>{action && <button className="btn btn-primary" onClick={onAction}><Plus size={15}/>{action}</button>}</div>;
}
