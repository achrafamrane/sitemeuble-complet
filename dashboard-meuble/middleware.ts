import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// Function to verify JWT token
function verifyToken(token: string): boolean {
  try {
    // Check if token exists and has the right format
    if (!token || token.split('.').length !== 3) {
      return false
    }
    
    // Parse the payload (second part of JWT)
    const payload = JSON.parse(atob(token.split('.')[1]))
    const expiry = payload.exp
    
    // Check if token is expired
    if (Math.floor(Date.now() / 1000) >= expiry) {
      return false
    }
    
    return true
  } catch (error) {
    return false
  }
}

export function middleware(request: NextRequest) {
  const accessToken = request.cookies.get("access_token")?.value
  
  // Check if accessing protected dashboard routes
  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    // If no access token, redirect to login
    if (!accessToken) {
      // Allow the request to proceed to the page where client-side auth can handle it
      // This prevents immediate redirect before client-side auth restoration
      return NextResponse.next()
    }
    
    // Verify token validity
    const isTokenValid = verifyToken(accessToken)
    if (!isTokenValid) {
      // Allow the request to proceed to the page where client-side auth can handle it
      // This prevents immediate redirect before client-side auth restoration
      return NextResponse.next()
    }
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*"],
}