"use client"

import { useEffect } from "react"
import Script from "next/script"
import { PIXEL_CONFIG } from "@/lib/config"
import { initFacebookPixel } from "@/lib/pixel"

interface FacebookPixelProps {
  pixelId?: string
}

export default function FacebookPixel({ pixelId = PIXEL_CONFIG.facebookPixelId }: FacebookPixelProps) {
  useEffect(() => {
    if (pixelId?.trim()) {
      initFacebookPixel(pixelId.trim())
    }
  }, [pixelId])

  if (!pixelId) {
    if (process.env.NODE_ENV === "development") {
      console.info(
        "ℹ️ Facebook Pixel ID is not set. Configure it via NEXT_PUBLIC_FACEBOOK_PIXEL_ID or dynamically from the backend."
      )
    }
    return null
  }

  return (
    <>
      <Script
        id={`fb-pixel-${pixelId}`}
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${pixelId}');
            fbq('track', 'PageView');
          `,
        }}
      />
      <noscript>
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  )
}
