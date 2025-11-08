"use client"

import type React from "react"
import { Provider } from "react-redux"
import { store } from "@/lib/store"
import { useEffect, useState } from "react"
import { restoreAuth } from "@/lib/features/auth/authSlice"
import { restoreTheme } from "@/lib/features/theme/themeSlice"
import { ThemeProvider } from "@/components/theme-provider"

export function Providers({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    // Restore auth on mount
    store.dispatch(restoreAuth())
    // Restore theme from localStorage on client side
    store.dispatch(restoreTheme())

    // Hide Next.js dev indicator logo and overlays
    const hideNextJsDevIndicator = () => {
      // Hide dev indicator containers
      const selectors = [
        '#__next-build-watcher',
        '#__next-dev-overlay',
        '[data-nextjs-dialog]',
        '[data-nextjs-toast]',
        'nextjs-portal',
        'nextjs-toast-errors',
      ]

      selectors.forEach(selector => {
        const elements = document.querySelectorAll(selector)
        elements.forEach(el => {
          if (el instanceof HTMLElement) {
            el.style.display = 'none'
            el.style.visibility = 'hidden'
            el.style.opacity = '0'
            el.style.pointerEvents = 'none'
          }
        })
      })

      // Hide Next.js logo SVG paths and related elements
      // Match paths with Next.js logo references
      const svgPaths = document.querySelectorAll(`
        svg path[stroke*="next_logo"],
        svg path[mask*="next_logo"],
        svg path[stroke-dasharray="29.6"],
        svg path[stroke-dashoffset="29.6"],
        svg path[class*="paused"],
        svg defs linearGradient[id*="next_logo"],
        svg defs mask[id*="next_logo"]
      `.replace(/\s+/g, ' ').trim())
      
      svgPaths.forEach(path => {
        if (path instanceof SVGElement || path instanceof SVGPathElement) {
          path.style.display = 'none'
          path.style.opacity = '0'
          path.style.visibility = 'hidden'
        }
      })

      // Also check for paths with the specific coordinates
      const allPaths = document.querySelectorAll('svg path')
      allPaths.forEach(path => {
        if (!(path instanceof SVGPathElement)) return
        
        const d = path.getAttribute('d')
        const stroke = path.getAttribute('stroke') || ''
        const mask = path.getAttribute('mask') || ''
        const classAttr = path.getAttribute('class') || ''
        
        // Hide if it matches Next.js logo pattern
        if (
          (d && d.includes('M13.3 15.2') && d.includes('L2.34 1') && d.includes('V12.6')) ||
          stroke.includes('next_logo') ||
          mask.includes('next_logo') ||
          (classAttr.includes('paused') && path.getAttribute('stroke-dasharray') === '29.6')
        ) {
          path.style.display = 'none'
          path.style.opacity = '0'
          path.style.visibility = 'hidden'
        }
      })
    }

    // Hide immediately
    hideNextJsDevIndicator()

    // Also hide on mutations (in case Next.js injects it dynamically)
    const observer = new MutationObserver(hideNextJsDevIndicator)
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
    })

    return () => observer.disconnect()
  }, [])

  return (
    <Provider store={store}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
        {children}
      </ThemeProvider>
    </Provider>
  )
}
