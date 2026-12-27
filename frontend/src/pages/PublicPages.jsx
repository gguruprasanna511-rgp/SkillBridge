import { useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, BarChart3, BookOpen, Check, ChevronRight, Compass, FolderKanban, GraduationCap, Mail, Send, Sparkles, Target, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card, PageHeader } from '../components/ui'
import { getApiErrorMessage, submitContact } from '../services/api'

const steps = [
  { icon: Compass, n: '01', title: 'Choose your direction', text: 'Explore a career path that matches your interests and see the skills it calls for.' },
  { icon: Target, n: '02', title: 'See your skill picture', text: 'Add your skills and get a clearer view of where you are today and what to build next.' },
  { icon: FolderKanban, n: '03', title: 'Learn by doing', text: 'Follow a practical roadmap, create real projects, and track your progress along the way.' },
]

export function Home() {
  return <div>
    <section className="relative overflow-hidden bg-gradient-to-b from-[#f3f7ff] to-white">
      <div className="pointer-events-none absolute -right-28 top-0 h-[470px] w-[470px] rounded-full bg-purple-100/60 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:py-28">
        <div>
          <Badge tone="purple"><Sparkles size={13} className="mr-1" /> Your career journey, made clearer</Badge>
          <h1 className="mt-6 max-w-2xl text-[40px] font-extrabold leading-[1.1] text-slate-950 sm:text-5xl lg:text-[60px]">Turn your skills into a <span className="text-brand-600">career-ready</span> plan.</h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">Know what to learn next, build real-world projects, and see your progress from where you are to where you want to be.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Button to="/register" className="w-full sm:w-auto">Build my career plan <ArrowRight size={17} /></Button><Button href="#how-it-works" variant="secondary" className="w-full sm:w-auto">See how it works <ArrowDown size={16} /></Button></div>
          <div className="mt-8 flex items-center gap-3 text-sm text-slate-500"><div className="flex -space-x-2">{['A', 'J', 'M'].map((letter, i) => <span key={letter} className={`grid h-8 w-8 place-items-center rounded-full border-2 border-white text-xs font-bold ${['bg-blue-100 text-blue-700', 'bg-purple-100 text-purple-700', 'bg-emerald-100 text-emerald-700'][i]}`}>{letter}</span>)}</div><span>Designed to help you take your next step with confidence.</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-[510px]">
          <div className="absolute -left-7 top-16 z-10 hidden rounded-xl border border-slate-100 bg-white p-3 shadow-soft sm:block"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-600"><TrendingUp size={17} /></span><div><p className="text-[10px] text-slate-400">Learning streak</p><p className="text-xs font-bold text-slate-800">One step at a time</p></div></div></div>
          <div className="rounded-[22px] border border-white bg-white p-4 shadow-[0_24px_70px_rgba(39,70,130,.14)] sm:p-6">
            <div className="flex items-center justify-between"><div><p className="text-xs font-semibold text-slate-400">YOUR CAREER SNAPSHOT</p><h2 className="mt-1 text-lg font-extrabold text-slate-900">Frontend developer</h2></div><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><BarChart3 size={20} /></span></div>
            <div className="mt-5 rounded-xl bg-gradient-to-r from-brand-600 to-[#6e56cf] p-5 text-white"><div className="flex items-end justify-between"><div><p className="text-xs text-blue-100">Career readiness</p><p className="mt-1 text-3xl font-extrabold">Your next steps</p></div><span className="rounded-full bg-white/15 px-2.5 py-1 text-xs">A progress guide</span></div><div className="mt-4 h-2 rounded-full bg-white/20"><div className="h-full w-[68%] rounded-full bg-white" /></div><p className="mt-2 text-xs text-blue-100">A clear view of your strengths and growth areas</p></div>
            <div className="mt-5"><div className="mb-3 flex items-center justify-between"><p className="text-sm font-bold text-slate-800">Skills to explore</p><span className="text-xs text-slate-400">Based on your goal</span></div>{[['React fundamentals', 'Strong foundation', 'bg-emerald-400', 'w-3/4'], ['API integration', 'Good next step', 'bg-blue-400', 'w-1/2'], ['Portfolio project', 'Put it into practice', 'bg-purple-400', 'w-1/3']].map(([label, hint, color, width]) => <div key={label} className="mb-3 flex items-center gap-3"><span className={`h-2 w-2 rounded-full ${color}`} /><span className="flex-1 text-sm font-semibold text-slate-700">{label}</span><span className="hidden text-xs text-slate-400 sm:block">{hint}</span><div className="h-1.5 w-16 rounded-full bg-slate-100"><div className={`h-full rounded-full ${color} ${width}`} /></div></div>)}</div>
            <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500"><Sparkles size={15} className="text-purple-600" /> Suggestions are a guide. Your goals are always yours.</div>
          </div>
          <div className="absolute -bottom-5 -right-5 hidden rounded-xl border border-slate-100 bg-white p-3 shadow-soft sm:block"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-purple-50 text-purple-600"><FolderKanban size={16} /></span><span className="text-xs font-bold text-slate-700">Learn · Build · Grow</span></div></div>
        </div>
      </div>
    </section>
    <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto mb-12 max-w-2xl text-center"><Badge>Simple by design</Badge><h2 className="mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">Make your next move a little clearer.</h2><p className="mt-3 text-slate-500">A practical cycle that connects the skills you have with the work you want to do.</p></div>
      <div className="grid gap-5 md:grid-cols-3">{steps.map(({ icon: Icon, n, title, text }) => <Card key={n} className="relative overflow-hidden"><span className="absolute right-5 top-4 text-4xl font-extrabold text-slate-100">{n}</span><span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon size={22} /></span><h3 className="mt-5 text-lg font-extrabold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></Card>)}</div>
    </section>
    <section className="bg-[#f5f7fb]"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:items-center"><div><Badge tone="purple"><Sparkles size={13} className="mr-1" /> One connected experience</Badge><h2 className="mt-4 text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">From learning something new to showing what you can do.</h2><p className="mt-4 leading-7 text-slate-500">Build a stronger profile with a plan that combines learning, practice, and evidence. Recommendations help you explore—not define—your path.</p><ul className="mt-6 space-y-3">{['Personalized skill insights', 'Learning resources that connect to your goals', 'Projects that turn practice into proof'].map((x) => <li key={x} className="flex items-center gap-3 text-sm font-semibold text-slate-700"><span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Check size={14} /></span>{x}</li>)}</ul><Link to="/about" className="mt-7 inline-flex items-center gap-1 text-sm font-bold text-brand-600">Explore how it works <ChevronRight size={16} /></Link></div><div className="grid grid-cols-2 gap-4"><Card><BookOpen className="text-brand-600" /><p className="mt-6 text-2xl font-extrabold">Learn</p><p className="mt-1 text-sm text-slate-500">Follow a focused roadmap</p></Card><Card className="translate-y-7"><FolderKanban className="text-purple-600" /><p className="mt-6 text-2xl font-extrabold">Build</p><p className="mt-1 text-sm text-slate-500">Create practical projects</p></Card><Card><GraduationCap className="text-emerald-600" /><p className="mt-6 text-2xl font-extrabold">Grow</p><p className="mt-1 text-sm text-slate-500">See your progress clearly</p></Card><Card className="translate-y-7"><Sparkles className="text-amber-500" /><p className="mt-6 text-2xl font-extrabold">Choose</p><p className="mt-1 text-sm text-slate-500">Keep your goals in your hands</p></Card></div></div></section>
    <section className="mx-auto max-w-7xl px-5 py-16 text-center sm:px-8 sm:py-24"><h2 className="text-3xl font-extrabold text-slate-900">Your next step starts with a plan.</h2><p className="mx-auto mt-3 max-w-xl text-slate-500">Explore a direction, understand your skills, and make progress at your own pace.</p><Button to="/register" className="mt-6">Get started <ArrowUpRight size={16} /></Button></section>
  </div>
}

export function About() {
  return <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
    <PageHeader eyebrow="How it works" title="A practical bridge from skills to success." description="SkillBridge AI brings career exploration, skill-building, and real project practice together in one student-owned journey." action={<Button to="/register">Start your journey <ArrowRight size={16} /></Button>} />
    <div className="grid gap-5 md:grid-cols-3">{steps.map(({ icon: Icon, n, title, text }) => <Card key={n}><Badge>{n}</Badge><Icon className="mt-5 text-brand-600" size={25} /><h2 className="mt-4 text-lg font-extrabold">{title}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></Card>)}</div>
    <Card className="mt-6 grid gap-8 bg-gradient-to-r from-brand-50 to-purple-50 md:grid-cols-2 md:items-center"><div><h2 className="text-2xl font-extrabold">A guide—not a gatekeeper.</h2><p className="mt-3 text-sm leading-6 text-slate-600">Recommendations help you make informed choices. They are not hiring predictions or guarantees. Your interests, goals, and decisions stay at the center of your plan.</p></div><div className="rounded-xl border border-white bg-white/80 p-5"><p className="text-sm font-bold text-slate-800">A loop you can shape</p><div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs font-semibold text-slate-600"><div className="rounded-lg bg-slate-50 p-3">Explore</div><div className="rounded-lg bg-slate-50 p-3">Practice</div><div className="rounded-lg bg-slate-50 p-3">Reflect</div></div></div></Card>
  </div>
}

export function Contact() {
  const [form, setForm] = useState({ name: '', email: '', topic: 'Product question', message: '' })
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const update = (key) => (event) => setForm({ ...form, [key]: event.target.value })
  async function submit(event) {
    event.preventDefault(); setError(''); setLoading(true)
    try { const result = await submitContact(form); setStatus(result.data.data.message); setForm({ name: '', email: '', topic: 'Product question', message: '' }) }
    catch (requestError) { setError(`${getApiErrorMessage(requestError)} Your text is still available in the form.`); }
    finally { setLoading(false) }
  }
  return <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
    <PageHeader eyebrow="Contact" title="We’re here to help." description="Send a question, share feedback, or tell us what would make your learning journey better." />
    <div className="grid gap-8 lg:grid-cols-[.7fr_1.3fr]">
      <div className="space-y-4"><Card className="bg-gradient-to-br from-brand-600 to-purple-700 text-white"><Mail size={23} /><h2 className="mt-5 text-xl font-extrabold">Get in touch</h2><p className="mt-2 text-sm leading-6 text-blue-100">Use the form and our team will follow up. Please don’t include passwords or sensitive personal information.</p></Card><Card><h3 className="font-bold">Common topics</h3><ul className="mt-3 space-y-2 text-sm text-slate-500"><li>Account and profile</li><li>Learning resources</li><li>Feedback and suggestions</li><li>Accessibility support</li></ul></Card></div>
      <Card><h2 className="text-lg font-extrabold">Send us a message</h2>{status ? <div role="status" className="mt-5 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800">{status}<button className="ml-3 font-bold underline" onClick={() => setStatus('')}>Send another</button></div> : <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-slate-700">Your name<input required value={form.name} onChange={update('name')} className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-blue-100" /></label>
        <label className="text-sm font-semibold text-slate-700">Email address<input required type="email" value={form.email} onChange={update('email')} className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-blue-100" /></label>
        <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Topic<select value={form.topic} onChange={update('topic')} className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm"><option>Product question</option><option>Account support</option><option>Accessibility</option><option>Feedback</option></select></label>
        <label className="text-sm font-semibold text-slate-700 sm:col-span-2">Message<textarea required minLength={10} rows="5" value={form.message} onChange={update('message')} placeholder="How can we help?" className="mt-1.5 w-full resize-y rounded-lg border border-slate-200 p-3 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-blue-100" /></label>
        {error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{error}</p>}
        <div className="sm:col-span-2"><Button type="submit" disabled={loading}>{loading ? 'Sending…' : 'Send message'} <Send size={15} /></Button></div>
      </form>}</Card>
    </div>
  </div>
}
