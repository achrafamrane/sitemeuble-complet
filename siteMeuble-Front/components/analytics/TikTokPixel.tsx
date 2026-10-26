"use client"

import { useEffect } from "react"
import Script from "next/script"
import { PIXEL_CONFIG } from "@/lib/config"
import { initTikTokPixel } from "@/lib/pixel"

interface TikTokPixelProps {
  pixelId?: string
}

export default function TikTokPixel({ pixelId = PIXEL_CONFIG.tiktokPixelId }: TikTokPixelProps) {
  useEffect(() => {
    if (pixelId?.trim()) {
      initTikTokPixel(pixelId.trim())
    }
  }, [pixelId])

  if (!pixelId) {
    if (process.env.NODE_ENV === "development") {
      console.info(
        "ℹ️ TikTok Pixel ID is not set. Configure it via NEXT_PUBLIC_TIKTOK_PIXEL_ID or dynamically from the backend."
      )
    }
    return null
  }

  return (
    <Script
      id={`tiktok-pixel-${pixelId}`}
      strategy="afterInteractive"
      dangerouslySetInnerHTML={{
        __html: `
          !function (w, d, t) {
            w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(
          var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var a=document.createElement("script");a.type="text/javascript",a.async=!0,a.src=r+"?sdkid="+e+"&lib="+t;var c=document.getElementsByTagName("script")[0];c.parentNode.insertBefore(a,c)};
            ttq.load('${pixelId}');
            ttq.page();
          }(window, document, 'ttq');
        `,
      }}
    />
  )
}
