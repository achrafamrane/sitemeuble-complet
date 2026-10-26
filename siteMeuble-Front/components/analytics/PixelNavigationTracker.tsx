"use client"

import { useEffect, useRef } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { trackPageView, captureAdParameters } from "@/lib/pixel"

export default function PixelNavigationTracker() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isFirstRender = useRef(true)

  useEffect(() => {
    // 1. Capture any ad parameters (fb_pixel, tt_pixel, fbclid, ttclid, utm_*) from current URL
    captureAdParameters(searchParams)

    // 2. Track page view on client-side route transitions
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }

    const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : "")
    trackPageView(url)
  }, [pathname, searchParams])

  return null
}
