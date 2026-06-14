import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProfileImageCropModal from '../components/ProfileImageCropModal'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

const defaultProfileImage = '/default-user-profile.jpeg'

function PhotographerDashboardPage() {
  usePageTitle('My Dashboard | PhotoMatch')
  const fileInputRef = useRef(null)
  const { currentUser, updateProfile } = useAuth()
  const [pendingImageSrc, setPendingImageSrc] = useState('')
  const [accountName, setAccountName] = useState(currentUser?.name || '')
  const [accountEmail, setAccountEmail] = useState(currentUser?.email || '')
  const [accountPhone, setAccountPhone] = useState(currentUser?.phone || '')
  const [saveMessage, setSaveMessage] = useState('')
  const photographerBookings = (currentUser?.bookings || []).filter(
    (booking) =>
      booking.photographerUserId === currentUser?.id ||
      booking.photographerId === currentUser?.id,
  )
  const upcomingBookings = photographerBookings.filter((booking) => booking.status === 'confirmed')
  const completedBookings = photographerBookings.filter((booking) => booking.status === 'completed')
  const totalBookings = photographerBookings.length
  const receivedReviews = [...(currentUser?.receivedReviews || [])].sort(
    (left, right) =>
      new Date(right.updatedAt || right.createdAt || 0).getTime() -
      new Date(left.updatedAt || left.createdAt || 0).getTime(),
  )

  useEffect(() => {
    setAccountName(currentUser?.name || '')
    setAccountEmail(currentUser?.email || '')
    setAccountPhone(currentUser?.phone || '')
  }, [currentUser?.email, currentUser?.name, currentUser?.phone])

  if (!currentUser) {
    return (
      <AccessMessage
        title="Log in to view your photographer dashboard"
        description="Create or access your photographer account to manage your marketplace presence."
        primaryHref="/login?redirect=%2Fphotographer-dashboard"
        primaryLabel="Log In"
        secondaryHref="/signup?redirect=%2Fphotographer-dashboard"
        secondaryLabel="Create Photographer Account"
      />
    )
  }

  if (currentUser.role !== 'photographer') {
    return (
      <AccessMessage
        title="This dashboard is for photographer accounts"
        description="Client accounts should continue in the client dashboard instead."
        primaryHref="/dashboard"
        primaryLabel="Go to Client Dashboard"
      />
    )
  }

  function handleDashboardImageUpload(event) {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPendingImageSrc(reader.result)
      }
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  function handleSaveCroppedImage(croppedImage) {
    updateProfile({ profileImageUrl: croppedImage })
    setPendingImageSrc('')
    setSaveMessage('Profile picture updated.')
  }

  function handleSaveAccountDetails() {
    try {
      updateProfile({
        name: accountName.trim() || currentUser?.name,
        email: accountEmail,
        phone: accountPhone,
      })
      setSaveMessage('Account details updated.')
    } catch (error) {
      setSaveMessage(error instanceof Error ? error.message : 'We could not update your account details.')
    }
  }

  return (
    <>
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-soft-ink">Photographer dashboard</p>
            <h1 className="mt-5 font-display text-6xl leading-none text-ink sm:text-7xl">My Dashboard</h1>
            <p className="mt-4 text-2xl font-semibold text-ink">{currentUser?.name}</p>
            <p className="mt-1 text-sm uppercase tracking-[0.18em] text-soft-ink">Photographer account</p>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-soft-ink">
              Manage how you show up on PhotoMatch, review incoming messages, and keep your creator account details up to date.
            </p>
          </div>

          <div className="self-start text-center">
            <img
              src={currentUser?.profileImageUrl || defaultProfileImage}
              alt={currentUser?.name}
              className="h-64 w-64 rounded-full object-cover shadow-[0_26px_70px_rgba(73,56,37,0.16)] sm:h-72 sm:w-72"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleDashboardImageUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
            >
              Upload Photo
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2 xl:grid-cols-4">
          <section className="rounded-[2.2rem] border border-[color:var(--color-stroke)] bg-white/82 p-7 shadow-[0_20px_60px_rgba(73,56,37,0.08)] lg:col-span-2 xl:col-span-4">
            <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.28em] text-soft-ink">Overview</p>
                <h2 className="mt-4 font-display text-4xl leading-none text-ink">Daily snapshot</h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-soft-ink">
                  Keep the most important tools and booking numbers in one clean row.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <SummaryPill label="Upcoming" value={upcomingBookings.length} />
                <SummaryPill label="Completed" value={completedBookings.length} />
                <SummaryPill label="Total bookings" value={totalBookings} />
              </div>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-3">
              <ActionRow
                title="Messages"
                description="Reply to enquiries and keep conversations moving."
                actionLabel="Open Messages"
                actionTo="/photographer-enquiries"
              />
              <ActionRow
                title="Calendar"
                description="Review availability and block dates when needed."
                actionLabel="Open Calendar"
                actionTo="/photographer-calendar"
              />
              <ActionRow
                title="Profile Settings"
                description="Update your public profile details and preview."
                actionLabel="Open Settings"
                actionTo="/photographer/profile-settings"
              />
            </div>
          </section>
        </div>

        <div className="mt-10 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <section className="rounded-[2.2rem] border border-[color:var(--color-stroke)] bg-white/82 p-7 shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.28em] text-soft-ink">Account</p>
                <h2 className="mt-4 font-display text-4xl leading-none text-ink">Account Details</h2>
                <p className="mt-3 text-sm leading-7 text-soft-ink">Update the profile details tied to your photographer account.</p>
              </div>
              <span className="rounded-full bg-[#f7f1e7] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#6a5944]">
                Photographer
              </span>
            </div>

            <div className="mt-6 grid gap-4">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-soft-ink">Name</span>
                <input
                  type="text"
                  value={accountName}
                  onChange={(event) => setAccountName(event.target.value)}
                  className={inputClassName}
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-soft-ink">Email</span>
                <input
                  type="email"
                  value={accountEmail}
                  onChange={(event) => setAccountEmail(event.target.value)}
                  className={inputClassName}
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-soft-ink">Phone number</span>
                <input
                  type="tel"
                  value={accountPhone}
                  onChange={(event) => setAccountPhone(event.target.value)}
                  className={inputClassName}
                />
              </label>
            </div>

            {saveMessage ? <p className="mt-4 text-sm font-semibold text-olive">{saveMessage}</p> : null}
            <button
              type="button"
              onClick={handleSaveAccountDetails}
              className="mt-5 inline-flex rounded-full bg-olive px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
            >
              Save Account Details
            </button>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Upcoming Bookings" description="Confirmed bookings that are coming up next on your schedule.">
            {upcomingBookings.length ? (
              <div className="space-y-3">
                {upcomingBookings.map((booking) => (
                  <BookingDashboardCard key={booking.id} booking={booking} />
                ))}
              </div>
            ) : (
              <p className="rounded-[1.5rem] bg-[var(--color-surface)] px-5 py-4 text-sm leading-7 text-soft-ink">No upcoming bookings yet.</p>
            )}
          </Card>

          <Card title="Completed Bookings" description="A quick archive of the bookings you have already completed.">
            {completedBookings.length ? (
              <div className="space-y-3">
                {completedBookings.map((booking) => (
                  <BookingDashboardCard key={booking.id} booking={booking} />
                ))}
              </div>
            ) : (
              <p className="rounded-[1.5rem] bg-[var(--color-surface)] px-5 py-4 text-sm leading-7 text-soft-ink">No completed bookings yet.</p>
            )}
          </Card>
          </div>
        </div>

        <div className="mt-10">
          <Card
            title="Client Reviews"
            description="Read the latest feedback clients have left after completed shoots."
          >
            {receivedReviews.length ? (
              <div className="grid gap-4 xl:grid-cols-3">
                {receivedReviews.map((review) => (
                  <ReviewDashboardCard key={review.id} review={review} />
                ))}
              </div>
            ) : (
              <p className="rounded-[1.5rem] bg-[var(--color-surface)] px-5 py-4 text-sm leading-7 text-soft-ink">
                No reviews yet. Completed client reviews will appear here once they are submitted.
              </p>
            )}
          </Card>
        </div>
      </div>

      {pendingImageSrc ? (
        <ProfileImageCropModal
          imageSrc={pendingImageSrc}
          onCancel={() => setPendingImageSrc('')}
          onSave={handleSaveCroppedImage}
        />
      ) : null}
    </>
  )
}

function Card({ title, description, children }) {
  return (
    <section className="rounded-[2.2rem] border border-[color:var(--color-stroke)] bg-white/78 p-7 shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
      <h2 className="font-display text-4xl leading-none text-ink">{title}</h2>
      <p className="mt-4 text-sm leading-7 text-soft-ink">{description}</p>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function SummaryPill({ label, value }) {
  return (
    <div className="rounded-[1.5rem] border border-[color:var(--color-stroke)] bg-white px-5 py-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-soft-ink">{label}</p>
      <p className="mt-2 font-display text-4xl leading-none text-ink">{value}</p>
    </div>
  )
}

function ActionRow({ title, description, actionLabel, actionTo }) {
  return (
    <div className="flex flex-col gap-4 rounded-[1.7rem] border border-[color:var(--color-stroke)] bg-white px-5 py-5 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-lg font-semibold text-ink">{title}</p>
        <p className="mt-2 max-w-xl text-sm leading-7 text-soft-ink">{description}</p>
      </div>
      <Link
        to={actionTo}
        className="inline-flex shrink-0 rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
      >
        {actionLabel}
      </Link>
    </div>
  )
}

function BookingDashboardCard({ booking }) {
  return (
    <div className="rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-white px-5 py-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">{booking.clientName}</p>
          <p className="mt-1 text-sm text-soft-ink">{booking.shootType}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${booking.status === 'completed' ? 'bg-[#f5faf3] text-olive' : 'bg-[#eef0ff] text-[#4f46e5]'}`}>
          {booking.status}
        </span>
      </div>
      <div className="mt-4 grid gap-2 text-sm text-soft-ink">
        <p><span className="font-semibold text-ink">Date:</span> {booking.shootDate || 'Not provided'}</p>
        <p><span className="font-semibold text-ink">Time:</span> {booking.startTime || 'Not provided'}</p>
        <p><span className="font-semibold text-ink">Location:</span> {booking.location || 'Not provided'}</p>
        <p><span className="font-semibold text-ink">Package:</span> {booking.packageName || 'Custom quote'}</p>
        <p><span className="font-semibold text-ink">Final price:</span> {formatDashboardMoney(booking.finalPrice)}</p>
      </div>
      <Link
        to={`/booking-confirmation/${booking.id}`}
        className="mt-5 inline-flex rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-sand"
      >
        View Details
      </Link>
    </div>
  )
}

function ReviewDashboardCard({ review }) {
  return (
    <article className="rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-white px-5 py-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">{review.clientName || 'Client'}</p>
          <p className="mt-1 text-sm text-soft-ink">
            {review.shootType || review.packageName || 'Completed shoot'}
          </p>
        </div>
        <span className="rounded-full bg-[#fff4df] px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#a76b00]">
          {Number(review.rating || 0).toFixed(1)} / 5
        </span>
      </div>

      <p className="mt-4 text-sm leading-7 text-soft-ink">
        {review.comment || 'No written review provided.'}
      </p>

      {Array.isArray(review.tags) && review.tags.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {review.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-[color:var(--color-stroke)] bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-soft-ink"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}

      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-soft-ink">
        {formatReviewDate(review.createdAt || review.updatedAt)}
      </p>
    </article>
  )
}

function formatDashboardMoney(value) {
  const amount = Number(String(value ?? '').replace(/[^0-9.]/g, ''))

  if (!Number.isFinite(amount) || amount <= 0) {
    return 'To be confirmed'
  }

  return `S$ ${amount.toLocaleString()}`
}

function formatReviewDate(value) {
  if (!value) {
    return 'Recent review'
  }

  return new Date(value).toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const inputClassName =
  'w-full rounded-full border border-[color:var(--color-border-strong)] bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-black'

export default PhotographerDashboardPage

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
