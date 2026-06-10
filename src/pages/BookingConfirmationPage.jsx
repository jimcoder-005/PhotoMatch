import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

function BookingConfirmationPage() {
  const navigate = useNavigate()
  const { bookingId } = useParams()
  const { currentUser, updateBookingStatus } = useAuth()
  const booking = currentUser?.bookings?.find((item) => item.id === bookingId) || null

  usePageTitle(booking ? `${booking.packageName || booking.shootType} | Booking Confirmation | PhotoMatch` : 'Booking Confirmation | PhotoMatch')

  if (!currentUser) {
    return (
      <AccessMessage
        title="Log in to view booking details"
        description="Create or access your PhotoMatch account to review confirmed bookings."
        primaryHref={`/login?redirect=%2Fbooking-confirmation%2F${bookingId || ''}`}
        primaryLabel="Log In"
        secondaryHref={`/signup?redirect=%2Fbooking-confirmation%2F${bookingId || ''}`}
        secondaryLabel="Create Account"
      />
    )
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-16 lg:px-10">
        <div className="rounded-[2.4rem] border border-[color:var(--color-stroke)] bg-white/78 p-10 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
          <h1 className="font-display text-5xl text-ink">Booking not found.</h1>
          <Link
            to={currentUser.role === 'photographer' ? '/photographer-enquiries' : '/messages'}
            className="mt-6 inline-flex rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
          >
            Return to Messages
          </Link>
        </div>
      </div>
    )
  }

  const isPhotographer = currentUser.role === 'photographer'
  const isCompleted = booking.status === 'completed'
  const isCancelled = booking.status === 'cancelled'
  const canCancel = !isCompleted && !isCancelled
  const canComplete = isPhotographer && booking.status === 'confirmed'

  function openMessages() {
    navigate(currentUser.role === 'photographer' ? '/photographer-enquiries' : '/messages', {
      state: {
        selectedConversationId: booking.conversationId,
      },
    })
  }

  function handleCancelBooking() {
    updateBookingStatus(booking.id, 'cancelled')
  }

  function handleMarkCompleted() {
    updateBookingStatus(booking.id, 'completed')
  }

  const timelineSteps = [
    { label: 'Quote Accepted', active: true },
    { label: 'Booking Confirmed', active: booking.status !== 'cancelled' },
    { label: 'Shoot Completed', active: booking.status === 'completed' },
    { label: 'Review Available', active: false },
  ]

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      <div className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <SectionCard title="Booking Summary">
            <ul className="space-y-4 text-sm leading-7 text-soft-ink">
              {[
                ['Shoot Type', booking.shootType],
                ['Date', booking.shootDate || 'Not provided'],
                ['Time', formatTimeRange(booking.startTime, booking.endTime)],
                ['Price', formatMoney(booking.finalPrice)],
                ['Location', booking.location || 'Not provided'],
                ['Duration', booking.duration || 'Not provided'],
                ['No. of Photographers', booking.numberOfPhotographers || 'Not provided'],
                ['Deposit', booking.depositAmount ? formatMoney(booking.depositAmount) : 'Not required'],
                ['Deliverables Result', getDeliverablesSummary(booking)],
              ].map(([label, value]) => (
                <li key={label} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-olive" />
                  <span>
                    <span className="font-semibold text-ink">{label}:</span> {value}
                  </span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>

        <div className="space-y-6 xl:sticky xl:top-28 xl:self-start">
          <section className="rounded-[2.4rem] border border-[color:var(--color-stroke)] bg-white/82 p-6 shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <StatusBadge status={booking.status} />
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold">Booking ID</p>
                <p className="mt-2 text-sm font-semibold text-ink">{booking.id}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Created</p>
                <p className="mt-2 text-sm font-semibold text-ink">{formatDate(booking.createdAt)}</p>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-gold">Shoot Date</p>
                <p className="mt-2 text-sm font-semibold text-ink">{booking.shootDate || 'Not provided'}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              <button
                type="button"
                onClick={openMessages}
                className="rounded-full bg-olive px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
              >
                {isPhotographer ? 'Message Client' : 'Message Photographer'}
              </button>
              {canCancel ? (
                <button
                  type="button"
                  onClick={handleCancelBooking}
                  className="rounded-full border border-[#e7c8c8] bg-[#fff7f7] px-5 py-3 text-sm font-semibold text-[#a34d4d] transition hover:bg-[#fff0f0]"
                >
                  Cancel Booking
                </button>
              ) : null}
              {canComplete ? (
                <button
                  type="button"
                  onClick={handleMarkCompleted}
                  className="rounded-full border border-[#c9d5c4] bg-[#f5faf3] px-5 py-3 text-sm font-semibold text-olive transition hover:bg-[#edf6ea]"
                >
                  Mark as Completed
                </button>
              ) : null}
            </div>
          </section>

          <section className="rounded-[2.4rem] border border-[color:var(--color-stroke)] bg-white/82 p-6 shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-gold">Booking Timeline</p>
            <div className="mt-5 space-y-4">
              {timelineSteps.map((step, index) => (
                <div key={step.label} className="flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    <span className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${step.active ? 'bg-[#4f46e5] text-white' : 'border border-[color:var(--color-stroke)] bg-white text-soft-ink'}`}>
                      {index + 1}
                    </span>
                    {index < timelineSteps.length - 1 ? <span className={`mt-2 h-10 w-px ${step.active ? 'bg-[#4f46e5]' : 'bg-[color:var(--color-stroke)]'}`} /> : null}
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${step.active ? 'text-ink' : 'text-soft-ink'}`}>{step.label}</p>
                    <p className="mt-1 text-xs leading-6 text-soft-ink">
                      {step.active ? 'Active in this booking flow.' : 'This step will activate later.'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function SectionCard({ title, children }) {
  return (
    <section className="rounded-[2.4rem] border border-[color:var(--color-stroke)] bg-white/82 p-8 shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
      <h2 className="font-display text-4xl leading-none text-ink">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function StatusBadge({ status }) {
  const label = status === 'completed' ? 'Completed' : status === 'cancelled' ? 'Cancelled' : 'Confirmed'
  const classes =
    status === 'completed'
      ? 'border-[#c9d5c4] bg-[#f5faf3] text-olive'
      : status === 'cancelled'
        ? 'border-[#e7c8c8] bg-[#fff7f7] text-[#a34d4d]'
        : 'border-[#cfd5ff] bg-[#eef0ff] text-[#4f46e5]'

  return (
    <span className={`inline-flex rounded-full border px-4 py-2 text-sm font-semibold ${classes}`}>
      Status: {label}
    </span>
  )
}

function getDeliverableItems(booking) {
  const deliverables = Array.isArray(booking.deliverables) ? booking.deliverables : []

  const items = [
    booking.duration ? `${booking.duration} shoot coverage` : null,
    booking.numberOfPhotographers ? `${booking.numberOfPhotographers} photographer${booking.numberOfPhotographers === '1' ? '' : 's'}` : null,
    deliverables.length ? null : null,
  ].filter(Boolean)

  deliverables.forEach((item) => {
    if (!items.includes(item)) {
      items.push(item)
    }
  })

  if (booking.deliveryTimeframe) {
    items.push(`${booking.deliveryTimeframe} delivery timeframe`)
  }

  return items.length ? items : ['Deliverables will be confirmed in the message thread.']
}

function getDeliverablesSummary(booking) {
  const deliverables = getDeliverableItems(booking)

  if (!deliverables.length) {
    return 'No deliverables confirmed yet'
  }

  return `${deliverables.length} deliverable${deliverables.length === 1 ? '' : 's'}: ${deliverables.join(', ')}`
}

function formatMoney(value) {
  const numericValue = Number(value || 0)
  return `S$ ${numericValue.toLocaleString()}`
}

function formatDate(value) {
  if (!value) {
    return 'Not provided'
  }

  return new Date(value).toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatTimeRange(startTime, endTime) {
  if (startTime && endTime) {
    return `${startTime} - ${endTime}`
  }

  return startTime || 'Not provided'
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

export default BookingConfirmationPage
