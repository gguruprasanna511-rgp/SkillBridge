import { AlertCircle, LoaderCircle } from 'lucide-react'
import { Button } from './ui'

export function LoadingState({ label = 'Loading your data…' }) {
  return <div role="status" className="flex items-center gap-2 rounded-xl bg-white p-5 text-sm text-slate-500">
    <LoaderCircle className="animate-spin text-brand-600" size={18} /> {label}
  </div>
}

export function ErrorState({ message, onRetry }) {
  if (!message) return null
  return <div role="alert" className="mb-5 flex flex-col gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between">
    <span className="flex items-start gap-2"><AlertCircle className="mt-0.5 shrink-0" size={17} />{message}</span>
    {onRetry && <Button variant="secondary" className="min-h-9 self-start px-3 py-1 text-xs sm:self-auto" onClick={onRetry}>Try again</Button>}
  </div>
}
