import { NextResponse } from 'next/server'
import { clearedSessionCookie, isSameOrigin } from '@/lib/adminSession'

export const dynamic = 'force-dynamic'

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
  }
  const res = NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } })
  res.cookies.set(clearedSessionCookie())
  return res
}
