'use client'

import { useState } from 'react'

// Only send people back to admin pages after login (no open redirect).
function safeNext() {
  const next = new URLSearchParams(window.location.search).get('next') || ''
  return /^\/admin\/[A-Za-z0-9/_-]*$/.test(next) && next !== '/admin/login' ? next : '/admin/bookings'
}

export default function AdminLogin() {
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoginLoading(true)
    setLoginError('')
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (response.ok) {
        setPassword('')
        window.location.replace(safeNext())
        return
      }
      if (response.status === 401) setLoginError('🚫 Incorrect password. Please try again.')
      else if (response.status === 429) setLoginError('Too many attempts. Please wait a few minutes and try again.')
      else if (response.status === 503) setLoginError('Admin login is not configured on the server.')
      else setLoginError('Login failed. Please try again.')
    } catch {
      setLoginError('Network error. Please try again.')
    }
    setLoginLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black flex items-center justify-center p-4">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#7BB9E8]/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#6ba8d8]/10 rounded-full blur-3xl"></div>
      </div>

      {/* Login Form */}
      <div className="relative z-10 w-full max-w-md">
        {/* Logo/Brand Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#7BB9E8] to-[#6ba8d8] rounded-2xl mb-4 shadow-lg">
            <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2L2 7v10c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V7l-10-5z"/>
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Yo Marketing
          </h1>
          <p className="text-white/60 text-sm">Admin Portal</p>
        </div>

        {/* Form Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-6">
            <h2 className="text-xl font-semibold text-white mb-2" style={{ fontFamily: 'DM Sans, sans-serif' }}>
              Admin Access
            </h2>
            <p className="text-white/60 text-sm">
              Enter your admin password to manage bookings
            </p>
          </div>

          {/* Error Message */}
          {loginError && (
            <div role="alert" className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg backdrop-blur-sm">
              <p className="text-red-300 text-sm font-medium" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                {loginError}
              </p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label htmlFor="admin-password" className="block text-white/90 mb-2 text-sm font-medium" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                Admin Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (loginError) setLoginError('')
                }}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#7BB9E8]/50 focus:border-[#7BB9E8]/50 transition-all duration-200"
                required
                style={{ fontFamily: 'DM Sans, sans-serif' }}
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className={`w-full text-white py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
                loginLoading
                  ? 'bg-gray-600 cursor-not-allowed opacity-70'
                  : 'bg-gradient-to-r from-[#7BB9E8] to-[#6ba8d8] hover:from-[#6ba8d8] hover:to-[#5fa6d6] shadow-lg hover:shadow-xl hover:shadow-[#7BB9E8]/25'
              }`}
              style={{ fontFamily: 'DM Sans, sans-serif' }}
            >
              {loginLoading ? 'Authenticating...' : 'Access Admin Panel'}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 pt-6 border-t border-white/10 text-center">
            <p className="text-white/40 text-xs">
              Secure admin access • Yo Marketing
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
