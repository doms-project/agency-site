'use client'

import { useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'

// Access is enforced on the server (middleware.js + each API route). This page only talks to
// the admin API routes; it never touches the database or holds the password.
const LOGIN_URL = '/admin/login?next=/admin/bookings'

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [allBookings, setAllBookings] = useState([]) // Keep full dataset for accurate counts
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, pending, confirmed, cancelled, completed
  const [loadError, setLoadError] = useState(null)
  const [updatingBookingId, setUpdatingBookingId] = useState(null) // Track which booking is being updated
  const [editingBookingId, setEditingBookingId] = useState(null) // Track which booking is being edited
  const [editFormData, setEditFormData] = useState({ date: '', time: '' }) // Edit form data

  // Session expired or missing: back to the login page.
  const goToLogin = () => window.location.replace(LOGIN_URL)

  const fetchBookings = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/bookings', { cache: 'no-store' })
      if (response.status === 401) return goToLogin()
      const result = await response.json()
      if (!response.ok || !result.success) {
        setLoadError(result.error || 'Failed to load bookings')
      } else {
        setAllBookings(result.bookings || [])
        setLoadError(null)
      }
    } catch {
      setLoadError('Could not reach the server')
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchBookings()
  }, [fetchBookings])

  // Handle filter changes client-side
  useEffect(() => {
    if (filter === 'all') {
      setBookings(allBookings)
    } else {
      setBookings(allBookings.filter(booking => booking.status === filter))
    }
  }, [filter, allBookings])

  const logout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' })
    } catch {
      // The cookie expires on its own; go to the login page either way.
    }
    window.location.replace('/admin/login')
  }

  const startEditingBooking = (booking) => {
    setEditingBookingId(booking.id)
    setEditFormData({
      date: booking.preferred_date,
      time: booking.preferred_time
    })
  }

  const updateBookingSchedule = async (bookingId) => {
    // Basic validation
    if (!editFormData.date || !editFormData.time) {
      toast.error('Please fill in both date and time')
      return
    }

    // Check if the new date/time is not in the past (for same-day bookings)
    const now = new Date()
    const bookingDateTime = new Date(`${editFormData.date}T${editFormData.time}`)
    const today = now.toISOString().split('T')[0]

    if (editFormData.date === today && bookingDateTime < now) {
      toast.error('Cannot schedule consultations in the past')
      return
    }

    setUpdatingBookingId(bookingId)
    try {
      const response = await fetch('/api/update-booking-schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: bookingId,
          newDate: editFormData.date,
          newTime: editFormData.time
        })
      })
      if (response.status === 401) return goToLogin()

      const result = await response.json()

      if (response.ok && result.success) {
        if (result.ghlSynced) {
          toast.success('Booking schedule updated successfully! GHL has been updated automatically.')
        } else {
          toast.warning('Booking schedule updated successfully, but GHL sync failed. Manual update may be needed.')
        }

        setEditingBookingId(null)
        await fetchBookings() // Refresh the list
      } else if (response.status === 409) {
        toast.error('Time slot conflict: The requested time is already booked by another client. Please choose a different time.')
      } else {
        toast.error('Failed to update booking schedule: ' + (result.error || 'Unknown error'))
      }
    } catch {
      toast.error('Failed to update booking schedule')
    } finally {
      setUpdatingBookingId(null)
    }
  }

  const updateBookingStatus = async (bookingId, newStatus) => {
    setUpdatingBookingId(bookingId)
    try {
      const response = await fetch('/api/update-booking-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, newStatus })
      })
      if (response.status === 401) return goToLogin()

      const result = await response.json()

      if (response.ok && result.success) {
        if (result.ghlSynced) {
          toast.success(`Booking status updated to "${newStatus}" and synced to GHL successfully!`)
        } else {
          toast.success(`Booking status updated to "${newStatus}" successfully! (GHL sync skipped)`)
        }
        await fetchBookings()
      } else {
        toast.error('Failed to update status: ' + (result.error || 'Unknown error'))
      }
    } catch {
      toast.error('Failed to update status')
    } finally {
      setUpdatingBookingId(null)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-600'
      case 'confirmed': return 'bg-green-600'
      case 'cancelled': return 'bg-red-600'
      case 'completed': return 'bg-blue-600'
      default: return 'bg-gray-600'
    }
  }

  const getStatusCount = (status) => {
    return allBookings.filter(booking => booking.status === status).length
  }

  // Helper function to calculate buffer dates for a booking
  const getBufferDates = (consultationDate) => {
    const consultationDateObj = new Date(consultationDate)
    const bufferDay1 = new Date(consultationDateObj)
    bufferDay1.setDate(bufferDay1.getDate() + 1)

    const bufferDay2 = new Date(consultationDateObj)
    bufferDay2.setDate(bufferDay2.getDate() + 2)

    const nextAvailable = new Date(consultationDateObj)
    nextAvailable.setDate(nextAvailable.getDate() + 3)

    return {
      consultationDay: consultationDateObj.toISOString().split('T')[0],
      bufferDay1: bufferDay1.toISOString().split('T')[0],
      bufferDay2: bufferDay2.toISOString().split('T')[0],
      nextAvailable: nextAvailable.toISOString().split('T')[0]
    }
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="bg-red-900 border border-red-700 p-8 rounded-lg max-w-md w-full text-center">
          <h2 className="text-xl font-bold text-red-200 mb-4">Could not load bookings</h2>
          <p className="text-red-300 mb-4">{loadError}</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => { setLoading(true); setLoadError(null); fetchBookings() }}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              Try again
            </button>
            <button
              onClick={logout}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading bookings...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Booking Management</h1>
            <p className="text-gray-400 mt-2">Manage strategy call bookings and availability</p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-gray-800 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold">{bookings.length}</div>
            <div className="text-gray-400 text-sm">Total</div>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-yellow-400">{getStatusCount('pending')}</div>
            <div className="text-gray-400 text-sm">Pending</div>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-green-400">{getStatusCount('confirmed')}</div>
            <div className="text-gray-400 text-sm">Confirmed</div>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-red-400">{getStatusCount('cancelled')}</div>
            <div className="text-gray-400 text-sm">Cancelled</div>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-blue-400">{getStatusCount('completed')}</div>
            <div className="text-gray-400 text-sm">Completed</div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex space-x-1 mb-6 bg-gray-800 p-1 rounded-lg">
          {['all', 'pending', 'confirmed', 'cancelled', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:text-white hover:bg-gray-700'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
              {status !== 'all' && ` (${getStatusCount(status)})`}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="bg-gray-800 p-8 rounded-lg text-center">
              <div className="text-gray-400 text-lg">No bookings found</div>
            </div>
          ) : (
            bookings.map((booking) => (
              <div key={`${booking.id}-${booking.status}`} className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                <div className="flex flex-col gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold">{booking.contact_name}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </span>
                      {/* Debug info */}
                      <span className="text-xs text-gray-500">ID: {booking.id}</span>
                    </div>
                    <div className="text-gray-400 space-y-1">
                      <p>📧 {booking.contact_email}</p>
                      <p>📱 {booking.contact_phone}</p>
                    </div>
                  </div>

                  <div>
                    {editingBookingId === booking.id ? (
                      // Edit Mode
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-1">📅 Date</label>
                          <input
                            type="date"
                            value={editFormData.date}
                            onChange={(e) => setEditFormData(prev => ({ ...prev, date: e.target.value }))}
                            className="px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            min={new Date().toISOString().split('T')[0]} // Prevent past dates
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-1">🕐 Time</label>
                          <input
                            type="time"
                            value={editFormData.time}
                            onChange={(e) => setEditFormData(prev => ({ ...prev, time: e.target.value }))}
                            className="px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => updateBookingSchedule(booking.id)}
                            disabled={updatingBookingId === booking.id}
                            className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors disabled:opacity-50"
                          >
                            {updatingBookingId === booking.id ? 'Updating...' : 'Save'}
                          </button>
                          <button
                            onClick={() => setEditingBookingId(null)}
                            className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white text-sm rounded transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      // View Mode
                      <>
                        <div className="text-lg font-bold text-blue-400 mb-2">
                          📅 {booking.preferred_date}
                        </div>
                        <div className="text-lg font-bold text-blue-400 mb-2">
                          🕐 {booking.preferred_time} {booking.timezone}
                        </div>

                        {/* Edit Button */}
                        <button
                          onClick={() => startEditingBooking(booking)}
                          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors mb-3"
                        >
                          ✏️ Edit Schedule
                        </button>
                      </>
                    )}

                    {/* 3-Day Buffer Information */}
                    <div className="mt-3 p-3 bg-amber-900/20 border border-amber-500/30 rounded-lg">
                      <div className="text-amber-300 text-sm font-medium mb-2">
                        🛡️ 3-Day Commitment
                      </div>
                      {(() => {
                        const bufferDates = getBufferDates(booking.preferred_date)
                        return (
                          <div className="text-amber-200 text-xs space-y-1">
                            <div>📅 Day 1: {bufferDates.consultationDay} (Consultation)</div>
                            <div>🔒 Day 2: {bufferDates.bufferDay1} (Follow-up blocked)</div>
                            <div>🔒 Day 3: {bufferDates.bufferDay2} (Implementation blocked)</div>
                            <div className="mt-2 pt-2 border-t border-amber-500/20 text-green-300">
                              ✅ Next available: {bufferDates.nextAvailable}
                            </div>
                          </div>
                        )
                      })()}
                    </div>

                    {/* Status Update */}
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Update Status
                      </label>
                      <select
                        value={booking.status || 'pending'}
                        disabled={updatingBookingId === booking.id}
                        onChange={(e) => {
                          const newStatus = e.target.value
                          if (newStatus && newStatus !== booking.status) {
                            updateBookingStatus(booking.id, newStatus)
                          }
                        }}
                        className={`px-3 py-2 rounded border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          updatingBookingId === booking.id
                            ? 'bg-gray-600 text-gray-400 cursor-not-allowed opacity-70'
                            : 'bg-gray-700 text-white'
                        }`}
                      >
                        {updatingBookingId === booking.id ? (
                          <option>⏳ Updating...</option>
                        ) : (
                          <>
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="completed">Completed</option>
                          </>
                        )}
                      </select>
                    </div>
                  </div>
                </div>

                {booking.notes && (
                  <div className="mt-4 pt-4 border-t border-gray-700">
                    <h4 className="font-semibold mb-2">Notes</h4>
                    <p className="text-gray-300 bg-gray-700 p-3 rounded">{booking.notes}</p>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-gray-700 text-sm text-gray-500">
                  <div className="flex justify-between">
                    <span>Created: {new Date(booking.created_at).toLocaleString()}</span>
                    {booking.confirmed_at && (
                      <span>Confirmed: {new Date(booking.confirmed_at).toLocaleString()}</span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}