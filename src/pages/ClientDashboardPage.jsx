import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ProfileImageCropModal from '../components/ProfileImageCropModal'
import { useAuth } from '../context/AuthContext'
import { getMarketplacePhotographers } from '../lib/photographerDirectory'
import usePageTitle from '../hooks/usePageTitle'

const defaultProfileImage = '/default-user-profile.jpeg'
const REQUEST_STAGES = ['Quoting', 'Shoot Prep', 'Finished']

function ClientDashboardPage() {
  usePageTitle('My Dashboard | PhotoMatch')
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const { currentUser, updateProfile, users, publicPhotographerProfiles } = useAuth()
  const [pendingImageSrc, setPendingImageSrc] = useState('')
  const [accountName, setAccountName] = useState(currentUser?.name || '')
  const [accountEmail, setAccountEmail] = useState(currentUser?.email || '')
  const [accountPhone, setAccountPhone] = useState(currentUser?.phone || '')
  const [saveMessage, setSaveMessage] = useState('')

  const photographers = getMarketplacePhotographers(users, publicPhotographerProfiles)
  const savedCreators = photographers.filter((creator) =>
    currentUser?.shortlistedCreatorIds?.includes(creator.id),
  )
  const requests = currentUser?.smartMatchRequests || []
  const requestRecords = currentUser?.conversations || []
  const bookingRecords = [...(currentUser?.bookings || [])].sort(
    (left, right) =>
      new Date(right.updatedAt || right.createdAt || 0).getTime() -
      new Date(left.updatedAt || left.createdAt || 0).getTime(),
  )

  function getSavedCreatorProfileImage(creator) {
    const linkedUser = users.find(
      (user) =>
        user.role === 'photographer' &&
        user.profileImageUrl &&
        (user.linkedCreatorId === creator.id || user.name === creator.name),
    )
    return linkedUser?.profileImageUrl || creator.imageUrl
  }

  useEffect(() => {
    setAccountName(currentUser?.name || '')
    setAccountEmail(currentUser?.email || '')
    setAccountPhone(currentUser?.phone || '')
  }, [currentUser?.email, currentUser?.name, currentUser?.phone])


  if (!currentUser) {
    return (
      <AccessMessage
        title="Log in to view your dashboard"
        description="Create or access your client account to see Smart Match requests, saved photographers, and messages."
        primaryHref="/login?redirect=%2Fdashboard"
        primaryLabel="Log In"
        secondaryHref="/signup?redirect=%2Fdashboard"
        secondaryLabel="Create Client Account"
      />
    )
  }

  if (currentUser.role !== 'client') {
    return (
      <AccessMessage
        title="This dashboard is for client accounts"
        description="Photographer accounts should continue in the photographer dashboard instead."
        primaryHref="/photographer-dashboard"
        primaryLabel="Go to Photographer Dashboard"
      />
    )
  }

  function buildSavedMessageDefaults(creator) {
    const latestRequest = currentUser?.smartMatchRequests?.[0]?.answers

    return {
      photographerId: creator.id,
      photographerUserId: creator.userId || creator.id,
      photographerName: creator.name,
      photographerImageUrl: getSavedCreatorProfileImage(creator),
      shootType: latestRequest?.photographyType || '',
      location: latestRequest?.locationText || '',
      date: latestRequest?.shootDate || '',
      time: latestRequest?.startTime || '',
      budget: latestRequest?.budget || '',
      message: `Hi ${creator.name}, I would like to learn more about your availability for my shoot.`,
      extraRemarks: latestRequest?.remarks || '',
    }
  }

  function handleSavedPhotographerMessage(creator) {
    navigate('/messages', {
      state: {
        composer: buildSavedMessageDefaults(creator),
      },
    })
  }

  function handleViewMessages(request) {
    navigate('/messages', {
      state: {
        selectedConversationId: request.id,
      },
    })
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
      setSaveMessage(
        error instanceof Error
          ? error.message
          : 'We could not update your account details.',
      )
    }
  }


  return (
    <>
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-soft-ink">
              Client dashboard
            </p>
            <h1 className="mt-5 font-display text-6xl leading-none text-ink sm:text-7xl">
              My Dashboard
            </h1>
            <p className="mt-4 text-2xl font-semibold text-ink">{currentUser?.name}</p>
            <p className="mt-1 text-sm uppercase tracking-[0.18em] text-soft-ink">
              Client account
            </p>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-soft-ink">
              Manage your Smart Match activity, saved photographers, and account details in one
              place.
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

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <DashboardCard
            title="My Smart Match Requests"
            description="Review the requests you have submitted through Smart Match."
          >
            {requests.length > 0 ? (
              <div className="space-y-3">
                {requests.slice(0, 3).map((request) => (
                  <div
                    key={request.id}
                    className="rounded-[1.5rem] border border-[color:var(--color-stroke)] bg-white px-4 py-4"
                  >
                    <p className="text-sm font-semibold text-ink">
                      {request.answers.photographyType || 'General request'}
                    </p>
                    <p className="mt-1 text-sm text-soft-ink">
                      {request.answers.locationText}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState text="No Smart Match requests yet. Start your first one when you are ready." />
            )}
          </DashboardCard>

          <DashboardCard
            title="Saved Photographers"
            description="Keep track of the photographers you want to revisit later."
          >
            {savedCreators.length > 0 ? (
              <>
                <div className="space-y-3">
                  {savedCreators.slice(0, 4).map((creator) => (
                    <div key={creator.id} className="flex items-center justify-between gap-4 rounded-[1.5rem] border border-[color:var(--color-stroke)] bg-white px-4 py-4">
                      <div className="flex items-center gap-4">
                        <img
                          src={getSavedCreatorProfileImage(creator)}
                          alt={creator.name}
                          className="h-14 w-14 rounded-full object-cover shadow-[0_10px_24px_rgba(43,36,31,0.12)]"
                        />
                        <div>
                          <p className="text-sm font-semibold text-ink">{creator.name}</p>
                          <p className="mt-1 text-sm text-soft-ink">{creator.location}</p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <button
                          type="button"
                          onClick={() => handleSavedPhotographerMessage(creator)}
                          className="rounded-full bg-olive px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#46523f]"
                        >
                          Message
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-soft-ink">
                    Compare your saved photographers side by side on the compare page.
                  </p>
                  <Link
                    to="/compare-shortlist"
                    className="rounded-full bg-olive px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
                  >
                    Compare Shortlist
                  </Link>
                </div>

                {savedCreators.length < 2 ? (
                  <p className="mt-4 text-sm font-semibold text-soft-ink">
                    Shortlist at least 2 photographers to compare them.
                  </p>
                ) : null}
              </>
            ) : (
              <EmptyState text="No saved photographers yet. Save photographers as you browse." />
            )}
          </DashboardCard>

          <DashboardCard
            title="Booking Summary"
            description="Review the quotation details your photographer confirmed before you continue inside Messages."
            className="lg:col-span-2"
          >
            {bookingRecords.length > 0 ? (
              <div className="space-y-3">
                {bookingRecords.slice(0, 6).map((booking) => {
                  const relatedConversation = requestRecords.find(
                    (conversation) => conversation.id === booking.conversationId,
                  )
                  const stage = relatedConversation
                    ? normalizeConversationStage(relatedConversation.stage)
                    : normalizeBookingStatus(booking.status)
                  const photographerImage =
                    booking.photographerImageUrl ||
                    users.find(
                      (user) =>
                        user.role === 'photographer' &&
                        user.profileImageUrl &&
                        (user.linkedCreatorId === booking.photographerId || user.name === booking.photographerName),
                    )?.profileImageUrl ||
                    photographers.find((creator) => creator.id === booking.photographerId)?.imageUrl ||
                    defaultProfileImage

                  return (
                    <div
                      key={booking.id}
                      className="rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-white px-4 py-4 shadow-[0_10px_24px_rgba(43,36,31,0.06)]"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex items-start gap-4">
                          <img
                            src={photographerImage}
                            alt={booking.photographerName}
                            className="h-14 w-14 rounded-full object-cover shadow-[0_10px_24px_rgba(43,36,31,0.12)]"
                          />
                          <div>
                            <p className="text-lg font-semibold text-ink">{booking.photographerName}</p>
                            <div className="mt-2 space-y-1 text-sm text-soft-ink">
                              <p>
                                <span className="font-semibold text-ink">Type of shoot:</span>{' '}
                                {booking.shootType || 'Photography shoot'}
                              </p>
                              <p>
                                <span className="font-semibold text-ink">Date:</span>{' '}
                                {booking.shootDate || 'Flexible date'}
                              </p>
                              <p>
                                <span className="font-semibold text-ink">Package:</span>{' '}
                                {booking.packageName || 'Custom quote'}
                              </p>
                              <p>
                                <span className="font-semibold text-ink">Price:</span>{' '}
                                {formatDashboardMoney(booking.finalPrice)}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="lg:text-right">
                          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-soft-ink">Status</p>
                          <span className="mt-2 inline-flex rounded-full bg-olive px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                            {stage}
                          </span>
                          <p className="mt-2 text-sm text-soft-ink">
                            Updated {formatDashboardDate(booking.updatedAt || booking.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-soft-ink">
                          Booking updates continue inside the Messages page for this conversation.
                        </p>
                        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                          <button
                            type="button"
                            onClick={() => handleViewMessages({ id: booking.conversationId })}
                            className="rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
                          >
                            View Messages
                          </button>
                          <Link
                            to={`/booking-confirmation/${booking.id}`}
                            className="rounded-full bg-olive px-5 py-3 text-center text-sm font-semibold text-white no-underline transition hover:bg-[#46523f] hover:text-white visited:text-white"
                            style={{ color: '#ffffff' }}
                          >
                            View Booking
                          </Link>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <EmptyState text="No confirmed bookings yet. Accept a photographer quote to see your booking summary here." />
            )}
          </DashboardCard>

          <DashboardCard
            title="Account Details"
            description="Update your client profile information used across Smart Match and Messages."
            className="lg:col-span-2"
          >
            <div className="space-y-5 rounded-[1.5rem] border border-[color:var(--color-stroke)] bg-white px-4 py-4 text-sm text-soft-ink sm:px-5 sm:py-5">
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
                <span className="mb-2 block text-sm font-semibold text-soft-ink">Client phone number</span>
                <input
                  type="tel"
                  value={accountPhone}
                  onChange={(event) => setAccountPhone(event.target.value)}
                  placeholder="Add your phone number"
                  className={inputClassName}
                />
              </label>
              <p>
                <span className="font-semibold text-ink">Role:</span> Client
              </p>
            </div>

            {saveMessage ? <p className="mt-4 text-sm font-semibold text-olive">{saveMessage}</p> : null}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleSaveAccountDetails}
                className="inline-flex rounded-full bg-olive px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
              >
                Save Account Details
              </button>
              <Link
                to="/messages"
                className="inline-flex rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
              >
                Open Messages
              </Link>
            </div>
          </DashboardCard>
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

function DashboardCard({ title, description, className = '', children }) {
  return (
    <section
      className={`rounded-[2.2rem] border border-[color:var(--color-stroke)] bg-white/78 p-7 shadow-[0_20px_60px_rgba(73,56,37,0.08)] ${className}`}
    >
      <h2 className="font-display text-4xl leading-none text-ink">{title}</h2>
      <p className="mt-4 text-sm leading-7 text-soft-ink">{description}</p>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function formatDashboardDate(value) {
  if (!value) {
    return 'just now'
  }

  return new Date(value).toLocaleString('en-SG', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function normalizeConversationStage(stage) {
  if (REQUEST_STAGES.includes(stage)) {
    return stage
  }

  if (stage === 'Planning') {
    return 'Quoting'
  }

  if (stage === 'Agreement') {
    return 'Shoot Prep'
  }

  if (stage === 'Finalised') {
    return 'Finished'
  }

  return 'Quoting'
}

function normalizeBookingStatus(status) {
  if (status === 'completed') {
    return 'Finished'
  }

  if (status === 'cancelled') {
    return 'Cancelled'
  }

  return 'Shoot Prep'
}

function formatDashboardMoney(value) {
  const amount = Number(String(value ?? '').replace(/[^0-9.]/g, ''))

  if (!Number.isFinite(amount) || amount <= 0) {
    return 'To be confirmed'
  }

  return `S$ ${amount.toLocaleString()}`
}

function EmptyState({ text }) {
  return (
    <p className="rounded-[1.5rem] bg-[var(--color-surface)] px-4 py-4 text-sm leading-7 text-soft-ink">
      {text}
    </p>
  )
}

function AccessMessage({
  title,
  description,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}) {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16 lg:px-10">
      <div className="rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-white/78 p-8 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-10">
        <h1 className="font-display text-5xl leading-none text-ink">{title}</h1>
        <p className="mt-5 text-base leading-8 text-soft-ink">{description}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to={primaryHref}
            className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
          >
            {primaryLabel}
          </Link>
          {secondaryHref ? (
            <Link
              to={secondaryHref}
              className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
            >
              {secondaryLabel}
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  )
}

const inputClassName =
  'w-full rounded-full border border-[color:var(--color-border-strong)] bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-black'

export default ClientDashboardPage
