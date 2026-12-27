import { useCallback, useState } from 'react'
import {
  ArrowRight, Award, BookOpen, CalendarDays, Check, ChevronRight,
  CircleHelp, FolderKanban, Sparkles, Target, TrendingUp, Zap,
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { Link } from 'react-router-dom'
import { ErrorState, LoadingState } from '../components/ApiState'
import AIAction from '../components/AIAction'
import { Badge, Button, Card, EmptyState, ProgressBar } from '../components/ui'
import { useApiData } from '../hooks/useApiData'
import { useAuth } from '../context/AuthContext'
import { api, getApiErrorMessage } from '../services/api'
import { formatDate } from '../utils/format'

function makeWeek(entries) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - index))
    const minutes = entries
      .filter((entry) => new Date(entry.createdAt).toDateString() === date.toDateString())
      .reduce((total, entry) => total + (entry.minutesSpent || 0), 0)
    return {
      day: date.toLocaleDateString(undefined, { weekday: 'short' }),
      hours: Number((minutes / 60).toFixed(1)),
    }
  })
}

export default function Dashboard() {
  const { user } = useAuth()
  const [actionError, setActionError] = useState('')
  const [busy, setBusy] = useState(false)
  const load = useCallback(async () => {
    const [profileResponse, progressResponse, skillsResponse, roadmapsResponse, projectsResponse, achievementsResponse, entriesResponse] = await Promise.all([
      api.get('/profile'),
      api.get('/progress'),
      api.get('/skills'),
      api.get('/roadmaps'),
      api.get('/projects'),
      api.get('/achievements'),
      api.get('/progress/entries'),
    ])
    const profile = profileResponse.data.data
    const progress = progressResponse.data.data
    const roadmaps = roadmapsResponse.data.data
    const projects = projectsResponse.data.data
    const achievements = achievementsResponse.data.data
    const entries = entriesResponse.data.data
    const activeRoadmap = roadmaps[0] || null
    const targetCareer = profile.profile?.targetCareer || activeRoadmap?.targetCareer || ''
    let gapAnalysis = null
    let gapError = ''
    if (targetCareer) {
      try {
        const response = await api.get('/skill-gaps', { params: { career: targetCareer } })
        gapAnalysis = response.data.data
      } catch (requestError) {
        gapError = getApiErrorMessage(requestError)
      }
    }
    const requiredSkills = gapAnalysis?.skills || []
    const matched = requiredSkills.filter((skill) => skill.status === 'matched').length
    const skillFit = requiredSkills.length ? Math.round((matched / requiredSkills.length) * 100) : null
    const roadmapItems = activeRoadmap?.items || []
    const nextItem = roadmapItems.find((item) => item.status !== 'completed') || null
    return {
      profile, progress, skills: skillsResponse.data.data, roadmaps, activeRoadmap,
      projects, achievements, entries, targetCareer, gapAnalysis, gapError, skillFit,
      nextItem, chart: makeWeek(entries),
    }
  }, [])
  const { data, loading, error, reload } = useApiData(load, null)
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there'
  const projectCounts = data?.progress.projectsByStatus || {}
  const completedProjects = (projectCounts.evaluated || 0) + (projectCounts.completed || 0)
  const activeProjects = (projectCounts.in_progress || 0) + (projectCounts.planned || 0) + (projectCounts.submitted || 0)
  const weekHours = (data?.chart || []).reduce((total, day) => total + day.hours, 0)

  async function completeNext() {
    if (!data?.activeRoadmap || !data.nextItem) return
    setBusy(true)
    setActionError('')
    try {
      await api.post(`/roadmaps/${data.activeRoadmap._id}/items/${data.nextItem._id}/complete`)
      await reload()
    } catch (requestError) {
      setActionError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  return <div>
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div><p className="text-sm font-semibold text-brand-600">{formatDate()}</p><h1 className="mt-1 text-[28px] font-extrabold text-slate-900 sm:text-3xl">Welcome, {firstName} <span aria-hidden="true">✦</span></h1><p className="mt-2 text-sm text-slate-500">A small step today moves your goals forward.</p></div>
      <Button to="/app/roadmap">Continue learning <ArrowRight size={16} /></Button>
    </div>
    {loading && <LoadingState label="Loading your dashboard from SkillBridge…" />}
    <ErrorState message={error || actionError} onRetry={reload} />
    {data && <>
      <AIAction
        endpoint="/ai/readiness-report"
        title="AI career-readiness report"
        description="Summarizes target-skill coverage, roadmap completion, and evaluated project count. The backend calculates the displayed indicator; AI only explains it. This is not a hiring prediction."
        requestPayload={{ targetCareer: data.targetCareer }}
        disabled={!data.targetCareer}
        renderResult={(result) => <div><div className="flex flex-wrap items-center gap-3"><span className="text-3xl font-extrabold text-brand-700">{result.readinessScore}</span><div><h3 className="font-bold">Directional readiness indicator</h3><p className="text-xs text-slate-500">Skill coverage {result.scoreBasis.skillCoverage}% · Roadmap {result.scoreBasis.roadmapCompletion}% · Project evidence {result.scoreBasis.projectEvidence}%</p></div></div><p className="mt-3 text-sm leading-6 text-slate-600">{result.summary}</p><div className="mt-4 grid gap-4 md:grid-cols-2"><div><h4 className="text-sm font-bold text-emerald-700">Strengths</h4><ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">{result.strengths.map((item) => <li key={item}>{item}</li>)}</ul></div><div><h4 className="text-sm font-bold text-amber-700">Focus areas</h4><ul className="mt-2 space-y-2 text-sm text-slate-600">{result.focusAreas.map((item) => <li key={item.skillName}><strong>{item.skillName}:</strong> {item.reason}</li>)}</ul></div></div><ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-slate-600">{result.nextActions.map((item) => <li key={item}>{item}</li>)}</ol><p className="mt-3 text-xs text-slate-400">{result.disclaimer}</p></div>}
      />
      {data.gapError && <ErrorState message={`Career fit is temporarily unavailable: ${data.gapError}`} />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="flex items-center gap-4">
          <div className="relative grid h-[76px] w-[76px] shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#3268e8 0 ${data.skillFit ?? 0}%, #e8eef8 ${data.skillFit ?? 0}% 100%)` }}><div className="grid h-[60px] w-[60px] place-items-center rounded-full bg-white"><span className="text-xl font-extrabold text-slate-900">{data.skillFit == null ? '—' : data.skillFit}</span></div></div>
          <div><div className="flex items-center gap-1"><p className="text-sm font-bold text-slate-800">Career readiness</p><span title="Directional share of target skills whose levels meet the catalog target." className="text-slate-400"><CircleHelp size={14} /></span></div><p className="mt-1 text-xs leading-5 text-slate-500">{data.targetCareer ? `${data.targetCareer} · skill fit` : 'Set a career target to calculate skill fit'}</p><Link to="/app/gap-analysis" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-brand-600">View skill gaps <ChevronRight size={13} /></Link></div>
        </Card>
        {[
          { label: 'Skills in your toolkit', value: data.progress.skillsCount, detail: 'From your profile', icon: Zap, tone: 'blue' },
          { label: 'Projects completed', value: completedProjects, detail: `${activeProjects} still active`, icon: FolderKanban, tone: 'purple' },
          { label: 'Learning this week', value: `${weekHours.toFixed(1)}h`, detail: 'From your learning log', icon: BookOpen, tone: 'green' },
        ].map(({ label, value, detail, icon: Icon, tone }) => <Card key={label} className="flex items-center gap-4"><span className={`grid h-11 w-11 place-items-center rounded-xl ${tone === 'blue' ? 'bg-blue-50 text-brand-600' : tone === 'purple' ? 'bg-purple-50 text-purple-600' : 'bg-emerald-50 text-emerald-600'}`}><Icon size={20} /></span><div><p className="text-2xl font-extrabold text-slate-900">{value}</p><p className="text-xs font-semibold text-slate-600">{label}</p><p className="mt-1 text-[11px] text-slate-400">{detail}</p></div></Card>)}
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.45fr_.9fr]">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-base font-extrabold">Your learning rhythm</h2><p className="mt-1 text-xs text-slate-500">Time logged over the last seven days</p></div><Badge tone="blue"><TrendingUp size={13} className="mr-1" /> {weekHours.toFixed(1)} hours</Badge></div>
          <div className="mt-5 h-[220px]" role="img" aria-label="Learning hours chart based on your saved activity log"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data.chart} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}><defs><linearGradient id="learningGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#3268e8" stopOpacity={0.2} /><stop offset="95%" stopColor="#3268e8" stopOpacity={0.01} /></linearGradient></defs><CartesianGrid stroke="#eef1f6" vertical={false} /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#98a2b3' }} /><YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#98a2b3' }} /><Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #eef1f6', fontSize: 12 }} formatter={(value) => [`${value} hrs`, 'Learning']} /><Area type="monotone" dataKey="hours" stroke="#3268e8" strokeWidth={2.5} fill="url(#learningGradient)" /></AreaChart></ResponsiveContainer></div>
          {!data.entries.length && <p className="text-center text-xs text-slate-400">Log a learning session to populate this chart.</p>}
        </Card>
        <Card>
          <div className="flex items-start justify-between"><div><h2 className="text-base font-extrabold">Next on your roadmap</h2><p className="mt-1 text-xs text-slate-500">{data.activeRoadmap?.targetCareer || 'No roadmap selected'}</p></div><Link to="/app/roadmap" aria-label="View complete roadmap" className="text-slate-400 hover:text-brand-600"><ChevronRight size={18} /></Link></div>
          {data.nextItem ? <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 p-4"><div className="flex items-center justify-between"><Badge>Next step</Badge><span className="text-xs font-semibold text-slate-400">{data.nextItem.estimatedHours || 0} hours</span></div><h3 className="mt-3 font-extrabold text-slate-900">{data.nextItem.title}</h3><p className="mt-1 text-sm leading-5 text-slate-500">{data.nextItem.description}</p><div className="mt-4"><div className="mb-1.5 flex justify-between text-xs"><span className="font-semibold text-slate-600">Roadmap progress</span><span className="text-slate-500">{data.progress.roadmapCompletionPercent || 0}%</span></div><ProgressBar value={data.progress.roadmapCompletionPercent || 0} /></div><Button onClick={completeNext} disabled={busy} className="mt-4 w-full">{busy ? 'Saving…' : 'Mark next step complete'} <Check size={15} /></Button></div> : <EmptyState title="No upcoming roadmap step" description="Create a roadmap to get a clear next activity." action={<Button to="/app/roadmap">Open roadmap</Button>} />}
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2"><div className="mb-4 flex items-center justify-between"><div><h2 className="text-base font-extrabold">Recommended next skill</h2><p className="mt-1 text-xs text-slate-500">Based on the saved career target and skill profile</p></div><Sparkles className="text-purple-600" size={19} /></div>
          {data.gapAnalysis?.recommendedSkills?.length ? <div className="flex flex-col gap-4 rounded-xl border border-slate-100 p-4 sm:flex-row sm:items-center"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-purple-50 text-purple-600"><Target size={21} /></div><div className="flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-slate-800">{data.gapAnalysis.recommendedSkills[0].name}</h3><Badge tone="purple">{data.gapAnalysis.recommendedSkills[0].status}</Badge></div><p className="mt-1 text-sm text-slate-500">Target level: {data.gapAnalysis.recommendedSkills[0].targetLevel}</p></div><Button to="/app/gap-analysis">View analysis</Button></div> : <EmptyState title="Add a career target" description="Set a career path to receive skill recommendations based on your current profile." action={<Button to="/app/careers">Explore careers</Button>} />}
        </Card>
        <Card><div className="flex items-center justify-between"><h2 className="text-base font-extrabold">Recent achievements</h2><Link to="/app/achievements" className="text-xs font-bold text-brand-600">View all</Link></div>
          {data.achievements.length ? <div className="mt-4 space-y-4">{data.achievements.slice(0, 3).map((achievement) => <div key={achievement._id} className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-600"><Award size={18} /></span><div><p className="text-sm font-bold text-slate-800">{achievement.title}</p><p className="mt-0.5 text-xs leading-5 text-slate-500">{achievement.description}</p><p className="mt-1 text-[11px] text-slate-400">{achievement.earnedAt ? new Date(achievement.earnedAt).toLocaleDateString() : ''}</p></div></div>)}</div> : <div className="mt-4"><EmptyState title="No achievements yet" description="Earn an achievement by making progress on a project." /></div>}
        </Card>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2"><Card className="flex items-center gap-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-brand-600"><CalendarDays size={20} /></div><div className="flex-1"><p className="font-bold text-slate-800">Upcoming activity</p><p className="mt-1 text-xs text-slate-500">{data.nextItem?.title || 'Choose a roadmap step to get started'}</p></div><Link to="/app/roadmap"><ChevronRight size={18} className="text-slate-400" /></Link></Card><Card className="flex items-center gap-4"><div className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><Target size={20} /></div><div className="flex-1"><p className="font-bold text-slate-800">Profile snapshot</p><p className="mt-1 text-xs text-slate-500">{data.profile.profile?.headline || 'Add a headline to your profile'}</p></div><Link to="/app/profile"><ChevronRight size={18} /></Link></Card></div>
    </>}
  </div>
}
