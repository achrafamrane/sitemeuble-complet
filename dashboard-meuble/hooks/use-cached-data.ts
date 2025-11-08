/**
 * Custom hook for caching data in localStorage
 * Useful for static or rarely-changing data like wilayas, categories, etc.
 */

import { useState, useEffect } from 'react'

interface UseCachedDataOptions<T> {
  cacheKey: string
  fetchFn: () => Promise<T>
  cacheDuration?: number // in milliseconds, default 24 hours
  enabled?: boolean // whether to enable the hook
}

/**
 * Hook to fetch and cache data with localStorage
 * @param options Configuration options
 * @returns Object with data, loading state, error, and refresh function
 */
export function useCachedData<T>({
  cacheKey,
  fetchFn,
  cacheDuration = 24 * 60 * 60 * 1000, // 24 hours default
  enabled = true,
}: UseCachedDataOptions<T>) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const loadData = async (forceRefresh = false) => {
    if (!enabled) return

    setLoading(true)
    setError(null)

    try {
      // Check cache first (unless forcing refresh)
      if (!forceRefresh) {
        const cachedData = localStorage.getItem(cacheKey)
        const cacheTimestamp = localStorage.getItem(`${cacheKey}_timestamp`)

        if (cachedData && cacheTimestamp) {
          const age = Date.now() - parseInt(cacheTimestamp, 10)
          if (age < cacheDuration) {
            try {
              const parsed = JSON.parse(cachedData) as T
              setData(parsed)
              setLoading(false)
              return
            } catch {
              // Invalid cache, continue to fetch
            }
          }
        }
      }

      // Fetch fresh data
      const freshData = await fetchFn()
      setData(freshData)

      // Cache the data
      try {
        localStorage.setItem(cacheKey, JSON.stringify(freshData))
        localStorage.setItem(`${cacheKey}_timestamp`, Date.now().toString())
      } catch (e) {
        // localStorage might be full or unavailable, continue anyway
        console.warn('Failed to cache data:', e)
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [cacheKey, enabled]) // Only re-run if cacheKey or enabled changes

  const refresh = () => loadData(true)

  return { data, loading, error, refresh }
}

