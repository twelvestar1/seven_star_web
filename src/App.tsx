import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { RequireAuth } from './lib/auth'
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
import { DashboardPage } from './pages/DashboardPage'
import { ProjectsPage } from './pages/student/ProjectsPage'
import { ProjectDetailPage } from './pages/student/ProjectDetailPage'
import { SubmissionPage } from './pages/student/SubmissionPage'
import { CareerProfilePage } from './pages/student/CareerProfilePage'
import { InviteParentPage } from './pages/student/InviteParentPage'
import { StudentCoachingPage } from './pages/student/StudentCoachingPage'
import { CareerSearchPage } from './pages/career/CareerSearchPage'
import { CareerPublicPage } from './pages/career/CareerPublicPage'
import { ResourcesRegisterPage } from './pages/resources/ResourcesRegisterPage'
import { ResourcesDashboardPage } from './pages/resources/ResourcesDashboardPage'
import { ResourceDetailPage } from './pages/resources/ResourceDetailPage'
import {
  BillingCancelPage,
  BillingPage,
  BillingSuccessPage,
} from './pages/billing/BillingPage'
import { ParentApprovalsPage } from './pages/parent/ParentApprovalsPage'
import { ParentChildProfilePage } from './pages/parent/ParentChildProfilePage'
import { ParentJoinPage } from './pages/parent/ParentJoinPage'
import { CompanyProjectsPage } from './pages/company/CompanyProjectsPage'
import { CompanyProjectDetailPage } from './pages/company/CompanyProjectDetailPage'
import { CompanyProjectSubmissionsPage } from './pages/company/CompanyProjectSubmissionsPage'
import { CompanyReviewPage } from './pages/company/CompanyReviewPage'
import { AccountProfilePage } from './pages/account/AccountProfilePage'

function App() {
  return (
    <BrowserRouter>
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
              <BillingPage />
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
    </BrowserRouter>
  )
}

export default App
