import { lazy, Suspense } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { RequireAuth } from './lib/auth'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { LoadingBlock } from './components/ui/Spinner'
import { LandingPage } from './pages/LandingPage'
import { AboutPage, PrivacyPage, TermsPage } from './pages/LegalPage'
import { SurveyPage } from './pages/SurveyPage'
import { SurveySuggestionsPage } from './pages/SurveySuggestionsPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage'
import { VerifyOtpPage } from './pages/auth/VerifyOtpPage'

const DashboardPage = lazy(() => import('./pages/DashboardPage').then(m => ({ default: m.DashboardPage })))
const ProjectsPage = lazy(() => import('./pages/student/ProjectsPage').then(m => ({ default: m.ProjectsPage })))
const MyProjectsPage = lazy(() => import('./pages/student/MyProjectsPage').then(m => ({ default: m.MyProjectsPage })))
const ProjectDetailPage = lazy(() => import('./pages/student/ProjectDetailPage').then(m => ({ default: m.ProjectDetailPage })))
const SubmissionPage = lazy(() => import('./pages/student/SubmissionPage').then(m => ({ default: m.SubmissionPage })))
const CareerProfilePage = lazy(() => import('./pages/student/CareerProfilePage').then(m => ({ default: m.CareerProfilePage })))
const StudentCareerGuidePage = lazy(() => import('./pages/student/StudentCareerGuidePage').then(m => ({ default: m.StudentCareerGuidePage })))
const InviteParentPage = lazy(() => import('./pages/student/InviteParentPage').then(m => ({ default: m.InviteParentPage })))
const StudentCoachingPage = lazy(() => import('./pages/student/StudentCoachingPage').then(m => ({ default: m.StudentCoachingPage })))
const CareerSearchPage = lazy(() => import('./pages/career/CareerSearchPage').then(m => ({ default: m.CareerSearchPage })))
const CareerPublicPage = lazy(() => import('./pages/career/CareerPublicPage').then(m => ({ default: m.CareerPublicPage })))
const ResourcesRegisterPage = lazy(() => import('./pages/resources/ResourcesRegisterPage').then(m => ({ default: m.ResourcesRegisterPage })))
const ResourcesDashboardPage = lazy(() => import('./pages/resources/ResourcesDashboardPage').then(m => ({ default: m.ResourcesDashboardPage })))
const ResourceDetailPage = lazy(() => import('./pages/resources/ResourceDetailPage').then(m => ({ default: m.ResourceDetailPage })))
const BillingPageLazy = lazy(() => import('./pages/billing/BillingPage').then(m => ({ default: m.BillingPage })))
const BillingSuccessPage = lazy(() => import('./pages/billing/BillingPage').then(m => ({ default: m.BillingSuccessPage })))
const BillingCancelPage = lazy(() => import('./pages/billing/BillingPage').then(m => ({ default: m.BillingCancelPage })))
const ParentApprovalsPage = lazy(() => import('./pages/parent/ParentApprovalsPage').then(m => ({ default: m.ParentApprovalsPage })))
const ParentChildProfilePage = lazy(() => import('./pages/parent/ParentChildProfilePage').then(m => ({ default: m.ParentChildProfilePage })))
const ParentDeletionConfirmPage = lazy(() => import('./pages/parent/ParentDeletionConfirmPage').then(m => ({ default: m.ParentDeletionConfirmPage })))
const ParentJoinPage = lazy(() => import('./pages/parent/ParentJoinPage').then(m => ({ default: m.ParentJoinPage })))
const CompanyProjectsPage = lazy(() => import('./pages/company/CompanyProjectsPage').then(m => ({ default: m.CompanyProjectsPage })))
const CompanyProjectDetailPage = lazy(() => import('./pages/company/CompanyProjectDetailPage').then(m => ({ default: m.CompanyProjectDetailPage })))
const CompanyProjectSubmissionsPage = lazy(() => import('./pages/company/CompanyProjectSubmissionsPage').then(m => ({ default: m.CompanyProjectSubmissionsPage })))
const CompanyReviewPage = lazy(() => import('./pages/company/CompanyReviewPage').then(m => ({ default: m.CompanyReviewPage })))
const CompanyTalentPage = lazy(() => import('./pages/company/CompanyTalentPage').then(m => ({ default: m.CompanyTalentPage })))
const AccountProfilePage = lazy(() => import('./pages/account/AccountProfilePage').then(m => ({ default: m.AccountProfilePage })))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: true,
      retry: 1,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <ErrorBoundary>
        <Suspense fallback={<LoadingBlock label="Loading…" className="mt-20" />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/survey" element={<SurveyPage />} />
            <Route path="/survey/suggestions" element={<SurveySuggestionsPage />} />

            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/verify-otp" element={<VerifyOtpPage />} />
            <Route path="/parents/join/:token" element={<ParentJoinPage />} />
            <Route path="/career" element={<CareerSearchPage />} />
            <Route path="/career/:slug" element={<CareerPublicPage />} />
            <Route path="/resources/register" element={<ResourcesRegisterPage />} />
            <Route path="/resources" element={<ResourcesDashboardPage />} />
            <Route path="/resources/:id" element={<ResourceDetailPage />} />
            <Route
              path="/billing"
              element={
                <RequireAuth roles={['student', 'company', 'parent']}>
                  <BillingPageLazy />
                </RequireAuth>
              }
            />
            <Route path="/billing/success" element={<BillingSuccessPage />} />
            <Route path="/billing/cancel" element={<BillingCancelPage />} />

            <Route
              path="/dashboard"
              element={
                <RequireAuth roles={['student', 'parent', 'company']}>
                  <DashboardPage />
                </RequireAuth>
              }
            />
            <Route path="/student" element={<Navigate to="/dashboard" replace />} />
            <Route path="/parent" element={<Navigate to="/dashboard" replace />} />
            <Route path="/company" element={<Navigate to="/dashboard" replace />} />
            <Route
              path="/student/projects"
              element={
                <RequireAuth roles={['student']}>
                  <ProjectsPage />
                </RequireAuth>
              }
            />
            <Route
              path="/student/my-projects"
              element={
                <RequireAuth roles={['student']}>
                  <MyProjectsPage />
                </RequireAuth>
              }
            />
            <Route
              path="/student/projects/:projectId"
              element={
                <RequireAuth roles={['student']}>
                  <ProjectDetailPage />
                </RequireAuth>
              }
            />
            <Route
              path="/student/projects/:projectId/submit"
              element={
                <RequireAuth roles={['student']}>
                  <SubmissionPage />
                </RequireAuth>
              }
            />
            <Route
              path="/student/career"
              element={
                <RequireAuth roles={['student']}>
                  <CareerProfilePage />
                </RequireAuth>
              }
            />
            <Route
              path="/student/career/guide"
              element={
                <RequireAuth roles={['student']}>
                  <StudentCareerGuidePage />
                </RequireAuth>
              }
            />
            <Route
              path="/student/invite-parent"
              element={
                <RequireAuth roles={['student']}>
                  <InviteParentPage />
                </RequireAuth>
              }
            />
            <Route
              path="/student/coaching"
              element={
                <RequireAuth roles={['student']}>
                  <StudentCoachingPage />
                </RequireAuth>
              }
            />
            <Route
              path="/student/profile"
              element={
                <RequireAuth roles={['student']}>
                  <AccountProfilePage />
                </RequireAuth>
              }
            />

            <Route
              path="/parent/approvals"
              element={
                <RequireAuth roles={['parent']}>
                  <ParentApprovalsPage />
                </RequireAuth>
              }
            />
            <Route
              path="/parent/deletion/confirm"
              element={
                <RequireAuth roles={['parent']}>
                  <ParentDeletionConfirmPage />
                </RequireAuth>
              }
            />
            <Route
              path="/parent/children/:id"
              element={
                <RequireAuth roles={['parent']}>
                  <ParentChildProfilePage />
                </RequireAuth>
              }
            />
            <Route
              path="/parent/profile"
              element={
                <RequireAuth roles={['parent']}>
                  <AccountProfilePage />
                </RequireAuth>
              }
            />

            <Route
              path="/company/projects"
              element={
                <RequireAuth roles={['company']}>
                  <CompanyProjectsPage />
                </RequireAuth>
              }
            />
            <Route
              path="/company/talent"
              element={
                <RequireAuth roles={['company']}>
                  <CompanyTalentPage />
                </RequireAuth>
              }
            />
            <Route
              path="/company/projects/:projectId"
              element={
                <RequireAuth roles={['company']}>
                  <CompanyProjectDetailPage />
                </RequireAuth>
              }
            />
            <Route
              path="/company/projects/:projectId/submissions"
              element={
                <RequireAuth roles={['company']}>
                  <CompanyProjectSubmissionsPage />
                </RequireAuth>
              }
            />
            <Route
              path="/company/reviews/:submissionId"
              element={
                <RequireAuth roles={['company']}>
                  <CompanyReviewPage />
                </RequireAuth>
              }
            />
            <Route
              path="/company/profile"
              element={
                <RequireAuth roles={['company']}>
                  <AccountProfilePage />
                </RequireAuth>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
