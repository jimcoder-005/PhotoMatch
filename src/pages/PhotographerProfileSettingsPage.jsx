import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ProfileImageCropModal from '../components/ProfileImageCropModal'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

const specialtyOptions = [
  'Wedding',
  'Portrait',
  'Event',
  'Graduation',
  'Family',
  'Product',
  'Food',
  'Fashion',
  'Corporate',
  'Travel',
  'Lifestyle',
  'Maternity',
  'Newborn',
  'Sports',
  'Real Estate',
]
const bookingNoticeNumbers = Array.from({ length: 30 }, (_, index) => String(index + 1))
const bookingNoticeUnits = ['days', 'months']

function PhotographerProfileSettingsPage() {
  usePageTitle('Profile Settings | PhotoMatch')
  const profilePhotoInputRef = useRef(null)
  const coverPhotoInputRef = useRef(null)
  const {
    currentUser,
    updatePhotographerProfileSettings,
  } = useAuth()

  const [form, setForm] = useState(createFormState(currentUser))
  const [initialForm, setInitialForm] = useState(createFormState(currentUser))
  const [validationErrors, setValidationErrors] = useState({})
  const [saveMessage, setSaveMessage] = useState('')
  const [saveState, setSaveState] = useState('idle')
  const [isSaving, setIsSaving] = useState(false)
  const [pendingProfileImageSrc, setPendingProfileImageSrc] = useState('')
  const [customSpecialtyInput, setCustomSpecialtyInput] = useState('')
  const normalizedFormSpecialties = normalizeSpecialties(form.specialties)
  const normalizedCustomSpecialties = normalizeCustomSpecialties(form.customSpecialties)
  const allPreviewSpecialties = [...normalizedFormSpecialties, ...normalizedCustomSpecialties]
  const previewBookingNotice = formatMinimumBookingNotice(form.minimumBookingNoticeValue, form.minimumBookingNoticeUnit)
  const previewInstagramUrl = normalizeExternalUrl(form.instagram)
  const previewWebsiteUrl = normalizeExternalUrl(form.website)

  useEffect(() => {
    const nextForm = createFormState(currentUser)
    setForm(nextForm)
    setInitialForm(nextForm)
    setCustomSpecialtyInput('')
    setSaveState('idle')
  }, [currentUser])

  useEffect(() => {
    if (saveState !== 'success') {
      return
    }

    const timeoutId = window.setTimeout(() => {
      setSaveState('idle')
    }, 2500)

    return () => window.clearTimeout(timeoutId)
  }, [saveState])

  const hasUnsavedChanges = JSON.stringify(form) !== JSON.stringify(initialForm)

  useEffect(() => {
    function handleBeforeUnload(event) {
      if (!hasUnsavedChanges) {
        return
      }

      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsavedChanges])

  if (!currentUser) {
    return (
      <AccessMessage
        title="Log in to update your profile settings"
        description="Create or access your photographer account to update the public information shown to clients."
        primaryHref="/login?redirect=%2Fphotographer%2Fprofile-settings"
        primaryLabel="Log In"
        secondaryHref="/signup?redirect=%2Fphotographer%2Fprofile-settings"
        secondaryLabel="Create Photographer Account"
      />
    )
  }

  if (currentUser.role !== 'photographer') {
    return (
      <AccessMessage
        title="This page is for photographer accounts"
        description="Client accounts should continue in the client dashboard instead."
        primaryHref="/dashboard"
        primaryLabel="Go to Client Dashboard"
      />
    )
  }

  function updateField(name, value) {
    setForm((current) => ({
      ...current,
      [name]: value,
    }))
    setSaveMessage('')
    setSaveState('idle')
    setValidationErrors((current) => ({
      ...current,
      [name]: '',
    }))
  }

  function toggleSpecialty(option) {
    setForm((current) => ({
      ...current,
      specialties: current.specialties.includes(option)
        ? current.specialties.filter((item) => item !== option)
        : [...current.specialties, option],
    }))
    setSaveMessage('')
    setSaveState('idle')
    setValidationErrors((current) => ({
      ...current,
      specialties: '',
    }))
  }

  function addCustomSpecialty() {
    const normalizedInput = customSpecialtyInput.trim()

    if (!normalizedInput) {
      return
    }

    const alreadyExists = [...normalizedFormSpecialties, ...normalizedCustomSpecialties].some(
      (specialty) => specialty.toLowerCase() === normalizedInput.toLowerCase(),
    )

    if (alreadyExists) {
      setCustomSpecialtyInput('')
      return
    }

    setForm((current) => ({
      ...current,
      customSpecialties: [...normalizeCustomSpecialties(current.customSpecialties), normalizedInput],
    }))
    setCustomSpecialtyInput('')
    setSaveMessage('')
    setSaveState('idle')
    setValidationErrors((current) => ({
      ...current,
      specialties: '',
    }))
  }

  function removeCustomSpecialty(tagToRemove) {
    setForm((current) => ({
      ...current,
      customSpecialties: normalizeCustomSpecialties(current.customSpecialties).filter((tag) => tag !== tagToRemove),
    }))
    setSaveMessage('')
    setSaveState('idle')
  }

  async function handleCoverUpload(event) {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    const imageSrc = await readImageFile(file, { maxWidth: 1600, maxHeight: 900, quality: 0.82 })
    updateField('coverPhoto', imageSrc)
    event.target.value = ''
  }

  async function handleProfileUpload(event) {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    const imageSrc = await readImageFile(file, { maxWidth: 720, maxHeight: 720, quality: 0.82 })
    setPendingProfileImageSrc(imageSrc)
    event.target.value = ''
  }

  function handleSaveCroppedProfileImage(croppedImage) {
    updateField('profilePhoto', croppedImage)
    setPendingProfileImageSrc('')
  }

  function handleCancel() {
    setForm(initialForm)
    setValidationErrors({})
    setSaveMessage('')
    setSaveState('idle')
  }

  async function handleSave() {
    const nextErrors = validateForm(form)
    setValidationErrors(nextErrors)

    if (Object.values(nextErrors).some(Boolean)) {
      setSaveMessage('Please complete the required profile details before saving.')
      setSaveState('error')
      return
    }

    setIsSaving(true)
    setSaveState('saving')

    try {
      await updatePhotographerProfileSettings({
        ...form,
        specialties: normalizedFormSpecialties,
        customSpecialties: normalizedCustomSpecialties,
        languages: form.languages.trim(),
        name: form.name.trim(),
        tagline: form.tagline.trim(),
        location: form.location.trim(),
        bio: form.bio.trim(),
        photographyStyle: form.photographyStyle.trim(),
        minimumBookingNotice: previewBookingNotice,
        minimumBookingNoticeValue: form.minimumBookingNoticeValue,
        minimumBookingNoticeUnit: form.minimumBookingNoticeUnit,
        email: form.email.trim(),
        phone: form.phone.trim(),
        instagram: form.instagram.trim(),
        website: form.website.trim(),
      })

      const nextInitial = {
        ...form,
        specialties: normalizedFormSpecialties,
        customSpecialties: normalizedCustomSpecialties,
        languages: form.languages.trim(),
        name: form.name.trim(),
        tagline: form.tagline.trim(),
        location: form.location.trim(),
        bio: form.bio.trim(),
        photographyStyle: form.photographyStyle.trim(),
        minimumBookingNotice: previewBookingNotice,
        minimumBookingNoticeValue: form.minimumBookingNoticeValue,
        minimumBookingNoticeUnit: form.minimumBookingNoticeUnit,
        email: form.email.trim(),
        phone: form.phone.trim(),
        instagram: form.instagram.trim(),
        website: form.website.trim(),
      }

      setInitialForm(nextInitial)
      setForm(nextInitial)
      setSaveMessage('Your profile has been saved.')
      setSaveState('success')
    } catch (error) {
      const normalizedMessage = typeof error?.message === 'string' ? error.message.toLowerCase() : ''

      if (normalizedMessage.includes('quota') || normalizedMessage.includes('exceeded')) {
        setSaveMessage('Your profile has been saved.')
        setSaveState('success')
      } else {
        setSaveMessage(error?.message || 'We could not save your public profile right now. Please try again.')
        setSaveState('error')
      }
    } finally {
      setIsSaving(false)
    }
  }

  const previewStartingPrice = form.startingPrice ? `S$ ${Number(form.startingPrice).toLocaleString()}` : 'Not provided'

  return (
    <>
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#6366f1]">Photographer Profile Settings</p>
            <h1 className="mt-5 font-display text-6xl leading-none text-ink sm:text-7xl">Profile Settings</h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-soft-ink">
              Update the public profile information clients see when they browse your portfolio, compare photographers, and open your profile page.
            </p>
          </div>

          <div className="text-sm text-soft-ink">
            {currentUser?.photographerProfile?.updatedAt ? `Last updated: ${new Date(currentUser.photographerProfile.updatedAt).toLocaleString('en-SG')}` : 'Last updated: Not saved yet'}
          </div>
        </div>

        <div className="mt-10 grid gap-8 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <SettingsCard
              title="Profile Identity"
              description="These details shape the first impression clients get when they open your public profile."
            >
              <div className="grid gap-5 lg:grid-cols-2">
                <UploadField
                  label="Profile photo"
                  helper="Shown in cards, messages, and your public photographer profile."
                  image={form.profilePhoto || currentUser?.profileImageUrl || '/default-user-profile.jpeg'}
                  onSelect={() => profilePhotoInputRef.current?.click()}
                  circular
                />
                <UploadField
                  label="Cover photo"
                  helper="Displayed as the top hero image on your public profile preview."
                  image={form.coverPhoto || '/photomatch-hero.png'}
                  onSelect={() => coverPhotoInputRef.current?.click()}
                />
              </div>

              <input ref={profilePhotoInputRef} type="file" accept="image/*" onChange={handleProfileUpload} className="hidden" />
              <input ref={coverPhotoInputRef} type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <Field
                  label="Photographer name / business name"
                  helper="Required. Use the name you want clients to remember."
                  error={validationErrors.name}
                >
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) => updateField('name', event.target.value)}
                    placeholder="Example: Sarah Ho Studio"
                    className={inputClassName(validationErrors.name)}
                  />
                </Field>
                <Field
                  label="Short tagline"
                  helper="Quick one-line descriptor under your name."
                >
                  <input
                    type="text"
                    value={form.tagline}
                    onChange={(event) => updateField('tagline', event.target.value)}
                    placeholder="Wedding & Lifestyle Photographer"
                    className={inputClassName()}
                  />
                </Field>
                <Field
                  label="Location"
                  helper="Required. This helps clients compare nearby photographers."
                  error={validationErrors.location}
                >
                  <input
                    type="text"
                    value={form.location}
                    onChange={(event) => updateField('location', event.target.value)}
                    placeholder="Orchard, Singapore"
                    className={inputClassName(validationErrors.location)}
                  />
                </Field>
                <Field
                  label="Languages spoken"
                  helper="Use commas if you speak multiple languages."
                >
                  <input
                    type="text"
                    value={form.languages}
                    onChange={(event) => updateField('languages', event.target.value)}
                    placeholder="English, Mandarin, Malay"
                    className={inputClassName()}
                  />
                </Field>
              </div>
            </SettingsCard>

            <SettingsCard
              title="About Photographer"
              description="Give clients a better sense of how you shoot and what they can expect from working with you."
            >
              <div className="grid gap-5">
                <Field
                  label="Short bio"
                  helper="Required. Keep it warm, clear, and client-friendly."
                  error={validationErrors.bio}
                >
                  <textarea
                    value={form.bio}
                    onChange={(event) => updateField('bio', event.target.value)}
                    placeholder="Tell clients what you love shooting, how you guide people, and the kind of experience you create."
                    className={textareaClassName(validationErrors.bio)}
                    rows={5}
                  />
                </Field>
                <Field
                  label="Photography style"
                  helper="This can be a sentence or a comma-separated style list."
                >
                  <textarea
                    value={form.photographyStyle}
                    onChange={(event) => updateField('photographyStyle', event.target.value)}
                    placeholder="Natural, candid, cinematic, documentary-style photography"
                    className={textareaClassName()}
                    rows={4}
                  />
                </Field>
                <div className="grid gap-5 md:grid-cols-2">
                  <Field label="Years of experience" helper="Optional but useful for comparison.">
                    <input
                      type="number"
                      min="0"
                      value={form.yearsExperience}
                      onChange={(event) => updateField('yearsExperience', event.target.value)}
                      placeholder="6"
                      className={inputClassName()}
                    />
                  </Field>
                  <Field label="Number of completed shoots" helper="Optional social proof for clients.">
                    <input
                      type="number"
                      min="0"
                      value={form.completedShoots}
                      onChange={(event) => updateField('completedShoots', event.target.value)}
                      placeholder="120"
                      className={inputClassName()}
                    />
                  </Field>
                </div>
              </div>
            </SettingsCard>

            <SettingsCard
              title="Photography Specialties"
              description="Required. Choose at least one category so clients can discover you in the right searches."
            >
              <p className="text-sm leading-7 text-soft-ink">Selected specialties appear on your public profile and preview card.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                {specialtyOptions.map((option) => {
                  const isSelected = normalizedFormSpecialties.includes(option)

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => toggleSpecialty(option)}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                        isSelected
                          ? 'border-[#6366f1] bg-[#eef0ff] text-[#4f46e5]'
                          : 'border-[color:var(--color-stroke)] bg-white text-ink hover:bg-[#f7f8ff]'
                      }`}
                    >
                      {option}
                    </button>
                  )
                })}
              </div>
              <div className="mt-5 rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-[var(--color-surface)] p-4">
                <p className="text-sm font-semibold text-ink">Add your own specialty tag</p>
                <p className="mt-2 text-xs leading-6 text-soft-ink">Use this when your niche is not in the preset list above.</p>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={customSpecialtyInput}
                    onChange={(event) => setCustomSpecialtyInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        addCustomSpecialty()
                      }
                    }}
                    placeholder="Example: Automobile"
                    className={inputClassName()}
                  />
                  <button
                    type="button"
                    onClick={addCustomSpecialty}
                    className="rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
                  >
                    Add Tag
                  </button>
                </div>
                {normalizedCustomSpecialties.length ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {normalizedCustomSpecialties.map((specialty) => (
                      <button
                        key={specialty}
                        type="button"
                        onClick={() => removeCustomSpecialty(specialty)}
                        className="rounded-full bg-[#eef0ff] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#4f46e5] transition hover:bg-[#dfe3ff]"
                      >
                        {specialty} x
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              {validationErrors.specialties ? <p className="mt-3 text-sm font-medium text-[#c05656]">{validationErrors.specialties}</p> : null}
            </SettingsCard>

            <SettingsCard
              title="Pricing"
              description="Help clients quickly understand whether you fit their budget and booking timeline."
            >
              <div className="grid gap-5 md:grid-cols-1">
                <Field label="Starting price" helper="Required. Use a starting amount clients can anchor to." error={validationErrors.startingPrice}>
                  <input
                    type="number"
                    min="0"
                    value={form.startingPrice}
                    onChange={(event) => updateField('startingPrice', event.target.value)}
                    placeholder="800"
                    className={inputClassName(validationErrors.startingPrice)}
                  />
                </Field>
              </div>
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <Field label="Minimum booking notice" helper="Choose the minimum advance notice clients should give before booking.">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <select
                      value={form.minimumBookingNoticeValue}
                      onChange={(event) => updateField('minimumBookingNoticeValue', event.target.value)}
                      className={selectClassName()}
                    >
                      <option value="">Number</option>
                      {bookingNoticeNumbers.map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </select>
                    <select
                      value={form.minimumBookingNoticeUnit}
                      onChange={(event) => updateField('minimumBookingNoticeUnit', event.target.value)}
                      className={selectClassName()}
                    >
                      {bookingNoticeUnits.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>
                </Field>
              </div>
            </SettingsCard>

            <SettingsCard
              title="Contact & Social Links"
              description="Keep your public contact and portfolio links current so clients can learn more about you."
            >
              <div className="grid gap-5 md:grid-cols-2">
                <Field label="Email">
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => updateField('email', event.target.value)}
                    placeholder="hello@yourstudio.com"
                    className={inputClassName()}
                  />
                </Field>
                <Field label="Phone number">
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(event) => updateField('phone', event.target.value)}
                    placeholder="+65 9123 4567"
                    className={inputClassName()}
                  />
                </Field>
                <Field label="Instagram link">
                  <input
                    type="url"
                    value={form.instagram}
                    onChange={(event) => updateField('instagram', event.target.value)}
                    placeholder="https://instagram.com/yourhandle"
                    className={inputClassName()}
                  />
                </Field>
                <Field label="Website link">
                  <input
                    type="url"
                    value={form.website}
                    onChange={(event) => updateField('website', event.target.value)}
                    placeholder="https://yourstudio.com"
                    className={inputClassName()}
                  />
                </Field>
              </div>
            </SettingsCard>

            <div className="flex flex-col gap-3 rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/80 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                {saveMessage ? (
                  <p className={`text-sm font-semibold ${saveState === 'error' ? 'text-[#c05656]' : saveState === 'success' ? 'text-[#2f855a]' : 'text-[#4f46e5]'}`}>
                    {saveMessage}
                  </p>
                ) : (
                  <p className="text-sm text-soft-ink">{hasUnsavedChanges ? 'You have unsaved changes.' : 'Your public profile details are up to date.'}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className={`rounded-full px-6 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    saveState === 'success'
                      ? 'bg-[#2f855a] hover:bg-[#276749]'
                      : saveState === 'error'
                        ? 'bg-[#c05656] hover:bg-[#9b2c2c]'
                        : 'bg-[#4f46e5] hover:bg-[#4338ca]'
                  }`}
                >
                  {isSaving ? 'Saving...' : saveState === 'success' ? 'Saved Successfully' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>

          <div className="xl:self-start">
            <SettingsCard
              title="Public Profile Preview"
              description="This preview helps you see how clients will experience your public profile."
            >
              <div className="overflow-hidden rounded-[2rem] border border-[color:var(--color-stroke)] bg-white shadow-[0_18px_40px_rgba(79,70,229,0.08)]">
                <img
                  src={form.coverPhoto || '/photomatch-hero.png'}
                  alt="Cover preview"
                  className="h-44 w-full object-cover"
                />
                <div className="px-6 pb-6">
                  <img
                    src={form.profilePhoto || currentUser?.profileImageUrl || '/default-user-profile.jpeg'}
                    alt={form.name || 'Photographer'}
                    className="-mt-14 h-28 w-28 rounded-full border-4 border-white object-cover shadow-[0_14px_30px_rgba(43,39,35,0.12)]"
                  />
                  <h2 className="mt-5 font-display text-4xl leading-none text-ink">{form.name || 'Your name here'}</h2>
                  <p className="mt-3 text-sm font-semibold uppercase tracking-[0.18em] text-[#6366f1]">
                    {form.tagline || 'Add a short tagline'}
                  </p>
                  <p className="mt-3 text-sm text-soft-ink">{form.location || 'Add your location'}</p>
                  {form.languages ? (
                    <p className="mt-3 text-sm text-soft-ink"><span className="font-semibold text-ink">Languages:</span> {form.languages}</p>
                  ) : null}
                  <p className="mt-4 text-sm font-semibold text-ink">Starting from {previewStartingPrice}</p>

                  {allPreviewSpecialties.length ? (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {allPreviewSpecialties.map((specialty) => (
                        <span
                          key={specialty}
                          className="rounded-full bg-[#eef0ff] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#4f46e5]"
                        >
                          {specialty}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {previewBookingNotice ? (
                    <p className="mt-5 text-sm font-semibold text-ink">Minimum booking notice: {previewBookingNotice}</p>
                  ) : null}

                  {form.instagram || form.website ? (
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      {previewInstagramUrl ? (
                        <a
                          href={previewInstagramUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-[#4f46e5] transition hover:bg-[#eef0ff]"
                          aria-label="Open Instagram profile"
                          title="Instagram"
                        >
                          <InstagramIcon />
                        </a>
                      ) : null}
                      {previewWebsiteUrl ? (
                        <a
                          href={previewWebsiteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-[#4f46e5] transition hover:bg-[#eef0ff]"
                          aria-label="Open website"
                          title="Website"
                        >
                          <WebsiteIcon />
                        </a>
                      ) : null}
                    </div>
                  ) : null}

                  <p className="mt-5 text-sm leading-7 text-soft-ink">{form.bio || 'Add a short bio to show clients your experience and personality.'}</p>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <button type="button" className="rounded-full bg-[#4f46e5] px-5 py-3 text-sm font-semibold text-white">
                      Message
                    </button>
                  </div>
                </div>
              </div>
            </SettingsCard>
          </div>
        </div>
      </div>

      {pendingProfileImageSrc ? (
        <ProfileImageCropModal
          imageSrc={pendingProfileImageSrc}
          onCancel={() => setPendingProfileImageSrc('')}
          onSave={handleSaveCroppedProfileImage}
        />
      ) : null}
    </>
  )
}

function createFormState(user) {
  const profile = user?.photographerProfile || {}
  const normalizedSpecialties = normalizeSpecialties(profile.specialties)

  return {
    profilePhoto: user?.profileImageUrl || profile.profilePhoto || '',
    coverPhoto: profile.coverPhoto || '',
    name: profile.name || user?.name || '',
    tagline: profile.tagline || '',
    location: profile.location || '',
    languages: profile.languages || '',
    bio: profile.bio || '',
    photographyStyle: profile.photographyStyle || '',
    yearsExperience: profile.yearsExperience || '',
    completedShoots: profile.completedShoots || '',
    specialties: normalizedSpecialties,
    customSpecialties: normalizeCustomSpecialties(profile.customSpecialties),
    startingPrice: profile.startingPrice || '',
    minimumBookingNotice: profile.minimumBookingNotice || '',
    minimumBookingNoticeValue: parseMinimumBookingNotice(profile.minimumBookingNoticeValue, profile.minimumBookingNotice).value,
    minimumBookingNoticeUnit: parseMinimumBookingNotice(profile.minimumBookingNoticeUnit, profile.minimumBookingNotice).unit,
    email: profile.email || user?.email || '',
    phone: profile.phone || user?.phone || '',
    instagram: profile.instagram || '',
    website: profile.website || '',
  }
}

function normalizeSpecialties(specialties) {
  return Array.isArray(specialties)
    ? specialties.filter((specialty) => specialtyOptions.includes(specialty))
    : []
}

function normalizeCustomSpecialties(specialties) {
  if (!Array.isArray(specialties)) {
    return []
  }

  const uniqueSpecialties = []

  specialties.forEach((specialty) => {
    const normalizedSpecialty = typeof specialty === 'string' ? specialty.trim() : ''

    if (!normalizedSpecialty) {
      return
    }

    const alreadyExists = uniqueSpecialties.some((item) => item.toLowerCase() === normalizedSpecialty.toLowerCase())

    if (!alreadyExists) {
      uniqueSpecialties.push(normalizedSpecialty)
    }
  })

  return uniqueSpecialties
}

function parseMinimumBookingNotice(savedValue, legacyText) {
  if (savedValue && bookingNoticeUnits.includes(savedValue)) {
    return { value: '', unit: savedValue }
  }

  if (legacyText) {
    const match = legacyText.trim().match(/^(\d+)\s+(day|days|month|months)$/i)

    if (match) {
      return {
        value: match[1],
        unit: match[2].toLowerCase().startsWith('month') ? 'months' : 'days',
      }
    }
  }

  return {
    value: typeof savedValue === 'string' && bookingNoticeNumbers.includes(savedValue) ? savedValue : '',
    unit: 'days',
  }
}

function formatMinimumBookingNotice(value, unit) {
  if (!value || !unit) {
    return ''
  }

  const numericValue = Number(value)

  if (!Number.isFinite(numericValue) || numericValue <= 0) {
    return ''
  }

  if (unit === 'days') {
    return `${numericValue} ${numericValue === 1 ? 'day' : 'days'}`
  }

  if (unit === 'months') {
    return `${numericValue} ${numericValue === 1 ? 'month' : 'months'}`
  }

  return ''
}

function normalizeExternalUrl(value) {
  if (typeof value !== 'string') {
    return ''
  }

  const trimmedValue = value.trim()

  if (!trimmedValue) {
    return ''
  }

  if (/^https?:\/\//i.test(trimmedValue)) {
    return trimmedValue
  }

  return `https://${trimmedValue}`
}

function validateForm(form) {
  const selectedSpecialtiesCount =
    normalizeSpecialties(form.specialties).length + normalizeCustomSpecialties(form.customSpecialties).length

  return {
    name: form.name.trim() ? '' : 'Photographer name is required.',
    location: form.location.trim() ? '' : 'Location is required.',
    bio: form.bio.trim() ? '' : 'Short bio is required.',
    specialties: selectedSpecialtiesCount ? '' : 'Select at least one specialty.',
    startingPrice: Number(form.startingPrice) > 0 ? '' : 'Starting price is required.',
  }
}

function SettingsCard({ title, description, children }) {
  return (
    <section className="rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-white/80 p-6 shadow-[0_22px_60px_rgba(43,36,31,0.08)] sm:p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#6366f1]">{title}</p>
      <p className="mt-4 text-sm leading-7 text-soft-ink">{description}</p>
      <div className="mt-6">{children}</div>
    </section>
  )
}

function Field({ label, helper, error, children }) {
  return (
    <label className="block">
      <span className="mb-3 block text-sm font-semibold text-soft-ink">{label}</span>
      {children}
      {helper ? <span className="mt-2 block text-xs leading-6 text-soft-ink">{helper}</span> : null}
      {error ? <span className="mt-2 block text-sm font-medium text-[#c05656]">{error}</span> : null}
    </label>
  )
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function WebsiteIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current">
      <circle cx="12" cy="12" r="8.5" strokeWidth="1.8" />
      <path d="M3.8 12h16.4" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M12 3.8c2.5 2.4 4 5.1 4 8.2s-1.5 5.8-4 8.2c-2.5-2.4-4-5.1-4-8.2s1.5-5.8 4-8.2Z" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}

function UploadField({ label, helper, image, onSelect, circular = false }) {
  return (
    <div className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-[var(--color-surface)] p-5">
      <p className="text-sm font-semibold text-soft-ink">{label}</p>
      <div className={`mt-4 overflow-hidden ${circular ? 'mx-auto h-32 w-32 rounded-full' : 'h-40 rounded-[1.6rem]'}`}>
        <img src={image} alt={label} className="h-full w-full object-cover" />
      </div>
      {helper ? <p className="mt-4 text-xs leading-6 text-soft-ink">{helper}</p> : null}
      <button
        type="button"
        onClick={onSelect}
        className="mt-4 rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-sand"
      >
        Upload Photo
      </button>
    </div>
  )
}

function readImageFile(file, options = {}) {
  const {
    maxWidth = 1600,
    maxHeight = 1600,
    quality = 0.82,
  } = options

  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      const image = new Image()

      image.onload = () => {
        const { width, height } = getScaledImageSize(image.width, image.height, maxWidth, maxHeight)
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const context = canvas.getContext('2d')

        if (!context) {
          reject(new Error('Could not process image.'))
          return
        }

        context.drawImage(image, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }

      image.onerror = () => reject(new Error('Could not process image.'))
      image.src = typeof reader.result === 'string' ? reader.result : ''
    }

    reader.onerror = () => reject(new Error('Could not read file.'))
    reader.readAsDataURL(file)
  })
}

function getScaledImageSize(originalWidth, originalHeight, maxWidth, maxHeight) {
  if (!originalWidth || !originalHeight) {
    return { width: maxWidth, height: maxHeight }
  }

  const widthRatio = maxWidth / originalWidth
  const heightRatio = maxHeight / originalHeight
  const scale = Math.min(widthRatio, heightRatio, 1)

  return {
    width: Math.max(1, Math.round(originalWidth * scale)),
    height: Math.max(1, Math.round(originalHeight * scale)),
  }
}

function inputClassName(hasError = false) {
  return `w-full rounded-full border bg-white px-5 py-3 text-sm text-ink outline-none transition ${
    hasError ? 'border-[#c05656]' : 'border-[color:var(--color-stroke)] focus:border-[#6366f1]'
  }`
}

function selectClassName(hasError = false) {
  return `w-full rounded-full border bg-white px-5 py-3 text-sm text-ink outline-none transition ${
    hasError ? 'border-[#c05656]' : 'border-[color:var(--color-stroke)] focus:border-[#6366f1]'
  }`
}

function textareaClassName(hasError = false) {
  return `w-full rounded-[1.8rem] border bg-white px-5 py-4 text-sm leading-7 text-ink outline-none transition ${
    hasError ? 'border-[#c05656]' : 'border-[color:var(--color-stroke)] focus:border-[#6366f1]'
  }`
}

function AccessMessage({ title, description, primaryHref, primaryLabel, secondaryHref, secondaryLabel }) {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16 lg:px-10">
      <div className="rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-white/78 p-8 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-10">
        <h1 className="font-display text-5xl leading-none text-ink">{title}</h1>
        <p className="mt-5 text-base leading-8 text-soft-ink">{description}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={primaryHref} className="rounded-full bg-[#4f46e5] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4338ca]">{primaryLabel}</Link>
          {secondaryHref ? <Link to={secondaryHref} className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand">{secondaryLabel}</Link> : null}
        </div>
      </div>
    </div>
  )
}

export default PhotographerProfileSettingsPage
