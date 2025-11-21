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
    if (!isAuthenticated) {
      router.push("/login")
    }
  }, [isAuthenticated, router])

  if (!isAuthenticated) {
    return null
  }

  return <>{children}</>
}
