import { useCallback, useEffect, useSyncExternalStore } from 'react'

type Theme = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'ss-theme'

function getStored(): Theme {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (v === 'light' || v === 'dark') return v
  } catch { /* private browsing */ }
  return 'system'
}

function resolveTheme(pref: Theme): 'light' | 'dark' {
  if (pref !== 'system') return pref
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function apply(pref: Theme) {
  const resolved = resolveTheme(pref)
  document.documentElement.setAttribute('data-theme', resolved)
}

let listeners: (() => void)[] = []
function emit() { listeners.forEach(fn => fn()) }
function subscribe(fn: () => void) {
  listeners.push(fn)
  return () => { listeners = listeners.filter(l => l !== fn) }
}

let current = getStored()
apply(current)

if (typeof window !== 'undefined') {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (current === 'system') {
      apply('system')
      emit()
    }
  })
}

function getSnapshot() { return current }

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot)

  const setTheme = useCallback((next: Theme) => {
    current = next
    try { localStorage.setItem(STORAGE_KEY, next) } catch { /* */ }
    apply(next)
    emit()
  }, [])

  const toggle = useCallback(() => {
    const resolved = resolveTheme(current)
    setTheme(resolved === 'dark' ? 'light' : 'dark')
  }, [setTheme])

  useEffect(() => { apply(theme) }, [theme])

  return { theme, resolvedTheme: resolveTheme(theme), setTheme, toggle }
}
