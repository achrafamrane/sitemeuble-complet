"use client"

import type React from "react"
import { Provider } from "react-redux"
import { store } from "@/lib/store"
import { useEffect } from "react"
import { restoreAuth } from "@/lib/features/auth/authSlice"
import { ThemeProvider } from "@/components/theme-provider"

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Restore auth on mount
    store.dispatch(restoreAuth())
  }, [])

  return (
    <Provider store={store}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
        {children}
      </ThemeProvider>
    </Provider>
  )
}
