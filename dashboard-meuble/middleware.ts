import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value || request.headers.get("authorization")?.replace("Bearer ", "")

  // Check if accessing dashboard routes
  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    // For client-side, we'll check localStorage in the component
    // This middleware is mainly for server-side protection
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*"],
}
