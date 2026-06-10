import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

const weekdayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function PhotographerCalendarPage() {
  usePageTitle('Calendar | PhotoMatch')
  const { currentUser, updateBlockedDates } = useAuth()
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(new Date()))
  const blockedDates = currentUser?.blockedDates || []
  const days = useMemo(() => buildCalendarDays(visibleMonth), [visibleMonth])
  const bookedDatesMap = useMemo(() => {
    if (!currentUser?.bookings?.length) {
      return new Map()
    }

    const nextMap = new Map()

    currentUser.bookings.forEach((booking) => {
      if (booking.status === 'cancelled') {
        return
      }

      const normalizedDateKey = normalizeConversationDateKey(booking.shootDate)

      if (!normalizedDateKey || nextMap.has(normalizedDateKey)) {
        return
      }

      nextMap.set(normalizedDateKey, booking)
    })

    return nextMap
  }, [currentUser?.bookings])
  const monthLabel = visibleMonth.toLocaleDateString('en-SG', {
    month: 'long',
    year: 'numeric',
  })

  if (!currentUser) {
    return (
      <AccessMessage
        title="Log in to view your calendar"
        description="Create or access your photographer account to manage availability and blocked dates."
        primaryHref="/login?redirect=%2Fphotographer-calendar"
        primaryLabel="Log In"
        secondaryHref="/signup?redirect=%2Fphotographer-calendar"
        secondaryLabel="Create Photographer Account"
      />
    )
  }

  if (currentUser.role !== 'photographer') {
    return (
      <AccessMessage
        title="This calendar is for photographer accounts"
        description="Client accounts should continue in the client dashboard instead."
        primaryHref="/dashboard"
        primaryLabel="Go to Client Dashboard"
      />
    )
  }

  function changeMonth(direction) {
    setVisibleMonth((current) => addMonths(current, direction))
  }

  function toggleBlockedDate(dateKey) {
    const nextBlockedDates = blockedDates.includes(dateKey)
      ? blockedDates.filter((item) => item !== dateKey)
      : [...blockedDates, dateKey].sort()

    updateBlockedDates(nextBlockedDates)
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">Photographer Calendar</p>
          <h1 className="mt-5 font-display text-6xl leading-none text-ink sm:text-7xl">Calendar</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-soft-ink">
            Review your current availability, then click any date to block it out or open it back up for client bookings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-[#b8d6b0] bg-[#edf8e8] px-4 py-2 text-sm font-semibold text-[#3f6a33]">
            Free: {days.filter((day) => day.inMonth && !blockedDates.includes(day.key) && !bookedDatesMap.has(day.key)).length}
          </span>
          <span className="rounded-full border border-[#e3b7b7] bg-[#fff0f0] px-4 py-2 text-sm font-semibold text-[#8d3535]">
            Booked: {days.filter((day) => day.inMonth && bookedDatesMap.has(day.key)).length}
          </span>
          <span className="rounded-full border border-[#d8c7ef] bg-[#f6f0ff] px-4 py-2 text-sm font-semibold text-[#6f52a5]">
            Blocked: {days.filter((day) => day.inMonth && blockedDates.includes(day.key)).length}
          </span>
        </div>
      </div>

      <section className="mt-10 rounded-[2.6rem] border border-[color:var(--color-stroke)] bg-white/78 p-6 shadow-[0_24px_70px_rgba(73,56,37,0.08)] sm:p-8">
        <div className="flex flex-col gap-4 border-b border-[color:var(--color-stroke)] pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-gold">Availability View</p>
            <h2 className="mt-3 font-display text-4xl leading-none text-ink sm:text-5xl">{monthLabel}</h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-xl text-ink transition hover:bg-sand"
              aria-label="Show previous month"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => setVisibleMonth(startOfMonth(new Date()))}
              className="rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => changeMonth(1)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-xl text-ink transition hover:bg-sand"
              aria-label="Show next month"
            >
              →
            </button>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-7 gap-3">
          {weekdayLabels.map((label) => (
            <div
              key={label}
              className="rounded-full bg-[#f8f1e6] px-3 py-3 text-center text-xs font-semibold uppercase tracking-[0.18em] text-gold"
            >
              {label}
            </div>
          ))}

          {days.map((day) => {
            const bookedBooking = bookedDatesMap.get(day.key)
            const isBooked = Boolean(bookedBooking)
            const isBlocked = blockedDates.includes(day.key)
            const isToday = day.key === toDateKey(new Date())
            const isInteractive = day.inMonth && !isBooked
            const clientImageUrl = bookedBooking?.clientImageUrl || '/default-user-profile.jpeg'
            const shootType = bookedBooking?.title || bookedBooking?.shootType || 'Shoot'
            const shootTime = bookedBooking?.startTime || 'Time not shared'

            if (!day.inMonth) {
              return (
                <div
                  key={day.key}
                  aria-hidden="true"
                  className="min-h-[8.8rem] rounded-[2rem] border border-transparent bg-transparent"
                />
              )
            }

            return (
              <button
                key={day.key}
                type="button"
                onClick={() => {
                  if (isInteractive) {
                    toggleBlockedDate(day.key)
                  }
                }}
                className={`min-h-[8.8rem] rounded-[2rem] border p-4 text-left transition ${
                  isBooked
                    ? 'border-[#e3b7b7] bg-[#f8dede] text-[#5f1f1f] shadow-[0_10px_24px_rgba(143,53,53,0.10)]'
                    : isBlocked
                      ? 'border-[#d8c7ef] bg-[#f5efff] text-[#60488f] shadow-[0_10px_24px_rgba(111,82,165,0.08)]'
                      : 'border-[#b8d6b0] bg-[#edf8e8] text-[#355b2c] hover:bg-[#e5f3de]'
                } ${isToday ? 'ring-2 ring-olive/20' : ''} ${isInteractive ? 'cursor-pointer' : 'cursor-default'}`}
                disabled={!isInteractive}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xl font-semibold">{day.date.getDate()}</span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] ${
                      isBooked
                        ? 'bg-[#fff5f5] text-[#8d3535]'
                        : isBlocked
                          ? 'bg-[#fbf7ff] text-[#6f52a5]'
                          : 'bg-white/80 text-[#3f6a33]'
                    }`}
                  >
                    {isBooked ? 'Booked' : isBlocked ? 'Blocked' : 'Free'}
                  </span>
                </div>

                {isBooked ? (
                  <div className="mt-5 flex items-start gap-3">
                    <img
                      src={clientImageUrl}
                      alt={bookedBooking?.clientName || 'Client'}
                      className="h-10 w-10 flex-shrink-0 rounded-full border border-white/70 object-cover shadow-sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#5f1f1f]">
                        {bookedBooking?.clientName || 'Client booking'}
                      </p>
                      <p className="mt-1 truncate text-xs font-medium uppercase tracking-[0.12em] text-[#8d3535]">
                        {shootType}
                      </p>
                      <p className="mt-1 truncate text-xs text-[#7a4242]">
                        {shootTime}
                      </p>
                    </div>
                  </div>
                ) : null}
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function addMonths(date, amount) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

function toDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function normalizeConversationDateKey(value) {
  if (!value || typeof value !== 'string') {
    return null
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value
  }

  const parsedDate = new Date(value)

  if (Number.isNaN(parsedDate.getTime())) {
    return null
  }

  return toDateKey(parsedDate)
}

function buildCalendarDays(visibleMonth) {
  const start = new Date(visibleMonth)
  start.setDate(1)
  const mondayFirstOffset = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - mondayFirstOffset)

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start)
    date.setDate(start.getDate() + index)

    return {
      key: toDateKey(date),
      date,
      inMonth: date.getMonth() === visibleMonth.getMonth(),
    }
  })
}

function AccessMessage({ title, description, primaryHref, primaryLabel, secondaryHref, secondaryLabel }) {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16 lg:px-10">
      <div className="rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-white/78 p-8 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-10">
        <h1 className="font-display text-5xl leading-none text-ink">{title}</h1>
        <p className="mt-5 text-base leading-8 text-soft-ink">{description}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={primaryHref} className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]">{primaryLabel}</Link>
          {secondaryHref ? <Link to={secondaryHref} className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand">{secondaryLabel}</Link> : null}
        </div>
      </div>
    </div>
  )
}

export default PhotographerCalendarPage
