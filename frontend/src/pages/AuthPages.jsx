import { useId, useState } from 'react'
import { ArrowLeft, ArrowRight, Eye, EyeOff, GraduationCap, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { api, getApiErrorMessage } from '../services/api'

function AuthShell({ title, description, children, footer }) {
  return <div className="grid min-h-[calc(100vh-142px)] lg:grid-cols-[1fr_.85fr]">
    <div className="flex items-center justify-center px-5 py-12 sm:px-8">
      <div className="w-full max-w-[430px]">
        <Link to="/" className="mb-9 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-brand-600"><ArrowLeft size={16} /> Back to home</Link>
        <div className="mb-7">
          <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600"><GraduationCap size={24} /></div>
          <h1 className="text-[30px] font-extrabold text-slate-900">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
        </div>
        {children}
        {footer && <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">{footer}</div>}
      </div>
    </div>
    <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#eef4ff] via-[#f5f2ff] to-[#e9f2ff] p-12 lg:flex lg:flex-col lg:justify-between">
      <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-purple-200/30 blur-3xl" />
      <div className="relative"><span className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-3 py-1.5 text-xs font-bold text-brand-700"><ShieldCheck size={14} /> Your learning journey, in one place</span></div>
      <div className="relative mx-auto max-w-md">
        <div className="rounded-2xl border border-white/80 bg-white/80 p-6 shadow-soft backdrop-blur">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">YOUR NEXT STEP</p>
          <h2 className="mt-3 text-2xl font-extrabold leading-snug text-slate-900">Turn what you know into where you want to go.</h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">Build skills with a clear plan, practical projects, and progress you can see.</p>
          <div className="mt-7 flex items-center gap-3 rounded-xl bg-brand-50 p-4">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-white text-brand-600"><LockKeyhole size={19} /></div>
            <div><p className="text-sm font-bold text-slate-800">Your goals stay yours</p><p className="text-xs text-slate-500">Choose and update your career path anytime.</p></div>
          </div>
        </div>
      </div>
      <p className="relative text-xs text-slate-500">SkillBridge AI · From Skills to Success</p>
    </div>
  </div>
}

function Field({ label, labelAction, type = 'text', value, onChange, placeholder, autoComplete, required = true, minLength, error, help }) {
  const [visible, setVisible] = useState(false)
  const id = useId()
  const helpId = `${id}-help`
  const inputType = type === 'password' && visible ? 'text' : type
  return <div>
    {label && <div className="mb-1.5 flex items-center justify-between"><label htmlFor={id} className="text-sm font-semibold text-slate-700">{label}</label>{labelAction}</div>}
    <span className="relative block">
      <input id={id} type={inputType} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} autoComplete={autoComplete} required={required} minLength={minLength} aria-invalid={Boolean(error)} aria-describedby={error || help ? helpId : undefined} className={`min-h-12 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-blue-100 ${error ? 'border-red-400' : 'border-slate-200'} ${type === 'password' ? 'pr-11' : ''}`} />
      {type === 'password' && <button type="button" onClick={() => setVisible(!visible)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700" aria-label={visible ? 'Hide password' : 'Show password'}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button>}
    </span>
    {(error || help) && <span id={helpId} className={`mt-1.5 block text-xs ${error ? 'text-red-600' : 'text-slate-500'}`}>{error || help}</span>}
  </div>
}

export function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  async function submit(event) {
    event.preventDefault()
    if (!email.includes('@') || password.length < 8) { setError('Enter a valid email and a password with at least 8 characters.'); return }
    setError(''); setLoading(true)
    try {
      await signIn(email, password)
      navigate(location.state?.from?.pathname || '/app', { replace: true })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }
  return <AuthShell title="Welcome back" description="Sign in to pick up where you left off." footer={<>New to SkillBridge? <Link to="/register" className="font-bold text-brand-600 hover:text-brand-700">Create an account</Link></>}>
    <form onSubmit={submit} className="space-y-5">
      <Field label="Email address" type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" />
      <Field label="Password" labelAction={<Link className="text-xs font-semibold text-brand-600 hover:underline" to="/forgot-password">Forgot password?</Link>} type="password" value={password} onChange={setPassword} placeholder="Enter your password" autoComplete="current-password" minLength={8} />
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'} {!loading && <ArrowRight size={16} />}</Button>
      <p className="text-center text-xs text-slate-400">Sign in with the account registered on SkillBridge AI.</p>
    </form>
  </AuthShell>
}

export function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { register } = useAuth()
  const location = useLocation()
  async function submit(event) {
    event.preventDefault()
    if (password.length < 8) { setError('Use at least 8 characters for your password.'); return }
    if (!consent) { setError('Please accept the terms and privacy notice to continue.'); return }
    setError(''); setLoading(true)
    try {
      await register(name, email, password)
      navigate(location.state?.from?.pathname || '/app', { replace: true })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }
  return <AuthShell title="Create your account" description="A clearer path from your current skills to your next opportunity." footer={<>Already have an account? <Link to="/login" className="font-bold text-brand-600 hover:text-brand-700">Sign in</Link></>}>
    <form onSubmit={submit} className="space-y-4">
      <Field label="Full name" value={name} onChange={setName} placeholder="Alex Morgan" autoComplete="name" minLength={2} />
      <Field label="Email address" type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" />
      <Field label="Password" type="password" value={password} onChange={setPassword} placeholder="Create a password" autoComplete="new-password" minLength={8} help="Use at least 8 characters." />
      <label className="flex items-start gap-2.5 text-sm leading-5 text-slate-600"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 h-4 w-4 rounded border-slate-300 accent-blue-600" /><span>I confirm that I have reviewed the Terms and Privacy Notice.</span></label>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Creating account…' : 'Create account'} {!loading && <ArrowRight size={16} />}</Button>
      <p className="text-center text-xs text-slate-400">Your sign-in token is kept in this browser tab’s session storage.</p>
    </form>
  </AuthShell>
}

export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  async function submit(event) {
    event.preventDefault()
    if (!email.includes('@')) { setError('Enter a valid email address.'); return }
    setError(''); setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email })
      setSent(true)
    } catch (requestError) {
      setError(requestError.response?.status === 404
        ? 'Password recovery is not configured on the backend yet. Please contact support.'
        : getApiErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }
  return <AuthShell title={sent ? 'Check your inbox' : 'Reset your password'} description={sent ? 'If an account exists for that email, a password reset link is on its way.' : 'Enter the email address associated with your account and we’ll send reset instructions.'} footer={<>Remembered your password? <Link to="/login" className="font-bold text-brand-600 hover:text-brand-700">Sign in</Link></>}>
    {sent ? <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-5"><div className="mb-2 flex items-center gap-2 font-bold text-emerald-800"><Mail size={18} /> Email sent</div><p className="text-sm leading-6 text-emerald-800">Check your inbox and spam folder. For security, this confirmation is the same whether or not an account exists.</p><Button variant="secondary" className="mt-5" onClick={() => setSent(false)}>Try another email</Button></div> :
      <form onSubmit={submit} className="space-y-5"><Field label="Email address" type="email" value={email} onChange={setEmail} placeholder="you@example.com" autoComplete="email" />{error && <p role="alert" className="text-sm text-red-600">{error}</p>}<Button type="submit" className="w-full" disabled={loading}>{loading ? 'Sending…' : 'Send reset link'} {!loading && <ArrowRight size={16} />}</Button></form>}
  </AuthShell>
}
