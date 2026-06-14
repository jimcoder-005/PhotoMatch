import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

const REVIEW_TAGS = ['Professional', 'Friendly', 'Punctual', 'Great communication', 'Loved the photos']

const PREPARATION_CARDS = [
  {
    title: 'What to Wear',
    icon: 'hanger',
    accent: 'border-[#ddd6fe] bg-[#f5f3ff] text-[#5b3df5]',
    key: 'whatToWear',
  },
  {
    title: 'Props to Bring',
    icon: 'gift',
    accent: 'border-[#ffd6df] bg-[#fff1f5] text-[#c24163]',
    key: 'propsToBring',
  },
  {
    title: 'Before the Shoot',
    icon: 'calendar',
    accent: 'border-[#d9ecff] bg-[#eff6ff] text-[#2563eb]',
    key: 'beforeShoot',
  },
  {
    title: 'Things to Note',
    icon: 'clipboard',
    accent: 'border-[#fde6b8] bg-[#fff8e6] text-[#8a5a00]',
    key: 'thingsToNote',
  },
]

function BookingConfirmationPage() {
  const navigate = useNavigate()
  const { bookingId } = useParams()
  const { currentUser, updateBookingStatus, submitBookingReview } = useAuth()
  const booking = currentUser?.bookings?.find((item) => item.id === bookingId) || null
  const [reviewRating, setReviewRating] = useState(() => Number(booking?.review?.rating || 5))
  const [reviewComment, setReviewComment] = useState(() => booking?.review?.comment || '')
  const [reviewTags, setReviewTags] = useState(() => booking?.review?.tags || [])
  const [reviewStatusMessage, setReviewStatusMessage] = useState('')

  usePageTitle(booking ? `${booking.packageName || booking.shootType} | Booking Details | PhotoMatch` : 'Booking Details | PhotoMatch')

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
        <div className="rounded-[2rem] border border-[#e7e7e7] bg-white p-10 text-center shadow-[0_18px_50px_rgba(17,17,17,0.05)]">
          <h1 className="font-display text-5xl text-[#111111]">Booking not found.</h1>
          <Link
            to={currentUser.role === 'photographer' ? '/photographer-enquiries' : '/messages'}
            className="mt-6 inline-flex rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white transition hover:bg-black"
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
  const existingReview = booking.review || null
  const canReview = currentUser.role === 'client' && isCompleted && !isCancelled
  const deliverablesSummary = getDeliverablesSummary(booking)
  const preparationNotes = booking.preparationNotes || {}
  const timelineSteps = [
    { label: 'Quote Accepted', active: true },
    { label: 'Booking Confirmed', active: booking.status !== 'cancelled' },
    { label: 'Shoot Completed', active: booking.status === 'completed' },
    { label: existingReview ? 'Review Submitted' : 'Review Available', active: booking.status === 'completed' },
  ]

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

  function toggleReviewTag(tag) {
    setReviewTags((current) =>
      current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag],
    )
  }

  function handleSubmitReview() {
    if (reviewRating < 1 || reviewRating > 5 || !reviewComment.trim()) {
      setReviewStatusMessage('Please add a rating and a short review before submitting.')
      return
    }

    const savedReview = submitBookingReview(booking.id, {
      rating: reviewRating,
      comment: reviewComment,
      tags: reviewTags,
    })

    setReviewStatusMessage(savedReview ? 'Thank you. Your review has been submitted.' : 'We could not save your review right now.')
  }

  return (
    <div className="mx-auto max-w-[1280px] px-6 py-10 lg:px-10">
      <div className="mb-5 flex items-center justify-start">
        <button
          type="button"
          onClick={openMessages}
          className="inline-flex items-center gap-2 rounded-full border border-[#dddddd] bg-white px-4 py-2.5 text-sm font-semibold text-[#111111] transition hover:bg-[#f5f5f5]"
        >
          <BackArrowIcon />
          Return to messages
        </button>
      </div>

      <div className="grid gap-8 xl:grid-cols-[1.18fr_0.82fr]">
        <section className="rounded-[2.2rem] border border-[#ececec] bg-white p-8 shadow-[0_18px_48px_rgba(17,17,17,0.04)]">
          <h1 className="font-display text-[2.75rem] leading-none text-[#111111]">Booking Summary</h1>
          <ul className="mt-8 space-y-6 text-[1.08rem] leading-8 text-[#4f4f4f]">
            {[
              ['Shoot Type', booking.shootType || 'Not provided'],
              ['Date', booking.shootDate || 'Not provided'],
              ['Time', formatTimeRange(booking.startTime, booking.endTime)],
              ['Price', formatMoney(booking.finalPrice)],
              ['Location', booking.location || 'Not provided'],
              ['Duration', booking.duration || 'Not provided'],
              ['No. of Photographers', booking.numberOfPhotographers || 'Not provided'],
              ['Deposit', booking.depositAmount ? formatMoney(booking.depositAmount) : 'Not required'],
              ['Deliverables Result', deliverablesSummary],
            ].map(([label, value]) => (
              <li key={label} className="flex gap-4">
                <span className="mt-3 h-2 w-2 shrink-0 rounded-full bg-[#111111]" />
                <span>
                  <span className="font-semibold text-[#111111]">{label}:</span>{' '}
                  <span className="text-[#5f5f5f]">{value}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-6">
          <section className="rounded-[2.2rem] border border-[#ececec] bg-white p-6 shadow-[0_18px_48px_rgba(17,17,17,0.04)]">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <StatusBadge status={booking.status} />
                <div className="mt-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#111111]">Booking ID</p>
                  <p className="mt-2 text-[1.05rem] font-semibold text-[#111111]">{booking.id}</p>
                </div>
              </div>
              <div className="sm:text-right">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#111111]">Created</p>
                  <p className="mt-2 text-[1.05rem] font-semibold text-[#111111]">{formatDate(booking.createdAt)}</p>
                </div>
                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#111111]">Shoot Date</p>
                  <p className="mt-2 text-[1.05rem] font-semibold text-[#111111]">{booking.shootDate || 'Not provided'}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              <button
                type="button"
                onClick={openMessages}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111111] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-black"
              >
                <MessageIcon />
                {isPhotographer ? 'Message Client' : 'Message Photographer'}
              </button>
              {canCancel ? (
                <button
                  type="button"
                  onClick={handleCancelBooking}
                  className="rounded-full border border-[#f1c7cf] bg-white px-5 py-3.5 text-sm font-semibold text-[#c34f63] transition hover:bg-[#fff6f8]"
                >
                  Cancel Booking
                </button>
              ) : null}
              {canComplete ? (
                <button
                  type="button"
                  onClick={handleMarkCompleted}
                  className="rounded-full border border-[#bfe4cd] bg-[#edf9f1] px-5 py-3.5 text-sm font-semibold text-[#20794a] transition hover:bg-[#e2f5e9]"
                >
                  Mark as Completed
                </button>
              ) : null}
            </div>
          </section>

          <section className="rounded-[2.2rem] border border-[#ececec] bg-white p-6 shadow-[0_18px_48px_rgba(17,17,17,0.04)]">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#111111]">Booking Timeline</p>
            <div className="mt-6 space-y-4">
              {timelineSteps.map((step, index) => (
                <div key={step.label} className="flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                        step.active ? 'bg-[#4f46e5] text-white' : 'border border-[#d9d9d9] bg-white text-[#7a7a7a]'
                      }`}
                    >
                      {index + 1}
                    </span>
                    {index < timelineSteps.length - 1 ? (
                      <span className={`mt-2 h-10 w-px ${step.active ? 'bg-[#4f46e5]' : 'bg-[#dddddd]'}`} />
                    ) : null}
                  </div>
                  <div className="pt-0.5">
                    <p className={`text-[1.05rem] font-semibold ${step.active ? 'text-[#111111]' : 'text-[#7a7a7a]'}`}>{step.label}</p>
                    <p className="mt-1 text-sm leading-6 text-[#6f6f6f]">
                      {step.active ? 'Active in this booking flow.' : 'This step will activate later.'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="mt-8 rounded-[2.2rem] border border-[#ececec] bg-white p-8 shadow-[0_18px_48px_rgba(17,17,17,0.04)]">
        <h2 className="font-display text-[2.3rem] leading-none text-[#111111]">Photographer&apos;s Preparation Notes</h2>
        <p className="mt-3 text-base text-[#6b6b6b]">Helpful guidance before your shoot.</p>

        <div className="mt-7 grid gap-4 xl:grid-cols-4">
          {PREPARATION_CARDS.map((card) => (
            <div key={card.title} className="rounded-[1.8rem] border border-[#ececec] bg-white p-5">
              <div className={`inline-flex h-12 w-12 items-center justify-center rounded-full border ${card.accent}`}>
                <PrepIcon type={card.icon} />
              </div>
              <h3 className="mt-5 text-[1.45rem] font-medium leading-tight text-[#111111]">{card.title}</h3>
              <PreparationList text={preparationNotes?.[card.key]} />
            </div>
          ))}
        </div>

        <div className="mt-8 border-t border-[#ececec] pt-5">
          <button
            type="button"
            onClick={openMessages}
            className="mx-auto flex items-center gap-3 text-base text-[#6b6b6b] transition hover:text-[#111111]"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#f1eeff] text-[#4f46e5]">
              <ChatBubbleIcon />
            </span>
            Need clarification? Message your photographer for more advice.
          </button>
        </div>
      </section>

      {canReview ? (
        <section className="mt-8 rounded-[2.2rem] border border-[#ececec] bg-white p-8 shadow-[0_18px_48px_rgba(17,17,17,0.04)]">
          <h2 className="font-display text-[2.3rem] leading-none text-[#111111]">
            {existingReview ? 'Your Review' : 'Leave a Review'}
          </h2>
          <p className="mt-3 text-base text-[#6b6b6b]">
            Share your experience with {booking.photographerName || 'your photographer'} so future clients know what to expect.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setReviewRating(star)}
                disabled={Boolean(existingReview)}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  reviewRating >= star
                    ? 'border-[#f2c46b] bg-[#fff6df] text-[#a76b00]'
                    : 'border-[#dddddd] bg-white text-[#6b6b6b]'
                } ${existingReview ? 'cursor-default' : 'hover:bg-[#faf7f2]'}`}
              >
                {star} Star{star === 1 ? '' : 's'}
              </button>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {REVIEW_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleReviewTag(tag)}
                disabled={Boolean(existingReview)}
                className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                  reviewTags.includes(tag)
                    ? 'border-[#111111] bg-[#111111] text-white'
                    : 'border-[#dddddd] bg-white text-[#5f5f5f]'
                } ${existingReview ? 'cursor-default' : 'hover:bg-[#faf7f2]'}`}
              >
                {tag}
              </button>
            ))}
          </div>

          <textarea
            value={reviewComment}
            onChange={(event) => setReviewComment(event.target.value)}
            disabled={Boolean(existingReview)}
            placeholder="Tell other clients what went well during your shoot."
            rows={5}
            className="mt-5 w-full rounded-[1.5rem] border border-[#dddddd] bg-white px-5 py-4 text-sm text-[#111111] outline-none transition focus:border-[#111111] disabled:bg-[#fafafa]"
          />

          {reviewStatusMessage ? (
            <p className="mt-4 text-sm font-semibold text-[#20794a]">{reviewStatusMessage}</p>
          ) : null}

          {!existingReview ? (
            <button
              type="button"
              onClick={handleSubmitReview}
              className="mt-5 rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white transition hover:bg-black"
            >
              Submit Review
            </button>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}

function StatusBadge({ status }) {
  const label = status === 'completed' ? 'Completed' : status === 'cancelled' ? 'Cancelled' : 'Confirmed'
  const classes =
    status === 'completed'
      ? 'border-[#bfe4cd] bg-[#edf9f1] text-[#20794a]'
      : status === 'cancelled'
        ? 'border-[#f1c7cf] bg-[#fff5f7] text-[#c34f63]'
        : 'border-[#cfd5ff] bg-[#eef0ff] text-[#4f46e5]'

  return <span className={`inline-flex rounded-full border px-5 py-2.5 text-sm font-semibold ${classes}`}>Status: {label}</span>
}

function MessageIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4.5 w-4.5" aria-hidden="true">
      <path d="M20 15a3 3 0 0 1-3 3H8l-4 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3Z" />
    </svg>
  )
}

function BackArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4.5 w-4.5" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
      <path d="M9 12h10" />
    </svg>
  )
}

function ChatBubbleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4.5 w-4.5" aria-hidden="true">
      <path d="M20 15a3 3 0 0 1-3 3H8l-4 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3Z" />
    </svg>
  )
}

function PrepIcon({ type }) {
  switch (type) {
    case 'hanger':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
          <path d="M10 6a2 2 0 1 1 4 0c0 1.5-2 2-2 4" />
          <path d="M4 18a2 2 0 0 0 2 2h12a2 2 0 0 0 1.5-3.3l-5.7-6.3a2.5 2.5 0 0 0-3.6 0l-5.7 6.3A2 2 0 0 0 4 18Z" />
        </svg>
      )
    case 'gift':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
          <path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7" />
          <path d="M2 7h20v5H2z" />
          <path d="M12 22V7" />
          <path d="M12 7H8.5a2.5 2.5 0 1 1 0-5c2 0 3.5 2 3.5 5Z" />
          <path d="M12 7h3.5a2.5 2.5 0 1 0 0-5c-2 0-3.5 2-3.5 5Z" />
        </svg>
      )
    case 'calendar':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
          <path d="M8 2v4" />
          <path d="M16 2v4" />
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18" />
          <circle cx="17" cy="16" r="3.5" />
          <path d="M17 14.8v1.6l1 1" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
          <path d="M9 3h6" />
          <path d="M10 7h4" />
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M9 12h6" />
          <path d="M9 16h6" />
        </svg>
      )
  }
}

function PreparationList({ text }) {
  const items = String(text || '')
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)

  if (!items.length) {
    return <div className="mt-4 min-h-[7.5rem]" />
  }

  return (
    <ul className="mt-4 space-y-3 text-[1rem] leading-7 text-[#5f5f5f]">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-[#111111]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

function getDeliverableItems(booking) {
  const deliverables = Array.isArray(booking.deliverables)
    ? booking.deliverables.filter(Boolean)
    : typeof booking.deliverables === 'string' && booking.deliverables.trim()
      ? booking.deliverables.split(',').map((item) => item.trim()).filter(Boolean)
      : []

  const items = [
    booking.duration ? `${booking.duration} shoot coverage` : null,
    booking.numberOfPhotographers ? `${booking.numberOfPhotographers} photographer${booking.numberOfPhotographers === '1' ? '' : 's'}` : null,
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
  return `${deliverables.length} deliverable${deliverables.length === 1 ? '' : 's'}: ${deliverables.join(', ')}`
}

function formatMoney(value) {
  const numericValue = Number(String(value ?? '').replace(/[^0-9.]/g, ''))

  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return 'Not provided'
  }

  return `S$ ${numericValue.toLocaleString()}`
}

function formatDate(value) {
  if (!value) {
    return 'Not provided'
  }

  return new Date(value).toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'short',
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
      <div className="rounded-[2rem] border border-[#e7e7e7] bg-white p-8 text-center shadow-[0_18px_50px_rgba(17,17,17,0.05)] sm:p-10">
        <h1 className="font-display text-5xl leading-none text-[#111111]">{title}</h1>
        <p className="mt-5 text-base leading-8 text-[#666666]">{description}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={primaryHref} className="rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white transition hover:bg-black">{primaryLabel}</Link>
          {secondaryHref ? <Link to={secondaryHref} className="rounded-full border border-[#d9d9d9] bg-white px-6 py-3 text-sm font-semibold text-[#111111] transition hover:bg-[#f5f5f5]">{secondaryLabel}</Link> : null}
        </div>
      </div>
    </div>
  )
}

export default BookingConfirmationPage
