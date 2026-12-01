"use client"

import { useState, useEffect, useCallback } from "react"
import { API_CONFIG, PIXEL_CONFIG } from "@/lib/config"
import {
  updateDynamicPixels,
  getActivePixelIds,
  captureAdParameters,
  initializeFromStoredAdPixels,
  initFacebookPixel,
  initTikTokPixel,
  ensurePixelInitialized,
  type AdClickData,
} from "@/lib/pixel"

export interface DynamicPixelsState {
  facebookPixelIds: string[]
  tiktokPixelIds: string[]
  adClicks: AdClickData
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useDynamicPixels(): DynamicPixelsState {
  const [pixelsState, setPixelsState] = useState<{
    facebookPixelIds: string[]
    tiktokPixelIds: string[]
    adClicks: AdClickData
  }>(() => {
    const active = getActivePixelIds()
    return {
      facebookPixelIds: active.facebookPixelIds,
      tiktokPixelIds: active.tiktokPixelIds,
      adClicks: active.clicks,
    }
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const syncStateFromPixelEngine = useCallback(() => {
    const active = getActivePixelIds()
    setPixelsState({
      facebookPixelIds: active.facebookPixelIds,
      tiktokPixelIds: active.tiktokPixelIds,
      adClicks: active.clicks,
    })
  }, [])

  const fetchDynamicPixels = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      // 1. Initialize from stored ad pixels in session
      initializeFromStoredAdPixels()

      // 2. Capture from current URL or fallback to default backend pixel
      if (typeof window !== "undefined") {
        captureAdParameters(window.location.search)
        await ensurePixelInitialized()
      }

      // 3. Initialize from env variables if present
      if (PIXEL_CONFIG.facebookPixelId?.trim()) {
        initFacebookPixel(PIXEL_CONFIG.facebookPixelId.trim())
      }
      if (PIXEL_CONFIG.tiktokPixelId?.trim()) {
        initTikTokPixel(PIXEL_CONFIG.tiktokPixelId.trim())
      }

      // 4. Fetch dynamic global settings from ClientService backend API
      try {
        const response = await fetch(`${API_CONFIG.apiUrl}/client-service/active`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        })

        if (response.ok) {
          const data = await response.json()
          if (data && typeof data === "object") {
            const apiFbId = data.facebookPixelId || data.metaPixelId || data.fbPixelId
            const apiTtId = data.tiktokPixelId || data.ttPixelId

            if (apiFbId && typeof apiFbId === "string" && apiFbId.trim()) {
              initFacebookPixel(apiFbId.trim())
            }
            if (apiTtId && typeof apiTtId === "string" && apiTtId.trim()) {
              initTikTokPixel(apiTtId.trim())
            }
          }
        }
      } catch (clientServiceErr) {
        // Backend client-service offline or not configured; ignore
      }

      // 5. Optional check for /settings endpoint
      try {
        const settingsRes = await fetch(`${API_CONFIG.apiUrl}/settings`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        })
        if (settingsRes.ok) {
          const settingsData = await settingsRes.json()
          if (settingsData && typeof settingsData === "object") {
            const settingsFbId =
              settingsData.facebookPixelId ||
              settingsData.metaPixelId ||
              settingsData.NEXT_PUBLIC_FACEBOOK_PIXEL_ID
            const settingsTtId =
              settingsData.tiktokPixelId ||
              settingsData.NEXT_PUBLIC_TIKTOK_PIXEL_ID

            if (settingsFbId && typeof settingsFbId === "string" && settingsFbId.trim()) {
              initFacebookPixel(settingsFbId.trim())
            }
            if (settingsTtId && typeof settingsTtId === "string" && settingsTtId.trim()) {
              initTikTokPixel(settingsTtId.trim())
            }
          }
        }
      } catch (settingsErr) {
        // Optional settings endpoint not present, ignore
      }

      syncStateFromPixelEngine()
    } catch (err) {
      console.error("Error fetching dynamic pixels:", err)
      setError(err instanceof Error ? err.message : "Failed to load dynamic pixels")
    } finally {
      setLoading(false)
    }
  }, [syncStateFromPixelEngine])

  useEffect(() => {
    fetchDynamicPixels()

    // Listen to custom update events (allows runtime update without page reload)
    const handleCustomUpdate = (event: any) => {
      const detail = event?.detail
      if (detail) {
        if (detail.facebookPixelId) initFacebookPixel(detail.facebookPixelId)
        if (detail.tiktokPixelId) initTikTokPixel(detail.tiktokPixelId)
        syncStateFromPixelEngine()
      }
    }

    window.addEventListener("update-pixels", handleCustomUpdate)
    return () => {
      window.removeEventListener("update-pixels", handleCustomUpdate)
    }
  }, [fetchDynamicPixels, syncStateFromPixelEngine])

  return {
    facebookPixelIds: pixelsState.facebookPixelIds,
    tiktokPixelIds: pixelsState.tiktokPixelIds,
    adClicks: pixelsState.adClicks,
    loading,
    error,
    refetch: fetchDynamicPixels,
  }
}
