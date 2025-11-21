"use client"

import type React from "react"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAppSelector, useAppDispatch } from "@/lib/hooks"
import { restoreAuth, refreshToken } from "@/lib/features/auth/authSlice"
import { isTokenExpired } from "@/lib/utils/auth"

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { isAuthenticated, accessToken, refreshToken: refresh } = useAppSelector((state) => state.auth)

  useEffect(() => {
    // Try to restore auth from localStorage
    dispatch(restoreAuth())
  }, [dispatch])

  useEffect(() => {
    // Check if access token is expired and we have a refresh token
    if (accessToken && isTokenExpired(accessToken) && refresh) {
      dispatch(refreshToken(refresh))
    }
  }, [accessToken, refresh, dispatch])

  useEffect(() => {
    // If we're not authenticated after trying to restore, redirect to login
    if (!isAuthenticated && accessToken === null && refresh === null) {
      router.push("/login")
    }
  }, [isAuthenticated, accessToken, refresh, router])

  // While restoring auth state, show nothing or a loading indicator
  if (accessToken === null && refresh === null && !isAuthenticated) {
    return null // or a loading spinner
  }

  if (!isAuthenticated) {
    return null
  }

  return <>{children}</>
}