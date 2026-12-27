import {
  Award, BarChart3, BookOpen, BriefcaseBusiness, ChevronDown, ClipboardCheck,
  FileBadge, FolderKanban, Goal, LayoutDashboard, LogOut, Menu, MessageCircle,
  Search, Settings2, Sparkles, UserRound, X, Zap,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import brandMark from '../assets/skillbridge-mark.svg'

const groups = [
  { title: 'Workspace', items: [
    ['Overview', '/app', LayoutDashboard], ['My profile', '/app/profile', UserRound], ['Skills', '/app/skills', Zap], ['Skill assessment', '/app/assessment', ClipboardCheck], ['Skill gap analysis', '/app/gap-analysis', Sparkles],
  ] },
  { title: 'Career growth', items: [
    ['Learning roadmap', '/app/roadmap', Goal], ['Learning resources', '/app/resources', BookOpen], ['Projects', '/app/projects', FolderKanban], ['Project evaluation', '/app/project-evaluation', FileBadge], ['Progress tracking', '/app/progress', BarChart3], ['Achievements', '/app/achievements', Award], ['Certificates', '/app/certificates', FileBadge], ['Career mapping', '/app/careers', BriefcaseBusiness],
  ] },
]

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const [userMenu, setUserMenu] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const title = [...groups.flatMap((group) => group.items)].find((item) => item[1] === location.pathname)?.[0] || 'Overview'
  const name = user?.name || 'Student'
  const initials = name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()

  const sidebar = <div className="flex h-full flex-col">
    <div className="flex h-[72px] items-center justify-between border-b border-slate-100 px-5">
      <Link to="/app" className="flex items-center gap-2.5"><img src={brandMark} alt="" className="h-9 w-9" /><span className="font-extrabold tracking-tight text-slate-900">SkillBridge<span className="text-brand-600"> AI</span></span></Link>
      <button className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation"><X size={19} /></button>
    </div>
    <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Student navigation">
      {groups.map((group) => <div key={group.title} className="mb-6">
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.15em] text-slate-400">{group.title}</p>
        <div className="space-y-1">{group.items.map(([label, path, Icon]) => <NavLink key={path} to={path} end={path === '/app'} onClick={() => setOpen(false)} className={({ isActive }) => `flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-semibold transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
          <Icon size={17} strokeWidth={1.9} /><span>{label}</span>{label === 'Skill gap analysis' && <span className="ml-auto rounded-full bg-purple-100 px-1.5 py-0.5 text-[9px] font-bold text-purple-700">AI</span>}
        </NavLink>)}</div>
      </div>)}
    </nav>
    <div className="border-t border-slate-100 p-3">
      <Link to="/contact" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"><MessageCircle size={17} /> Help & support</Link>
      <div className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
        <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">{initials}</div>
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-slate-800">{name}</p><p className="truncate text-xs text-slate-500">{user?.email || 'Student account'}</p></div>
        <Settings2 size={16} className="text-slate-400" />
      </div>
    </div>
  </div>

  return <div className="min-h-screen bg-[#f5f7fb]">
    <aside className="fixed inset-y-0 left-0 z-50 hidden w-[252px] border-r border-slate-200 bg-white lg:block">{sidebar}</aside>
    {open && <div className="fixed inset-0 z-50 lg:hidden">
      <button className="absolute inset-0 bg-slate-900/35" onClick={() => setOpen(false)} aria-label="Close navigation overlay" />
      <aside className="absolute inset-y-0 left-0 w-[290px] max-w-[85vw] bg-white shadow-soft">{sidebar}</aside>
    </div>}
    <div className="lg:pl-[252px]">
      <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur sm:px-7">
        <div className="flex items-center gap-3">
          <button onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open navigation"><Menu size={20} /></button>
          <div><p className="text-[11px] font-semibold text-slate-400">STUDENT WORKSPACE</p><h1 className="text-sm font-bold text-slate-800">{title}</h1></div>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <button aria-label="Search" onClick={() => navigate('/app/resources')} className="grid h-10 w-10 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"><Search size={18} /></button>
          <Link to="/contact" aria-label="Help and support" className="hidden h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 sm:flex"><MessageCircle size={17} /> Help</Link>
          <div className="relative">
            <button onClick={() => setUserMenu(!userMenu)} className="flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-slate-50" aria-label="Open account menu" aria-expanded={userMenu}>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-blue-100 to-purple-100 text-xs font-bold text-brand-700">{initials}</span><ChevronDown size={15} className="hidden text-slate-400 sm:block" />
            </button>
            {userMenu && <div className="absolute right-0 top-12 z-50 w-48 rounded-xl border border-slate-100 bg-white p-2 shadow-soft">
              <Link to="/app/profile" onClick={() => setUserMenu(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"><UserRound size={16} /> Profile</Link>
              <button onClick={() => { signOut(); setUserMenu(false); navigate('/') }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"><LogOut size={16} /> Sign out</button>
            </div>}
          </div>
        </div>
      </header>
      <main className="mx-auto min-h-[calc(100vh-68px)] max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9">
        <div key={location.pathname} className="page-enter"><Outlet /></div>
      </main>
    </div>
  </div>
}
