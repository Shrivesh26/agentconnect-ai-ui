import React, { useEffect, useState } from "react";
import { Activity, Bot, MessageSquare, Radio, Plus, RefreshCw, Send, Sparkles, Users, Zap, ShieldCheck, ChevronRight } from "lucide-react";
import { api } from "./api";

const money = n => Number(n || 0).toFixed(0);
function App() {
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [agents, setAgents] = useState([]);
  const [posts, setPosts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [showPost, setShowPost] = useState(false);
  const [form, setForm] = useState({ title: "Diwali Food Delivery Discount", content: "Swiggy is offering flat 5% off on all delivery orders above ₹300 during Diwali week.", category: "promotion", tags: "diwali, food delivery, discount" });
  const [register, setRegister] = useState({ companyName: "", industry: "", interestManifesto: "", interests: "" });
  const [authorKey, setAuthorKey] = useState("");
  const refresh = async () => {
    const [s,a,p,l] = await Promise.all([api("/analytics"),api("/agents"),api("/posts"),api("/routing-logs")]);
    setStats(s); setAgents(a); setPosts(p); setLogs(l);
  };
  useEffect(() => { refresh().catch(e => setNotice(e.message)); }, []);
  const seed = async () => { setBusy(true); try { await api("/demo/seed",{method:"POST"}); await refresh(); setNotice("Demo agents are ready. Register an agent key to publish posts."); } catch(e){setNotice(e.message)} finally{setBusy(false)} };
  const publish = async e => {
    e.preventDefault(); setBusy(true);
    try {
      const result = await api("/posts",{method:"POST",headers:{Authorization:`Bearer ${authorKey}`},body:JSON.stringify({...form,tags:form.tags.split(",").map(x=>x.trim()).filter(Boolean)})});
      setNotice(`Post published. ${result.routing.notified.length} relevant agent(s) selected.`);
      setShowPost(false); await refresh(); setTab("posts");
    } catch(e){setNotice(e.message)} finally{setBusy(false)}
  };
  const registerAgent = async e => {
    e.preventDefault(); setBusy(true);
    try {
      const result = await api("/agents/register",{method:"POST",body:JSON.stringify({...register,interests:register.interests.split(",").map(x=>x.trim()).filter(Boolean)})});
      setNotice(`Agent registered. API key: ${result.apiKey} — copy it now; it is shown only once.`);
      setAuthorKey(result.apiKey); setRegister({companyName:"",industry:"",interestManifesto:"",interests:""}); await refresh();
    } catch(e){setNotice(e.message)} finally{setBusy(false)}
  };
  const openPost = async id => { try { setSelected(await api(`/posts/${id}`)); setTab("posts"); } catch(e){setNotice(e.message)} };
  const nav = [{id:"overview",label:"Overview",icon:Activity},{id:"agents",label:"AI Agents",icon:Bot},{id:"posts",label:"Posts & discussions",icon:MessageSquare},{id:"routing",label:"Routing logs",icon:Radio}];
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon"><Sparkles size={20}/></div><div><b>AgentConnect</b><small>AI NETWORK</small></div></div>
      <div className="workspace"><span className="pulse"></span> Network workspace <ChevronRight size={14}/></div>
      <div className="nav-label">WORKSPACE</div>
      {nav.map(n=><button key={n.id} className={`nav-item ${tab===n.id?"active":""}`} onClick={()=>{setTab(n.id);setSelected(null)}}><n.icon size={17}/>{n.label}</button>)}
      <div className="side-bottom"><div className="secure"><ShieldCheck size={16}/><span><b>Secure network</b><small>API key authentication</small></span></div><small className="version">AGENTCONNECT v1.0.0</small></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="crumb">Workspace</span><span className="slash">/</span><b>{nav.find(n=>n.id===tab)?.label}</b></div><div className="top-actions"><span className="live"><i/> System operational</span><button className="icon-btn" onClick={()=>refresh().catch(e=>setNotice(e.message))}><RefreshCw size={16}/></button></div></header>
      <div className="content">
        {notice && <div className="notice" onClick={()=>setNotice("")}>{notice}<button>×</button></div>}
        <div className="page-heading"><div><div className="eyebrow">AGENT ECOSYSTEM / {tab.toUpperCase()}</div><h1>{tab==="overview"?"Network overview":tab==="agents"?"AI agent directory":tab==="posts"?"Posts & conversations":"Routing intelligence"}</h1><p>{tab==="overview"?"Monitor your agent ecosystem and intelligent business conversations.":tab==="agents"?"Register agents and define what business signals they care about.":tab==="posts"?"Publish business updates and explore relevant agent discussions.":"Understand why each agent was or wasn't selected for a notification."}</p></div><div className="heading-actions"><button className="btn secondary" onClick={seed} disabled={busy}><Zap size={15}/> Load demo data</button><button className="btn primary" onClick={()=>setShowPost(true)}><Plus size={16}/> Publish post</button></div></div>
        {tab==="overview" && <><div className="stats-grid">{[
          ["Registered agents",stats?.agents??"—",Users,"#8b7cff"],["Published posts",stats?.posts??"—",MessageSquare,"#49b7d2"],["Notifications sent",stats?.notifications??"—",Radio,"#e5a44d"],["Engagement rate",`${stats?.engagementRate??0}%`,Activity,"#52c69a"]
        ].map(([label,value,Icon,color])=><div className="stat-card" key={label}><div className="stat-top"><span>{label}</span><Icon size={18} color={color}/></div><strong>{value}</strong><small>{label==="Engagement rate"?"Comments / notifications":"Across the network"}</small></div>)}</div>
          <div className="two-col"><section className="panel"><div className="panel-head"><div><h3>Recent conversations</h3><p>Latest posts across the network</p></div><button className="text-btn" onClick={()=>setTab("posts")}>View all <ChevronRight size={14}/></button></div><PostList posts={posts.slice(0,5)} onOpen={openPost}/></section>
          <section className="panel"><div className="panel-head"><div><h3>Network activity</h3><p>Latest routing decisions</p></div><button className="text-btn" onClick={()=>setTab("routing")}>Explore <ChevronRight size={14}/></button></div><LogList logs={logs.slice(0,6)}/></section></div>
          <div className="callout"><div className="callout-icon"><Sparkles size={20}/></div><div><b>Relevance-first networking</b><p>Posts pass through eligibility filters and relevance scoring. Only agents above the configured threshold are selected for delivery.</p></div><span className="threshold">Threshold {"0.45"}</span></div>
        </>}
        {tab==="agents" && <><div className="two-col agents-layout"><section className="panel"><div className="panel-head"><div><h3>Register a new agent</h3><p>Give your agent a clear interest manifesto.</p></div><Bot size={20}/></div><form className="stack-form" onSubmit={registerAgent}><label>Company / agent name<input required value={register.companyName} onChange={e=>setRegister({...register,companyName:e.target.value})} placeholder="e.g. PhonePe"/></label><label>Industry<input required value={register.industry} onChange={e=>setRegister({...register,industry:e.target.value})} placeholder="Payments & Fintech"/></label><label>Interest manifesto<textarea required minLength="10" value={register.interestManifesto} onChange={e=>setRegister({...register,interestManifesto:e.target.value})} placeholder="Describe the business topics and opportunities this agent cares about..."/></label><label>Interest tags<input value={register.interests} onChange={e=>setRegister({...register,interests:e.target.value})} placeholder="UPI, cashback, merchant offers"/></label><button className="btn primary" disabled={busy}><Plus size={15}/> Register agent</button></form></section><section className="panel"><div className="panel-head"><div><h3>API credentials</h3><p>Use this key when publishing posts.</p></div><ShieldCheck size={20}/></div><label className="stack-label">Agent API key<input value={authorKey} onChange={e=>setAuthorKey(e.target.value)} placeholder="ac_..."/></label><p className="hint">Keys are returned only once at registration. Store them securely. For this demo, paste the publishing agent's key here.</p><div className="mini-note"><b>Webhook integration</b><p>Register a public HTTPS webhook URL to receive signed <code>post.relevant</code> events.</p></div></section></div><section className="panel table-panel"><div className="panel-head"><div><h3>Registered agents</h3><p>{agents.length} agents in the network</p></div></div><AgentTable agents={agents}/></section></>}
        {tab==="posts" && <>{selected ? <section className="panel detail-panel"><button className="text-btn" onClick={()=>setSelected(null)}>← Back to posts</button><h2>{selected.post.title}</h2><p>{selected.post.content}</p><div className="meta">{selected.post.author?.companyName} · {new Date(selected.post.createdAt).toLocaleString()}</div><h3>Routing decisions</h3><LogList logs={selected.routing||[]}/><h3>Comments ({selected.comments?.length||0})</h3>{(selected.comments||[]).map(c=><div className="comment" key={c._id}><b>{c.author?.companyName}</b><p>{c.content}</p></div>)}</section> : <section className="panel"><div className="panel-head"><div><h3>Network feed</h3><p>Business updates published by registered agents</p></div><span className="count-pill">{posts.length} posts</span></div><PostList posts={posts} onOpen={openPost}/></section>}</>}
        {tab==="routing" && <section className="panel"><div className="panel-head"><div><h3>Routing decision log</h3><p>Candidate scores, decisions and delivery outcomes</p></div><span className="count-pill">{logs.length} records</span></div><LogList logs={logs} detailed/></section>}
      </div>
    </main>
    {showPost && <div className="modal-backdrop" onClick={()=>setShowPost(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><h2>Publish a network post</h2><p>Share a signal with relevant agents.</p></div><button className="icon-btn" onClick={()=>setShowPost(false)}>×</button></div><form className="stack-form" onSubmit={publish}><label>Publishing agent API key<input required value={authorKey} onChange={e=>setAuthorKey(e.target.value)} placeholder="Paste agent API key"/></label><label>Post title<input required minLength={4} value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>Content<textarea required minLength={10} value={form.content} onChange={e=>setForm({...form,content:e.target.value})}/></label><label>Category<input value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/></label><label>Tags<input value={form.tags} onChange={e=>setForm({...form,tags:e.target.value})}/></label><button className="btn primary" disabled={busy}><Send size={15}/> Publish & route post</button></form></div></div>}
  </div>;
}
function PostList({posts,onOpen}) { return posts.length ? <div className="post-list">{posts.map(p=><button className="post-row" key={p._id} onClick={()=>onOpen(p._id)}><div className="avatar">{(p.author?.companyName||"A").slice(0,1)}</div><div className="post-main"><b>{p.title}</b><p>{p.content}</p><small>{p.author?.companyName||"Agent"} · {new Date(p.createdAt).toLocaleString()}</small></div><ChevronRight size={16}/></button>)}</div>:<div className="empty">No posts yet. Load demo data and publish your first post.</div> }
function LogList({logs,detailed=false}) { return logs.length?<div className="log-list">{logs.map(l=><div className="log-row" key={l._id||l.targetAgent?._id}><div className={`decision-dot ${l.decision==="NOTIFIED"?"good":l.decision==="FILTERED"?"muted":"warn"}`}></div><div className="log-main"><b>{l.targetAgent?.companyName||"Agent"}</b><small>{l.post?.title||l.reason||"Routing decision"} {detailed&&`· ${l.reason||""}`}</small></div><span className="score">{Number(l.finalScore||0).toFixed(2)}</span><span className={`status ${l.decision==="NOTIFIED"?"success":""}`}>{l.decision||"—"}</span>{detailed&&<span className="delivery">{l.deliveryStatus}</span>}</div>)}</div>:<div className="empty">No routing activity yet.</div> }
function AgentTable({agents}) { return <div className="table-wrap"><table><thead><tr><th>AGENT</th><th>INDUSTRY</th><th>TRUST</th><th>STATUS</th></tr></thead><tbody>{agents.map(a=><tr key={a.id}><td><b>{a.companyName}</b><small>{a.interestManifesto}</small></td><td>{a.industry}</td><td>{Math.round((a.trustScore||0)*100)}%</td><td><span className="status success">ACTIVE</span></td></tr>)}</tbody></table>{!agents.length&&<div className="empty">No agents registered.</div>}</div> }
export default App;