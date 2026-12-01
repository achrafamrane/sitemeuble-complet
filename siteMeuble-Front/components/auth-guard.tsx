"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { restoreAuth, refreshToken } from "@/lib/features/auth/authSlice"
import { isTokenExpired } from "@/lib/utils/auth"

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { isAuthenticated, accessToken, refreshToken: refresh, loading } = useAppSelector((state) => state.auth)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    // Try to restore auth from localStorage
    dispatch(restoreAuth())
    // Set checking to false after a short delay to ensure state is updated
    setTimeout(() => {
      setIsChecking(false)
    }, 100)
  }, [dispatch])

  useEffect(() => {
    // Check if access token is expired and we have a refresh token
    if (accessToken && isTokenExpired(accessToken) && refresh && !loading) {
      dispatch(refreshToken(refresh))
    }
  }, [accessToken, refresh, loading, dispatch])

  useEffect(() => {
    // If we're not authenticated after trying to restore, redirect to login
    if (!isChecking && !loading && !isAuthenticated && !accessToken) {
      router.push("/login")
    }
  }, [isAuthenticated, accessToken, isChecking, loading, router])

  // While restoring auth state, show nothing or a loading indicator
  if (isChecking || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return <>{children}</>
}