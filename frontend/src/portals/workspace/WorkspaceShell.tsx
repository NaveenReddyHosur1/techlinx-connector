import { useEffect, useMemo, useState } from 'react'
import ReactFlow, { Background, Controls, MiniMap, type Node, type Edge } from 'reactflow'
import { SHELL_META, type ShellVariant } from '../shared/shellMeta'
import PublishedTenantsPanel from '../shared/PublishedTenantsPanel'
import {
  Activity, AlertCircle, ArrowDownUp, ArrowRight, Bell, BookOpen, Boxes, Braces,
  Check, ChevronDown, CircleHelp, Clock3, Code2, Database, FileJson, Filter,
  Gauge, GitBranch, Globe2, LayoutDashboard, Link2, ListChecks, LockKeyhole,
  Menu, MoreHorizontal, Play, Plus, Search, Settings, ShieldCheck, Sparkles,
  Terminal, Trash2, Workflow, X, Zap
} from 'lucide-react'

type Page = 'overview'|'connections'|'connectors'|'apis'|'workflows'|'executions'|'explorer'|'settings'
type Connection = { id:number; name:string; provider:string; protocol:string; environment:string; status:string; endpoint:string }
type Run = { id:number; workflow:string; source:string; destination:string; status:string; time:string; duration:string }
const nav: {id:Page;label:string;icon:any;group:string}[] = [
  {id:'overview',label:'Overview',icon:LayoutDashboard,group:'WORKSPACE'},
  {id:'connections',label:'Connections',icon:Link2,group:'WORKSPACE'},
  {id:'connectors',label:'Connector library',icon:Boxes,group:'BUILD'},
  {id:'apis',label:'Unified APIs',icon:Braces,group:'BUILD'},
  {id:'workflows',label:'Workflow studio',icon:Workflow,group:'BUILD'},
  {id:'executions',label:'Executions & logs',icon:Activity,group:'OPERATE'},
  {id:'explorer',label:'API explorer',icon:Terminal,group:'DEVELOPERS'},
  {id:'settings',label:'Settings',icon:Settings,group:'ADMIN'}
]
const seedConnections: Connection[] = [
  {id:1,name:'Workday Production',provider:'Workday',protocol:'REST',environment:'Production',status:'Connected',endpoint:'https://wd5-services.example.com'},
  {id:2,name:'Phenom Sandbox',provider:'Phenom',protocol:'REST',environment:'Sandbox',status:'Connected',endpoint:'https://api.phenom.example.com'},
  {id:3,name:'SAP SuccessFactors',provider:'SAP SuccessFactors',protocol:'SOAP',environment:'Development',status:'Needs setup',endpoint:'https://api.successfactors.example.com'}
]
const seedRuns: Run[] = [
  {id:1048,workflow:'Candidate sync – Workday to Phenom',source:'Workday',destination:'Phenom',status:'Success',time:'2 min ago',duration:'1.42s'},
  {id:1047,workflow:'Job publishing – Phenom to career site',source:'Phenom',destination:'Career site',status:'Success',time:'18 min ago',duration:'0.86s'},
  {id:1046,workflow:'Assessment invite – Phenom to HackerEarth',source:'Phenom',destination:'HackerEarth',status:'Failed',time:'42 min ago',duration:'3.10s'},
  {id:1045,workflow:'Employee update – Workday to HRMS',source:'Workday',destination:'HRMS',status:'Success',time:'1 hr ago',duration:'1.08s'}
]
const initialNodes: Node[] = [
  {id:'1',position:{x:30,y:100},data:{label:'Workday · Source'},type:'input',style:{background:'#eef4ff',border:'1px solid #b7cdf8',borderRadius:12,padding:14,width:175,fontWeight:700}},
  {id:'2',position:{x:300,y:100},data:{label:'Canonical mapping'},style:{background:'#f5f0ff',border:'1px solid #d8c6ff',borderRadius:12,padding:14,width:190,fontWeight:700}},
  {id:'3',position:{x:590,y:100},data:{label:'Phenom · Destination'},type:'output',style:{background:'#ecfbf4',border:'1px solid #b5e7cd',borderRadius:12,padding:14,width:185,fontWeight:700}}
]
const initialEdges: Edge[] = [
  {id:'e1-2',source:'1',target:'2',animated:true,label:'Candidate payload',style:{stroke:'#6887c7'}},
  {id:'e2-3',source:'2',target:'3',animated:true,label:'Mapped JSON',style:{stroke:'#6887c7'}}
]
const pretty = (v:any) => JSON.stringify(v,null,2)

export default function WorkspaceShell({
  variant = 'workspace',
  onSignOut,
}: {
  variant?: ShellVariant
  onSignOut?: () => void
}) {
  const meta = SHELL_META[variant]
  const secured = meta.secured
  const [page,setPage] = useState<Page>('overview')
  const [connections,setConnections] = useState<Connection[]>(()=>JSON.parse(localStorage.getItem('tlx_connections')||'null')||seedConnections)
  const [runs,setRuns] = useState<Run[]>(()=>JSON.parse(localStorage.getItem('tlx_runs')||'null')||seedRuns)
  const [showAdd,setShowAdd] = useState(false)
  const [toast,setToast] = useState('')
  const [search,setSearch] = useState('')
  const [mobileNav,setMobileNav] = useState(false)
  const [provider,setProvider] = useState('Workday')
  const [protocol,setProtocol] = useState('REST')
  const [connName,setConnName] = useState('')
  const [endpoint,setEndpoint] = useState('')
  const [environment,setEnvironment] = useState('Sandbox')
  const [workflowName,setWorkflowName] = useState('Candidate sync – Workday to Phenom')
  const [trigger,setTrigger] = useState('Webhook')
  const [retry,setRetry] = useState('3 attempts')
  const [apiTab,setApiTab] = useState('Candidate')
  const [method,setMethod] = useState('GET')
  const [endpointPath,setEndpointPath] = useState('/v1/candidates')
  const [response,setResponse] = useState<any>(null)
  const [selectedConnector,setSelectedConnector] = useState('Workday')
  const [logsFilter,setLogsFilter] = useState('All')
  const [aiMapping,setAiMapping] = useState(false)
  const [flowNodes,setFlowNodes] = useState(initialNodes)
  const [flowEdges,setFlowEdges] = useState(initialEdges)

  useEffect(()=>{localStorage.setItem('tlx_connections',JSON.stringify(connections))},[connections])
  useEffect(()=>{localStorage.setItem('tlx_runs',JSON.stringify(runs))},[runs])
  useEffect(()=>{if(!toast)return;const t=window.setTimeout(()=>setToast(''),2800);return()=>clearTimeout(t)},[toast])
  const go=(p:Page)=>{setPage(p);setMobileNav(false)}
  const title=nav.find(n=>n.id===page)?.label||'Overview'
  const filteredRuns=useMemo(()=>runs.filter(r=>(logsFilter==='All'||r.status===logsFilter)&&`${r.workflow} ${r.source} ${r.destination}`.toLowerCase().includes(search.toLowerCase())),[runs,logsFilter,search])
  const addConnection=()=>{
    if(!connName.trim()||!endpoint.trim()){setToast('Enter a connection name and endpoint');return}
    setConnections(prev=>[{id:Date.now(),name:connName,provider,protocol,environment,status:'Needs setup',endpoint},...prev])
    setConnName('');setEndpoint('');setShowAdd(false);setToast('Connection added')
  }
  const testConnection=(c:Connection)=>{
    setConnections(prev=>prev.map(x=>x.id===c.id?{...x,status:'Connected'}:x))
    setToast(`${c.name}: test successful (simulated)`)
  }
  const runWorkflow=()=>{
    const item:Run={id:Math.max(0,...runs.map(r=>r.id))+1,workflow:workflowName,source:'Workday',destination:'Phenom',status:'Success',time:'Just now',duration:'1.21s'}
    setRuns(prev=>[item,...prev]);setPage('executions');setToast('Workflow executed successfully (demo)')
  }
  const runApi=()=>{
    const sample=apiTab==='Candidate'?{id:'cand_10293',firstName:'Aarav',lastName:'Sharma',email:'aarav.sharma@example.com',sourceSystem:'workday',status:'ACTIVE'}:
      apiTab==='Job'?{id:'job_2044',title:'Senior Integration Engineer',department:'Technology',location:'Hyderabad',status:'OPEN'}:
      apiTab==='Application'?{id:'app_8831',candidateId:'cand_10293',jobId:'job_2044',stage:'INTERVIEW'}:
      {id:'emp_1092',employeeNumber:'E1092',name:'Ananya Rao',status:'ACTIVE'}
    setResponse({status:200,request:{method,path:endpointPath},data:sample})
  }
  const groups=['WORKSPACE','BUILD','OPERATE','DEVELOPERS','ADMIN']
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?'open':''}`}>
      <div className="brand"><div className="brand-mark"><Zap size={19}/></div><div><strong>techlinx<span>connect</span></strong><small>UNIFIED INTEGRATION PLATFORM</small></div><button className="mobile-close" onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-switch"><div className="workspace-avatar">T</div><div><b>{meta.workspaceLabel}</b><small>{meta.workspacePlan}</small></div><ChevronDown size={15}/></div>
      <nav>{groups.map(g=><div className="nav-group" key={g}><div className="nav-heading">{g}</div>{nav.filter(n=>n.group===g).map(n=>{const I=n.icon;return <button key={n.id} className={`nav-link ${page===n.id?'active':''}`} onClick={()=>go(n.id)}><I size={17}/><span>{n.label}</span>{n.id==='executions'&&<i className="nav-count">4</i>}</button>})}</div>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Explore docs and integration guides.</p><button onClick={()=>setToast('Documentation centre is a demo placeholder')}>Open documentation <ArrowRight size={13}/></button></div><div className="profile"><div className="profile-avatar">{meta.avatar}</div><div><b>{meta.profileName}</b><small>{meta.profileEmail}</small></div>{secured?<button className="icon-btn signout" title="Sign out" onClick={onSignOut}><X size={16}/></button>:<MoreHorizontal size={18}/>}</div></div>
    </aside>
    {mobileNav&&<div className="scrim" onClick={()=>setMobileNav(false)}/>}
    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="mobile-menu" onClick={()=>setMobileNav(true)}><Menu/></button><span className="breadcrumb">{meta.breadcrumbRoot}</span><span className="crumb-sep">/</span><b>{title}</b></div><div className="top-actions"><div className="env-pill"><span/> Development</div><button className="icon-btn" onClick={()=>setToast('You are all caught up')}><Bell size={18}/></button><div className="top-avatar" title={secured?'Sign out':undefined} onClick={secured?onSignOut:undefined}>{meta.avatar}</div></div></header>
      <div className="content">
        {page==='overview'&&variant==='tenant-admin'&&(
          <PublishedTenantsPanel
            portalLabel="Published tenant environments"
            publishTarget="tenant_env"
            hostnameHint="tenant.localhost"
          />
        )}
        {page==='overview'&&<><div className="page-intro"><div><div className="eyebrow">PLATFORM OVERVIEW</div><h1>Good evening, {meta.greetingName} <span>✦</span></h1><p>Monitor your integrations, APIs and workflows from one place.</p></div><button className="btn primary" onClick={()=>{setShowAdd(true)}}><Plus size={16}/> New connection</button></div>
          <div className="metric-grid"><Metric icon={<Link2/>} label="Active connections" value={String(connections.filter(c=>c.status==='Connected').length)} change="Across your applications" tone="blue"/><Metric icon={<Workflow/>} label="Workflows" value="12" change="3 enabled · 9 drafts" tone="purple"/><Metric icon={<Activity/>} label="Executions today" value={String(runs.length+124)} change="98.7% success rate" tone="green"/><Metric icon={<Gauge/>} label="Avg. response time" value="1.24s" change="Within target" tone="orange"/></div>
          <div className="two-col"><section className="panel"><PanelHead title="Integration activity" subtitle="Execution volume over the last 7 days" action="Last 7 days"/><div className="chart"><div className="chart-y"><span>400</span><span>300</span><span>200</span><span>100</span><span>0</span></div><div className="chart-area"><div className="chart-grid">{[1,2,3,4,5].map(x=><i key={x}/>)}</div><div className="bars">{[48,68,56,82,63,92,74].map((h,i)=><div className="bar-wrap" key={i}><div className="bar" style={{height:`${h}%`}}/><small>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]}</small></div>)}</div></div></div><div className="chart-legend"><span><i className="legend-dot blue-dot"/> Successful</span><span><i className="legend-dot pale-dot"/> Failed</span></div></section>
          <section className="panel"><PanelHead title="Connection health" subtitle="Current provider status" action="View all" onAction={()=>go('connections')}/><div className="health-list">{connections.slice(0,4).map(c=><div className="health-row" key={c.id}><ProviderIcon name={c.provider}/><div className="health-info"><b>{c.provider}</b><small>{c.environment} · {c.protocol}</small></div><Status status={c.status}/></div>)}</div></section></div>
          <section className="panel"><PanelHead title="Recent executions" subtitle="Latest workflow activity" action="View execution logs" onAction={()=>go('executions')}/><RunsTable runs={runs.slice(0,4)}/></section>
        </>}
        {page==='connections'&&<><PageHead eyebrow="MANAGE PROVIDERS" title="Connections" desc="Configure and monitor your application credentials and endpoints." action={<button className="btn primary" onClick={()=>setShowAdd(true)}><Plus size={16}/> Add connection</button>}/><div className="filter-row"><div className="searchbox"><Search size={16}/><input placeholder="Search connections..." value={search} onChange={e=>setSearch(e.target.value)}/></div><button className="btn" onClick={()=>setToast('Filters are available in the full product')}><Filter size={15}/> Filters</button></div><div className="connection-grid">{connections.filter(c=>`${c.name} ${c.provider}`.toLowerCase().includes(search.toLowerCase())).map(c=><div className="connection-card" key={c.id}><div className="connection-top"><ProviderIcon name={c.provider}/><Status status={c.status}/><button className="dots" onClick={()=>setConnections(p=>p.filter(x=>x.id!==c.id))} title="Delete connection"><Trash2 size={16}/></button></div><h3>{c.name}</h3><p>{c.provider} · {c.protocol}</p><div className="endpoint">{c.endpoint}</div><div className="connection-foot"><span>{c.environment}</span><button className="text-btn" onClick={()=>testConnection(c)}>Test connection <ArrowRight size={14}/></button></div></div>)}</div>{connections.length===0&&<Empty title="No connections yet" desc="Add your first application connection to get started." action={()=>setShowAdd(true)}/>}</>}
        {page==='connectors'&&<><PageHead eyebrow="CONNECTOR CATALOGUE" title="Connector library" desc="Discover reusable connectors for enterprise applications and integration protocols."/><div className="filter-row"><div className="searchbox"><Search size={16}/><input placeholder="Search connector library..." value={search} onChange={e=>setSearch(e.target.value)}/></div><span className="muted">6 featured connectors</span></div><div className="connector-grid">{[['Workday','HRIS','REST','Popular'],['Phenom','Talent Experience','REST','Popular'],['SAP SuccessFactors','HRIS','SOAP','Enterprise'],['iCIMS','ATS','REST','Enterprise'],['HackerEarth','Assessment','REST','New'],['Custom API','Universal','REST / SOAP / GraphQL','Build your own']].filter(x=>x.join(' ').toLowerCase().includes(search.toLowerCase())).map(([name,category,proto,tag])=><div className="connector-card" key={name}><div className="connector-card-top"><ProviderIcon name={name}/><span className="tag">{tag}</span></div><h3>{name}</h3><p>{category} integration connector</p><div className="connector-meta"><span>{proto}</span><span>● Configurable</span></div><button className="btn full" onClick={()=>{setProvider(name);setConnName(`${name} connection`);setShowAdd(true)}}><Plus size={14}/> Configure connector</button></div>)}</div></>}
        {page==='apis'&&<><PageHead eyebrow="CANONICAL DATA MODEL" title="Unified APIs" desc="Standardized resources that abstract provider-specific API differences."/><div className="api-layout"><div className="api-list">{['Candidate','Job','Application','Employee','Assessment','Background Verification'].map((a,i)=><button key={a} className={`api-item ${apiTab===a?'selected':''}`} onClick={()=>setApiTab(a)}><div className="api-item-icon"><Braces size={17}/></div><div><b>{a}</b><small>{['Candidate profile and resume','Job requisitions and postings','Candidate job applications','Employee records','Assessment invitations and results','Verification case status'][i]}</small></div><ChevronDown size={15}/></button>)}</div><section className="panel api-detail"><div className="api-detail-head"><div><span className="tag green-tag">UNIFIED RESOURCE</span><h2>{apiTab} API</h2><p>Provider-independent {apiTab.toLowerCase()} resource.</p></div><button className="btn" onClick={()=>go('explorer')}><Code2 size={15}/> Try in explorer</button></div><h4>Available endpoints</h4>{[['GET',`/v1/${apiTab.toLowerCase().replaceAll(' ','-')}s`,'List records'],['GET',`/v1/${apiTab.toLowerCase().replaceAll(' ','-')}s/{id}`,'Get record by ID'],['POST',`/v1/${apiTab.toLowerCase().replaceAll(' ','-')}s`,'Create record'],['PATCH',`/v1/${apiTab.toLowerCase().replaceAll(' ','-')}s/{id}`,'Update record']].map(([m,p,d])=><div className="endpoint-row" key={m+p}><Method method={m}/><code>{p}</code><span>{d}</span></div>)}<div className="info-note"><ShieldCheck size={17}/> Provider-specific fields are supported through extension objects to preserve vendor capabilities.</div></section></div></>}
        {page==='workflows'&&<><PageHead eyebrow="INTEGRATION DESIGN" title="Workflow studio" desc="Design, map and orchestrate data flows between connected applications." action={<button className="btn primary" onClick={runWorkflow}><Play size={15}/> Run workflow</button>}/><div className="workflow-toolbar"><div><b>{workflowName}</b><small>Draft · Updated just now</small></div><div className="toolbar-actions"><button className="btn" onClick={()=>setToast('Workflow saved locally')}>Save draft</button><button className="btn" onClick={()=>setAiMapping(true)}><Sparkles size={15}/> AI mapping</button></div></div><div className="flow-wrap"><div className="flow-canvas"><ReactFlow nodes={flowNodes} edges={flowEdges} onNodesChange={()=>{}} onEdgesChange={()=>{}} fitView><Background color="#dbe3ef" gap={20}/><MiniMap/><Controls/></ReactFlow></div><aside className="flow-config"><h3><Settings size={16}/> Workflow settings</h3><label>Workflow name<input value={workflowName} onChange={e=>setWorkflowName(e.target.value)}/></label><label>Trigger<select value={trigger} onChange={e=>setTrigger(e.target.value)}><option>Webhook</option><option>Scheduled</option><option>Manual</option><option>Event trigger</option></select></label><label>Retry policy<select value={retry} onChange={e=>setRetry(e.target.value)}><option>1 attempt</option><option>3 attempts</option><option>5 attempts</option></select></label><div className="mapping-box"><b>Mapping summary</b><p>Candidate.firstName → person.givenName</p><p>Candidate.email → person.email</p><p>Candidate.phone → person.phone</p></div>{aiMapping&&<div className="ai-box"><Sparkles size={15}/><b>AI mapping suggestion</b><p>3 field mappings suggested. Review before applying.</p><button className="text-btn" onClick={()=>{setAiMapping(false);setToast('Suggested mappings applied (demo)')}}>Apply suggestions</button></div>}</aside></div><div className="workflow-bottom"><div><b>Execution mode</b><small>Runs with current saved settings</small></div><span className="status-chip">● Ready to test</span></div></>}
        {page==='executions'&&<><PageHead eyebrow="OBSERVABILITY" title="Executions & logs" desc="Inspect workflow runs, execution status, retries and error details."/><div className="metric-grid compact"><Metric icon={<ListChecks/>} label="Total runs" value={String(runs.length)} change="In prototype history" tone="blue"/><Metric icon={<Check/>} label="Successful" value={String(runs.filter(r=>r.status==='Success').length)} change="Completed runs" tone="green"/><Metric icon={<AlertCircle/>} label="Failed" value={String(runs.filter(r=>r.status==='Failed').length)} change="Requires review" tone="orange"/><Metric icon={<Clock3/>} label="Avg. duration" value="1.46s" change="Sample execution data" tone="purple"/></div><div className="filter-row"><div className="searchbox"><Search size={16}/><input placeholder="Search executions..." value={search} onChange={e=>setSearch(e.target.value)}/></div><select className="select-filter" value={logsFilter} onChange={e=>setLogsFilter(e.target.value)}><option>All</option><option>Success</option><option>Failed</option></select></div><section className="panel"><RunsTable runs={filteredRuns}/></section></>}
        {page==='explorer'&&<><PageHead eyebrow="DEVELOPER TOOLS" title="API explorer" desc="Build sample requests and inspect standardized API responses."/><section className="panel explorer-panel"><div className="explorer-head"><div><span className="tag green-tag">SANDBOX</span><h2>Request builder</h2></div><button className="btn" onClick={()=>{setEndpointPath('/v1/candidates');setMethod('GET');setResponse(null)}}>Reset</button></div><div className="request-line"><select value={method} onChange={e=>setMethod(e.target.value)}><option>GET</option><option>POST</option><option>PATCH</option><option>DELETE</option></select><input value={endpointPath} onChange={e=>setEndpointPath(e.target.value)}/><button className="btn primary" onClick={runApi}><Play size={14}/> Send</button></div><div className="response-head"><b>Response</b><span>{response?'200 OK · Simulated response':'No response yet'}</span></div><pre className="code-block">{response?pretty(response):'// Send a request to view a sample response\\n// This explorer uses mock data until a backend is connected.'}</pre></section></>}
        {page==='settings'&&<><PageHead eyebrow="WORKSPACE ADMINISTRATION" title="Settings" desc="Manage workspace preferences and deployment configuration."/><div className="settings-grid"><section className="panel settings-panel"><h3><Globe2/> Deployment</h3><p>Choose where the Techlinx Connect control plane is hosted.</p><label className="radio-card"><input type="radio" name="deployment" defaultChecked/> <span><b>Techlinx SaaS</b><small>Managed multi-tenant cloud deployment</small></span></label><label className="radio-card"><input type="radio" name="deployment"/> <span><b>Customer hosted</b><small>Deploy within customer-controlled infrastructure</small></span></label></section><section className="panel settings-panel"><h3><LockKeyhole/> Security</h3><p>Prototype security preferences. Production secrets must use a vault.</p><div className="setting-row"><span><b>Secret management</b><small>External vault integration</small></span><span className="tag">Planned</span></div><div className="setting-row"><span><b>Audit logging</b><small>Track administrative actions</small></span><span className="tag green-tag">Demo enabled</span></div><div className="setting-row"><span><b>Tenant isolation</b><small>Workspace-level data separation</small></span><span className="tag">Backend required</span></div></section></div></>}
      </div>
      <footer className="footer"><span>© 2026 Techlinx Connect</span><span><span className="live-dot"/> All systems operational <i/> Prototype v1.0</span></footer>
    </main>
    {showAdd&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowAdd(false)}}><div className="modal"><div className="modal-head"><div><span className="eyebrow">NEW INTEGRATION</span><h2>Add connection</h2><p>Configure an application endpoint to use in workflows.</p></div><button className="icon-btn" onClick={()=>setShowAdd(false)}><X/></button></div><div className="form-grid"><label>Connection name<input placeholder="e.g. Workday Production" value={connName} onChange={e=>setConnName(e.target.value)}/></label><label>Application<select value={provider} onChange={e=>setProvider(e.target.value)}>{['Workday','Phenom','SAP SuccessFactors','iCIMS','SmartRecruiters','HackerEarth','Custom API'].map(x=><option key={x}>{x}</option>)}</select></label><label>Protocol<select value={protocol} onChange={e=>setProtocol(e.target.value)}>{['REST','SOAP','GraphQL','SFTP','Webhooks'].map(x=><option key={x}>{x}</option>)}</select></label><label>Environment<select value={environment} onChange={e=>setEnvironment(e.target.value)}><option>Sandbox</option><option>Development</option><option>Production</option></select></label><label className="wide">Base URL / Host<input placeholder="https://api.example.com" value={endpoint} onChange={e=>setEndpoint(e.target.value)}/></label></div><div className="modal-note"><LockKeyhole size={15}/> Credentials are not collected in this UI prototype. Connect a secrets vault in the backend.</div><div className="modal-actions"><button className="btn" onClick={()=>setShowAdd(false)}>Cancel</button><button className="btn primary" onClick={addConnection}><Plus size={15}/> Save connection</button></div></div></div>}
    {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
  </div>
}

function Metric({icon,label,value,change,tone}:{icon:any;label:string;value:string;change:string;tone:string}){return <div className="metric-card"><div className={`metric-icon ${tone}`}>{icon}</div><span>{label}</span><strong>{value}</strong><small>{change}</small></div>}
function PageHead({eyebrow,title,desc,action}:{eyebrow:string;title:string;desc:string;action?:any}){return <div className="page-intro"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>}
function PanelHead({title,subtitle,action,onAction}:{title:string;subtitle:string;action:string;onAction?:()=>void}){return <div className="panel-head"><div><h3>{title}</h3><p>{subtitle}</p></div><button className="text-btn" onClick={onAction||(()=>{})}>{action} <ArrowRight size={14}/></button></div>}
function Status({status}:{status:string}){return <span className={`status ${status==='Connected'||status==='Success'?'good':status==='Failed'?'bad':'warn'}`}><i/>{status}</span>}
function ProviderIcon({name}:{name:string}){return <div className={`provider-icon ${name.toLowerCase().replaceAll(' ','-')}`}>{name==='Workday'?'W':name==='Phenom'?'P':name==='SAP SuccessFactors'?'S':name==='HackerEarth'?'H':name==='iCIMS'?'i':name==='Custom API'?'{}':'A'}</div>}
function Method({method}:{method:string}){return <span className={`method ${method.toLowerCase()}`}>{method}</span>}
function RunsTable({runs}:{runs:Run[]}){return <div className="table-wrap"><table><thead><tr><th>WORKFLOW</th><th>SOURCE → DESTINATION</th><th>STATUS</th><th>TIME</th><th>DURATION</th><th/></tr></thead><tbody>{runs.map(r=><tr key={r.id}><td><b>{r.workflow}</b><small>Run #{r.id}</small></td><td>{r.source} <ArrowRight size={13}/> {r.destination}</td><td><Status status={r.status}/></td><td>{r.time}</td><td>{r.duration}</td><td><button className="dots"><MoreHorizontal size={17}/></button></td></tr>)}</tbody></table>{runs.length===0&&<div className="empty-inline">No matching execution records.</div>}</div>}
function Empty({title,desc,action}:{title:string;desc:string;action:()=>void}){return <div className="empty"><Database size={28}/><h3>{title}</h3><p>{desc}</p><button className="btn primary" onClick={action}><Plus size={15}/> Add connection</button></div>}
