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
import { StudentDashboard } from './pages/student/StudentDashboard'
import { ProjectsPage } from './pages/student/ProjectsPage'
import { ProjectDetailPage } from './pages/student/ProjectDetailPage'
import { SubmissionPage } from './pages/student/SubmissionPage'
import { ParentDashboard } from './pages/parent/ParentDashboard'
import { ParentApprovalsPage } from './pages/parent/ParentApprovalsPage'
import { ParentJoinPage } from './pages/parent/ParentJoinPage'
import { CompanyDashboard } from './pages/company/CompanyDashboard'
import { CompanyProjectsPage } from './pages/company/CompanyProjectsPage'
import { CompanyReviewPage } from './pages/company/CompanyReviewPage'
import { AdminUsersPage } from './pages/admin/AdminUsersPage'
import { AdminCompaniesPage } from './pages/admin/AdminCompaniesPage'
import { AdminSurveyPage } from './pages/admin/AdminSurveyPage'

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
        <Route path="/parents/join/:token" element={<ParentJoinPage />} />

        <Route
          path="/student"
          element={
            <RequireAuth roles={['student']}>
              <StudentDashboard />
            </RequireAuth>
          }
        />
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
          path="/parent"
          element={
            <RequireAuth roles={['parent']}>
              <ParentDashboard />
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
          path="/company"
          element={
            <RequireAuth roles={['company']}>
              <CompanyDashboard />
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
          path="/company/reviews/:submissionId"
          element={
            <RequireAuth roles={['company']}>
              <CompanyReviewPage />
            </RequireAuth>
          }
        />

        <Route
          path="/admin/users"
          element={
            <RequireAuth roles={['admin', 'moderator']}>
              <AdminUsersPage />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/companies"
          element={
            <RequireAuth roles={['admin', 'moderator']}>
              <AdminCompaniesPage />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/survey"
          element={
            <RequireAuth roles={['admin', 'moderator']}>
              <AdminSurveyPage />
            </RequireAuth>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
