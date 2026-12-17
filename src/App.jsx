import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  AlarmClock, Apple, CalendarDays, Check, ChevronDown, CircleDollarSign,
  Dumbbell, FileText, Footprints, HeartPulse, Home, LayoutGrid, ListTodo,
  Moon, NotebookPen, Plus, Search, Settings, Sparkles, Timer, Trash2,
  TrendingUp, User, WalletCards, X, Sun, Bell, Menu
} from 'lucide-react'

const STORAGE_KEY = 'luma-planner-v1'

const seed = {
  profile: { name: '', pronouns: 'Neutral', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, language: 'English', weekStart: 'Mon', timeFormat: '12h', units: 'Metric', currency: 'USD', assistantOn: true, about: '' },
  appearance: { theme: 'system', accent: 'apricot', textSize: 'normal', reduceMotion: false, glass: true },
  tasks: [
    { id: 'seed-task-1', title: 'Review weekly priorities', date: new Date().toISOString().slice(0, 10), category: 'Personal', priority: 'Medium', done: false, repeat: 'None', subtasks: [] },
  ],
  events: [],
  work: [],
  timerSessions: [],
  habits: [],
  habitChecks: {},
  counters: [{ id: 'steps', title: 'Steps', value: 0, goal: 8000 }],
  care: {},
  careProducts: [],
  supplements: [],
  workouts: [],
  groceries: [],
  expenses: [],
  incomes: [],
  bills: [],
  goals: [],
  notes: [],
  boardItems: [],
  conversations: [],
  memory: [],
  account: { signedIn: false, email: '', backupEmail: '' },
  trash: [],
  notificationPreferences: { app: true, push: false, email: false, quiet: false, quietFrom: '22:00', quietUntil: '08:00', morningSummary: '08:00', reminders: true, missed: true, habitStreaks: true, bills: true, supplements: false },
  navigationPreferences: { startPage: '/app/today', hiddenSections: [], sectionOrder: [] },
  memory: [],
  memoryEnabled: false,
  stylePreferences: { formality: 'Natural', length: 'Balanced', emoji: 'Sometimes', format: 'Lists' },
}

function useStore() {
  const [store, setStore] = useState(() => {
    try {
      return { ...seed, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }
    } catch {
      return seed
    }
  })
  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(store)), [store])
  const update = (key, value) => setStore(s => ({ ...s, [key]: typeof value === 'function' ? value(s[key]) : value }))
  return [store, update, setStore]
}

const appStore = { current: null, set: null }

function uid(prefix = 'item') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function App() {
  const [store, update, setStore] = useStore()
  appStore.current = store
  appStore.set = setStore
  useEffect(() => {
    document.documentElement.dataset.theme = store.appearance.theme === 'dark' ? 'dark' : store.appearance.theme === 'light' ? 'light' : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  }, [store.appearance.theme])
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/app/today" replace />} />
        <Route path="/login" element={<Navigate to="/app/today" replace />} />
        <Route path="/buy" element={<Navigate to="/app/today" replace />} />
        <Route path="/help/login" element={<SimplePublic title="Can’t sign in?" />} />
        <Route path="/privacy" element={<SimplePublic title="Privacy" />} />
        <Route path="/terms" element={<SimplePublic title="Terms" />} />
        <Route path="/cookies" element={<SimplePublic title="Cookie policy" />} />
        <Route path="/refunds" element={<SimplePublic title="Refunds and cancellation" />} />
        <Route path="/ai-and-data" element={<SimplePublic title="AI and data use" />} />
        <Route path="/accessibility" element={<SimplePublic title="Accessibility" />} />
        <Route path="/contact" element={<SimplePublic title="Contact" />} />
        <Route path="/app/*" element={<AppShell store={store} update={update} />} />
        <Route path="/settings/*" element={<AppShell store={store} update={update} />} />
        <Route path="/admin/users" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

function Brand({ small = false }) {
  return <span className={`brand ${small ? 'small' : ''}`}><span className="brand-mark"><Sparkles size={18} /></span><span>Luma Planner</span></span>
}

function SimplePublic({ title }) {
  return <div className="public-page"><header className="public-header"><Brand /><NavLink to="/">Back to Luma</NavLink></header><main className="legal-page"><h1>{title}</h1><p>This local-first planner provides clear controls for privacy, account access and data management. Review the settings and exported data before deleting or sharing information.</p></main></div>
}

function AppShell({ store, update }) {
  const location = useLocation()
  const [mobileNav, setMobileNav] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)
  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
        event.preventDefault()
        setSearchOpen(true)
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setAssistantOpen(true)
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])
  const isSettings = location.pathname.startsWith('/settings')
  return <div className="app-shell">
    <header className="app-header">
      <div className="app-header-left"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(v => !v)}><Menu /></button><NavLink to="/app/today" className="brand-link"><Brand small /></NavLink></div>
      <nav className="section-nav">{[{to:'/app/today',label:'Day',icon:LayoutGrid},{to:'/app/habits',label:'Health',icon:HeartPulse},{to:'/app/groceries',label:'Home & money',icon:Home},{to:'/app/notebook',label:'Notes',icon:NotebookPen}].map(i => <NavLink key={i.to} to={i.to} className={({isActive}) => isActive ? 'active' : ''}><i.icon size={17}/>{i.label}</NavLink>)}</nav>
      <div className="header-actions">
        <button className="icon-btn" title="Search (Ctrl+F)" onClick={() => setSearchOpen(true)}><Search /></button>
        <button className="icon-btn" title="Quick add" onClick={() => setQuickAddOpen(true)}><Plus /></button>
        <button className="icon-btn" title="Notifications" onClick={() => setNotificationsOpen(v => !v)}><Bell /></button>
        <button className="avatar" title="Profile" onClick={() => setProfileOpen(v => !v)}>{store.profile.name?.[0] || 'L'}</button>
      </div>
    </header>
    {profileOpen && <div className="profile-popover card"><b>{store.profile.name || 'Local planner'}</b><span className="muted">No account required</span><NavLink to="/settings/profile" onClick={()=>setProfileOpen(false)}>Profile & settings</NavLink><NavLink to="/settings/notifications" onClick={()=>setProfileOpen(false)}>Notifications</NavLink><NavLink to="/settings/about" onClick={()=>setProfileOpen(false)}>About & feedback</NavLink></div>}
    {notificationsOpen && <div className="notifications-popover card"><h3>Notifications</h3><p className="muted">No new notifications.</p><NavLink to="/settings/notifications" onClick={()=>setNotificationsOpen(false)}>Notification settings</NavLink></div>}
    {isSettings ? <SettingsShell store={store} update={update} /> : <>
      <nav className={`sub-nav ${mobileNav ? 'open' : ''}`}><SubNav location={location.pathname} /></nav>
      <main className="app-main"><AppRoute location={location.pathname} store={store} update={update}/></main>
    </>}
    <div className="global-assistant"><button className="global-assistant-toggle" onClick={()=>setAssistantOpen(v=>!v)}><Sparkles size={16}/>Ask</button>{assistantOpen && <div className="global-assistant-panel card"><div className="chat-input"><input placeholder="Ask or describe a change"/><button className="btn primary" onClick={()=>setAssistantOpen(false)}>Send</button></div></div>}</div>
    {searchOpen && <SearchDialog store={store} onClose={()=>setSearchOpen(false)} />}
    {quickAddOpen && <QuickAddDialog store={store} update={update} onClose={()=>setQuickAddOpen(false)} />}
  </div>
}

function AppRoute({ location, store, update }) {
  if (location === '/app/tasks') return <Tasks store={store} update={update}/>
  if (location === '/app/calendar') return <CalendarPage store={store} update={update}/>
  if (location === '/app/work') return <Work store={store} update={update}/>
  if (location === '/app/timer') return <TimerPage store={store} update={update}/>
  if (location === '/app/habits') return <Habits store={store} update={update}/>
  if (location === '/app/care') return <Care store={store} update={update}/>
  if (location === '/app/supplements') return <Supplements store={store} update={update}/>
  if (location === '/app/fitness') return <Fitness store={store} update={update}/>
  if (location === '/app/groceries') return <Groceries store={store} update={update}/>
  if (location === '/app/money') return <Money store={store} update={update}/>
  if (location === '/app/goals') return <Goals store={store} update={update}/>
  if (location === '/app/notebook') return <Notebook store={store} update={update}/>
  if (location === '/app/vision') return <Vision store={store} update={update}/>
  if (location === '/app/assistant') return <Assistant store={store} update={update}/>
  return <Today store={store} update={update}/>
}

function SubNav({ location }) {
  let items
  if (location.includes('/habits') || location.includes('/care') || location.includes('/supplements') || location.includes('/fitness')) items = [['/app/habits','Habits'],['/app/care','Care'],['/app/supplements','Supplements'],['/app/fitness','Fitness']]
  else if (location.includes('/groceries') || location.includes('/money') || location.includes('/goals')) items = [['/app/groceries','Groceries & meals'],['/app/money','Money'],['/app/goals','Goals']]
  else if (location.includes('/notebook') || location.includes('/vision') || location.includes('/assistant')) items = [['/app/notebook','Notebook'],['/app/vision','Vision board'],['/app/assistant','Assistant']]
  else items = [['/app/today','Today'],['/app/tasks','Tasks'],['/app/calendar','Calendar'],['/app/work','Work'],['/app/timer','Timer']]
  return items.map(([to,label]) => <NavLink key={to} to={to}>{label}</NavLink>)
}

function SearchDialog({ store, onClose }) {
  const [query,setQuery]=useState('')
  const results=[]
  const haystack=[
    ...store.tasks.map(x=>({type:'Task',title:x.title,to:'/app/tasks'})),
    ...store.events.map(x=>({type:'Event',title:x.title,to:'/app/calendar'})),
    ...store.notes.map(x=>({type:'Note',title:x.title,to:'/app/notebook'})),
    ...store.habits.map(x=>({type:'Habit',title:x.title,to:'/app/habits'})),
    ...store.goals.map(x=>({type:'Goal',title:x.title,to:'/app/goals'})),
  ]
  haystack.forEach(x=>{if(!query.trim()||x.title.toLowerCase().includes(query.toLowerCase()))results.push(x)})
  return <div className="modal-backdrop" role="dialog" aria-modal="true" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="dialog-card"><div className="dialog-heading"><h2>Search the planner</h2><button className="icon-btn" onClick={onClose}><X/></button></div><input autoFocus value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tasks, events, notes and habits"/><div className="search-results">{results.length?results.slice(0,20).map((x,i)=><NavLink key={i} to={x.to} onClick={onClose}><b>{x.title}</b><span>{x.type}</span></NavLink>):<p className="muted">No matching entries.</p>}</div></section></div>
}

function QuickAddDialog({ store, update, onClose }) {
  const [type,setType]=useState('Task')
  const [title,setTitle]=useState('')
  const [amount,setAmount]=useState('')
  const navigate=useNavigate()
  const create=()=>{
    if(!title.trim())return
    const today=new Date().toISOString().slice(0,10)
    if(type==='Task'||type==='Reminder'||type==='Habit'){
      if(type==='Habit')update('habits',[...store.habits,{id:uid('habit'),title:title.trim(),done:{}}])
      else update('tasks',[...store.tasks,{id:uid(type==='Reminder'?'reminder':'task'),title:title.trim(),date:today,category:'Personal',priority:'Medium',done:false,repeat:type==='Reminder'?'Until checked':'None',subtasks:[],type:type.toLowerCase()}])
    }
    if(type==='Event')update('events',[...store.events,{id:uid('event'),title:title.trim(),time:'09:00',date:today}])
    if(type==='Expense')update('expenses',[...store.expenses,{id:uid('expense'),amount:Number(amount||0),title:title.trim(),category:'Other',date:today,person:'Shared'}])
    if(type==='Note')update('notes',[...store.notes,{id:uid('note'),title:title.trim(),body:'',dayNoteDate:today}])
    if(type==='Grocery')update('groceries',[...store.groceries,{id:uid('grocery'),title:title.trim(),done:false,date:today,kind:'list',quantity:'',list:'Quick add'}])
    onClose()
  }
  const choices=[['Task','T'],['Reminder','R'],['Event','E'],['Expense','$'],['Note','N'],['Grocery','G'],['Habit','H']]
  useEffect(()=>{
    const handler=(e)=>{
      if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return
      const match=choices.find(([,key])=>e.key.toLowerCase()===key.toLower())
      if(match) setType(match[0])
    }
    window.addEventListener('keydown',handler)
    return()=>window.removeEventListener('keydown',handler)
  },[])
  return <div className="modal-backdrop" role="dialog" aria-modal="true" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="dialog-card quick-add"><div className="dialog-heading"><h2>Quick add</h2><button className="icon-btn" onClick={onClose}><X/></button></div><div className="quick-types">{choices.map(([name,key])=><button key={name} className={type===name?'active':''} onClick={()=>setType(name)}><b>{name}</b><kbd>{key}</kbd></button>)}</div><label>{type==='Expense'?'Description':'Title'}<input autoFocus value={title} onChange={e=>setTitle(e.target.value)} placeholder={type==='Task'?'Tomorrow at 3pm':`New ${type.toLowerCase()}`}/></label>{type==='Expense'&&<label>Amount<input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00"/></label>}<div className="dialog-actions"><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" disabled={!title.trim()||(type==='Expense'&&!amount)} onClick={create}>Create</button></div></section></div>
}

function Page({ title, subtitle, children, actions }) {
  return <div className="page"><div className="page-heading"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{actions}</div>{children}</div>
}

function EmptyState({ icon: Icon, title, text, action, onAction }) {
  return <div className="empty-state">{Icon && <Icon size={30}/>}<h3>{title}</h3><p>{text}</p>{action && <button className="btn primary" onClick={onAction}><Plus size={16}/>{action}</button>}</div>
}

function Today({ store, update }) {
  const navigate = useNavigate()
  const [selectedDay, setSelectedDay] = useState(3)
  const today = new Date()
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today); d.setDate(today.getDate() - today.getDay() + 1 + i)
    return d
  })
  const selectedTasks = store.tasks.filter(t => !t.done)
  return <Page title="Good afternoon" subtitle={today.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})} actions={<button className="btn soft">Office day</button>}><div className="day-layout"><section className="day-main"><div className="day-progress card"><div><b>{selectedTasks.length ? 'Keep going' : 'A fresh day'}</b><span>{selectedTasks.filter(t=>t.done).length} of {store.tasks.length} done</span></div><div className="progress-ring">{store.tasks.length ? Math.round(selectedTasks.filter(t=>t.done).length/store.tasks.length*100) : 0}%</div></div><div className="week-strip card">{days.map((d,i)=><button key={i} className={selectedDay===i?'active':''} onClick={()=>setSelectedDay(i)}><span>{d.toLocaleDateString(undefined,{weekday:'short'})}</span><b>{d.getDate()}</b></button>)}</div><div className="schedule card"><div className="card-heading"><h2>Schedule for {days[selectedDay].toLocaleDateString(undefined,{weekday:'long'})}</h2><button className="icon-btn" onClick={()=>navigate('/app/calendar')}><CalendarDays /></button></div>{store.events.length ? store.events.map(e=><div className="list-row" key={e.id}><b>{e.time}</b><span>{e.title}</span></div>) : <EmptyState icon={AlarmClock} title="The schedule is empty" text="Add the day’s items with time, title and repeat." action="Open calendar" onAction={()=>navigate('/app/calendar')} />}</div></section><aside className="day-aside"><div className="card"><h2>Today</h2>{store.tasks.length ? store.tasks.slice(0,5).map(t=><TaskLine key={t.id} task={t} />) : <p className="muted">No tasks yet.</p>}<button className="text-btn" onClick={()=>navigate('/app/tasks')}>Manage tasks</button></div></aside></div></Page>
}

function TaskLine({ task, onToggle, onDelete, onSelect }) {
  return <div className="task-line"><button className={`check ${task.done?'done':''}`} onClick={onToggle}>{task.done && <Check size={14}/>}</button><button className="task-title" onClick={onSelect}><b>{task.title}</b>{task.date && <span>{task.date} · {task.priority}</span>}</button>{onDelete && <button className="icon-btn danger" onClick={onDelete}><Trash2 size={15}/></button>}</div>
}

function Tasks({ store, update }) {
  const [view,setView]=useState('Upcoming'),[category,setCategory]=useState('All'),[title,setTitle]=useState(''),[selected,setSelected]=useState(null)
  const filtered=store.tasks.filter(t=>category==='All'||t.category===category).filter(t=>view==='Done'?t.done:view==='Today'?t.date===new Date().toISOString().slice(0,10):view==='Upcoming'?(!t.done&&(!t.date||t.date>=new Date().toISOString().slice(0,10))):true)
  const add=()=>{
    if(!title.trim())return
    let parsedTitle=title.trim(), date=new Date().toISOString().slice(0,10)
    if(/tomorrow/i.test(parsedTitle)){const d=new Date();d.setDate(d.getDate()+1);date=d.toISOString().slice(0,10);parsedTitle=parsedTitle.replace(/tomorrow/i,'').replace(/\s+/g,' ').trim()}
    const task={id:uid('task'),title:parsedTitle||title.trim(),date,category:'Personal',priority:'Medium',done:false,repeat:'None',subtasks:[]}
    update('tasks',[...store.tasks,task]);setTitle('')
  }
  const patch=(id,p)=>update('tasks',store.tasks.map(t=>t.id===id?{...t,...p}:t))
  const remove=(id)=>{update('tasks',store.tasks.filter(t=>t.id!==id));update('trash',[...store.trash,{type:'task',item:store.tasks.find(t=>t.id===id)}]);setSelected(null)}
  return <Page title="Tasks & reminders" subtitle="Personal and work to-dos, reminders and subtasks." actions={<div className="segmented small">{['Today','Upcoming','All','Done'].map(v=><button key={v} className={view===v?'active':''} onClick={()=>setView(v)}>{v}</button>)}</div>}><div className="two-column"><section className="card"><div className="inline-form"><input value={title} onChange={e=>setTitle(e.target.value)} onKeyDown={e=>e.key==='Enter'&&add()} placeholder='New task — try “tomorrow at 3pm”'/><button className="btn primary" onClick={add}>Add</button></div><div className="filter-row"><div className="segmented small">{['All','Personal','Work'].map(c=><button key={c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c}</button>)}</div></div>{filtered.length?<div className="task-list">{filtered.map(t=><TaskLine key={t.id} task={t} onToggle={()=>patch(t.id,{done:!t.done})} onDelete={()=>remove(t.id)} onSelect={()=>setSelected(t)} />)}</div>:<EmptyState icon={ListTodo} title="No tasks yet" text="Type a task above to get started."/>}</section><aside className="card detail-panel"><h2>{selected?'Task details':'Selected'}</h2>{selected? <><input className="full-input" value={selected.title} onChange={e=>setSelected({...selected,title:e.target.value})}/><label>Date<input type="date" value={selected.date||''} onChange={e=>setSelected({...selected,date:e.target.value})}/></label><label>Priority<select value={selected.priority} onChange={e=>setSelected({...selected,priority:e.target.value})}><option>High</option><option>Medium</option><option>Low</option><option>None</option></select></label><button className="btn primary" onClick={()=>{patch(selected.id,selected);setSelected(null)}}>Save</button></>:<p className="muted">Click a task’s title to edit it.</p>}</aside></div></Page>
}

function CalendarPage({ store, update }) {
  const [month,setMonth]=useState(new Date())
  const [view,setView]=useState('Month')
  const year=month.getFullYear(), mon=month.getMonth()
  const first=new Date(year,mon,1), start=new Date(first); start.setDate(first.getDate()-((first.getDay()+6)%7))
  const days=Array.from({length:35},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);return d})
  const addEvent=()=>{const title=prompt('Event title');if(!title)return;update('events',[...store.events,{id:uid('event'),title,time:'09:00',date:new Date().toISOString().slice(0,10)}])}
  const moveToDate=(eventId,date)=>{update('events',store.events.map(e=>e.id===eventId?{...e,date}:e));update('tasks',store.tasks.map(t=>t.id===eventId?{...t,date}:t))}
  return <Page title="Calendar" actions={<div className="segmented small">{['Week','Month'].map(v=><button key={v} className={view===v?'active':''} onClick={()=>setView(v)}>{v}</button>)}</div>}><div className="calendar-layout"><section className="card calendar-main"><div className="calendar-toolbar"><button className="icon-btn" onClick={()=>setMonth(new Date(year,mon-1,1))}>‹</button><b>{month.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b><button className="icon-btn" onClick={()=>setMonth(new Date(year,mon+1,1))}>›</button><button className="btn soft" onClick={()=>setMonth(new Date())}>Today</button></div><div className="calendar-grid">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=><div className="weekday" key={d}>{d}</div>)}{days.map(d=><button key={d.toISOString()} className={`calendar-day ${d.getMonth()!==mon?'muted-day':''} ${d.toDateString()===new Date().toDateString()?'today':''}`} onDoubleClick={addEvent} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain');if(id)moveToDate(id,d.toISOString().slice(0,10))}}><span>{d.getDate()}</span>{store.events.filter(e=>e.date===d.toISOString().slice(0,10)).map(e=><b className="event-chip" draggable key={e.id} onDragStart={x=>x.dataTransfer.setData('text/plain',e.id)}>{e.title}</b>)}</button>)}</div></section><aside className="card"><h2>Highlights</h2>{store.events.length?store.events.map(e=><div className="list-row" key={e.id}><b>{e.time}</b><span>{e.title}</span></div>):<EmptyState icon={CalendarDays} title="No highlights" text="Double-click a day to add an event."/>}</aside></div></Page>
}

function Work({ store, update }) {
  const [title,setTitle]=useState(''),[time,setTime]=useState(''),[priority,setPriority]=useState('Medium'),[mode,setMode]=useState('Day'),[status,setStatus]=useState('To do')
  const add=()=>{if(!title.trim())return;const task={id:uid('task'),title:title.trim(),time,priority,done:false,status,date:new Date().toISOString().slice(0,10),category:'Work',repeat:'None',subtasks:[]};update('work',[...store.work,task]);update('tasks',[...store.tasks,task]);setTitle('')}
  const toggle=(task)=>{const done=!task.done;update('work',store.work.map(w=>w.id===task.id?{...w,done}:w));update('tasks',store.tasks.map(t=>t.id===task.id?{...t,done}:t))}
  const remove=(task)=>{update('work',store.work.filter(w=>w.id!==task.id));update('tasks',store.tasks.filter(t=>t.id!==task.id))}
  return <Page title="Work" subtitle="Work tasks with priorities and weekly planning." actions={<div className="segmented small">{['Day','Week'].map(v=><button key={v} className={mode===v?'active':''} onClick={()=>setMode(v)}>{v}</button>)}</div>}><div className="two-column"><section className="card"><h2>Plan for the day</h2><div className="inline-form"><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Add a task"/><input className="time-input" value={time} onChange={e=>setTime(e.target.value)} placeholder="Time"/></div><div className="segmented small">{['High','Medium','Low','None'].map(p=><button key={p} className={priority===p?'active':''} onClick={()=>setPriority(p)}>{p}</button>)}</div><select value={status} onChange={e=>setStatus(e.target.value)}><option>To do</option><option>In progress</option><option>Waiting</option><option>Done</option></select><button className="btn primary" onClick={add}>Add</button>{store.work.length?<div className="task-list">{store.work.map(t=><TaskLine key={t.id} task={t} onToggle={()=>toggle(t)} onDelete={()=>remove(t)}/>)}</div>:<EmptyState icon={TrendingUp} title="No work tasks" text="Add a task above; time is optional."/>}</section><aside className="card"><h2>This week</h2>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i)=><div className="week-row" key={d}><b>{d}</b><span>{i===3?'Today':`${store.work.filter(w=>w.done).length} done`}</span></div>)}</aside></div></Page>
}

function TimerPage({ store, update }) {
  const savedTimer=(()=>{try{return JSON.parse(localStorage.getItem('luma-timer-state')||'null')}catch{return null}})()
  const [mode,setMode]=useState(savedTimer?.mode||'Work / rest'),[seconds,setSeconds]=useState(savedTimer?.seconds||25*60),[running,setRunning]=useState(Boolean(savedTimer?.running&&savedTimer?.deadline&&savedTimer.deadline>Date.now()))
  const [deadline,setDeadline]=useState(savedTimer?.deadline&&savedTimer.deadline>Date.now()?savedTimer.deadline:null)
  useEffect(()=>{localStorage.setItem('luma-timer-state',JSON.stringify({mode,seconds,running,deadline}))},[mode,seconds,running,deadline])
  useEffect(()=>{
    if(!running||!deadline)return
    const tick=()=>{const remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));setSeconds(remaining);if(remaining===0){setRunning(false);setDeadline(null);update('timerSessions',[...store.timerSessions,{id:uid('timer'),label:mode,duration:format(seconds||0),date:new Date().toISOString().slice(0,10)}])}}
    tick();const id=setInterval(tick,1000);return()=>clearInterval(id)
  },[running,deadline])
  const format=s=>`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`
  const reset=()=>{setRunning(false);setDeadline(null);setSeconds(25*60)}
  const toggle=()=>{if(running){const remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));setSeconds(remaining);setRunning(false);setDeadline(null)}else{setDeadline(Date.now()+seconds*1000);setRunning(true)}}
  return <Page title="Timer" subtitle="Focus, rest and time tracking."><div className="timer-layout"><section className="card timer-main"><div className="segmented">{['Work / rest','Countdown','Stopwatch'].map(m=><button key={m} className={mode===m?'active':''} onClick={()=>{setMode(m);reset()}}>{m}</button>)}</div><div className="timer-dial"><span>{mode}</span><strong>{format(seconds)}</strong></div><div className="timer-actions"><button className="btn primary" onClick={toggle}>{running?'Pause':'Start'}</button><button className="btn soft" onClick={reset}>Reset</button></div></section><aside className="card"><h2>Preset</h2>{['25 / 5','50 / 10','10 / 5','90 / 20'].map(p=><button className="preset" key={p} onClick={()=>{const [m]=p.split('/');setDeadline(null);setRunning(false);setSeconds(Number(m.trim())*60)}}>{p} min</button>)}<h2>Today</h2>{store.timerSessions.length?store.timerSessions.map(s=><div className="list-row" key={s.id}><span>{s.label}</span><b>{s.duration}</b></div>):<p className="muted">No timer sessions today.</p>}</aside></div></Page>
}

function Habits({ store, update }) {
  const [view,setView]=useState('Week'),[name,setName]=useState(''),[planned,setPlanned]=useState([])
  const add=()=>{if(!name.trim())return;update('habits',[...store.habits,{id:uid('habit'),title:name.trim(),done:{},plannedWeekdays:planned.length?planned:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],timesPerDay:1,unit:'',windowStart:'',windowEnd:'' }]);setName('');setPlanned([])}
  const toggle=(habit)=>{const key=new Date().toISOString().slice(0,10);update('habits',store.habits.map(h=>h.id===habit.id?{...h,done:{...h.done,[key]:!h.done[key]}}:h))}
  const streak=(habit)=>{
    const weekdays=habit.plannedWeekdays||['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
    let count=0
    for(let i=0;i<60;i++){const d=new Date();d.setDate(d.getDate()-i);const key=d.toISOString().slice(0,10);const day=d.toLocaleDateString(undefined,{weekday:'short'}).slice(0,3);if(!weekdays.includes(day))continue;if(habit.done?.[key])count++;else break}
    return count
  }
  return <Page title="Habits & trackers" actions={<div className="segmented small">{['Week','Month'].map(v=><button key={v} className={view===v?'active':''} onClick={()=>setView(v)}>{v}</button>)}</div>}><div className="two-column"><section className="card"><div className="inline-form"><input value={name} onChange={e=>setName(e.target.value)} placeholder="New habit"/><button className="btn primary" onClick={add}>Add</button></div><div className="weekday-buttons">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=><button key={d} className={planned.includes(d)?'active':''} onClick={()=>setPlanned(v=>v.includes(d)?v.filter(x=>x!==d):[...v,d])}>{d}</button>)}</div>{store.habits.length?<div className="task-list">{store.habits.map(h=><div className="task-line" key={h.id}><button className="check" onClick={()=>toggle(h)}>{h.done[new Date().toISOString().slice(0,10)]&&<Check/>}</button><div><b>{h.title}</b><span>{streak(h)} day streak · planned days</span></div><button className="icon-btn danger" onClick={()=>update('habits',store.habits.filter(x=>x.id!==h.id))}><Trash2 size={15}/></button></div>)}</div>:<EmptyState icon={Dumbbell} title="No habits yet" text="Add a habit and track it each day."/>}<h2>Trackers</h2><div className="tracker-grid">{['Heavy','Low','Okay','Good','Great'].map(m=><button key={m} className="soft-chip">{m}</button>)}</div></section><aside className="card"><h2>Counters</h2>{store.counters.map(c=><div className="counter-card" key={c.id}><div><b>{c.title}</b><span>goal {c.goal?.toLocaleString()}</span></div><input type="number" value={c.value} onChange={e=>update('counters',store.counters.map(x=>x.id===c.id?{...x,value:Number(e.target.value)}:x))}/></div>)}</aside></div></Page>
}

function Care({ store, update }) {
  const [step,setStep]=useState('')
  const [tab,setTab]=useState('Routine')
  const [productName,setProductName]=useState('')
  const [category,setCategory]=useState('Cleansers')
  const currentDay=new Date().toISOString().slice(0,10)
  const add=(group)=>{if(!step.trim())return;update('care',{...store.care,[currentDay]:{...(store.care[currentDay]||{}),[group]:[...(store.care[currentDay]?.[group]||[]),{id:uid('step'),title:step.trim(),done:false}]}});setStep('')}
  const addProduct=()=>{if(!productName.trim())return;update('careProducts',[...store.careProducts,{id:uid('care-product'),name:productName.trim(),category,needToBuy:false}]);setProductName('')}
  return <Page title="Care" subtitle="Skin and hair routines for each weekday." actions={<div className="segmented small">{['Routine','Products'].map(v=><button key={v} className={tab===v?'active':''} onClick={()=>setTab(v)}>{v}</button>)}</div>}><div className="week-strip card">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=><button key={d} className={d==='Thu'?'active':''}><b>{d}</b></button>)}</div>{tab==='Routine'?<><div className="inline-form"><input value={step} onChange={e=>setStep(e.target.value)} placeholder="Add a care step"/><button className="btn primary" onClick={()=>add('Morning')}>Add morning</button><button className="btn soft" onClick={()=>add('Evening')}>Add evening</button></div><div className="three-column">{['Morning','Evening','Hair'].map(group=>{const steps=store.care[currentDay]?.[group]||[];return <section className="card" key={group}><h2>{group}</h2>{steps.length?steps.map(s=><TaskLine key={s.id} task={s}/>):<p className="muted">No steps.</p>}</section>})}</div></>:<div className="two-column"><section className="card"><div className="inline-form"><input value={productName} onChange={e=>setProductName(e.target.value)} placeholder="Product name"/><select value={category} onChange={e=>setCategory(e.target.value)}><option>Cleansers</option><option>Serum</option><option>Moisturiser</option><option>SPF</option><option>Hair</option></select></div><button className="btn primary" onClick={addProduct}>Add product</button></section><section className="card">{store.careProducts.length?store.careProducts.map(p=><div className="list-row" key={p.id}><b>{p.name}</b><span>{p.category}</span><button className="btn soft" onClick={()=>update('careProducts',store.careProducts.map(x=>x.id===p.id?{...x,needToBuy:!x.needToBuy}:x))}>{p.needToBuy?'Bought':'Need to buy'}</button></div>):<p className="muted">No products yet.</p>}</section></div>}</Page>
}

function Supplements({ store, update }) {
  const [name,setName]=useState(''),[dose,setDose]=useState('1'),[timeOfDay,setTimeOfDay]=useState('Morning'),[stock,setStock]=useState('30'),[warning,setWarning]=useState('7')
  const add=()=>{if(!name.trim())return;update('supplements',[...store.supplements,{id:uid('supp'),title:name.trim(),dose,frequency:'Every day',timeOfDay,stock:Number(stock||0),warningDays:Number(warning||7),done:false}]);setName('')}
  const refill=(supplement)=>{const quantity=prompt('Pieces to add',String(supplement.packSize||30));if(!quantity)return;update('supplements',store.supplements.map(s=>s.id===supplement.id?{...s,stock:s.stock+Number(quantity||0)}:s))}
  const markTaken=(supplement)=>{update('supplements',store.supplements.map(s=>s.id===supplement.id?{...s,done:!s.done,stock:!s.done?Math.max(0,s.stock-Number(s.dose||1)):s.stock}:s))}
  return <Page title="Supplements" actions={<button className="btn primary" onClick={add}><Plus/>New supplement</button>}><section className="card supplement-form"><div className="form-row"><label>Name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Vitamin or supplement name"/></label><label>Dose / units<input value={dose} onChange={e=>setDose(e.target.value)} placeholder="1 capsule"/></label></div><div className="form-row"><label>Time of day<select value={timeOfDay} onChange={e=>setTimeOfDay(e.target.value)}><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label><label>Current stock<input type="number" value={stock} onChange={e=>setStock(e.target.value)}/></label></div><label>Warn when remaining (days)<input type="number" value={warning} onChange={e=>setWarning(e.target.value)}/></label></section>{store.supplements.length?<div className="card task-list">{store.supplements.map(s=><div className="list-row supplement-row" key={s.id}><button className={`check ${s.done?'done':''}`} onClick={()=>markTaken(s)}>{s.done&&<Check size={14}/>}</button><div><b>{s.title}</b><span>{s.dose} · {s.timeOfDay} · {s.stock} remaining</span></div>{s.stock<=s.warningDays&&<span className="warning-chip">Running low</span>}<button className="btn soft" onClick={()=>refill(s)}>Refill</button></div>)}</div>:<EmptyState icon={Apple} title="No supplements yet" text="Add vitamins and supplements with timing and stock."/>}</Page>
}

function Fitness({ store, update }) {
  const [mode,setMode]=useState('Log'),[minutes,setMinutes]=useState(''),[note,setNote]=useState(''),[title,setTitle]=useState(''),[type,setType]=useState('Fitness & strength')
  const save=()=>{if(!minutes)return;update('workouts',[...store.workouts,{id:uid('workout'),title:mode==='Plan'?(title||type):type,type,status:mode==='Plan'?'planned':'done',minutes:Number(minutes),note,date:new Date().toISOString().slice(0,10)}]);setMinutes('');setNote('');setTitle('')}
  return <Page title="Fitness" actions={<div className="segmented small">{['Log','Plan'].map(v=><button key={v} className={mode===v?'active':''} onClick={()=>setMode(v)}>{v}</button>)}</div>}><div className="three-column"><section className="card"><h2>{mode==='Log'?'Log a workout':'Plan a workout'}</h2><label>Type<select value={type} onChange={e=>setType(e.target.value)}>{['Fitness & strength','Yoga & stretching','Kundalini','Walks & cardio','Running'].map(v=><option key={v}>{v}</option>)}</select></label>{mode==='Plan'&&<label>Title<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Workout title"/></label>}<label>Minutes<input type="number" value={minutes} onChange={e=>setMinutes(e.target.value)}/></label><label>Note<input value={note} onChange={e=>setNote(e.target.value)}/></label><button className="btn primary" onClick={save}>{mode==='Log'?'Log':'Plan workout'}</button></section><section className="card"><h2>This week</h2><b>{store.workouts.filter(w=>w.status==='done').length} workouts</b><p className="muted">{store.workouts.filter(w=>w.status==='done').reduce((n,w)=>n+w.minutes,0)} active minutes</p></section><section className="card"><h2>Your rhythm</h2>{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=><div className="week-row" key={d}><b>{d}</b><span>{store.workouts.some(w=>w.status==='planned')?'Planned':'Rest'}</span></div>)}</section></div></Page>
}

function Groceries({ store, update }) {
  const [tab,setTab]=useState('Groceries'),[name,setName]=useState(''),[mealSlot,setMealSlot]=useState('Breakfast'),[ingredients,setIngredients]=useState(''),[servings,setServings]=useState('1')
  const add=()=>{
    if(!name.trim())return
    if(tab==='Groceries')update('groceries',[...store.groceries,{id:uid('grocery'),title:name.trim(),done:false,date:new Date().toISOString().slice(0,10),kind:'list',quantity:'',list:'Groceries'}])
    else update('groceries',[...store.groceries,{id:uid('dish'),title:name.trim(),done:false,date:new Date().toISOString().slice(0,10),kind:'meal',mealSlot,ingredients:ingredients.split('\n').map(s=>s.trim()).filter(Boolean),servings:Number(servings||1)}])
    setName('');setIngredients('')
  }
  const transferIngredients=()=>{
    const items=store.groceries.filter(g=>g.kind==='meal').flatMap(g=>g.ingredients||[]).filter((value,index,array)=>array.indexOf(value)===index)
    if(!items.length)return
    update('groceries',[...store.groceries,...items.map(title=>({id:uid('grocery'),title,done:false,date:new Date().toISOString().slice(0,10),kind:'list',quantity:'',list:'This week'}))])
  }
  return <Page title="Groceries & meals" actions={<div className="segmented small">{['Groceries','Meals this week'].map(v=><button key={v} className={tab===v?'active':''} onClick={()=>setTab(v)}>{v}</button>)}</div>}><div className="two-column"><section className="card">{tab==='Groceries'?<div className="inline-form"><input value={name} onChange={e=>setName(e.target.value)} placeholder="Add grocery"/><button className="btn primary" onClick={add}>Add</button></div>:<div className="meal-form"><label>Dish<input value={name} onChange={e=>setName(e.target.value)} placeholder="Dish name"/></label><div className="form-row"><label>Meal<select value={mealSlot} onChange={e=>setMealSlot(e.target.value)}><option>Breakfast</option><option>Lunch</option><option>Dinner</option></select></label><label>Servings<input type="number" value={servings} onChange={e=>setServings(e.target.value)} /></label></div><label>Ingredients, one per line<textarea value={ingredients} onChange={e=>setIngredients(e.target.value)} placeholder={'Rice — 1 kg\nTomatoes — 2'}/></label><button className="btn primary" onClick={add}>Add dish</button></div>}<div className="task-list">{store.groceries.filter(g=>g.kind=== (tab==='Groceries'?'list':'meal')).map(g=><TaskLine key={g.id} task={{...g,title:g.mealSlot?`${g.title} · ${g.mealSlot}`:g.title}} onToggle={()=>update('groceries',store.groceries.map(x=>x.id===g.id?{...x,done:!x.done}:x))} onDelete={()=>update('groceries',store.groceries.filter(x=>x.id!==g.id))}/>)}</div>{tab==='Meals this week'&&<button className="btn soft" onClick={transferIngredients}>Add ingredients to groceries</button>}</section><aside className="card"><h2>Shopping days</h2><div className="weekday-buttons">{['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=><button key={d}>{d}</button>)}</div>{tab==='Meals this week'&&<><h2>This week</h2><p className="muted">Ingredients are consolidated from dish entries.</p></>}</aside></div></Page>
}

function Money({ store, update }) {
  const [amount,setAmount]=useState(''),[what,setWhat]=useState(''),[category,setCategory]=useState('Other'),[incomeAmount,setIncomeAmount]=useState(''),[incomeSource,setIncomeSource]=useState(''),[billTitle,setBillTitle]=useState(''),[billAmount,setBillAmount]=useState('')
  const add=()=>{if(!amount)return;update('expenses',[...store.expenses,{id:uid('expense'),amount:Number(amount),title:what||'Expense',category,date:new Date().toISOString().slice(0,10),person:'Shared'}]);setAmount('');setWhat('')}
  const addIncome=()=>{if(!incomeAmount)return;update('incomes',[...store.incomes,{id:uid('income'),amount:Number(incomeAmount),source:incomeSource||'Income',date:new Date().toISOString().slice(0,10),person:'You'}]);setIncomeAmount('');setIncomeSource('')}
  const addBill=()=>{if(!billTitle)return;update('bills',[...store.bills,{id:uid('bill'),title:billTitle,amount:Number(billAmount||0),frequency:'Every month',firstPayment:new Date().toISOString().slice(0,10),paid:false}]);setBillTitle('');setBillAmount('')}
  const total=store.expenses.reduce((n,e)=>n+e.amount,0)
  const income=store.incomes.reduce((n,i)=>n+i.amount,0)
  return <Page title="Money"><div className="money-grid"><section className="card"><h2>Spending · ${total.toFixed(2)}</h2><div className="inline-form"><input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="Amount"/><input value={what} onChange={e=>setWhat(e.target.value)} placeholder="What for"/></div><select value={category} onChange={e=>setCategory(e.target.value)}>{['Housing','Groceries','Transport','Bills & subscriptions','Loans','Eating out & fun','Clothes','Health','Other'].map(c=><option key={c}>{c}</option>)}</select><button className="btn primary" onClick={add}>Add expense</button>{store.expenses.map(e=><div className="list-row" key={e.id}><b>${e.amount.toFixed(2)}</b><span>{e.title}</span><small>{e.category}</small></div>)}</section><section className="card"><h2>Bills</h2><div className="inline-form"><input value={billTitle} onChange={e=>setBillTitle(e.target.value)} placeholder="Bill name"/><input type="number" value={billAmount} onChange={e=>setBillAmount(e.target.value)} placeholder="Amount"/></div><button className="btn primary" onClick={addBill}>Add bill</button>{store.bills.length?store.bills.map(b=><div className="list-row" key={b.id}><b>{b.title}</b><span>${b.amount.toFixed(2)}</span><button className="check" onClick={()=>update('bills',store.bills.map(x=>x.id===b.id?{...x,paid:!x.paid}:x))}>{b.paid&&<Check size={14}/>}</button></div>):<p className="muted">No recurring bills.</p>}</section><section className="card"><h2>Income · ${income.toFixed(2)}</h2><div className="inline-form"><input type="number" value={incomeAmount} onChange={e=>setIncomeAmount(e.target.value)} placeholder="Amount"/><input value={incomeSource} onChange={e=>setIncomeSource(e.target.value)} placeholder="Source"/></div><button className="btn primary" onClick={addIncome}>Add income</button>{store.incomes.map(i=><div className="list-row" key={i.id}><b>${i.amount.toFixed(2)}</b><span>{i.source}</span></div>)}</section></div></Page>
}

function Goals({ store, update }) {
  const [view,setView]=useState('Active'),[title,setTitle]=useState(''),[due,setDue]=useState(''),[color,setColor]=useState('Sage'),[progress,setProgress]=useState('0')
  const add=()=>{if(!title.trim())return;update('goals',[...store.goals,{id:uid('goal'),title:title.trim(),done:false,steps:[],dueDate:due,color,manualProgress:Number(progress||0),note:''}]);setTitle('');setDue('');setProgress('0')}
  const setGoalProgress=(goal,value)=>update('goals',store.goals.map(g=>g.id===goal.id?{...g,manualProgress:Number(value),done:Number(value)>=100}:g))
  return <Page title="Goals" actions={<div className="segmented small">{['Active','Done'].map(v=><button key={v} className={view===v?'active':''} onClick={()=>setView(v)}>{v}</button>)}</div>}><div className="two-column"><section className="card"><div className="inline-form"><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="E.g. run 5 km by May"/><button className="btn primary" onClick={add}>Add</button></div><div className="form-row"><label>Due date<input type="date" value={due} onChange={e=>setDue(e.target.value)}/></label><label>Progress<input type="number" min="0" max="100" value={progress} onChange={e=>setProgress(e.target.value)}/></label></div><label>Colour<select value={color} onChange={e=>setColor(e.target.value)}>{['Sage','Apricot','Blush','Cream','Coral','Moss','Clay','Plum'].map(c=><option key={c}>{c}</option>)}</select></label>{store.goals.filter(g=>g.done===(view==='Done')).length?<div className="task-list">{store.goals.filter(g=>g.done===(view==='Done')).map(g=><div className="goal-row" key={g.id}><TaskLine task={g} onToggle={()=>update('goals',store.goals.map(x=>x.id===g.id?{...x,done:!x.done}:x))} onDelete={()=>update('goals',store.goals.filter(x=>x.id!==g.id))}/><div className="goal-meta"><span>{g.done?100:g.manualProgress||0}%</span>{g.dueDate&&<span>Due {g.dueDate}</span>}</div><input type="range" min="0" max="100" value={g.done?100:g.manualProgress||0} onChange={e=>setGoalProgress(g,e.target.value)} /></div>)}</div>:<EmptyState icon={TrendingUp} title={`No ${view.toLowerCase()} goals`} text="Describe a goal and break it into steps."/>}</section><aside className="card"><h2>Goal coach</h2><p className="muted">Set a clear outcome and add actionable steps. Goals can be linked to tasks and habits in a later data integration pass.</p></aside></div></Page>
}

function Notebook({ store, update }) {
  const [title,setTitle]=useState(''),[body,setBody]=useState(''),[mode,setMode]=useState('Text'),[selected,setSelected]=useState(null),[dayNote,setDayNote]=useState(false)
  const add=()=>{if(!title.trim())return;const note={id:uid('note'),title:title.trim(),body,mode,dayNoteDate:dayNote?new Date().toISOString().slice(0,10):null,updatedAt:new Date().toISOString()};update('notes',[...store.notes,note]);setSelected(note);setTitle('');setBody('');setDayNote(false)}
  const open=(note)=>{setSelected(note);setTitle(note.title);setBody(note.body||'');setMode(note.mode||'Text');setDayNote(Boolean(note.dayNoteDate))}
  const save=()=>{if(!selected)return;update('notes',store.notes.map(n=>n.id===selected.id?{...n,title:title.trim()||n.title,body,mode,dayNoteDate:dayNote?new Date().toISOString().slice(0,10):null,updatedAt:new Date().toISOString()}:n))}
  const insert=(prefix,suffix=prefix)=>setBody(v=>`${v}${prefix}${suffix}`)
  return <Page title="Notebook" actions={<><button className="btn soft" onClick={()=>{setSelected(null);setTitle('');setBody('');setMode('Text')}}>New page</button><button className="btn primary" onClick={selected?save:add}><Plus/>Save</button></>}><div className="notebook-layout"><aside className="card"><input placeholder="Search notes"/>{store.notes.length?store.notes.map(n=><button className="note-link" key={n.id} onClick={()=>open(n)}>{n.title}<small>{n.dayNoteDate?'Day note':''}</small></button>):<p className="muted">No pages yet.</p>}</aside><section className="card editor"><div className="editor-toolbar"><div className="segmented small">{['Text','Drawing'].map(v=><button key={v} className={mode===v?'active':''} onClick={()=>setMode(v)}>{v}</button>)}</div>{mode==='Text'&&<><button onClick={()=>insert('**')}>B</button><button onClick={()=>insert('*')}>I</button><button onClick={()=>insert('<u>','</u>')}>U</button><button onClick={()=>insert('- ')}>List</button><button onClick={()=>insert('[ ] ')}>Checklist</button></>}</div><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Page title"/>{mode==='Text'?<textarea value={body} onChange={e=>setBody(e.target.value)} placeholder="Start writing…"/>:<div className="drawing-canvas" onPointerDown={e=>e.currentTarget.classList.add('drawing')} onPointerUp={e=>e.currentTarget.classList.remove('drawing')}><p>Drawing canvas — use a pen-capable pointer or enable browser touch drawing.</p></div>}<label className="check-row"><input type="checkbox" checked={dayNote} onChange={e=>setDayNote(e.target.checked)}/>Make it a day note</label><small className="muted">{selected?.updatedAt?'Saved locally':'Unsaved changes'}</small></section></div></Page>
}

function Vision({ store, update }) {
  const [items,setItems]=useState(store.boardItems)
  const [style,setStyle]=useState('Soft grid')
  useEffect(()=>update('boardItems',items),[items])
  const add=(kind='Note')=>setItems(v=>[...v,{id:uid('board'),kind,text:kind==='Sticker'?'✨':kind==='Text'?'Your words':'New note',x:20+v.length*12,y:20+(v.length%4)*15}])
  const exportBoard=()=>download('luma-vision-board.json',JSON.stringify(items,null,2))
  return <Page title="Vision board" actions={<div className="button-stack"><button className="btn soft" onClick={()=>setStyle(v=>v==='Soft grid'?'Blank':'Soft grid')}>{style}</button><button className="btn primary" onClick={()=>add('Note')}><Plus/>Add note</button></div>}><div className="board-toolbar"><button onClick={()=>add('Photo')}>Photo</button><button onClick={()=>add('Sticker')}>Sticker</button><button onClick={()=>add('Text')}>Text</button><button onClick={()=>add('Note')}>Note</button><button onClick={()=>add('Washi tape')}>Washi tape</button><button onClick={()=>add('Pin')}>Pin</button><button onClick={exportBoard}>Download</button></div><div className={`board ${style==='Blank'?'blank':''}`}><p className="muted">Add photos, stickers, words and notes.</p>{items.map(item=><div className={`board-item ${item.kind==='Sticker'?'sticker':''}`} style={{left:`${item.x}%`,top:`${item.y}%`}} key={item.id}><small>{item.kind}</small><input value={item.text} onChange={e=>setItems(v=>v.map(x=>x.id===item.id?{...x,text:e.target.value}:x))}/><button onClick={()=>setItems(v=>v.filter(x=>x.id!==item.id))}><X size={14}/></button></div>)}</div></Page>
}

function Assistant({ store, update }) {
  const [message,setMessage]=useState(''),[conversation,setConversation]=useState(store.conversations.at(-1)||{id:uid('chat'),messages:[]})
  const [proposal,setProposal]=useState(null)
  const send=()=>{
    if(!message.trim())return
    const reply={role:'assistant',text:'I prepared a sample proposal for review. Nothing will change until you confirm.'}
    const user={role:'user',text:message.trim()}
    const next={...conversation,messages:[...(conversation.messages||[]),user,reply]}
    setConversation(next);update('conversations',[...store.conversations.filter(c=>c.id!==next.id),next])
    setProposal({status:'needs_confirmation',summary:'1 task and 1 reminder',items:[{kind:'Task',title:'Review priorities',date:new Date().toISOString().slice(0,10)}]})
    setMessage('')
  }
  const confirm=()=>{if(!proposal)return;update('tasks',[...store.tasks,...proposal.items.filter(i=>i.kind==='Task').map(i=>({id:uid('task'),title:i.title,date:i.date,category:'Personal',priority:'Medium',done:false,repeat:'None',subtasks:[]}))]);setProposal({...proposal,status:'applied'})}
  return <Page title="Assistant" subtitle="Assistant proposal and confirmation"><div className="assistant-layout"><aside className="card"><button className="btn primary" onClick={()=>{setConversation({id:uid('chat'),messages:[]});setProposal(null)}}><Plus/>New conversation</button><p className="muted">{store.conversations.length?`${store.conversations.length} conversations`:'No conversations yet.'}</p></aside><section className="card chat"><div className="chat-log">{(conversation.messages||[]).length?(conversation.messages||[]).map((m,i)=><div className={`chat-message ${m.role}`} key={i}>{m.text}</div>):<div className="assistant-welcome"><b>Remember important things about you?</b><p>I can remember what you tell me yourself. Everything remains visible and deletable.</p><div><button className="btn soft" onClick={()=>update('memory',[...store.memory,{id:uid('memory'),title:'General memory',enabled:true}])}>Yes, remember</button><button className="btn ghost">No, thanks</button></div></div>}{proposal&&<div className="proposal-card"><b>Review proposed change</b><p>{proposal.summary}</p>{proposal.items.map((item,i)=><div className="list-row" key={i}><span>{item.kind}</span><b>{item.title}</b></div>)}<div className="dialog-actions"><button className="btn ghost" onClick={()=>setProposal({...proposal,status:'rejected'})}>Reject</button><button className="btn primary" disabled={proposal.status==='applied'} onClick={confirm}>{proposal.status==='applied'?'Applied':'Confirm & add'}</button></div></div>}</div><div className="suggestions"><button onClick={()=>setMessage('What matters today?')}>What matters today?</button><button onClick={()=>setMessage('Find free time')}>Find free time</button><button onClick={()=>setMessage('What can you do?')}>What can you do?</button></div><div className="chat-input"><input value={message} onChange={e=>setMessage(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Message to the assistant"/><button className="btn primary" onClick={send}>Send</button></div></section></div></Page>
}

function SettingsShell({ store, update }) {
  const location=useLocation()
  return <main className="settings-layout"><aside className="settings-nav card"><h2>Settings</h2>{[
    ['/settings/profile','Profile',User],
    ['/settings/account','Local account',User],
    ['/settings/security','Security',Settings],
    ['/settings/sections','Sections & menu',LayoutGrid],
    ['/settings/notifications','Notifications',Bell],
    ['/settings/memory','Assistant memory',Sparkles],
    ['/settings/look','Appearance',Sun],
    ['/settings/data','Data',FileText],
    ['/settings/shared','Shared spaces',Home],
    ['/settings/about','About & feedback',HeartPulse],
  ].map(([to,label,Icon])=><NavLink key={to} to={to}><Icon size={17}/>{label}</NavLink>)}</aside><section className="settings-content"><SettingsRoute location={location.pathname} store={store} update={update}/></section></main>
}

function SettingsRoute({ location, store, update }) {
  if (location === '/settings/account') return <SettingsAccount store={store} update={update}/>
  if (location === '/settings/security') return <SettingsSecurity store={store} update={update}/>
  if (location === '/settings/look') return <SettingsLook store={store} update={update}/>
  if (location === '/settings/data') return <SettingsData store={store} update={update}/>
  if (location === '/settings/sections') return <SettingsSections store={store} update={update}/>
  if (location === '/settings/notifications') return <SettingsNotifications store={store} update={update}/>
  if (location === '/settings/memory') return <SettingsMemory store={store} update={update}/>
  if (location === '/settings/shared') return <SettingsShared/>
  if (location === '/settings/about') return <SettingsAbout/>
  if (location === '/settings/purchase') return <Navigate to="/settings/profile" replace/>
  return <SettingsProfile store={store} update={update}/>
}

function SettingsProfile({ store, update }) {
  const [profile,setProfile]=useState(store.profile)
  const save=()=>update('profile',profile)
  return <Page title="Profile"><div className="settings-grid"><section className="card"><h2>Personal details</h2><label>Name<input value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})} placeholder="What should we call you"/></label><label>How to address you<select value={profile.pronouns} onChange={e=>setProfile({...profile,pronouns:e.target.value})}><option>Feminine</option><option>Masculine</option><option>Neutral</option></select></label><label>Time zone<input value={profile.timezone} onChange={e=>setProfile({...profile,timezone:e.target.value})}/></label><label>Interface language<select value={profile.language} onChange={e=>setProfile({...profile,language:e.target.value})}><option>English</option><option>Русский</option><option>Español</option></select></label><div className="form-row"><label>First day<select value={profile.weekStart} onChange={e=>setProfile({...profile,weekStart:e.target.value})}><option>Mon</option><option>Sun</option></select></label><label>Time format<select value={profile.timeFormat} onChange={e=>setProfile({...profile,timeFormat:e.target.value})}><option>12h</option><option>24h</option></select></label></div><label>Currency<select value={profile.currency} onChange={e=>setProfile({...profile,currency:e.target.value})}><option>USD</option><option>EUR</option><option>GBP</option></select></label><button className="btn primary" onClick={save}>Save profile</button></section><section className="card"><h2>About me</h2><textarea value={profile.about} onChange={e=>setProfile({...profile,about:e.target.value})} placeholder="Your routine, goals and tastes"/></section></div></Page>
}

function SettingsAccount({ store, update }) {
  const sync=()=>window.alert('All data is already synced locally.')
  return <Page title="Local account"><div className="settings-grid"><section className="card"><h2>Account</h2><p><b>Local planner</b></p><p className="muted">No sign-in is required. Data stays in this browser.</p></section><section className="card"><h2>Sync</h2><p>All data is stored locally · just now</p><button className="btn soft" onClick={sync}>Check storage</button></section></div></Page>
}

function SettingsSecurity({ store, update }) {
  return <Page title="Security"><div className="settings-grid"><section className="card"><h2>Local data security</h2><p>This planner has no account or password. Browser storage can be cleared from your browser settings.</p></section><section className="card"><h2>Privacy</h2><p>Planner entries remain on this device unless you export them.</p></section></div></Page>
}

function SettingsLook({ store, update }) {
  const set=(patch)=>update('appearance',{...store.appearance,...patch})
  return <Page title="Appearance"><div className="settings-grid"><section className="card"><h2>Theme</h2><div className="segmented">{['light','dark','system','sun'].map(v=><button key={v} className={store.appearance.theme===v?'active':''} onClick={()=>set({theme:v})}>{v}</button>)}</div><h2>Reading</h2><label>Text size<select value={store.appearance.textSize} onChange={e=>set({textSize:e.target.value})}><option value="normal">Normal</option><option value="large">Large</option></select></label><label className="check-row"><input type="checkbox" checked={store.appearance.reduceMotion} onChange={e=>set({reduceMotion:e.target.checked})}/>Reduce motion</label><label className="check-row"><input type="checkbox" checked={store.appearance.glass} onChange={e=>set({glass:e.target.checked})}/>Glass background</label></section></div></Page>
}

function download(name,content,type='application/json') {
  const blob=new Blob([content],{type});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)
}

function SettingsData({ store, update }) {
  const exportJson=()=>download('luma-planner.json',JSON.stringify(store,null,2))
  const exportCsv=()=>download('luma-tasks.csv','title,date,category,priority,done\n'+store.tasks.map(t=>`"${t.title}",${t.date||''},${t.category},${t.priority},${t.done}`).join('\n'),'text/csv')
  const exportMd=()=>download('luma-notebook.md',store.notes.map(n=>`# ${n.title}\n\n${n.body}`).join('\n\n'),'text/markdown')
  const importJson=(e)=>{const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{update('tasks',JSON.parse(reader.result).tasks||store.tasks)}catch{window.alert('Could not read this export.')}};reader.readAsText(file)}
  return <Page title="Data"><div className="settings-grid"><section className="card"><h2>Export</h2><p>All sections in one file or by format.</p><div className="button-stack"><button className="btn soft" onClick={exportJson}>Download JSON</button><button className="btn soft" onClick={exportCsv}>CSV tables</button><button className="btn soft" onClick={exportMd}>Notebook as Markdown</button></div></section><section className="card"><h2>Import</h2><label className="upload-label">Old planner export (.json)<input type="file" accept=".json" onChange={importJson}/></label></section><section className="card"><h2>Trash</h2><p>{store.trash.length?`${store.trash.length} deleted items kept for 30 days.`:'Trash is empty.'}</p></section></div></Page>
}

function SettingsSections({ store, update }) {
  const sections=['Today','Tasks','Calendar','Work','Timer','Habits','Care','Supplements','Fitness','Groceries & meals','Money','Goals','Notebook','Vision board','Assistant']
  const hidden=store.navigationPreferences.hiddenSections||[]
  const toggle=(name)=>update('navigationPreferences',{...store.navigationPreferences,hiddenSections:hidden.includes(name)?hidden.filter(x=>x!==name):[...hidden,name]})
  return <Page title="Sections & menu"><div className="settings-grid"><section className="card"><h2>Groups & sections</h2>{sections.map(name=><label className="check-row section-toggle" key={name}><input type="checkbox" checked={!hidden.includes(name)} onChange={()=>toggle(name)} /><span>{name}</span></label>)}</section><section className="card"><h2>Start page</h2><select value={store.navigationPreferences.startPage} onChange={e=>update('navigationPreferences',{...store.navigationPreferences,startPage:e.target.value})}><option value="/app/today">Today</option>{sections.slice(1).map(name=><option key={name} value={`/app/${name.toLowerCase().replaceAll(' & ','-').replaceAll(' ','-')}`}>{name}</option>)}</select></section></div></Page>
}

function SettingsNotifications({ store, update }) {
  const prefs=store.notificationPreferences
  const set=(patch)=>update('notificationPreferences',{...prefs,...patch})
  const toggle=(key)=><label className="check-row" key={key}><input type="checkbox" checked={!!prefs[key]} onChange={e=>set({[key]:e.target.checked})}/><span>{key==='missed'?'Missed items':key==='habitStreaks'?'Habit streaks at risk':key==='bills'?'Bills due soon':key==='supplements'?'Supplements running low':key==='reminders'?'Reminders':key==='quiet'?'Do not disturb':key==='app'?'In the app':key==='push'?'Push':key==='email'?'Email':'Morning summary'}</span></label>
  return <Page title="Notifications"><div className="settings-grid"><section className="card"><h2>Channels</h2>{toggle('app')}{toggle('push')}{toggle('email')}<p className="muted">Push delivery is a roadmap capability.</p></section><section className="card"><h2>Quiet hours & categories</h2>{toggle('quiet')}<div className="form-row"><label>From<input type="time" value={prefs.quietFrom} onChange={e=>set({quietFrom:e.target.value})}/></label><label>Until<input type="time" value={prefs.quietUntil} onChange={e=>set({quietUntil:e.target.value})}/></label></div><label>Morning summary<input type="time" value={prefs.morningSummary} onChange={e=>set({morningSummary:e.target.value})}/></label>{toggle('reminders')}{toggle('missed')}{toggle('habitStreaks')}{toggle('bills')}{toggle('supplements')}</section></div></Page>
}

function SettingsMemory({ store, update }) {
  const setEnabled=(value)=>update('memoryEnabled',value)
  const clear=()=>update('memory',[])
  return <Page title="What the assistant knows about me"><div className="settings-grid"><section className="card"><h2>Memory</h2><label className="check-row"><input type="checkbox" checked={!!store.memoryEnabled} onChange={e=>setEnabled(e.target.checked)}/>Remember important things about me</label><p className="muted">Off state does not delete existing memory entries.</p><h3>What I know</h3>{store.memory.length?store.memory.map(m=><div className="list-row" key={m.id}><span>{m.title}</span><button className="icon-btn danger" onClick={()=>update('memory',store.memory.filter(x=>x.id!==m.id))}><Trash2 size={15}/></button></div>):<p className="muted">No memory saved.</p>}<button className="btn soft" onClick={clear} disabled={!store.memory.length}>Clear everything</button></section><section className="card"><h2>Style</h2>{[['formality','Formality','Natural'],['length','Reply length','Balanced'],['emoji','Emoji','Sometimes'],['format','Format','Lists']].map(([key,label,def])=><label key={key}>{label}<select value={store.stylePreferences?.[key]||def} onChange={e=>update('stylePreferences',{...store.stylePreferences,[key]:e.target.value})}>{(key==='formality'?['Natural','Formal','Casual']:key==='length'?['Short','Balanced','Detailed']:key==='emoji'?['Never','Sometimes','Often']:['Prose','Lists','Mixed']).map(v=><option key={v}>{v}</option>)}</select></label>)}</section></div></Page>
}

function SettingsShared() {
  return <Page title="Shared spaces"><section className="card shared-roadmap"><h2>Family sharing · roadmap</h2><p className="muted">Shared spaces are designed for a future account-and-sync stage. This local-first version keeps all sections private.</p><label>Invite link<input value="Sharing invitations are not enabled" readOnly/><button className="btn soft" type="button" disabled>Copy link</button></label></section></Page>
}

function SettingsAbout() {
  const [report,setReport]=useState('')
  const [saved,setSaved]=useState(false)
  const submit=()=>{if(report.trim()){setSaved(true);setReport('')}}
  return <Page title="About & feedback"><div className="settings-grid"><section className="card"><h2>Luma Planner</h2><p>Local-first beta 0.1.0</p><button className="btn soft" onClick={()=>window.alert('You are using the latest local build.')}>Check for updates</button></section><section className="card"><h2>Feedback</h2><textarea value={report} onChange={e=>setReport(e.target.value)} placeholder="Report a problem or suggest an idea"/><button className="btn primary" onClick={submit} disabled={!report.trim()}>Save feedback</button>{saved&&<p className="muted">Feedback saved locally.</p>}</section></div></Page>
}

function AdminPage() {
  const navigate=useNavigate()
  return <div className="admin-denied"><h1>No access</h1><p>This page is for administrators only.</p><button className="btn primary" onClick={()=>navigate('/app/today')}>Back to planner</button></div>
}

export default App
