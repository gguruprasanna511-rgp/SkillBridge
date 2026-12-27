import { useState } from 'react'
import { Check, ChevronDown, Search, X } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Button({ children, variant = 'primary', className = '', type = 'button', to, href, ...props }) {
  const styles = {
    primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm',
    secondary: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
    ghost: 'text-slate-600 hover:bg-slate-100',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  }
  const classes = `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${styles[variant]} ${className}`
  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>
  if (href) return <a href={href} className={classes} {...props}>{children}</a>
  return <button type={type} className={`${classes} disabled:cursor-not-allowed disabled:opacity-50`} {...props}>{children}</button>
}

export function Card({ children, className = '' }) {
  return <section className={`rounded-xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6 ${className}`}>{children}</section>
}

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[.13em] text-brand-600">{eyebrow}</p>}
        <h1 className="text-[26px] font-extrabold leading-tight text-slate-900 sm:text-[32px]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function Badge({ children, tone = 'blue' }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-700', purple: 'bg-purple-50 text-purple-700',
    green: 'bg-emerald-50 text-emerald-700', orange: 'bg-amber-50 text-amber-700',
    gray: 'bg-slate-100 text-slate-600',
  }
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone] || tones.gray}`}>{children}</span>
}

export function ProgressBar({ value, color = 'bg-brand-500' }) {
  return <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={value} aria-valuemin="0" aria-valuemax="100" aria-label={`${value}% complete`}>
    <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
  </div>
}

export function SearchInput({ value, onChange, placeholder = 'Search...' }) {
  return <label className="relative block w-full sm:max-w-xs">
    <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
    <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="min-h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-blue-100" />
  </label>
}

export function Select({ value, onChange, children, label }) {
  return <label className="relative block">
    {label && <span className="sr-only">{label}</span>}
    <select value={value} onChange={(event) => onChange(event.target.value)} aria-label={label} className="min-h-11 appearance-none rounded-lg border border-slate-200 bg-white py-2 pl-3 pr-9 text-sm text-slate-700 outline-none focus:border-brand-500 focus:ring-4 focus:ring-blue-100">{children}</select>
    <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
  </label>
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-5 py-12 text-center">
    {Icon && <div className="mb-4 rounded-2xl bg-brand-50 p-3 text-brand-600"><Icon size={24} /></div>}
    <h3 className="font-bold text-slate-800">{title}</h3>
    <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
}

export function Toast({ message, onClose }) {
  if (!message) return null
  return <div role="status" className="fixed bottom-5 right-5 z-[80] flex max-w-sm items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-soft">
    <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500"><Check size={14} /></span>
    <span>{message}</span><button aria-label="Dismiss notification" onClick={onClose} className="ml-2 text-slate-300 hover:text-white"><X size={16} /></button>
  </div>
}

export function useToast() {
  const [message, setMessage] = useState('')
  const notify = (next) => {
    setMessage(next)
    window.setTimeout(() => setMessage(''), 3500)
  }
  return { message, notify, dismiss: () => setMessage('') }
}
