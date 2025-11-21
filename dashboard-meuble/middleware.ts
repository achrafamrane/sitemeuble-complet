import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const accessToken = request.cookies.get("access_token")?.value

  // Check if accessing protected dashboard routes
  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    // If no access token, redirect to login
    if (!accessToken) {
      const loginUrl = new URL("/login", request.url)
      loginUrl.searchParams.set("redirected", "true")
      loginUrl.searchParams.set("reason", "no_token")
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*"],
}
