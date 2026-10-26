"use client"

import React, { Suspense } from "react"
import FacebookPixel from "./FacebookPixel"
import TikTokPixel from "./TikTokPixel"
import PixelNavigationTracker from "./PixelNavigationTracker"
import { useDynamicPixels } from "@/hooks/useDynamicPixels"

export default function PixelProvider() {
  const { facebookPixelIds, tiktokPixelIds } = useDynamicPixels()

  return (
    <>
      {facebookPixelIds.map((id) => (
        <FacebookPixel key={`fb-${id}`} pixelId={id} />
      ))}
      {tiktokPixelIds.map((id) => (
        <TikTokPixel key={`tt-${id}`} pixelId={id} />
      ))}
      <Suspense fallback={null}>
        <PixelNavigationTracker />
      </Suspense>
    </>
  )
}
