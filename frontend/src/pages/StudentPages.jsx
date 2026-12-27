import { useCallback, useState } from 'react'
import {
  ArrowRight, Award, BookOpen, Check, CheckCircle2, Clock3, ExternalLink,
  FileBadge, Filter, FolderKanban, GraduationCap, Plus, Search, Send,
  Sparkles, Target, Trash2, Trophy, Zap,
} from 'lucide-react'
import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ErrorState, LoadingState } from '../components/ApiState'
import AIAction from '../components/AIAction'
import { Badge, Button, Card, EmptyState, PageHeader, ProgressBar, SearchInput, Select } from '../components/ui'
import { useApiData } from '../hooks/useApiData'
import { api, getApiErrorMessage } from '../services/api'

const levelValues = { Beginner: 25, Intermediate: 50, Advanced: 75, Expert: 100 }
const tagTone = (value) => /complete|earned|strong|done|evaluated/i.test(value) ? 'green' : /progress|intermediate|active|submitted/i.test(value) ? 'blue' : /planned|beginner|up next|missing/i.test(value) ? 'orange' : 'gray'
function useRemote(path, initialData = []) {
  const load = useCallback(async () => (await api.get(path)).data.data, [path])
  return useApiData(load, initialData)
}

function PageRequestState({ loading, error, retry }) {
  return <>
    {loading && <LoadingState />}
    <ErrorState message={error} onRetry={retry} />
  </>
}

function ErrorNotice({ error }) {
  return <ErrorState message={error} />
}

function skillId(skill) {
  return skill._id || skill.id
}

export function Profile() {
  const { data: record, loading, error, reload } = useRemote('/profile', null)
  const [form, setForm] = useState({ name: '', headline: '', location: '', bio: '', institution: '', degree: '', fieldOfStudy: '', targetCareer: '', experienceYears: '0' })
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [saveError, setSaveError] = useState('')

  const beginEdit = () => {
    const profile = record?.profile || {}
    setForm({
      name: record?.name || '',
      headline: profile.headline || '',
      location: profile.location || '',
      bio: profile.bio || '',
      institution: profile.education?.[0]?.institution || profile.education?.school || '',
      degree: profile.education?.[0]?.degree || '',
      fieldOfStudy: profile.education?.[0]?.fieldOfStudy || '',
      targetCareer: profile.targetCareer || '',
      experienceYears: String(profile.experienceYears ?? 0),
    })
    setEditing(true)
  }
  const change = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  async function saveProfile(event) {
    event.preventDefault()
    setSaving(true)
    setSaveError('')
    setNotice('')
    try {
      await api.put('/profile', {
        name: form.name,
        profile: {
          headline: form.headline,
          location: form.location,
          bio: form.bio,
          education: form.institution ? [{
            institution: form.institution,
            degree: form.degree,
            fieldOfStudy: form.fieldOfStudy,
          }] : [],
          targetCareer: form.targetCareer,
          experienceYears: Number(form.experienceYears),
        },
      })
      await reload()
      setEditing(false)
      setNotice('Your profile was saved.')
    } catch (requestError) {
      setSaveError(getApiErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  const profile = record?.profile || {}
  const initials = (record?.name || '?').split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
  return <div>
    <PageHeader eyebrow="Your profile" title="Tell your story." description="Your profile is loaded from your student account and saved to SkillBridge." action={record && <Button variant={editing ? 'secondary' : 'primary'} onClick={editing ? () => setEditing(false) : beginEdit}>{editing ? 'Cancel editing' : 'Edit profile'}</Button>} />
    <PageRequestState loading={loading} error={error} retry={reload} />
    {record && <>
      {notice && <p role="status" className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      <ErrorNotice error={saveError} />
      <Card className="mb-5 overflow-hidden p-0"><div className="h-28 bg-gradient-to-r from-blue-100 via-purple-100 to-indigo-100" /><div className="flex flex-col gap-4 px-5 pb-6 sm:flex-row sm:items-end sm:px-7"><div className="-mt-10 grid h-20 w-20 shrink-0 place-items-center rounded-2xl border-4 border-white bg-brand-600 text-2xl font-extrabold text-white shadow-card">{initials}</div><div className="flex-1 sm:pb-1"><h2 className="text-xl font-extrabold">{record.name}</h2><p className="mt-1 text-sm text-slate-500">{profile.headline || 'Add a professional headline'}{profile.location ? ` · ${profile.location}` : ''}</p><p className="mt-1 text-xs text-slate-400">{record.email}</p></div><Badge tone="blue">Student profile</Badge></div></Card>
      <form onSubmit={saveProfile} className="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
        <Card><h2 className="text-base font-extrabold">About me</h2>
          {editing ? <div className="mt-4 space-y-4">
            <label className="block text-sm font-semibold">Full name<input required value={form.name} onChange={change('name')} className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" /></label>
            <label className="block text-sm font-semibold">Professional headline<input value={form.headline} onChange={change('headline')} className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" /></label>
            <label className="block text-sm font-semibold">Relevant experience (years)<input type="number" min="0" max="50" value={form.experienceYears} onChange={change('experienceYears')} className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" /><span className="mt-1 block text-xs font-normal text-slate-400">Used as a broad experience range for career guidance.</span></label>
            <label className="block text-sm font-semibold">About<textarea value={form.bio} onChange={change('bio')} rows="4" className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm font-normal" /></label>
          </div> : <p className="mt-3 text-sm leading-7 text-slate-600">{profile.bio || 'Add a short introduction to help describe your interests and experience.'}</p>}
          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <label className="text-xs font-semibold text-slate-500">Institution{editing ? <input value={form.institution} onChange={change('institution')} className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal text-slate-700" /> : <p className="mt-1 text-sm text-slate-700">{profile.education?.[0]?.institution || profile.education?.school || 'Not added'}</p>}</label>
            {editing && <label className="text-xs font-semibold text-slate-500">Degree / field<input value={form.degree} onChange={change('degree')} placeholder="Degree" className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal text-slate-700" /><input value={form.fieldOfStudy} onChange={change('fieldOfStudy')} placeholder="Field of study" className="mt-2 min-h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal text-slate-700" /></label>}
            <label className="text-xs font-semibold text-slate-500">Location{editing ? <input value={form.location} onChange={change('location')} className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal text-slate-700" /> : <p className="mt-1 text-sm text-slate-700">{profile.location || 'Not added'}</p>}</label>
          </div>
          {editing && <Button type="submit" className="mt-5" disabled={saving}>{saving ? 'Saving…' : 'Save profile'} <Check size={15} /></Button>}
        </Card>
        <div className="space-y-5"><Card><div className="flex items-center justify-between"><h2 className="font-extrabold">Career interest</h2><Link to="/app/careers" className="text-xs font-bold text-brand-600">Explore roles</Link></div>{editing ? <label className="mt-4 block text-sm font-semibold">Target career<input value={form.targetCareer} onChange={change('targetCareer')} className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" /></label> : <div className="mt-4 rounded-xl bg-brand-50 p-4"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-white text-brand-600"><Target size={19} /></span><div><p className="font-bold text-slate-800">{profile.targetCareer || 'No target selected'}</p><p className="text-xs text-slate-500">Current career target</p></div></div><Link to="/app/gap-analysis" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-600">Review skill fit <ArrowRight size={13} /></Link></div>}</Card><Card><h2 className="font-extrabold">Portfolio evidence</h2><p className="mt-2 text-sm text-slate-500">Save a project to your workspace and submit evidence when it is ready.</p><Button to="/app/projects" variant="secondary" className="mt-4">Explore projects <ArrowRight size={15} /></Button></Card></div>
      </form>
    </>}
  </div>
}

export function Skills() {
  const { data: skills, loading, error, reload } = useRemote('/skills')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', category: '', level: 'Beginner', evidence: '' })
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')

  const categories = ['All categories', ...new Set(skills.map((skill) => skill.category).filter(Boolean))]
  const filtered = skills.filter((skill) => skill.name.toLowerCase().includes(query.toLowerCase()) && (category === 'All categories' || skill.category === category))

  async function addSkill(event) {
    event.preventDefault()
    setBusy(true)
    setActionError('')
    try {
      await api.post('/skills', form)
      setForm({ name: '', category: '', level: 'Beginner', evidence: '' })
      setShowForm(false)
      await reload()
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  async function updateLevel(skill, level) {
    setBusy(true)
    setActionError('')
    try {
      await api.patch(`/skills/${skillId(skill)}`, { level })
      await reload()
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  async function deleteSkill(skill) {
    if (!window.confirm(`Remove ${skill.name} from your skills?`)) return
    setBusy(true)
    setActionError('')
    try {
      await api.delete(`/skills/${skillId(skill)}`)
      await reload()
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  const change = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))
  return <div>
    <PageHeader eyebrow="Your toolkit" title="Skills" description="Skills are loaded and maintained on your account." action={<Button onClick={() => setShowForm(!showForm)}><Plus size={16} />{showForm ? 'Cancel' : 'Add a skill'}</Button>} />
    <PageRequestState loading={loading} error={error} retry={reload} /><ErrorNotice error={actionError} />
    {showForm && <Card className="mb-5 border-brand-100 bg-blue-50/30"><h2 className="font-extrabold">Add a skill</h2><form onSubmit={addSkill} className="mt-4 grid gap-3 sm:grid-cols-2">
      <label className="text-xs font-bold text-slate-600">Skill name<input required maxLength={80} value={form.name} onChange={change('name')} placeholder="e.g. TypeScript" className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" /></label>
      <label className="text-xs font-bold text-slate-600">Category<input maxLength={80} value={form.category} onChange={change('category')} placeholder="e.g. Programming" className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" /></label>
      <label className="text-xs font-bold text-slate-600">Current level<select value={form.level} onChange={change('level')} className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal"><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Expert</option></select></label>
      <label className="text-xs font-bold text-slate-600">Evidence (optional)<input maxLength={1000} value={form.evidence} onChange={change('evidence')} placeholder="A project or example" className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal" /></label>
      <div className="sm:col-span-2"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save skill'}</Button></div>
    </form></Card>}
    <Card>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-extrabold">Your skills <span className="ml-1 text-sm font-medium text-slate-400">({filtered.length})</span></h2><p className="mt-1 text-xs text-slate-500">Update a skill level or remove an entry.</p></div><div className="flex flex-col gap-2 sm:flex-row"><SearchInput value={query} onChange={setQuery} placeholder="Find a skill" /><Select value={category} onChange={setCategory} label="Filter by category">{categories.map((item) => <option key={item}>{item}</option>)}</Select></div></div>
      {filtered.length ? <div className="space-y-4">{filtered.map((skill) => {
        const score = levelValues[skill.level] || 0
        return <div key={skillId(skill)} className="rounded-xl border border-slate-100 p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0 flex-1"><h3 className="text-sm font-bold text-slate-800">{skill.name}</h3><p className="mt-1 text-xs text-slate-400">{skill.category || 'Uncategorized'}{skill.evidence ? ` · ${skill.evidence}` : ''}</p></div><div className="flex items-center gap-2"><select aria-label={`${skill.name} level`} disabled={busy} value={skill.level || 'Beginner'} onChange={(event) => updateLevel(skill, event.target.value)} className="min-h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs"><option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Expert</option></select><button title={`Delete ${skill.name}`} aria-label={`Delete ${skill.name}`} disabled={busy} onClick={() => deleteSkill(skill)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></div></div><div className="mt-3 flex items-center gap-3"><ProgressBar value={score} /><span className="w-10 text-right text-xs font-semibold text-slate-500">{score}%</span></div></div>
      })}</div> : <EmptyState icon={Search} title={skills.length ? 'No skills found' : 'No skills added yet'} description={skills.length ? 'Try another search or category.' : 'Add your first skill to build a real profile and see career gaps.'} action={skills.length ? <Button variant="secondary" onClick={() => { setQuery(''); setCategory('All categories') }}>Clear filters</Button> : <Button onClick={() => setShowForm(true)}>Add a skill</Button>} />}
    </Card>
    <div className="mt-5 flex flex-col gap-4 rounded-xl border border-purple-100 bg-purple-50/60 p-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-purple-600"><Sparkles size={19} /></span><div><h3 className="font-bold text-slate-800">Want a clearer baseline?</h3><p className="mt-1 text-sm text-slate-500">Take an assessment; completed results are stored with your account.</p></div></div><Button to="/app/assessment" variant="secondary">Start assessment <ArrowRight size={15} /></Button></div>
  </div>
}

const assessmentTemplate = {
  title: 'Web development fundamentals',
  description: 'A short knowledge check covering JavaScript, React, and accessible interfaces.',
  questions: [
    { skillName: 'JavaScript', prompt: 'What does Array.prototype.map() return?', options: ['The original array, modified in place', 'A new array containing each callback result', 'A single boolean value', 'The first matching item'], correctOption: 1 },
    { skillName: 'React', prompt: 'Which hook is intended for local state in a function component?', options: ['useMemo', 'useState', 'useId', 'useContext only'], correctOption: 1 },
    { skillName: 'Accessibility', prompt: 'What is the best way to give a form input an accessible name?', options: ['Use placeholder text only', 'Associate a visible label with the input', 'Add a title to the page', 'Rely on the input type'], correctOption: 1 },
  ],
}

export function SkillAssessment() {
  const { data: assessments, loading, error, reload } = useRemote('/assessments')
  const [active, setActive] = useState(null)
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')

  async function startAssessment() {
    setBusy(true)
    setActionError('')
    setResult(null)
    try {
      const { data } = await api.post('/assessments', assessmentTemplate)
      setActive(data.data)
      setAnswers({})
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  async function submitAssessment(event) {
    event.preventDefault()
    setBusy(true)
    setActionError('')
    try {
      const payload = {
        answers: active.questions.map((question) => ({
          questionId: question._id || question.id,
          selectedOption: Number(answers[question._id || question.id]),
        })),
      }
      const { data } = await api.post(`/assessments/${active._id}/submit`, payload)
      setResult(data.data)
      setActive(null)
      await reload()
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  return <div>
    <PageHeader eyebrow="Skill assessment" title="Build a clearer picture." description="Take a scored knowledge check. Your questions, answers, and result are stored on your account." action={!active && <Button onClick={startAssessment} disabled={busy}><Zap size={15} />{busy ? 'Starting…' : 'Start assessment'}</Button>} />
    <PageRequestState loading={loading} error={error} retry={reload} /><ErrorNotice error={actionError} />
    {result && <Card className="mb-5 border-emerald-100 bg-emerald-50/50"><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-100 text-emerald-700"><CheckCircle2 size={22} /></span><div><h2 className="font-extrabold">Assessment submitted</h2><p className="text-sm text-slate-600">Score: {result.score}% · {result.questionCount} questions</p></div></div></Card>}
    {active ? <Card className="mx-auto max-w-3xl"><form onSubmit={submitAssessment}><div className="mb-5"><Badge>Assessment in progress</Badge><h2 className="mt-3 text-xl font-extrabold">{active.title}</h2><p className="mt-1 text-sm text-slate-500">{active.description}</p></div><div className="space-y-6">{active.questions.map((question, index) => {
      const id = question._id || question.id
      return <fieldset key={id} className="rounded-xl border border-slate-100 p-4"><legend className="px-1 text-sm font-bold text-slate-800">{index + 1}. {question.prompt}</legend>{question.skillName && <p className="mb-3 text-xs text-brand-600">{question.skillName}</p>}<div className="space-y-2">{question.options.map((option, optionIndex) => <label key={option} className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-100 p-3 text-sm hover:bg-slate-50"><input required type="radio" name={`question-${id}`} value={optionIndex} checked={Number(answers[id]) === optionIndex} onChange={() => setAnswers((current) => ({ ...current, [id]: optionIndex }))} className="mt-0.5 accent-blue-600" /><span>{option}</span></label>)}</div></fieldset>
    })}</div><Button type="submit" className="mt-5" disabled={busy || Object.keys(answers).length !== active.questions.length}>{busy ? 'Submitting…' : 'Submit answers'} <Send size={14} /></Button></form></Card> : <Card><h2 className="font-extrabold">Assessment history</h2><p className="mt-1 text-sm text-slate-500">Your completed and open attempts appear here.</p>{assessments.length ? <div className="mt-4 divide-y divide-slate-100">{assessments.map((assessment) => <div key={assessment._id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-bold">{assessment.title}</p><p className="mt-1 text-xs text-slate-500">{assessment.createdAt ? new Date(assessment.createdAt).toLocaleDateString() : 'Saved assessment'}</p></div><div className="flex items-center gap-3"><Badge tone={tagTone(assessment.status)}>{assessment.status}</Badge>{assessment.score != null && <span className="text-sm font-bold">{assessment.score}%</span>}</div></div>)}</div> : <EmptyState icon={Zap} title="No assessments yet" description="Start a short scored assessment. Its result will be saved here." action={<Button onClick={startAssessment}>Start assessment</Button>} />}</Card>}
  </div>
}

export function GapAnalysis() {
  const [career, setCareer] = useState('')
  const [savedNotice, setSavedNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')
  const load = useCallback(async () => {
    const [profileResponse, goalsResponse] = await Promise.all([
      api.get('/profile'), api.get('/career-goals'),
    ])
    const target = profileResponse.data.data.profile?.targetCareer || goalsResponse.data.data.find((goal) => goal.status === 'active')?.title || 'Frontend developer'
    setCareer(target)
    const response = await api.get('/skill-gaps', { params: { career: target } })
    return response.data.data
  }, [])
  const { data: analysis, loading, error, reload } = useApiData(load, null)

  async function refreshAnalysis() {
    if (!career) return
    setSaving(true)
    setActionError('')
    setSavedNotice('')
    try {
      await api.post('/skill-gaps', null, { params: { career } })
      await reload()
      setSavedNotice('Analysis saved to your history.')
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  const chartData = (analysis?.skills || []).map((skill) => ({
    name: skill.name,
    current: (levelValues[skill.currentLevel] || 0),
    target: (levelValues[skill.targetLevel] || 0),
    status: skill.status,
  }))
  const gaps = chartData.filter((skill) => skill.status !== 'matched')
  return <div>
    <PageHeader eyebrow="AI skill gap analysis" title="See the path ahead." description="A directional comparison based on your saved skill levels and career target." action={<Button variant="secondary" disabled={saving || !career} onClick={refreshAnalysis}><Sparkles size={15} />{saving ? 'Saving…' : 'Save analysis'}</Button>} />
    <PageRequestState loading={loading} error={error} retry={reload} /><ErrorNotice error={actionError} />
    {savedNotice && <p role="status" className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{savedNotice}</p>}
    {analysis && <>
      <div className="mb-5 grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
        <Card><div className="flex items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-purple-50 text-purple-600"><Sparkles size={20} /></div><div><h2 className="font-extrabold">Your next skills to build</h2><p className="mt-2 text-sm leading-6 text-slate-500">{analysis.explanation}</p></div></div><div className="mt-5 flex flex-wrap gap-2"><Badge tone="purple">API-generated comparison</Badge><Badge tone="gray">{new Date(analysis.evaluatedAt).toLocaleString()}</Badge></div></Card>
        <Card className="flex items-center gap-4 bg-gradient-to-br from-brand-600 to-purple-700 text-white"><span className="grid h-12 w-12 place-items-center rounded-xl bg-white/15"><Target size={23} /></span><div><p className="text-sm text-blue-100">Current career goal</p><h2 className="mt-1 text-lg font-extrabold">{career}</h2><Link to="/app/careers" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-white/90">Change career goal <ArrowRight size={14} /></Link></div></Card>
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.4fr_.8fr]">
        <Card><div className="mb-4"><h2 className="font-extrabold">Current level and target level</h2><p className="mt-1 text-xs text-slate-500">Level values are a directional scale, not a hiring prediction.</p></div>{chartData.length ? <><div className="h-[280px]" role="img" aria-label="Comparison chart showing current and target proficiency for your career skills"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 12, top: 5, bottom: 5 }} barGap={5}><CartesianGrid stroke="#eef1f6" horizontal={false} /><XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#98a2b3' }} axisLine={false} tickLine={false} /><YAxis type="category" dataKey="name" width={104} tick={{ fontSize: 11, fill: '#475467' }} axisLine={false} tickLine={false} /><Tooltip formatter={(value, name) => [`${value}%`, name === 'current' ? 'Current' : 'Target']} /><Bar dataKey="current" name="Current" fill="#3268e8" radius={[0, 5, 5, 0]} barSize={10} /><Bar dataKey="target" name="Target" fill="#d9e3f5" radius={[0, 5, 5, 0]} barSize={10} /></BarChart></ResponsiveContainer></div><div className="mt-3 flex gap-4 text-xs text-slate-500"><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-brand-500" /> Current</span><span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-slate-200" /> Target</span></div></> : <EmptyState title="No career requirements returned" description="Choose a career goal and retry the analysis." />}</Card>
        <Card><h2 className="font-extrabold">Recommended focus</h2><div className="mt-4 space-y-3">{gaps.length ? gaps.map((item) => <div key={item.name} className="rounded-xl border border-slate-100 p-4"><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold">{item.name}</h3><Badge tone={item.status === 'missing' ? 'orange' : 'purple'}>{item.status === 'missing' ? 'Not added' : 'Develop further'}</Badge></div><p className="mt-2 text-xs leading-5 text-slate-500">Current: {item.current ? `${item.current}%` : 'Not assessed'} · Target: {item.target}%</p><Link to="/app/skills" className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand-600">Update skill <ArrowRight size={13} /></Link></div>) : <EmptyState title="No open skill gaps" description="Your recorded levels currently meet the listed target levels." />}</div></Card>
      </div>
    </>}
    <AIAction
      endpoint="/ai/skill-gap"
      title="AI skill-gap explanation"
      description="Uses your target career, skill names and levels, broad education level, and experience years to explain priorities. It does not send your name, email, institution, profile biography, or skill evidence."
      requestPayload={{ targetCareer: career }}
      disabled={!career}
      renderResult={(result) => <div><h3 className="font-bold text-slate-800">{result.targetCareer} · AI summary</h3><p className="mt-2 text-sm leading-6 text-slate-600">{result.summary}</p><ol className="mt-4 space-y-3">{result.priorityOrder.map((item, index) => <li key={item.skillName} className="flex gap-3 rounded-lg border border-slate-100 bg-white p-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-purple-50 text-xs font-bold text-purple-700">{index + 1}</span><div><div className="flex flex-wrap items-center gap-2"><h4 className="text-sm font-bold">{item.skillName}</h4><Badge tone={item.priority === 'high' ? 'orange' : 'purple'}>{item.priority} priority</Badge></div><p className="mt-1 text-xs leading-5 text-slate-500">{item.reason}</p></div></li>)}</ol></div>}
    />
  </div>
}

export function Roadmap() {
  const load = useCallback(async () => {
    const [roadmapsResponse, profileResponse, goalsResponse, optionsResponse] = await Promise.all([
      api.get('/roadmaps'), api.get('/profile'), api.get('/career-goals'), api.get('/career-goals/options'),
    ])
    return {
      roadmaps: roadmapsResponse.data.data,
      targetCareer: profileResponse.data.data.profile?.targetCareer || goalsResponse.data.data.find((goal) => goal.status === 'active')?.title || optionsResponse.data.data[0]?.title || '',
      options: optionsResponse.data.data,
    }
  }, [])
  const { data, loading, error, reload } = useApiData(load, { roadmaps: [], targetCareer: '', options: [] })
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const roadmap = data.roadmaps[0]
  const items = roadmap?.items || []
  const completed = items.filter((item) => item.status === 'completed').length

  async function createRoadmap() {
    const selected = data.options.find((option) => option.title.toLowerCase() === data.targetCareer.toLowerCase()) || data.options[0]
    if (!selected) return
    setBusy(true)
    setActionError('')
    try {
      await api.post('/roadmaps', {
        title: `${selected.title} learning roadmap`,
        targetCareer: selected.title,
        items: selected.skills.map((skill) => ({
          title: `Build ${skill.name}`,
          description: `Practice ${skill.name} with a focused lesson and a small hands-on exercise.`,
          skill: skill.name,
          estimatedHours: 3,
        })),
      })
      await reload()
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  async function completeItem(item) {
    setBusy(true)
    setActionError('')
    try {
      await api.post(`/roadmaps/${roadmap._id}/items/${item._id}/complete`)
      await reload()
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  return <div>
    <PageHeader eyebrow="Your learning roadmap" title="A plan you can make your own." description="Roadmap items and completion status are saved to your account." action={<Button to="/app/careers" variant="secondary">Edit career goal</Button>} />
    <PageRequestState loading={loading} error={error} retry={reload} /><ErrorNotice error={actionError} />
    <AIAction
      endpoint="/ai/learning-roadmap"
      title="Build a personalized learning roadmap"
      description="Generates a sequenced plan from your selected career, skill levels and gaps, broad education level, and experience years. A successful plan is saved to your roadmap list."
      requestPayload={{ targetCareer: data.targetCareer }}
      disabled={!data.targetCareer}
      onSuccess={reload}
      renderResult={(result) => <div><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{result.title}</h3><Badge tone="green">Saved roadmap</Badge></div><ol className="mt-3 space-y-3">{result.items.map((item, index) => <li key={`${item.skill}-${index}`} className="rounded-lg border border-slate-100 bg-white p-3"><div className="flex flex-wrap items-center justify-between gap-2"><h4 className="text-sm font-bold">{index + 1}. {item.title}</h4><Badge tone="gray">{item.estimatedHours} hours</Badge></div><p className="mt-1 text-xs font-semibold text-purple-700">{item.skill}</p><p className="mt-1 text-sm leading-5 text-slate-500">{item.description}</p></li>)}</ol></div>}
    />
    {roadmap ? <><Card className="mb-5 bg-gradient-to-r from-brand-600 to-purple-700 text-white"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm text-blue-100">{roadmap.targetCareer} · Your roadmap</p><h2 className="mt-1 text-xl font-extrabold">{roadmap.title}</h2></div><div className="w-full sm:w-56"><div className="mb-2 flex justify-between text-xs text-blue-100"><span>Overall progress</span><span>{completed} of {items.length} complete</span></div><div className="h-2 rounded-full bg-white/20"><div className="h-full rounded-full bg-white transition-all" style={{ width: `${items.length ? completed / items.length * 100 : 0}%` }} /></div></div></div></Card>
      {items.length ? <div className="space-y-4">{items.map((item, index) => <Card key={item._id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-start gap-3"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${item.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-brand-50 text-brand-600'}`}>{item.status === 'completed' ? <Check size={17} /> : index + 1}</span><div><div className="flex flex-wrap items-center gap-2"><h2 className="font-extrabold">{item.title}</h2><Badge tone={tagTone(item.status)}>{item.status.replace('_', ' ')}</Badge></div><p className="mt-1 text-sm leading-6 text-slate-500">{item.description}</p><span className="mt-2 inline-flex items-center gap-1 text-xs text-slate-400"><Clock3 size={13} /> {item.estimatedHours || 0} hours{item.skill ? ` · ${item.skill}` : ''}</span></div></div>{item.status !== 'completed' && <Button disabled={busy} onClick={() => completeItem(item)}>Mark complete <Check size={14} /></Button>}</Card>)}</div> : <EmptyState title="This roadmap has no steps yet" description="Create a starter roadmap from the selected career's skill requirements." action={<Button onClick={createRoadmap} disabled={busy}>{busy ? 'Creating…' : 'Create roadmap'}</Button>} />}</> : <Card><EmptyState icon={BookOpen} title="No learning roadmap yet" description="Create a roadmap using the career requirements from the API. You can mark each step complete as you learn." action={<Button onClick={createRoadmap} disabled={busy || !data.options.length}>{busy ? 'Creating…' : 'Create my roadmap'}</Button>} /></Card>}
  </div>
}

export function LearningResources() {
  const { data: resources, loading, error, reload } = useRemote('/resources')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All formats')
  const formats = ['All formats', ...new Set(resources.map((resource) => resource.format).filter(Boolean))]
  const list = resources.filter((resource) => (resource.title || '').toLowerCase().includes(query.toLowerCase()) && (filter === 'All formats' || resource.format === filter))
  return <div>
    <PageHeader eyebrow="Learning resources" title="Find your next useful lesson." description="Browse learning resources currently available in the SkillBridge catalog." />
    <PageRequestState loading={loading} error={error} retry={reload} />
    <AIAction
      endpoint="/ai/resource-recommendations"
      title="Get AI learning suggestions"
      description="Suggests skill-specific search topics and formats, then matches them to published resources in the SkillBridge catalog. Only your career target and minimized skill context are sent."
      renderResult={(result) => <div><h3 className="font-bold">Suggested learning topics</h3>{result.catalogEmpty && <p className="mt-2 text-sm text-amber-700">The catalog currently has no published resources; these are topic suggestions only.</p>}<div className="mt-3 grid gap-3 md:grid-cols-2">{result.recommendations.map((item, index) => <article key={`${item.skill}-${index}`} className="rounded-lg border border-slate-100 bg-white p-4"><div className="flex flex-wrap items-center gap-2"><h4 className="text-sm font-bold">{item.skill}</h4><Badge>{item.preferredFormat}</Badge></div><p className="mt-1 text-sm text-purple-700">{item.topic}</p><p className="mt-2 text-xs leading-5 text-slate-500">{item.rationale}</p>{item.catalogMatches.map((match) => <a key={match.id} href={match.url} target="_blank" rel="noreferrer" className="mt-3 block rounded-lg bg-blue-50 p-3 text-xs font-semibold text-brand-700 hover:bg-blue-100">{match.title} · {match.format || match.provider || 'Catalog resource'} <ExternalLink size={12} className="ml-1 inline" /></a>)}</article>)}</div></div>}
    />
    <Card><div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-extrabold">Explore resources</h2><p className="mt-1 text-xs text-slate-500">Filter the resources returned by the backend.</p></div><div className="flex flex-col gap-2 sm:flex-row"><SearchInput value={query} onChange={setQuery} placeholder="Search resources" /><Select value={filter} onChange={setFilter} label="Filter resources by format">{formats.map((item) => <option key={item}>{item}</option>)}</Select></div></div>
      {list.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{list.map((item) => <article key={item._id} className="flex flex-col rounded-xl border border-slate-100 p-5 transition hover:border-blue-200 hover:shadow-card"><div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-brand-600"><BookOpen size={19} /></span>{item.url && <a aria-label={`Open ${item.title}`} href={item.url} target="_blank" rel="noreferrer" className="rounded-lg p-2 text-slate-400 hover:text-brand-600"><ExternalLink size={17} /></a>}</div><div className="mt-4 flex items-center gap-2">{item.format && <Badge>{item.format}</Badge>}{item.level && <Badge tone="gray">{item.level}</Badge>}</div><h3 className="mt-3 font-extrabold">{item.title}</h3><p className="mt-1 text-sm text-slate-500">{item.provider || item.description || 'Learning resource'}</p><div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400"><span>{item.estimatedMinutes ? `${item.estimatedMinutes} min` : 'Self-paced'}</span><span>{(item.skills || []).join(', ') || 'General'}</span></div></article>)}</div> : <EmptyState icon={Search} title={resources.length ? 'No matching resources' : 'No resources available yet'} description={resources.length ? 'Try another search or choose a different format.' : 'The API returned no published learning resources. Check back when the catalog is populated.'} action={resources.length ? <Button variant="secondary" onClick={() => { setQuery(''); setFilter('All formats') }}>Reset filters</Button> : null} />}
    </Card>
  </div>
}

export function ProjectRecommendations() {
  const navigate = useNavigate()
  const load = useCallback(async () => {
    const [recommendationsResponse, projectsResponse] = await Promise.all([api.get('/projects/recommendations'), api.get('/projects')])
    return { recommendations: recommendationsResponse.data.data, projects: projectsResponse.data.data }
  }, [])
  const { data, loading, error, reload } = useApiData(load, { recommendations: [], projects: [] })
  const [level, setLevel] = useState('All levels')
  const [busyId, setBusyId] = useState('')
  const [actionError, setActionError] = useState('')
  const projects = data.recommendations.filter((project) => level === 'All levels' || project.difficulty === level)
  async function startProject(recommendation) {
    setBusyId(recommendation.id)
    setActionError('')
    try {
      const { data: response } = await api.post('/projects', { recommendationId: recommendation.id })
      await reload()
      navigate(`/app/project-evaluation?project=${response.data._id}`)
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setBusyId('')
    }
  }
  return <div>
    <PageHeader eyebrow="Project recommendations" title="Put your skills to work." description="Recommendations come from the backend catalog; starting one creates a project in your account." />
    <PageRequestState loading={loading} error={error} retry={reload} /><ErrorNotice error={actionError} />
    <AIAction
      endpoint="/ai/project-recommendations"
      title="Find a project matched to your skill gaps"
      description="Ranks only projects from the configured backend project catalog using your target career and skill levels. Your project URLs and saved reflections are not sent."
      renderResult={(result) => <div><h3 className="font-bold">AI-ranked projects</h3><div className="mt-3 grid gap-3 md:grid-cols-2">{result.recommendations.map((project) => <article key={project.id} className="rounded-lg border border-slate-100 bg-white p-4"><div className="flex items-start justify-between gap-2"><h4 className="font-bold">{project.title}</h4><Badge>{project.difficulty}</Badge></div><p className="mt-2 text-sm text-slate-500">{project.description}</p><p className="mt-2 text-xs leading-5 text-purple-700">{project.rationale}</p><div className="mt-3 flex flex-wrap gap-2">{project.skills.map((skill) => <Badge key={skill} tone="gray">{skill}</Badge>)}</div></article>)}</div></div>}
    />
    <div className="mb-5 flex flex-col gap-3 rounded-xl border border-brand-100 bg-gradient-to-r from-blue-50 to-purple-50 p-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-brand-600"><Target size={20} /></span><div><p className="font-bold text-slate-800">Choose a project you can finish.</p><p className="mt-1 text-sm text-slate-500">Your started projects are saved and ready for submission.</p></div></div><Select value={level} onChange={setLevel} label="Filter projects by difficulty"><option>All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></Select></div>
    {projects.length ? <div className="grid gap-4 lg:grid-cols-2">{projects.map((project) => {
      const saved = data.projects.find((item) => item.title === project.title)
      return <Card key={project.id} className="flex flex-col"><div className="flex items-start justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><FolderKanban size={20} /></span><Badge>{project.difficulty}</Badge></div><h2 className="mt-4 text-lg font-extrabold">{project.title}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{project.description}</p><div className="mt-4"><p className="text-xs font-bold text-slate-500">Skills you’ll practice</p><div className="mt-2 flex flex-wrap gap-2">{project.skills.map((skill) => <Badge key={skill} tone="purple">{skill}</Badge>)}</div></div><div className="mt-4 flex items-center gap-2 text-xs text-slate-400"><Clock3 size={14} /> About {project.estimatedHours} hours</div><div className="mt-auto flex gap-2 pt-5"><Button className="flex-1" disabled={Boolean(busyId)} to={saved ? `/app/project-evaluation?project=${saved._id}` : undefined} onClick={!saved ? () => startProject(project) : undefined}>{busyId === project.id ? 'Saving…' : saved ? 'Open your project' : 'Start project'} <ArrowRight size={14} /></Button></div></Card>
    })}</div> : !loading && <EmptyState icon={Filter} title="No recommendations available" description="The recommendation service returned no matching projects." />}
  </div>
}

export function ProjectEvaluation() {
  const [searchParams] = useSearchParams()
  const projectFromUrl = searchParams.get('project')
  const { data: projects, loading, error, reload } = useRemote('/projects')
  const [selectedId, setSelectedId] = useState(projectFromUrl || '')
  const [url, setUrl] = useState('')
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [evaluation, setEvaluation] = useState(null)
  const [aiEvidenceSummary, setAiEvidenceSummary] = useState('')
  const project = projects.find((item) => item._id === selectedId) || projects.find((item) => item._id === projectFromUrl) || projects[0]

  async function submit(event) {
    event.preventDefault()
    if (!project) return
    setBusy(true)
    setActionError('')
    try {
      await api.post(`/projects/${project._id}/submit`, { url: url.trim() || undefined, description: description.trim() || undefined })
      await reload()
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  async function evaluate() {
    if (!project) return
    setBusy(true)
    setActionError('')
    try {
      const { data } = await api.post(`/projects/${project._id}/evaluate`)
      setEvaluation(data.data)
      await reload()
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  const currentProject = evaluation?._id === project?._id ? evaluation : project
  return <div>
    <PageHeader eyebrow="Project workspace" title="Share what you’ve built." description="Project evidence and the backend rubric evaluation are saved to your account." />
    <PageRequestState loading={loading} error={error} retry={reload} /><ErrorNotice error={actionError} />
    <AIAction
      endpoint="/ai/project-evaluation"
      title="AI project-evaluation assistant"
      description="Get educational feedback, not an official grade. This sends only the selected project's title, skill tags, difficulty, and the separate evidence summary you enter here. Your saved submission, code, reflection, and project URL are not included."
      requestPayload={{ projectId: project?._id, evidenceSummary: aiEvidenceSummary.trim() }}
      disabled={!project || aiEvidenceSummary.trim().length < 20}
      buttonLabel="Review evidence with AI"
      renderResult={(result) => <div><div className="flex flex-wrap items-center gap-2"><h3 className="text-lg font-extrabold">Coaching estimate: {result.score}%</h3><Badge tone="purple">Not an official grade</Badge></div><p className="mt-2 text-sm leading-6 text-slate-600">{result.summary}</p><div className="mt-4 grid gap-4 md:grid-cols-2"><div><h4 className="text-sm font-bold text-emerald-700">Strengths</h4><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">{result.strengths.map((item) => <li key={item}>{item}</li>)}</ul></div><div><h4 className="text-sm font-bold text-amber-700">Ideas to improve</h4><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">{result.improvements.map((item) => <li key={item}>{item}</li>)}</ul></div></div><p className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-800"><strong>Suggested next step:</strong> {result.nextStep}</p><p className="mt-2 text-xs text-slate-400">{result.disclaimer}</p></div>}
    >
      <label className="mt-4 block text-sm font-semibold">Separate evidence summary (20–2,500 characters)<textarea value={aiEvidenceSummary} onChange={(event) => setAiEvidenceSummary(event.target.value)} minLength={20} maxLength={2500} rows="4" placeholder="Summarize what you built, what you personally implemented, and what you would improve. Do not include private data or source code." className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white p-3 text-sm font-normal" /><span className="mt-1 block text-xs font-normal text-slate-400">{aiEvidenceSummary.trim().length}/2500 characters. This field is sent only after checking consent and requesting feedback.</span></label>
    </AIAction>
    {projects.length ? <div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]"><Card><label className="block text-sm font-semibold">Project<select value={project?._id || selectedId} onChange={(event) => { setSelectedId(event.target.value); setEvaluation(null) }} className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3"><option value="">Choose a project</option>{projects.map((item) => <option key={item._id} value={item._id}>{item.title} · {item.status}</option>)}</select></label>
      {project && <><div className="mt-5 flex items-start gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><FolderKanban size={19} /></span><div><h2 className="font-extrabold">{project.title}</h2><p className="mt-1 text-sm text-slate-500">{project.description}</p><div className="mt-2 flex flex-wrap gap-2"><Badge tone={tagTone(project.status)}>{project.status}</Badge>{project.skills?.map((skill) => <Badge key={skill} tone="gray">{skill}</Badge>)}</div></div></div>
      {currentProject.status === 'evaluated' ? <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50 p-4"><div className="flex items-center justify-between"><h3 className="font-extrabold">Evaluation result</h3><Badge tone="green">{currentProject.evaluation?.score ?? 0}%</Badge></div><ul className="mt-3 space-y-2 text-sm text-slate-700">{(currentProject.evaluation?.feedback || []).map((item) => <li key={item} className="flex gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600" />{item}</li>)}</ul><p className="mt-3 text-xs text-slate-500">The backend labels this as an automated demo rubric, not AI or human-verified feedback.</p></div> : currentProject.status === 'submitted' ? <div className="mt-5"><p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">Submission saved. Request the available rubric evaluation when ready.</p><Button className="mt-4" onClick={evaluate} disabled={busy}>{busy ? 'Evaluating…' : 'Evaluate submission'} <Sparkles size={15} /></Button></div> : <form onSubmit={submit} className="mt-5 space-y-4"><label className="block text-sm font-semibold">Project URL<input type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://your-project.example" className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" /><span className="mt-1 block text-xs font-normal text-slate-400">Optional if you describe your work below.</span></label><label className="block text-sm font-semibold">Your reflection<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows="5" maxLength={5000} placeholder="What did you build? What did you learn?" className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm font-normal" /></label><Button type="submit" disabled={busy || (!url.trim() && !description.trim())}>{busy ? 'Submitting…' : 'Submit project'} <Send size={15} /></Button></form>}</>}
    </Card><Card><h2 className="font-extrabold">Project workflow</h2><div className="mt-5 space-y-5">{[['01', 'Submit evidence', 'Provide a URL or explain what you built.'], ['02', 'Request an evaluation', 'The backend applies its demo rubric and stores feedback.'], ['03', 'Review your progress', 'Evaluated work may unlock a certificate when it meets the score threshold.']].map(([number, title, text]) => <div key={number} className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-extrabold text-brand-600">{number}</span><div><h3 className="text-sm font-bold">{title}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{text}</p></div></div>)}</div></Card></div> : !loading && <Card><EmptyState icon={FolderKanban} title="No projects to submit" description="Start a project from your recommendations before submitting evidence." action={<Button to="/app/projects">Browse projects</Button>} /></Card>}
  </div>
}

export function Progress() {
  const load = useCallback(async () => {
    const [summaryResponse, entriesResponse] = await Promise.all([api.get('/progress'), api.get('/progress/entries')])
    return { summary: summaryResponse.data.data, entries: entriesResponse.data.data }
  }, [])
  const { data, loading, error, reload } = useApiData(load, { summary: {}, entries: [] })
  const [form, setForm] = useState({ activity: '', minutesSpent: '', notes: '' })
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000
  const thisWeek = data.entries.filter((entry) => new Date(entry.createdAt).getTime() >= sevenDaysAgo)
  const weekMinutes = thisWeek.reduce((total, entry) => total + (entry.minutesSpent || 0), 0)
  const chartData = Array.from({ length: 7 }, (_, index) => {
    const day = new Date()
    day.setDate(day.getDate() - (6 - index))
    const key = day.toDateString()
    const minutes = data.entries.filter((entry) => new Date(entry.createdAt).toDateString() === key).reduce((total, entry) => total + (entry.minutesSpent || 0), 0)
    return { day: day.toLocaleDateString(undefined, { weekday: 'short' }), hours: Number((minutes / 60).toFixed(1)) }
  })

  async function addEntry(event) {
    event.preventDefault()
    setBusy(true)
    setActionError('')
    try {
      await api.post('/progress/entries', { activity: form.activity, minutesSpent: Number(form.minutesSpent) || 0, notes: form.notes })
      setForm({ activity: '', minutesSpent: '', notes: '' })
      await reload()
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  async function deleteEntry(entry) {
    if (!window.confirm(`Delete the progress entry “${entry.activity}”?`)) return
    setActionError('')
    try {
      await api.delete(`/progress/entries/${entry._id}`)
      await reload()
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    }
  }

  const projectCounts = data.summary.projectsByStatus || {}
  return <div>
    <PageHeader eyebrow="Progress tracking" title="Notice how far you’ve come." description="Your learning log and project totals are read from your saved account data." />
    <PageRequestState loading={loading} error={error} retry={reload} /><ErrorNotice error={actionError} />
    <div className="grid gap-4 sm:grid-cols-3"><Card className="flex items-center gap-4"><span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-brand-600"><BookOpen size={20} /></span><div><p className="text-2xl font-extrabold">{(weekMinutes / 60).toFixed(1)} hrs</p><p className="text-xs text-slate-500">Logged in the last 7 days</p></div></Card><Card className="flex items-center gap-4"><span className="grid h-11 w-11 place-items-center rounded-xl bg-purple-50 text-purple-600"><Zap size={20} /></span><div><p className="text-2xl font-extrabold">{data.summary.skillsCount || 0}</p><p className="text-xs text-slate-500">Skills in your profile</p></div></Card><Card className="flex items-center gap-4"><span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><FolderKanban size={20} /></span><div><p className="text-2xl font-extrabold">{projectCounts.completed || projectCounts.evaluated || 0}</p><p className="text-xs text-slate-500">Completed or evaluated projects</p></div></Card></div>
    <div className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_.8fr]"><Card><h2 className="font-extrabold">Learning activity · last 7 days</h2><p className="mt-1 text-xs text-slate-500">Chart values use minutes recorded in your progress log.</p><div className="mt-4 h-[250px]" role="img" aria-label="Chart of logged learning hours for the past seven days"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid stroke="#eef1f6" vertical={false} /><XAxis dataKey="day" axisLine={false} tickLine={false} /><YAxis unit="h" axisLine={false} tickLine={false} /><Tooltip formatter={(value) => [`${value} hrs`, 'Learning']} /><Bar dataKey="hours" fill="#3268e8" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></Card>
      <Card><h2 className="font-extrabold">Log a learning activity</h2><form onSubmit={addEntry} className="mt-4 space-y-3"><label className="block text-sm font-semibold">Activity<input required maxLength={160} value={form.activity} onChange={(event) => setForm({ ...form, activity: event.target.value })} placeholder="e.g. Practiced React state" className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" /></label><label className="block text-sm font-semibold">Minutes spent<input type="number" min="0" max="100000" value={form.minutesSpent} onChange={(event) => setForm({ ...form, minutesSpent: event.target.value })} className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal" /></label><label className="block text-sm font-semibold">Notes (optional)<textarea maxLength={1000} rows="3" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 p-3 text-sm font-normal" /></label><Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save activity'} <Plus size={15} /></Button></form></Card>
    </div>
    <Card className="mt-5"><h2 className="font-extrabold">Recent activity</h2>{data.entries.length ? <div className="mt-3 divide-y divide-slate-100">{data.entries.map((entry) => <div key={entry._id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-sm font-bold">{entry.activity}</p><p className="mt-1 text-xs text-slate-500">{entry.minutesSpent} min · {new Date(entry.createdAt).toLocaleString()}{entry.notes ? ` · ${entry.notes}` : ''}</p></div><button aria-label={`Delete ${entry.activity} progress entry`} onClick={() => deleteEntry(entry)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></div>)}</div> : <EmptyState title="No learning activity yet" description="Log a learning session above to start tracking your progress." />}</Card>
  </div>
}

export function Achievements() {
  const { data: achievements, loading, error, reload } = useRemote('/achievements')
  return <div>
    <PageHeader eyebrow="Achievements" title="Celebrate your progress." description="Achievements below are retrieved from your account and awarded by the backend." />
    <PageRequestState loading={loading} error={error} retry={reload} />
    {achievements.length ? <div className="grid gap-4 md:grid-cols-2">{achievements.map((achievement) => <Card key={achievement._id} className="flex gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600"><Trophy size={21} /></span><div><h2 className="font-extrabold">{achievement.title}</h2><p className="mt-1 text-sm leading-6 text-slate-500">{achievement.description || 'Achievement earned.'}</p><p className="mt-3 text-xs text-slate-400">{achievement.earnedAt ? new Date(achievement.earnedAt).toLocaleDateString() : 'Awarded'}</p></div></Card>)}</div> : !loading && <Card><EmptyState icon={Award} title="No achievements yet" description="Achievements appear here when the backend awards one, such as after a qualifying project evaluation." action={<Button to="/app/projects">Explore projects</Button>} /></Card>}
  </div>
}

export function Certificates() {
  const load = useCallback(async () => {
    const [certificatesResponse, projectsResponse] = await Promise.all([api.get('/certificates'), api.get('/projects')])
    return { certificates: certificatesResponse.data.data, projects: projectsResponse.data.data }
  }, [])
  const { data, loading, error, reload } = useApiData(load, { certificates: [], projects: [] })
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const eligible = data.projects.filter((project) => project.status === 'evaluated' && project.evaluation?.score >= 70 && !data.certificates.some((certificate) => certificate.project === project._id || certificate.project?._id === project._id))

  async function issue(projectId) {
    setBusy(true)
    setActionError('')
    try {
      await api.post('/certificates', { projectId })
      await reload()
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  return <div>
    <PageHeader eyebrow="Certificates" title="Keep a record of what you’ve completed." description="Certificates are issued from eligible evaluated projects and verified by the backend." />
    <PageRequestState loading={loading} error={error} retry={reload} /><ErrorNotice error={actionError} />
    {eligible.length > 0 && <Card className="mb-5"><h2 className="font-extrabold">Eligible projects</h2><div className="mt-3 space-y-3">{eligible.map((project) => <div key={project._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4"><div><p className="font-bold">{project.title}</p><p className="text-xs text-slate-500">Evaluation score: {project.evaluation.score}%</p></div><Button onClick={() => issue(project._id)} disabled={busy}>{busy ? 'Issuing…' : 'Issue certificate'} <FileBadge size={15} /></Button></div>)}</div></Card>}
    {data.certificates.length ? <div className="grid gap-4 md:grid-cols-2">{data.certificates.map((certificate) => {
      const code = certificate.verificationCode
      const projectTitle = data.projects.find((item) => item._id === (certificate.project?._id || certificate.project))?.title
      return <Card key={certificate._id} className="relative overflow-hidden"><div className="absolute -right-6 -top-8 h-28 w-28 rounded-full bg-purple-50" /><div className="relative flex items-start justify-between"><span className="grid h-12 w-12 place-items-center rounded-xl bg-purple-50 text-purple-600"><GraduationCap size={22} /></span><Badge tone={certificate.revokedAt ? 'orange' : 'green'}>{certificate.revokedAt ? 'Revoked' : 'Verified record'}</Badge></div><h2 className="relative mt-5 text-lg font-extrabold">{certificate.title}</h2><p className="mt-1 text-sm text-slate-500">{projectTitle || 'Completed project'}</p><div className="mt-4 flex flex-wrap gap-2">{(certificate.skills || []).map((skill) => <Badge key={skill} tone="purple">{skill}</Badge>)}</div><p className="mt-4 text-xs text-slate-400">Issued {certificate.issuedAt ? new Date(certificate.issuedAt).toLocaleDateString() : 'date unavailable'}</p>{code && <a href={`${api.defaults.baseURL}/certificates/verify/${encodeURIComponent(code)}`} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-brand-600">Verify certificate <ExternalLink size={13} /></a>}</Card>
    })}</div> : !loading && <Card><EmptyState icon={FileBadge} title="No certificates yet" description={eligible.length ? 'Issue a certificate for one of your eligible projects above.' : 'A certificate becomes available when an evaluated project reaches the backend’s eligibility score.'} action={<Button to="/app/projects">Browse projects</Button>} /></Card>}
  </div>
}

export function CareerMapping() {
  const load = useCallback(async () => {
    const [optionsResponse, goalsResponse, profileResponse, skillsResponse] = await Promise.all([
      api.get('/career-goals/options'), api.get('/career-goals'), api.get('/profile'), api.get('/skills'),
    ])
    return {
      options: optionsResponse.data.data,
      goals: goalsResponse.data.data,
      target: profileResponse.data.data.profile?.targetCareer || goalsResponse.data.data.find((goal) => goal.status === 'active')?.title || '',
      skills: skillsResponse.data.data,
    }
  }, [])
  const { data, loading, error, reload } = useApiData(load, { options: [], goals: [], target: '', skills: [] })
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const list = data.options.filter((option) => option.title.toLowerCase().includes(query.toLowerCase()))

  async function chooseCareer(title) {
    setBusy(true)
    setActionError('')
    setNotice('')
    try {
      const currentGoal = data.goals.find((goal) => goal.status === 'active')
      if (currentGoal) await api.patch(`/career-goals/${currentGoal._id}`, { title })
      else await api.post('/career-goals', { title, targetLevel: 'Entry', status: 'active' })
      await api.put('/profile', { profile: { targetCareer: title } })
      await reload()
      setNotice(`${title} is now your active career target.`)
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  function matchText(requirements) {
    const owned = new Set(data.skills.map((skill) => skill.name.toLowerCase()))
    const matched = requirements.filter((skill) => owned.has(skill.name.toLowerCase())).length
    return `${matched} of ${requirements.length} required skills currently in your profile`
  }

  return <div>
    <PageHeader eyebrow="Career mapping" title="Explore where your skills could take you." description="Career options and requirements come from the backend catalog. Set a target to update your profile and skill-gap analysis." action={<SearchInput value={query} onChange={setQuery} placeholder="Search career paths" />} />
    <PageRequestState loading={loading} error={error} retry={reload} /><ErrorNotice error={actionError} />
    {notice && <p role="status" className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
    <AIAction
      endpoint="/ai/career-recommendations"
      title="Explore AI career matches"
      description="Ranks the supported SkillBridge career paths against your skill profile and gives an explanation. The result is guidance, not a prediction about hiring outcomes."
      requestPayload={{ targetCareer: data.target }}
      disabled={!data.target}
      renderResult={(result) => <div><h3 className="font-bold">Career paths to explore</h3><div className="mt-3 grid gap-3 md:grid-cols-2">{result.recommendations.map((item) => <article key={item.career} className="rounded-lg border border-slate-100 bg-white p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h4 className="font-bold">{item.career}</h4><Badge tone="purple">{item.fitScore}% fit signal</Badge></div><p className="mt-2 text-sm leading-5 text-slate-600">{item.rationale}</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><div><p className="text-xs font-bold text-emerald-700">Existing strengths</p><p className="mt-1 text-xs text-slate-500">{item.strengths.join(', ') || 'None identified in supplied skills'}</p></div><div><p className="text-xs font-bold text-amber-700">Skills to explore</p><p className="mt-1 text-xs text-slate-500">{item.gaps.join(', ') || 'No specific gaps identified'}</p></div></div></article>)}</div></div>}
    />
    {list.length ? <div className="grid gap-4 md:grid-cols-2">{list.map((option) => {
      const current = data.target.toLowerCase() === option.title.toLowerCase()
      return <Card key={option.title} className={current ? 'border-brand-200 ring-1 ring-brand-100' : ''}><div className="flex items-start justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><Target size={20} /></span>{current && <Badge tone="blue">Your current target</Badge>}</div><h2 className="mt-4 text-lg font-extrabold">{option.title}</h2><p className="mt-2 text-sm text-slate-500">{matchText(option.skills)}</p><div className="mt-4"><p className="text-xs font-bold text-slate-500">Common skills</p><div className="mt-2 flex flex-wrap gap-2">{option.skills.map((skill) => <Badge key={skill.name} tone="purple">{skill.name} · {skill.targetLevel}</Badge>)}</div></div><Button className="mt-5" disabled={current || busy} onClick={() => chooseCareer(option.title)}>{current ? <><Check size={14} /> Current target</> : busy ? 'Saving…' : 'Set as target'}</Button></Card>
    })}</div> : !loading && <EmptyState icon={Search} title="No career paths found" description="Try another role name." action={<Button variant="secondary" onClick={() => setQuery('')}>Clear search</Button>} />}
    <p className="mt-5 text-xs text-slate-400">Career guidance is based on the configured catalog and is directional—not a hiring prediction.</p>
  </div>
}
