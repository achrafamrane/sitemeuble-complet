"use client"

import { useEffect } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { trackPageView, captureAdParameters, ensurePixelInitialized } from "@/lib/pixel"

export default function PixelNavigationTracker() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    let isCancelled = false

    const handleNavigation = async () => {
      // 1. Capture ad params from current URL or initialize default pixel if none stored
      captureAdParameters(searchParams)
      await ensurePixelInitialized()

      if (isCancelled) return

      // 2. Track page view with deduplication on route transitions and initial load
      const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : "")
      trackPageView(url)
    }

    handleNavigation()

    return () => {
      isCancelled = true
    }
  }, [pathname, searchParams])

  return null
}
