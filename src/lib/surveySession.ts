import { api } from './api'

const SESSION_KEY = 'ss-survey-session'
const PROJECT_KEY = 'ss-survey-project'

export function saveSurveySession(sessionId: string): void {
  try {
    localStorage.setItem(SESSION_KEY, sessionId)
  } catch {
    /* ignore */
  }
}

export function readSurveySession(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

export function clearSurveySession(): void {
  try {
    localStorage.removeItem(SESSION_KEY)
  } catch {
    /* ignore */
  }
}

export function savePendingProject(projectId: string): void {
  try {
    localStorage.setItem(PROJECT_KEY, projectId)
  } catch {
    /* ignore */
  }
}

export function consumePendingProject(): string | null {
  try {
    const id = localStorage.getItem(PROJECT_KEY)
    if (id) localStorage.removeItem(PROJECT_KEY)
    return id
  } catch {
    return null
  }
}

/** Claim guest survey for the logged-in student; returns sessionId if any. */
export async function claimPendingSurvey(): Promise<string | null> {
  const sessionId = readSurveySession()
  if (!sessionId || sessionId === 'dummy') return sessionId
  try {
    await api(`/survey/sessions/${sessionId}/claim`, { method: 'POST' })
  } catch {
    /* session may already be claimed or expired */
  }
  return sessionId
}

/** After auth: claim survey and pick where to send the student. */
export async function postAuthStudentDestination(
  fallback: string,
): Promise<string> {
  const sessionId = await claimPendingSurvey()
  const projectId = consumePendingProject()
  if (projectId) return `/student/projects/${projectId}`
  if (sessionId) return `/survey/suggestions?session=${sessionId}`
  return fallback
}
