import { useAuth } from '../lib/auth'
import { CompanyDashboard } from './company/CompanyDashboard'
import { ParentDashboard } from './parent/ParentDashboard'
import { StudentDashboard } from './student/StudentDashboard'

/** Single authenticated home — role picks the dashboard content. */
export function DashboardPage() {
  const { user } = useAuth()

  if (user?.role === 'student') return <StudentDashboard />
  if (user?.role === 'parent') return <ParentDashboard />
  if (user?.role === 'company') return <CompanyDashboard />

  return null
}
