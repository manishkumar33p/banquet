import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  LayoutDashboard, CalendarDays, ClipboardList, Building2, Users, Utensils,
  Flower2, ReceiptText, Wallet, ChartNoAxesCombined, Package, BriefcaseBusiness,
  Truck, Settings, Search, Bell, Plus, ChevronDown, Menu, X, Download, Upload,
  ArrowUpRight, ArrowDownRight, MoreHorizontal, Clock3, CheckCircle2, CircleDashed,
  Ban, IndianRupee, CalendarCheck, FileText, SlidersHorizontal, Trash2, Pencil,
  Eye, LogOut, Crown, Sparkles, ShieldCheck, Database, RotateCcw, Save,
  UserRound, CalendarRange, ClipboardCheck, Phone, Mail, MapPin, Printer
} from 'lucide-react'

const NAV = [
  { group: 'OVERVIEW', items: [
    ['Dashboard', LayoutDashboard], ['Calendar', CalendarDays], ['Notifications', Bell]
  ]},
  { group: 'BOOKING & CUSTOMERS', items: [
    ['Bookings', ClipboardList], ['Enquiries', Sparkles], ['Customers', Users], ['Availability', CalendarCheck]
  ]},
  { group: 'VENUE OPERATIONS', items: [
    ['Banquet Halls', Building2], ['Event Operations', ClipboardCheck], ['Food & Catering', Utensils], ['Decoration', Flower2]
  ]},
  { group: 'BUSINESS MANAGEMENT', items: [
    ['Billing', ReceiptText], ['Payments', Wallet], ['Expenses', IndianRupee], ['Vendors', Truck], ['Inventory', Package], ['Staff', BriefcaseBusiness]
  ]},
  { group: 'ANALYTICS & ADMIN', items: [
    ['Reports', ChartNoAxesCombined], ['Settings', Settings]
  ]}
]

const EMPTY = {
  bookings: [], halls: [], customers: [], enquiries: [], packages: [], decorations: [],
  invoices: [], payments: [], expenses: [], vendors: [], inventory: [], staff: [],
  tasks: [], notifications: []
}
const SCHEMAS = {
  Bookings: { key:'bookings', title:'New Booking', fields:[
    ['customer','Customer name','text',true],['phone','Mobile number','tel'],['event','Event type','select',['Wedding','Reception','Engagement','Birthday','Anniversary','Corporate Event','Conference','Other']],
    ['hall','Banquet hall','text'],['date','Event date','date'],['start','Start time','time'],['end','End time','time'],
    ['guests','Guest count','number'],['amount','Agreed amount','number'],['advance','Advance received','number'],['status','Booking status','select',['Enquiry','Tentative','Confirmed','Completed','Cancelled']],['notes','Special requirements','textarea']
  ]},
  'Banquet Halls': { key:'halls', title:'Add Banquet Hall', fields:[
    ['name','Hall name','text',true],['capacity','Guest capacity','number'],['area','Area (sq. ft.)','number'],['price','Hall rental price','number'],['plate','Per-plate price','number'],
    ['type','Hall type','select',['Indoor','Outdoor','Lawn','Conference']],['facilities','Facilities','text'],['status','Status','select',['Active','Maintenance','Inactive']]
  ]},
  Customers: { key:'customers', title:'Add Customer', fields:[
    ['name','Customer name','text',true],['phone','Mobile number','tel'],['email','Email address','email'],['address','Address','textarea'],['notes','Notes','textarea']
  ]},
  Enquiries: { key:'enquiries', title:'Add Enquiry', fields:[
    ['name','Contact person','text',true],['phone','Mobile number','tel'],['event','Event type','text'],['date','Preferred date','date'],['source','Lead source','select',['Walk-in','Phone','Website','Social media','Referral','Other']],['status','Status','select',['New','Follow-up','Converted','Lost']],['notes','Notes','textarea']
  ]},
  'Food & Catering': { key:'packages', title:'Add Food Package', fields:[
    ['name','Package name','text',true],['category','Category','select',['Veg','Non-veg','Mixed','Custom']],['price','Per-plate price','number'],['menu','Menu details','textarea']
  ]},
  Decoration: { key:'decorations', title:'Add Decoration Service', fields:[
    ['name','Service name','text',true],['vendor','Vendor','text'],['price','Quoted amount','number'],['notes','Description','textarea']
  ]},
  Billing: { key:'invoices', title:'Create Invoice', fields:[
    ['booking','Booking reference','text'],['customer','Customer name','text',true],['date','Invoice date','date'],['subtotal','Subtotal','number'],['tax','Tax amount','number'],['total','Total amount','number'],['status','Status','select',['Draft','Issued','Part-paid','Paid']]
  ]},
  Payments: { key:'payments', title:'Record Payment', fields:[
    ['booking','Booking reference','text'],['customer','Customer name','text'],['date','Payment date','date'],['amount','Amount received','number'],['mode','Payment mode','select',['Cash','UPI','Bank transfer','Card','Other']],['reference','Transaction reference','text'],['notes','Notes','textarea']
  ]},
  Expenses: { key:'expenses', title:'Add Expense', fields:[
    ['title','Expense title','text',true],['category','Category','select',['Food','Staff','Electricity','Maintenance','Decoration','Marketing','Vendor','Other']],['date','Date','date'],['amount','Amount','number'],['notes','Notes','textarea']
  ]},
  Vendors: { key:'vendors', title:'Add Vendor', fields:[
    ['name','Vendor name','text',true],['service','Service type','text'],['phone','Mobile number','tel'],['email','Email','email'],['address','Address','textarea'],['notes','Notes','textarea']
  ]},
  Inventory: { key:'inventory', title:'Add Inventory Item', fields:[
    ['name','Item name','text',true],['category','Category','text'],['quantity','Current quantity','number'],['unit','Unit','text'],['minimum','Low-stock threshold','number'],['notes','Notes','textarea']
  ]},
  Staff: { key:'staff', title:'Add Staff Member', fields:[
    ['name','Employee name','text',true],['role','Role','text'],['phone','Mobile number','tel'],['email','Email','email'],['status','Status','select',['Active','On leave','Inactive']]
  ]},
  'Event Operations': { key:'tasks', title:'Add Event Task', fields:[
    ['title','Task title','text',true],['booking','Booking reference','text'],['owner','Assigned to','text'],['due','Due date','date'],['status','Status','select',['Pending','In progress','Done']],['notes','Notes','textarea']
  ]}
}
const money = v => v === '' || v == null || Number.isNaN(Number(v)) ? '—' : new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(Number(v))
const dateLabel = v => v ? new Date(`${v}T00:00:00`).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '—'
const uid = () => `BQT-${crypto.randomUUID().slice(0,8).toUpperCase()}`
const readStore = () => { try { const d=JSON.parse(localStorage.getItem('banquet-demo-data')); return d ? {...EMPTY,...d} : {...EMPTY} } catch { return {...EMPTY} } }

function App(){
  const [data,setData]=useState(readStore)
  const [page,setPage]=useState('Dashboard')
  const [query,setQuery]=useState('')
  const [modal,setModal]=useState(null)
  const [editing,setEditing]=useState(null)
  const [mobileOpen,setMobileOpen]=useState(false)
  const [loggedIn,setLoggedIn]=useState(()=>sessionStorage.getItem('banquet-demo-login')==='yes')
  const [loginName,setLoginName]=useState('Demo Administrator')
  const [toast,setToast]=useState('')
  const fileRef=useRef(null)
  useEffect(()=>{localStorage.setItem('banquet-demo-data',JSON.stringify(data))},[data])
  useEffect(()=>{if(toast){const t=setTimeout(()=>setToast(''),2600);return()=>clearTimeout(t)}},[toast])
  const allBookings=data.bookings
  const confirmed=allBookings.filter(x=>x.status==='Confirmed')
  const upcoming=allBookings.filter(x=>x.date && x.date>=new Date().toISOString().slice(0,10) && x.status!=='Cancelled').sort((a,b)=>a.date.localeCompare(b.date))
  const totalRevenue=data.payments.reduce((s,x)=>s+(Number(x.amount)||0),0)
  const outstanding=allBookings.reduce((s,x)=>s+Math.max(0,(Number(x.amount)||0)-(Number(x.advance)||0)),0)
  const expenses=data.expenses.reduce((s,x)=>s+(Number(x.amount)||0),0)
  const filtered = useMemo(()=>{
    const schema=SCHEMAS[page]; if(!schema)return []
    return (data[schema.key]||[]).filter(item=>Object.values(item).join(' ').toLowerCase().includes(query.toLowerCase()))
  },[data,page,query])
  const saveItem=(item)=>{
    const schema=SCHEMAS[modal.page]; const key=schema.key
    setData(prev=>({...prev,[key]: editing ? prev[key].map(x=>x.id===editing.id?{...item,id:editing.id}:x) : [...prev[key],{...item,id:uid(),createdAt:new Date().toISOString()}]}))
    setModal(null);setEditing(null);setToast(editing?'Changes saved':'Record added successfully')
  }
  const removeItem=(key,id)=>{if(confirm('Delete this record?')){setData(p=>({...p,[key]:p[key].filter(x=>x.id!==id)}));setToast('Record deleted')}}
  const openAdd=(p=page)=>{setEditing(null);setModal({page:p})}
  const openEdit=(p,item)=>{setEditing(item);setModal({page:p})}
  const exportData=()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='banquet-demo-backup.json';a.click();URL.revokeObjectURL(a.href);setToast('Backup exported')}
  const importData=e=>{const f=e.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);setData({...EMPTY,...d});setToast('Backup imported')}catch{setToast('Invalid backup file')}};r.readAsText(f);e.target.value=''}
  const reset=()=>{if(confirm('This will clear all locally saved demo records in this browser. Continue?')){setData({...EMPTY});setToast('Demo data cleared')}}
  const selectPage=p=>{setPage(p);setQuery('');setMobileOpen(false)}
  if(!loggedIn) return <Login onLogin={(n)=>{setLoginName(n||'Demo Administrator');sessionStorage.setItem('banquet-demo-login','yes');setLoggedIn(true)}}/>
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?'open':''}`}>
      <div className="brand"><div className="brand-mark"><Crown size={19}/></div><div><b>GRAND VENUE</b><span>BANQUET MANAGEMENT</span></div><button className="mobile-close" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="side-scroll">{NAV.map(group=><div className="nav-group" key={group.group}><div className="nav-label">{group.group}</div>{group.items.map(([name,Icon])=><button key={name} className={`nav-item ${page===name?'active':''}`} onClick={()=>selectPage(name)}><Icon size={17}/><span>{name}</span>{name==='Bookings'&&data.bookings.length>0&&<em>{data.bookings.length}</em>}</button>)}</div>)}</div>
      <div className="sidebar-bottom"><div className="demo-chip"><span className="pulse"></span> LOCAL DEMO MODE</div><div className="profile"><div className="avatar">DV</div><div className="profile-text"><b>{loginName}</b><span>Administrator</span></div><button title="Sign out" onClick={()=>{sessionStorage.removeItem('banquet-demo-login');setLoggedIn(false)}}><LogOut size={16}/></button></div></div>
    </aside>
    {mobileOpen&&<div className="scrim" onClick={()=>setMobileOpen(false)} />}
    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>{page}</b></div></div><div className="top-actions"><div className="local-status"><span className="pulse"></span> Saved locally</div><button className="icon-btn" onClick={()=>selectPage('Notifications')}><Bell size={18}/><i/></button><div className="top-avatar">DV</div></div></header>
      <div className="content">
        {page==='Dashboard'?<Dashboard data={data} upcoming={upcoming} confirmed={confirmed} totalRevenue={totalRevenue} outstanding={outstanding} expenses={expenses} onNavigate={selectPage} onAdd={()=>openAdd('Bookings')}/>:
         page==='Calendar'?<CalendarPage bookings={allBookings} onAdd={()=>openAdd('Bookings')}/>:
         page==='Availability'?<Availability data={data} onAdd={()=>openAdd('Bookings')}/>:
         page==='Reports'?<Reports data={data} revenue={totalRevenue} expenses={expenses}/>:
         page==='Settings'?<SettingsPage onExport={exportData} onImport={()=>fileRef.current?.click()} onReset={reset} fileRef={fileRef} importData={importData} data={data}/>:
         page==='Notifications'?<Notifications data={data}/>:
         <RecordsPage page={page} rows={filtered} query={query} setQuery={setQuery} onAdd={()=>openAdd(page)} onEdit={item=>openEdit(page,item)} onDelete={id=>removeItem(SCHEMAS[page]?.key,id)} />}
      </div>
    </main>
    {modal&&<RecordModal page={modal.page} schema={SCHEMAS[modal.page]} initial={editing} onClose={()=>{setModal(null);setEditing(null)}} onSave={saveItem}/>}
    {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>
}

function Login({onLogin}){
 const [name,setName]=useState('Demo Administrator')
 return <div className="login-screen"><div className="login-card"><div className="login-logo"><Crown size={25}/></div><div className="eyebrow">BANQUET OPERATIONS PLATFORM</div><h1>Welcome to<br/><span>Grand Venue.</span></h1><p>Manage bookings, halls, events and business operations from one elegant workspace.</p><label>Your display name</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="Enter your name"/><button className="primary-btn full" onClick={()=>onLogin(name)}>Enter Demo Workspace <ArrowUpRight size={17}/></button><div className="login-note"><ShieldCheck size={15}/> Local demo access · No server connection</div></div><div className="login-side"><div className="login-side-text"><span>VENUE MANAGEMENT, REFINED.</span><h2>Every event.<br/>Beautifully managed.</h2><p>A clean command center for your banquet business.</p></div><div className="login-side-foot">GRAND VENUE <span>•</span> LOCAL DEMO</div></div></div>
}

function PageHeading({eyebrow,title,desc,action,actionLabel='Add New'}){return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action&&<button className="primary-btn" onClick={action}><Plus size={17}/>{actionLabel}</button>}</div>}
function Stat({label,value,sub,icon:Icon,trend}){return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={18}/></div></div><div className="stat-value">{value}</div><div className="stat-foot"><span>{sub}</span>{trend&&<span className="stat-trend"><ArrowUpRight size={13}/>{trend}</span>}</div></div>}
function Dashboard({data,upcoming,confirmed,totalRevenue,outstanding,expenses,onNavigate,onAdd}){
 const events=upcoming.slice(0,5)
 const max=Math.max(1,...data.expenses.map(x=>Number(x.amount)||0),...data.payments.map(x=>Number(x.amount)||0))
 return <><PageHeading eyebrow="OVERVIEW / BUSINESS SNAPSHOT" title="Good evening." desc="Here’s what’s happening across your venue today." action={onAdd} actionLabel="Create Booking"/>
 <div className="welcome-strip"><div className="welcome-icon"><Sparkles size={20}/></div><div><b>Your venue command center is ready.</b><span>Add your halls, customers and bookings to start building your live demo.</span></div><button onClick={()=>onNavigate('Banquet Halls')}>Set up halls <ArrowUpRight size={15}/></button></div>
 <div className="stats-grid">
  <Stat label="Total Bookings" value={data.bookings.length} sub="All booking records" icon={ClipboardList}/>
  <Stat label="Confirmed Events" value={confirmed.length} sub="Confirmed bookings" icon={CalendarCheck}/>
  <Stat label="Upcoming Events" value={upcoming.length} sub="From today onward" icon={CalendarDays}/>
  <Stat label="Total Halls" value={data.halls.length} sub="Venue spaces added" icon={Building2}/>
  <Stat label="Payments Received" value={money(totalRevenue)} sub="Recorded collections" icon={Wallet}/>
  <Stat label="Outstanding (Indicative)" value={money(outstanding)} sub="Booking amount less advance" icon={IndianRupee}/>
 </div>
 <div className="dashboard-grid">
  <section className="panel chart-panel"><div className="panel-head"><div><h3>Business overview</h3><p>Recorded payments and expenses</p></div><span className="subtle-pill">All records</span></div>
   <div className="overview-numbers"><div><span>Collections</span><b>{money(totalRevenue)}</b></div><div><span>Expenses</span><b>{money(expenses)}</b></div><div><span>Net recorded</span><b>{money(totalRevenue-expenses)}</b></div></div>
   <div className="bar-chart">{['Payments','Expenses'].map((label,i)=>{const val=i?expenses:totalRevenue;return <div className="bar-row" key={label}><span>{label}</span><div className="bar-track"><div className={`bar-fill ${i?'muted':''}`} style={{width:`${Math.max(val?4:0,val/max*100)}%`}}/></div><b>{money(val)}</b></div>})}</div>
   <div className="chart-foot"><span><i className="dot black"/> Payments</span><span><i className="dot grey"/> Expenses</span><small>Based on entries you record</small></div>
  </section>
  <section className="panel"><div className="panel-head"><div><h3>Upcoming events</h3><p>Next scheduled bookings</p></div><button className="text-btn" onClick={()=>onNavigate('Bookings')}>View all <ArrowUpRight size={14}/></button></div>
   {events.length?<div className="event-list">{events.map(e=><div className="event-row" key={e.id}><div className="event-date"><b>{e.date?new Date(e.date+'T00:00:00').getDate():'—'}</b><span>{e.date?new Date(e.date+'T00:00:00').toLocaleDateString('en',{month:'short'}):'DATE'}</span></div><div className="event-info"><b>{e.event||'Event booking'}</b><span>{e.customer} · {e.hall||'Hall not assigned'}</span></div><Status value={e.status}/></div>)}</div>:<EmptyState icon={CalendarDays} title="No upcoming events" text="Your next scheduled events will appear here." action={()=>onNavigate('Bookings')} label="Open bookings"/>}
  </section>
 </div>
 <div className="bottom-grid"><section className="panel"><div className="panel-head"><div><h3>Quick actions</h3><p>Jump into everyday tasks</p></div></div><div className="quick-grid">{[['New booking',ClipboardList,'Bookings'],['Add a hall',Building2,'Banquet Halls'],['Add customer',Users,'Customers'],['Record payment',Wallet,'Payments']].map(([label,Icon,p])=><button className="quick-action" key={label} onClick={()=>onNavigate(p)}><span><Icon size={18}/></span><b>{label}</b><ArrowUpRight size={14}/></button>)}</div></section><section className="panel"><div className="panel-head"><div><h3>Workspace checklist</h3><p>Set up your demo environment</p></div></div><div className="check-list">{[['Add your banquet halls',data.halls.length],['Add customer records',data.customers.length],['Create your first booking',data.bookings.length],['Record a payment',data.payments.length]].map(([t,n])=><div className="check-row" key={t}><CheckCircle2 size={17} className={n?'checked':''}/><span>{t}</span><small>{n?'Added':'To do'}</small></div>)}</div></section></div>
 </>
}
function Status({value}){const cls=String(value||'').toLowerCase().replaceAll(' ','-');return <span className={`status ${cls}`}>{value||'Not set'}</span>}
function EmptyState({icon:Icon,title,text,action,label}){return <div className="empty-state"><div className="empty-icon"><Icon size={22}/></div><b>{title}</b><p>{text}</p>{action&&<button className="text-btn" onClick={action}>{label||'Get started'} <ArrowUpRight size={14}/></button>}</div>}
function RecordsPage({page,rows,query,setQuery,onAdd,onEdit,onDelete}){
 const schema=SCHEMAS[page]
 if(!schema)return <PageHeading eyebrow="WORKSPACE" title={page} desc="This section is being prepared for the demo."/>
 const cols=Object.keys(rows[0]||{}).filter(k=>!['id','createdAt'].includes(k)).slice(0,5)
 const displayCols=cols.length?cols:schema.fields.slice(0,4).map(f=>f[0])
 return <><PageHeading eyebrow="MANAGE YOUR BUSINESS" title={page} desc={`Create, view and manage your ${page.toLowerCase()} records.`} action={onAdd} actionLabel={`Add ${page==='Bookings'?'Booking':page==='Banquet Halls'?'Hall':page==='Customers'?'Customer':'Record'}`}/>
 <div className="panel records-panel"><div className="records-toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={`Search ${page.toLowerCase()}...`}/></div><div className="toolbar-right"><span className="subtle-pill">{rows.length} records</span><button className="outline-btn" onClick={()=>setQuery('')}><SlidersHorizontal size={15}/> Clear filter</button></div></div>
 {rows.length?<div className="table-wrap"><table><thead><tr>{displayCols.map(c=><th key={c}>{labelFor(c)}</th>)}<th>Status</th><th className="actions-col">Actions</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}>{displayCols.map(c=><td key={c}>{c==='amount'||c==='price'||c==='total'||c==='advance'||c==='subtotal'||c==='tax'?money(row[c]):c==='date'||c==='due'?dateLabel(row[c]):row[c]||'—'}</td>)}<td><Status value={row.status||'Added'}/></td><td><div className="row-actions"><button title="Edit" onClick={()=>onEdit(row)}><Pencil size={15}/></button><button title="Delete" onClick={()=>onDelete(row.id)}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div>:<EmptyState icon={iconFor(page)} title={`No ${page.toLowerCase()} yet`} text="Add your own details to begin. Numeric values are intentionally left blank until you enter them." action={onAdd} label={`Add first ${page==='Bookings'?'booking':'record'}`}/>}
 </div></>
}
function labelFor(k){return ({name:'Name',customer:'Customer',phone:'Mobile',event:'Event type',hall:'Hall',date:'Date',amount:'Amount',advance:'Advance',price:'Price',status:'Status',title:'Title',role:'Role',quantity:'Quantity',total:'Total',booking:'Booking ref',email:'Email',source:'Source',guests:'Guests',service:'Service',category:'Category',owner:'Assigned to'})[k]||k.replace(/([A-Z])/g,' $1').replace(/^./,s=>s.toUpperCase())}
function iconFor(p){return p==='Bookings'?ClipboardList:p==='Banquet Halls'?Building2:p==='Customers'?Users:p==='Inventory'?Package:p==='Payments'?Wallet:FileText}
function CalendarPage({bookings,onAdd}){const [month,setMonth]=useState(new Date());const year=month.getFullYear(),m=month.getMonth(),first=new Date(year,m,1).getDay(),days=new Date(year,m+1,0).getDate();const cells=[...Array(first).fill(null),...Array(days).keys()].map(x=>x===null?null:x+1);return <><PageHeading eyebrow="SCHEDULING" title="Event calendar" desc="Review event dates and booking schedules." action={onAdd} actionLabel="Add booking"/><div className="panel calendar-panel"><div className="calendar-head"><button className="outline-btn" onClick={()=>setMonth(new Date(year,m-1,1))}>← Previous</button><h3>{month.toLocaleDateString('en',{month:'long',year:'numeric'})}</h3><button className="outline-btn" onClick={()=>setMonth(new Date(year,m+1,1))}>Next →</button></div><div className="calendar-grid">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><div className="weekday" key={d}>{d}</div>)}{cells.map((d,i)=><div className={`calendar-cell ${!d?'blank':''}`} key={i}>{d&&<><b>{d}</b>{bookings.filter(b=>b.date===`${year}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`).map(b=><div className="calendar-event" key={b.id}>{b.customer} · {b.event}</div>)}</>}</div>)}</div></div></>}
function Availability({data,onAdd}){return <><PageHeading eyebrow="VENUE SCHEDULING" title="Hall availability" desc="A quick view of your halls and assigned booking dates." action={onAdd} actionLabel="New booking"/><div className="hall-grid">{data.halls.length?data.halls.map(h=><div className="panel hall-card" key={h.id}><div className="hall-card-top"><div className="hall-symbol"><Building2/></div><Status value={h.status||'Active'}/></div><h3>{h.name}</h3><p>{h.type||'Venue space'} · Capacity {h.capacity||'Not set'}</p><div className="hall-bookings">{data.bookings.filter(b=>b.hall?.toLowerCase()===h.name?.toLowerCase()&&b.status!=='Cancelled').length} booking(s) linked</div><button className="text-btn" onClick={onAdd}>Create booking <ArrowUpRight size={14}/></button></div>):<div className="panel wide-empty"><EmptyState icon={Building2} title="No halls added" text="Add your venue spaces to start managing availability." action={()=>{}} label=""/></div>}</div></>}
function Reports({data,revenue,expenses}){const counts=[['Bookings',data.bookings.length],['Halls',data.halls.length],['Customers',data.customers.length],['Vendors',data.vendors.length],['Staff',data.staff.length],['Inventory items',data.inventory.length]];return <><PageHeading eyebrow="BUSINESS INTELLIGENCE" title="Reports & analytics" desc="A live summary calculated from the records entered in this demo."/><div className="stats-grid report-stats">{counts.map(([l,v])=><Stat key={l} label={l} value={v} sub="Current records" icon={ChartNoAxesCombined}/>)}</div><div className="report-grid"><div className="panel report-card"><div className="panel-head"><div><h3>Financial snapshot</h3><p>Based on saved transactions</p></div></div><div className="report-line"><span>Payments received</span><b>{money(revenue)}</b></div><div className="report-line"><span>Expenses recorded</span><b>{money(expenses)}</b></div><div className="report-line strong"><span>Net recorded balance</span><b>{money(revenue-expenses)}</b></div></div><div className="panel report-card"><div className="panel-head"><div><h3>Booking status</h3><p>Distribution of your bookings</p></div></div>{['Enquiry','Tentative','Confirmed','Completed','Cancelled'].map(s=><div className="report-line" key={s}><span>{s}</span><b>{data.bookings.filter(b=>b.status===s).length}</b></div>)}</div></div></>}
function Notifications({data}){const items=[...data.bookings.filter(x=>x.status==='Tentative').map(x=>({title:'Tentative booking needs confirmation',desc:`${x.customer} · ${x.event||'Event'}`,date:x.date})),...data.inventory.filter(x=>x.minimum!==''&&Number(x.quantity)<=Number(x.minimum)).map(x=>({title:'Inventory low-stock alert',desc:x.name,date:''}))];return <><PageHeading eyebrow="UPDATES" title="Notifications" desc="Important reminders generated from your local demo records."/><div className="panel notification-panel">{items.length?items.map((x,i)=><div className="notification-row" key={i}><div className="notification-icon"><Bell size={17}/></div><div><b>{x.title}</b><span>{x.desc}</span></div><small>{dateLabel(x.date)}</small></div>):<EmptyState icon={Bell} title="You're all caught up" text="Booking reminders and inventory alerts will appear here when relevant records are added."/>}</div></>}
function SettingsPage({onExport,onImport,onReset,fileRef,importData,data}){return <><PageHeading eyebrow="CONFIGURATION" title="Settings & data" desc="Manage your demo workspace, backup and local records."/><div className="settings-grid"><div className="panel setting-card"><div className="setting-icon"><Database/></div><h3>Local data storage</h3><p>All records are saved in this browser on this computer. No data is sent to a server.</p><div className="setting-meta"><span>Storage mode</span><b>Browser LocalStorage</b></div><div className="setting-meta"><span>Saved modules</span><b>{Object.values(data).reduce((n,a)=>n+a.length,0)} records</b></div></div><div className="panel setting-card"><div className="setting-icon"><Download/></div><h3>Backup & restore</h3><p>Download a JSON backup or restore a previously exported demo backup.</p><button className="primary-btn full" onClick={onExport}><Download size={16}/> Export backup</button><button className="outline-btn full" onClick={onImport}><Upload size={16}/> Import backup</button><input ref={fileRef} type="file" accept="application/json" hidden onChange={importData}/></div><div className="panel setting-card danger-card"><div className="setting-icon"><RotateCcw/></div><h3>Reset demo data</h3><p>Clear all saved records from this browser. This cannot be undone unless you have a backup.</p><button className="danger-btn full" onClick={onReset}><Trash2 size={16}/> Clear local demo data</button></div></div><div className="info-note"><ShieldCheck size={18}/><div><b>Demo security notice</b><span>This is a presentation prototype. The demo login is not production-grade authentication. Do not enter confidential customer or payment information.</span></div></div></>}
function RecordModal({page,schema,initial,onClose,onSave}){const [values,setValues]=useState(()=>Object.fromEntries(schema.fields.map(f=>[f[0],initial?.[f[0]]??''])));const [error,setError]=useState('');const change=(k,v)=>setValues(p=>({...p,[k]:v}));const submit=e=>{e.preventDefault();const required=schema.fields.filter(f=>f[3]===true);const missing=required.find(f=>!String(values[f[0]]||'').trim());if(missing){setError(`${missing[1]} is required.`);return}onSave(values)};return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><form className="modal" onSubmit={submit}><div className="modal-head"><div><div className="eyebrow">{initial?'UPDATE RECORD':'NEW RECORD'} · {page.toUpperCase()}</div><h2>{initial?'Edit record':schema.title}</h2></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div><div className="modal-body"><div className="form-grid">{schema.fields.map(f=><label className={f[2]==='textarea'?'field full-field':'field'} key={f[0]}><span>{f[1]}{f[3]===true?' *':''}</span>{f[2]==='select'?<select value={values[f[0]]} onChange={e=>change(f[0],e.target.value)}><option value="">Select {f[1].toLowerCase()}</option>{f[3].map(o=><option key={o}>{o}</option>)}</select>:f[2]==='textarea'?<textarea rows="3" value={values[f[0]]} onChange={e=>change(f[0],e.target.value)} placeholder="Enter details..."/>:<input type={f[2]} min={f[2]==='number'?'0':undefined} step={f[2]==='number'?'any':undefined} value={values[f[0]]} onChange={e=>change(f[0],e.target.value)} placeholder={f[2]==='number'?'Enter your own value':'Enter '+f[1].toLowerCase()}/>}</label>)}</div>{error&&<div className="form-error">{error}</div>}<p className="form-hint">Numeric fields are blank by default. Enter your own business values; nothing is pre-assumed.</p></div><div className="modal-foot"><button type="button" className="outline-btn" onClick={onClose}>Cancel</button><button className="primary-btn" type="submit"><Save size={16}/>{initial?'Save changes':'Save record'}</button></div></form></div>}
export default App
