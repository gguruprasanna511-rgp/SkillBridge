import { ArrowUpRight, GraduationCap, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Button } from '../components/ui'
import brandMark from '../assets/skillbridge-mark.svg'

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const linkClass = ({ isActive }) => `text-sm font-semibold transition ${isActive ? 'text-brand-600' : 'text-slate-600 hover:text-slate-900'}`
  return <div className="min-h-screen bg-white">
    <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between px-4 sm:px-7">
        <Link to="/" className="flex items-center gap-2.5" aria-label="SkillBridge AI home">
          <img src={brandMark} alt="" className="h-9 w-9" />
          <span className="font-extrabold tracking-tight text-slate-900">SkillBridge<span className="text-brand-600"> AI</span></span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/about" className={linkClass}>How it works</NavLink>
          <NavLink to="/contact" className={linkClass}>Contact</NavLink>
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link to="/login" className="px-3 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900">Sign in</Link>
          <Button to="/register">Create account <ArrowUpRight size={16} /></Button>
        </div>
        <button className="grid h-10 w-10 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
      {menuOpen && <nav className="border-t border-slate-100 bg-white px-5 py-4 md:hidden" aria-label="Mobile navigation">
        <div className="flex flex-col gap-4">
          <Link onClick={() => setMenuOpen(false)} to="/">Home</Link><Link onClick={() => setMenuOpen(false)} to="/about">How it works</Link><Link onClick={() => setMenuOpen(false)} to="/contact">Contact</Link>
          <div className="flex gap-3 border-t border-slate-100 pt-4"><Link onClick={() => setMenuOpen(false)} to="/login">Sign in</Link><Link onClick={() => setMenuOpen(false)} className="font-semibold text-brand-600" to="/register">Create account</Link></div>
        </div>
      </nav>}
    </header>
    <main><Outlet /></main>
    <footer className="border-t border-slate-100 bg-slate-50">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <Link to="/" className="flex items-center gap-2 font-bold text-slate-700"><GraduationCap size={20} className="text-brand-600" /> SkillBridge AI</Link>
        <p className="text-sm text-slate-500">Build skills. Create projects. Find your next step.</p>
        <div className="flex gap-5 text-sm text-slate-500"><Link to="/about" className="hover:text-brand-600">About</Link><Link to="/contact" className="hover:text-brand-600">Contact</Link></div>
      </div>
    </footer>
  </div>
}
