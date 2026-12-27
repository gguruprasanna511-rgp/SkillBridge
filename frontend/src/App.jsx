import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import PublicLayout from './layouts/PublicLayout'
import { useAuth } from './context/AuthContext'

const Home = lazy(() => import('./pages/PublicPages').then((module) => ({ default: module.Home })))
const About = lazy(() => import('./pages/PublicPages').then((module) => ({ default: module.About })))
const Contact = lazy(() => import('./pages/PublicPages').then((module) => ({ default: module.Contact })))
const Login = lazy(() => import('./pages/AuthPages').then((module) => ({ default: module.Login })))
const Register = lazy(() => import('./pages/AuthPages').then((module) => ({ default: module.Register })))
const ForgotPassword = lazy(() => import('./pages/AuthPages').then((module) => ({ default: module.ForgotPassword })))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Profile = lazy(() => import('./pages/StudentPages').then((module) => ({ default: module.Profile })))
const Skills = lazy(() => import('./pages/StudentPages').then((module) => ({ default: module.Skills })))
const SkillAssessment = lazy(() => import('./pages/StudentPages').then((module) => ({ default: module.SkillAssessment })))
const GapAnalysis = lazy(() => import('./pages/StudentPages').then((module) => ({ default: module.GapAnalysis })))
const Roadmap = lazy(() => import('./pages/StudentPages').then((module) => ({ default: module.Roadmap })))
const LearningResources = lazy(() => import('./pages/StudentPages').then((module) => ({ default: module.LearningResources })))
const ProjectRecommendations = lazy(() => import('./pages/StudentPages').then((module) => ({ default: module.ProjectRecommendations })))
const ProjectEvaluation = lazy(() => import('./pages/StudentPages').then((module) => ({ default: module.ProjectEvaluation })))
const Progress = lazy(() => import('./pages/StudentPages').then((module) => ({ default: module.Progress })))
const Achievements = lazy(() => import('./pages/StudentPages').then((module) => ({ default: module.Achievements })))
const Certificates = lazy(() => import('./pages/StudentPages').then((module) => ({ default: module.Certificates })))
const CareerMapping = lazy(() => import('./pages/StudentPages').then((module) => ({ default: module.CareerMapping })))

function PageLoader() {
  return <div className="mx-auto max-w-7xl px-5 py-12" role="status" aria-label="Loading page">
    <div className="h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
    <div className="mt-4 h-4 max-w-md animate-pulse rounded bg-slate-100" />
    <div className="mt-8 h-64 animate-pulse rounded-xl bg-white" />
  </div>
}

function ProtectedRoute({ children }) {
  const { user, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return <PageLoader />
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
      </Route>
      <Route path="app" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="skills" element={<Skills />} />
        <Route path="assessment" element={<SkillAssessment />} />
        <Route path="gap-analysis" element={<GapAnalysis />} />
        <Route path="roadmap" element={<Roadmap />} />
        <Route path="resources" element={<LearningResources />} />
        <Route path="projects" element={<ProjectRecommendations />} />
        <Route path="project-evaluation" element={<ProjectEvaluation />} />
        <Route path="progress" element={<Progress />} />
        <Route path="achievements" element={<Achievements />} />
        <Route path="certificates" element={<Certificates />} />
        <Route path="careers" element={<CareerMapping />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  )
}
