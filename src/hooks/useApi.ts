import { useCallback, useEffect, useRef, useState } from 'react'
import { api, ApiError } from '../lib/api'

type CacheEntry = { data: unknown; fetchedAt: number }

const cache = new Map<string, CacheEntry>()
const inFlight = new Map<string, Promise<unknown>>()

export function invalidateCache(keyOrPrefix: string): void {
  for (const k of cache.keys()) {
    if (k === keyOrPrefix || k.startsWith(keyOrPrefix + ':')) {
      cache.delete(k)
    }
  }
}

type UseApiOptions<T> = {
  cacheKey?: string
  ttl?: number
  manual?: boolean
  select?: (raw: unknown) => T
}

type UseApiResult<T> = {
  data: T | null
  error: string | null
  loading: boolean
  initialLoading: boolean
  refetch: () => Promise<void>
}

export function useApi<T>(
  path: string | null,
  fetchOptions?: RequestInit,
  options?: UseApiOptions<T>,
): UseApiResult<T> {
  const { cacheKey, ttl = 60_000, manual = false, select } = options ?? {}
  const [data, setData] = useState<T | null>(() => {
    if (cacheKey && ttl > 0) {
      const entry = cache.get(cacheKey)
      if (entry && Date.now() - entry.fetchedAt < ttl) {
        return (select ? select(entry.data) : entry.data) as T
      }
    }
    return null
  })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(!data)
  const controllerRef = useRef<AbortController | null>(null)
  const mountedRef = useRef(true)

  const fetchData = useCallback(async () => {
    if (!path) return

    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    setLoading(true)
    setError(null)

    try {
      let promise: Promise<unknown>

      if (cacheKey && inFlight.has(cacheKey)) {
        promise = inFlight.get(cacheKey)!
      } else {
        promise = api<unknown>(path, {
          ...fetchOptions,
          signal: controller.signal,
        })
        if (cacheKey) inFlight.set(cacheKey, promise)
      }

      const raw = await promise
      if (cacheKey) {
        inFlight.delete(cacheKey)
        cache.set(cacheKey, { data: raw, fetchedAt: Date.now() })
      }

      if (!mountedRef.current) return
      const result = (select ? select(raw) : raw) as T
      setData(result)
      setError(null)
    } catch (err: unknown) {
      if (cacheKey) inFlight.delete(cacheKey)
      if (!mountedRef.current) return
      if (err instanceof DOMException && err.name === 'AbortError') return
      setError(
        err instanceof ApiError ? err.message : 'Something went wrong.',
      )
    } finally {
      if (mountedRef.current) setLoading(false)
    }
  }, [path, cacheKey, ttl, select, fetchOptions])

  useEffect(() => {
    mountedRef.current = true
    if (!manual && path) {
      void fetchData()
    }
    return () => {
      mountedRef.current = false
      controllerRef.current?.abort()
    }
  }, [fetchData, manual, path])

  return {
    data,
    error,
    loading,
    initialLoading: loading && data === null,
    refetch: fetchData,
  }
}
