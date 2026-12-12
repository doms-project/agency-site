import { NextResponse } from 'next/server'
import { isAdminRequest, isSameOrigin } from '@/lib/adminSession'

// Admin area protection. Routes also check the session themselves (defence in depth).
const PUBLIC_ADMIN_PATHS = new Set(['/admin/login', '/api/admin/login', '/api/admin/logout'])

export async function middleware(request) {
  const { pathname, search } = request.nextUrl
  const path = pathname.replace(/\/+$/, '') || '/'

  if (PUBLIC_ADMIN_PATHS.has(path)) return NextResponse.next()

  const isApi = path.startsWith('/api/')
  if (isApi && request.method !== 'GET' && !isSameOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }

  if (await isAdminRequest(request)) {
    const res = NextResponse.next()
    res.headers.set('Cache-Control', 'no-store')
    return res
  }

  if (isApi) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } })
  }

  const login = new URL('/admin/login', request.url)
  login.searchParams.set('next', pathname + search)
  return NextResponse.redirect(login)
}

export const config = {
  matcher: [
    '/admin',
    '/admin/:path*',
    '/api/admin/:path*',
    '/api/update-booking-status',
    '/api/update-booking-schedule',
  ],
}
