import { useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  CircleMarker,
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIconDefault from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'
import { getMarketplacePhotographers } from '../lib/photographerDirectory'
import usePageTitle from '../hooks/usePageTitle'

const mapMarkerIcon = new L.Icon({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIconDefault,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
})

const questionSteps = [
  {
    id: 'photographyType',
    title: 'What type of photography do you need?',
    options: [
      'Wedding',
      'Graduation',
      'Birthday',
      'Corporate Event',
      'Portrait',
      'Product',
      'Food',
      'Family',
      'Real Estate',
      'Other',
    ],
  },
  {
    id: 'location',
    title: 'Where will the shoot take place?',
  },
  {
    id: 'schedule',
    title: 'When do you need the photographer?',
  },
  {
    id: 'budget',
    title: 'What is your budget?',
    options: [
      'Below $100',
      '$100 - $300',
      '$300 - $600',
      '$600 - $1000',
      'Above $1000',
      'Not sure yet',
    ],
  },
  {
    id: 'style',
    title: 'What photography style do you prefer?',
    options: [
      'Natural',
      'Candid',
      'Cinematic',
      'Luxury',
      'Minimalist',
      'Colorful',
      'Professional',
      'Moody',
      'Not sure',
    ],
  },
  {
    id: 'deliverables',
    title: 'What deliverables do you need?',
    options: [
      'Edited photos',
      'Raw photos',
      'Same-day preview',
      'Photo album',
      'Short video',
      'Social media-ready photos',
      'Not sure',
    ],
  },
  {
    id: 'remarks',
    title: 'Tell the photographers more about your shoot',
  },
]

const loadingMessages = [
  'Checking photographer availability...',
  'Comparing your budget with photographer rates...',
  'Matching your preferred photography style...',
  'Finding photographers near your location...',
  'Ranking the top 3 best matches...',
]

const durationOptions = ['1 hour', '2 hours', '3 hours', '4 hours', '6 hours', '8 hours', 'Full day']
const startTimeOptions = buildStartTimeOptions()
const defaultMapCenter = [1.3521, 103.8198]

const initialAnswers = {
  photographyType: '',
  locationQuery: '',
  locationText: '',
  locationCoords: null,
  shootDate: '',
  startTime: '12:30',
  duration: '2 hours',
  isFlexible: false,
  budget: '',
  style: '',
  deliverables: [],
  remarks: '',
}

const creatorDetails = {
  'creator-001': {
    specialty: 'Wedding and portrait coverage',
    availabilityDays: ['weekdays', 'weekends'],
    timeSlots: ['afternoon', 'evening'],
    deliverables: ['Edited photos', 'Raw photos', 'Photo album', 'Social media-ready photos'],
  },
  'creator-002': {
    specialty: 'Wedding films and destination coverage',
    availabilityDays: ['weekdays', 'weekends'],
    timeSlots: ['morning', 'afternoon', 'evening'],
    deliverables: ['Short video', 'Same-day preview', 'Edited photos'],
  },
  'creator-003': {
    specialty: 'Family milestones with photo and video',
    availabilityDays: ['weekdays', 'weekends'],
    timeSlots: ['morning', 'afternoon'],
    deliverables: ['Edited photos', 'Raw photos', 'Short video', 'Photo album'],
  },
  'creator-004': {
    specialty: 'Corporate and commercial assignments',
    availabilityDays: ['weekdays'],
    timeSlots: ['morning', 'afternoon'],
    deliverables: ['Edited photos', 'Raw photos', 'Same-day preview', 'Social media-ready photos'],
  },
  'creator-005': {
    specialty: 'Family portraits and personal branding',
    availabilityDays: ['weekdays', 'weekends'],
    timeSlots: ['morning', 'afternoon'],
    deliverables: ['Edited photos', 'Raw photos', 'Photo album', 'Social media-ready photos'],
  },
  'creator-006': {
    specialty: 'Destination weddings and premium travel campaigns',
    availabilityDays: ['weekdays', 'weekends'],
    timeSlots: ['afternoon', 'evening'],
    deliverables: ['Edited photos', 'Short video', 'Same-day preview', 'Photo album'],
  },
  'creator-007': {
    specialty: 'Performances, celebrations, and event films',
    availabilityDays: ['weekdays', 'weekends'],
    timeSlots: ['afternoon', 'evening'],
    deliverables: ['Short video', 'Edited photos', 'Same-day preview', 'Social media-ready photos'],
  },
  'creator-008': {
    specialty: 'Corporate events and sports action coverage',
    availabilityDays: ['weekdays', 'weekends'],
    timeSlots: ['morning', 'afternoon'],
    deliverables: ['Edited photos', 'Raw photos', 'Same-day preview', 'Social media-ready photos'],
  },
  'creator-009': {
    specialty: 'Lifestyle, hospitality, and brand storytelling',
    availabilityDays: ['weekdays', 'weekends'],
    timeSlots: ['morning', 'afternoon', 'evening'],
    deliverables: ['Edited photos', 'Short video', 'Social media-ready photos', 'Raw photos'],
  },
}

function BookingPage() {
  usePageTitle('Smart Match | PhotoMatch')
  const navigate = useNavigate()
  const {
    currentUser,
    users,
    publicPhotographerProfiles,
    openAuthPrompt,
    switchRole,
    addSmartMatchRequest,
    addPostedJobRequest,
    toggleShortlist: toggleUserShortlist,
  } = useAuth()
  const creators = useMemo(
    () => getMarketplacePhotographers(users, publicPhotographerProfiles),
    [publicPhotographerProfiles, users],
  )

  const [stepIndex, setStepIndex] = useState(0)
  const [answers, setAnswers] = useState(initialAnswers)
  const [phase, setPhase] = useState('questions')
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0)
  const [matches, setMatches] = useState([])
  const [shortlistedIds, setShortlistedIds] = useState([])
  const [locationError, setLocationError] = useState('')
  const [isFindingLocation, setIsFindingLocation] = useState(false)
  const [isSearchingLocation, setIsSearchingLocation] = useState(false)
  const [locationSuggestions, setLocationSuggestions] = useState([])

  const currentStep = questionSteps[stepIndex]
  const isClient = currentUser?.role === 'client'
  const canGoNext = getCanGoNext(currentStep.id, answers)
  const results = useMemo(() => buildMatches(answers, creators), [answers, creators])

  useEffect(() => {
    if (phase !== 'loading') {
      return undefined
    }

    setLoadingMessageIndex(0)

    const messageTimer = window.setInterval(() => {
      setLoadingMessageIndex((current) => (current + 1) % loadingMessages.length)
    }, 1200)

    const resultTimer = window.setTimeout(() => {
      setMatches(results)
      if (currentUser?.role === 'client') {
        addSmartMatchRequest({
          answers,
          matchedCreatorIds: results.map((item) => item.id),
        })
      }
      setPhase('results')
    }, 5200)

    return () => {
      window.clearInterval(messageTimer)
      window.clearTimeout(resultTimer)
    }
  }, [addSmartMatchRequest, answers, currentUser, phase, results])

  useEffect(() => {
    setShortlistedIds(currentUser?.shortlistedCreatorIds || [])
  }, [currentUser])

  function updateAnswer(name, value) {
    setAnswers((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function toggleDeliverable(option) {
    setAnswers((current) => {
      const nextValues = current.deliverables.includes(option)
        ? current.deliverables.filter((item) => item !== option)
        : option === 'Not sure'
          ? ['Not sure']
          : [...current.deliverables.filter((item) => item !== 'Not sure'), option]

      return {
        ...current,
        deliverables: nextValues,
      }
    })
  }

  function handleNext() {
    if (!canGoNext) {
      return
    }

    setStepIndex((current) => Math.min(current + 1, questionSteps.length - 1))
  }

  function handleBack() {
    setStepIndex((current) => Math.max(current - 1, 0))
  }

  function handleFindMatches() {
    if (!currentUser) {
      openAuthPrompt({ redirectTo: '/book' })
      return
    }

    if (currentUser.role !== 'client' || !canGoNext) {
      return
    }

    setPhase('loading')
  }

  async function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setLocationError('Current location is not supported on this device.')
      return
    }

    setLocationError('')
    setIsFindingLocation(true)

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const label = await reverseGeocode(coords.latitude, coords.longitude)

          setAnswers((current) => ({
            ...current,
            locationQuery: label,
            locationText: label,
            locationCoords: {
              lat: coords.latitude,
              lng: coords.longitude,
            },
          }))
          setLocationSuggestions([])
        } catch {
          setAnswers((current) => ({
            ...current,
            locationQuery: 'Current location',
            locationText: 'Current location',
            locationCoords: {
              lat: coords.latitude,
              lng: coords.longitude,
            },
          }))
        } finally {
          setIsFindingLocation(false)
        }
      },
      () => {
        setLocationError('We could not access your current location. You can search and pick a place on the map instead.')
        setIsFindingLocation(false)
      },
    )
  }

  async function handleLocationSearch() {
    const query = answers.locationQuery.trim()

    if (!query) {
      setLocationError('Please type a location before searching the map.')
      return
    }

    setLocationError('')
    setIsSearchingLocation(true)

    try {
      const suggestions = await searchLocations(query)
      setLocationSuggestions(suggestions)

      if (!suggestions.length) {
        setLocationError('No verified places were found for that search. Try a nearby area or landmark.')
      }
    } catch {
      setLocationError('We could not verify that location right now. Please try again in a moment.')
    } finally {
      setIsSearchingLocation(false)
    }
  }

  function handleSelectSuggestion(suggestion) {
    setAnswers((current) => ({
      ...current,
      locationQuery: suggestion.label,
      locationText: suggestion.label,
      locationCoords: {
        lat: suggestion.lat,
        lng: suggestion.lng,
      },
    }))
    setLocationSuggestions([])
    setLocationError('')
  }

  async function handleMapLocationPick(lat, lng) {
    try {
      const label = await reverseGeocode(lat, lng)

      setAnswers((current) => ({
        ...current,
        locationQuery: label,
        locationText: label,
        locationCoords: { lat, lng },
      }))
      setLocationError('')
    } catch {
      setAnswers((current) => ({
        ...current,
        locationText: `Pinned location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
        locationCoords: { lat, lng },
      }))
      setLocationError('The pin was added, but the address could not be verified. You can still use this approximate location.')
    }
  }

  function handleRestart() {
    setPhase('questions')
    setStepIndex(0)
    setMatches([])
  }

  async function handlePostMyRequest() {
    if (!currentUser || currentUser.role !== 'client') {
      openAuthPrompt({
        title: 'Create an account to post a request',
        description:
          'Create a client account to post your Smart Match request on Listings and receive replies from photographers.',
        redirectTo: '/book',
      })
      return
    }

    const result = await addPostedJobRequest(answers)

    if (result?.job?.id) {
      navigate('/photography-jobs', {
        state: {
          postedJobId: result.job.id,
          postedJobTitle: result.job.title,
        },
      })
    }
  }

  function getMatchPhotographerImage(match) {
    const linkedUser = users.find(
      (user) => user.role === 'photographer' && (user.linkedCreatorId === match.id || user.name === match.name),
    )
    const linkedPortfolioImage = linkedUser?.portfolioCollections
      ?.flatMap((collection) => collection?.photos || [])
      ?.map((photo) => photo?.url || photo?.previewUrl || photo?.src)
      ?.find(Boolean)

    return (
      linkedPortfolioImage ||
      match.portfolioSamples?.[0] ||
      match.coverPhoto ||
      linkedUser?.profileImageUrl ||
      match.imageUrl
    )
  }

  function toggleShortlist(creatorId) {
    if (!currentUser || currentUser.role !== 'client') {
      openAuthPrompt({ redirectTo: '/book' })
      return
    }

    const updatedUser = toggleUserShortlist(creatorId)
    setShortlistedIds(updatedUser?.shortlistedCreatorIds || [])
  }

  function handleMessageMatch(match) {
    if (!currentUser || currentUser.role !== 'client') {
      openAuthPrompt({
        title: 'Create an account to message photographers',
        description:
          'Sign up to message photographers, save your favourites, and manage your conversations in one place.',
        redirectTo: '/book',
      })
      return
    }

    navigate('/messages', {
      state: {
        composer: {
          photographerId: match.id,
          photographerUserId: match.userId || match.id,
          photographerName: match.name,
          photographerImageUrl: getMatchPhotographerImage(match),
          shootType: answers.photographyType,
          location: answers.locationText,
          date: answers.shootDate,
          time: answers.isFlexible ? 'Flexible' : formatStartTimeLabel(answers.startTime),
          budget: answers.budget,
          estimatedDuration: answers.duration,
          deliverables: answers.deliverables.join(', '),
          message: `Hi ${match.name}, I found your profile through Smart Match and would like to learn more about your availability for my shoot.`,
          extraRemarks: answers.remarks,
        },
      },
    })
  }

  if (currentUser?.role === 'photographer') {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16 lg:px-10">
        <div className="rounded-[2.5rem] border border-[color:var(--color-stroke)] bg-white/80 p-10 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
          <p className="text-sm font-semibold uppercase tracking-[0.36em] text-gold">Client-only flow</p>
          <h1 className="mt-6 font-display text-6xl leading-none text-ink">Smart Match is designed for clients looking for photographers.</h1>
          <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
            <Link to="/photographer-dashboard" className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]">
              Go to Photographer Dashboard
            </Link>
            <button type="button" onClick={() => switchRole('client')} className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand">
              Switch to Client Mode
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 lg:px-10">
      <section className="max-w-4xl">
        <p className="text-sm font-semibold uppercase tracking-[0.36em] text-gold">Smart Match</p>
        <h1 className="mt-5 font-display text-6xl leading-none text-ink sm:text-7xl">
          Find Your Best Photographer Match
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-soft-ink">
          Answer a few quick questions and Photomatch will recommend the top 3 photographers best
          suited for your shoot.
        </p>
      </section>

      {phase === 'questions' ? (
        <section className="mt-10 rounded-[2.6rem] border border-[color:var(--color-stroke)] bg-white/78 p-6 shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-8 lg:p-10">
          <div className="flex flex-col gap-5 border-b border-[color:var(--color-stroke)] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.26em] text-gold">
                Question {stepIndex + 1} of {questionSteps.length}
              </p>
              <h2 className="mt-4 font-display text-5xl leading-none text-ink sm:text-6xl">
                {currentStep.title}
              </h2>
            </div>

            <div className="flex gap-2 self-start sm:self-auto">
              {questionSteps.map((step, index) => (
                <span
                  key={step.id}
                  className={`h-2.5 w-12 rounded-full ${
                    index <= stepIndex ? 'bg-olive' : 'bg-[#e7ddd0]'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="mt-8 min-h-[24rem]">
            <QuestionContent
              stepId={currentStep.id}
              answers={answers}
              locationError={locationError}
              isFindingLocation={isFindingLocation}
              isSearchingLocation={isSearchingLocation}
              locationSuggestions={locationSuggestions}
              onSelectOption={updateAnswer}
              onTextChange={updateAnswer}
              onToggleDeliverable={toggleDeliverable}
              onUseCurrentLocation={handleUseCurrentLocation}
              onSearchLocation={handleLocationSearch}
              onSelectSuggestion={handleSelectSuggestion}
              onPickMapLocation={handleMapLocationPick}
            />
          </div>

          <div className="mt-10 flex items-center justify-between gap-4 border-t border-[color:var(--color-stroke)] pt-6">
            <div>
              {stepIndex > 0 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
                >
                  Back
                </button>
              ) : (
                <span />
              )}
            </div>

            {stepIndex < questionSteps.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                disabled={!canGoNext}
                className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFindMatches}
                disabled={!canGoNext}
                className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Find My Top 3 Matches
              </button>
            )}
          </div>
        </section>
      ) : null}

      {phase === 'loading' ? (
        <section className="mt-10 rounded-[2.6rem] border border-[color:var(--color-stroke)] bg-white/80 p-8 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-12">
          <div className="mx-auto h-18 w-18 animate-spin rounded-full border-4 border-[#eadfce] border-t-olive" />
          <h2 className="mt-8 font-display text-5xl text-ink sm:text-6xl">
            Finding your best photographer matches...
          </h2>
          <p className="mx-auto mt-5 max-w-3xl text-base leading-8 text-soft-ink sm:text-lg">
            Photomatch is calculating the best photographers based on your shoot type, location,
            date, time, budget, style, and deliverables.
          </p>

          <div className="mx-auto mt-10 max-w-2xl rounded-[2rem] border border-[color:var(--color-stroke)] bg-sand/65 p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">Live matching</p>
            <p className="mt-4 text-xl font-semibold text-ink">{loadingMessages[loadingMessageIndex]}</p>
          </div>
        </section>
      ) : null}

      {phase === 'results' ? (
        <section className="mt-10">
          <div className="flex flex-col gap-5 rounded-[2.6rem] border border-[color:var(--color-stroke)] bg-white/78 p-6 shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:flex-row sm:items-end sm:justify-between sm:p-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">Top 3 matches</p>
              <h2 className="mt-4 font-display text-5xl leading-none text-ink sm:text-6xl">
                Your best photographer matches are ready.
              </h2>
              <p className="mt-4 max-w-3xl text-base leading-8 text-soft-ink">
                These photographers are ranked using your shoot type, location, date, time, budget,
                style, and deliverables. Your extra remarks were saved only as side notes and did
                not affect the score.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handlePostMyRequest}
                className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
              >
                Post my request
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
              >
                Edit Answers
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {matches.map((match) => (
              <article
                key={match.id}
                className="overflow-hidden rounded-[2.2rem] border border-[color:var(--color-stroke)] bg-white/82 shadow-[0_20px_60px_rgba(73,56,37,0.08)]"
              >
                <div className="relative">
                  <img
                    src={getMatchPhotographerImage(match)}
                    alt={match.name}
                    className="h-72 w-full object-cover sm:h-80"
                  />
                </div>

                <div className="p-6 sm:p-7">
                  <h3 className="font-display text-4xl leading-none text-ink">{match.name}</h3>
                  <p className="mt-3 text-sm font-semibold uppercase tracking-[0.18em] text-gold">
                    {match.specialty}
                  </p>
                  <p className="mt-3 text-sm text-soft-ink sm:text-base">{match.locationDistanceLabel}</p>

                  <div className="mt-6 grid gap-3 rounded-[1.7rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] p-4 text-sm text-soft-ink">
                    <ResultRow label="Estimated price range" value={match.estimatedPriceRange} />
                    <ResultRow label="Availability" value={match.availabilityLabel} />
                    <ResultRow label="Rating" value={`${match.rating.toFixed(1)} / 5`} />
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {match.eventCategories.slice(0, 2).map((category) => (
                      <span
                        key={category}
                        className="rounded-full border border-[color:var(--color-stroke)] bg-white px-3 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-soft-ink"
                      >
                        {category}
                      </span>
                    ))}
                    {match.styles.slice(0, 2).map((style) => (
                      <span
                        key={style}
                        className="rounded-full bg-sand px-3 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-ink"
                      >
                        {style}
                      </span>
                    ))}
                  </div>

                  <div className="mt-7 grid grid-cols-2 gap-3">
                    <Link
                      to={`/photographers/${match.id}`}
                      className="flex min-h-12 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-3 text-center text-sm font-semibold text-ink transition hover:bg-sand"
                    >
                      View Profile
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleMessageMatch(match)}
                      className="flex min-h-12 items-center justify-center rounded-full bg-olive px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#46523f]"
                    >
                      Message
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleShortlist(match.id)}
                      className={`col-span-2 flex min-h-12 items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition ${
                        shortlistedIds.includes(match.id)
                          ? 'bg-[#2b241f] text-white'
                          : 'border border-[color:var(--color-stroke)] bg-white text-ink hover:bg-sand'
                      }`}
                    >
                      {shortlistedIds.includes(match.id) ? 'Saved' : 'Save'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}

function QuestionContent({
  stepId,
  answers,
  locationError,
  isFindingLocation,
  isSearchingLocation,
  locationSuggestions,
  onSelectOption,
  onTextChange,
  onToggleDeliverable,
  onUseCurrentLocation,
  onSearchLocation,
  onSelectSuggestion,
  onPickMapLocation,
}) {
  if (stepId === 'photographyType') {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {questionSteps[0].options.map((option) => (
          <OptionCard
            key={option}
            label={option}
            selected={answers.photographyType === option}
            onClick={() => onSelectOption('photographyType', option)}
          />
        ))}
      </div>
    )
  }

  if (stepId === 'location') {
    return (
      <div className="space-y-5">
        <div className="grid gap-4 lg:grid-cols-[1.2fr_auto_auto] lg:items-end">
          <label className="block lg:col-span-1">
            <span className="mb-2 block text-sm font-semibold text-soft-ink">Search location or address</span>
            <input
              type="text"
              value={answers.locationQuery}
              onChange={(event) => onTextChange('locationQuery', event.target.value)}
              placeholder="Example: Orchard Road, Singapore"
              className={inputClassName}
            />
          </label>

          <button
            type="button"
            onClick={onSearchLocation}
            className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
          >
            {isSearchingLocation ? 'Searching...' : 'Search on map'}
          </button>

          <button
            type="button"
            onClick={onUseCurrentLocation}
            className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
          >
            {isFindingLocation ? 'Finding location...' : 'Use my current location'}
          </button>
        </div>

        <p className="text-sm leading-7 text-soft-ink">
          Pick a verified place from the search results or tap the map to place a pin. Smart Match
          will use the selected map location instead of free-form text.
        </p>

        {locationSuggestions.length > 0 ? (
          <div className="grid gap-3">
            {locationSuggestions.map((suggestion) => (
              <button
                key={`${suggestion.lat}-${suggestion.lng}`}
                type="button"
                onClick={() => onSelectSuggestion(suggestion)}
                className="rounded-[1.4rem] border border-[color:var(--color-stroke)] bg-white px-4 py-4 text-left transition hover:bg-sand"
              >
                <p className="text-sm font-semibold text-ink">{suggestion.primary}</p>
                <p className="mt-1 text-sm text-soft-ink">{suggestion.label}</p>
              </button>
            ))}
          </div>
        ) : null}

        <div className="overflow-hidden rounded-[2rem] border border-[color:var(--color-stroke)] bg-white shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
          <div className="h-[22rem] sm:h-[26rem]">
            <LocationPickerMap
              selectedCoords={answers.locationCoords}
              onPickLocation={onPickMapLocation}
            />
          </div>
        </div>

        <div className="rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-sand/60 px-4 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Selected location</p>
          <p className="mt-2 text-sm leading-7 text-ink">
            {answers.locationText || 'No verified location selected yet.'}
          </p>
        </div>

        {locationError ? (
          <p className="rounded-2xl border border-[#d7b2a2] bg-[#fff0eb] px-4 py-3 text-sm text-[#8a4d36]">
            {locationError}
          </p>
        ) : null}
      </div>
    )
  }

  if (stepId === 'schedule') {
    return (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <FormField label="Date">
          <input
            type="date"
            value={answers.shootDate}
            onChange={(event) => onTextChange('shootDate', event.target.value)}
            className={inputClassName}
            disabled={answers.isFlexible}
          />
        </FormField>

        <FormField label="Start time">
          <select
            value={answers.startTime}
            onChange={(event) => onTextChange('startTime', event.target.value)}
            className={inputClassName}
            disabled={answers.isFlexible}
          >
            {startTimeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Estimated duration">
          <select
            value={answers.duration}
            onChange={(event) => onTextChange('duration', event.target.value)}
            className={inputClassName}
            disabled={answers.isFlexible}
          >
            {durationOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </FormField>

        <label className="flex items-center gap-3 rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-sand/60 px-4 py-4 sm:col-span-2 xl:col-span-3">
          <input
            type="checkbox"
            checked={answers.isFlexible}
            onChange={(event) => onTextChange('isFlexible', event.target.checked)}
            className="h-4 w-4 accent-[#54624d]"
          />
          <span className="text-sm font-semibold text-ink">My date/time is flexible</span>
        </label>
      </div>
    )
  }

  if (stepId === 'budget') {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {questionSteps[3].options.map((option) => (
          <OptionCard
            key={option}
            label={option}
            selected={answers.budget === option}
            onClick={() => onSelectOption('budget', option)}
          />
        ))}
      </div>
    )
  }

  if (stepId === 'style') {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {questionSteps[4].options.map((option) => (
          <OptionCard
            key={option}
            label={option}
            selected={answers.style === option}
            onClick={() => onSelectOption('style', option)}
          />
        ))}
      </div>
    )
  }

  if (stepId === 'deliverables') {
    return (
      <div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {questionSteps[5].options.map((option) => (
            <OptionCard
              key={option}
              label={option}
              selected={answers.deliverables.includes(option)}
              onClick={() => onToggleDeliverable(option)}
              multiSelect
            />
          ))}
        </div>
        <p className="mt-5 text-sm leading-7 text-soft-ink">
          Choose one or more deliverables. If you are still deciding, you can select <span className="font-semibold text-ink">Not sure</span>.
        </p>
      </div>
    )
  }

  return (
    <div>
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-soft-ink">Description</span>
        <textarea
          value={answers.remarks}
          onChange={(event) => onTextChange('remarks', event.target.value)}
          placeholder="Example: Please arrive 15 minutes early, the shoot is outdoors, we have 20 guests, or I prefer more candid photos."
          className={`${inputClassName} min-h-56 resize-y rounded-none px-5 py-4`}
        />
      </label>

      <p className="mt-4 text-sm leading-7 text-soft-ink">
        This will not affect your match score. It will only be shared as additional information for
        the photographer.
      </p>
    </div>
  )
}

function LocationPickerMap({ selectedCoords, onPickLocation }) {
  const center = selectedCoords ? [selectedCoords.lat, selectedCoords.lng] : defaultMapCenter

  return (
    <MapContainer center={center} zoom={selectedCoords ? 13 : 10} scrollWheelZoom className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapViewport selectedCoords={selectedCoords} />
      <MapClickHandler onPickLocation={onPickLocation} />
      {selectedCoords ? (
        <>
          <Marker position={[selectedCoords.lat, selectedCoords.lng]} icon={mapMarkerIcon} />
          <CircleMarker
            center={[selectedCoords.lat, selectedCoords.lng]}
            radius={26}
            pathOptions={{ color: '#54624d', fillColor: '#54624d', fillOpacity: 0.12 }}
          />
        </>
      ) : null}
    </MapContainer>
  )
}

function MapClickHandler({ onPickLocation }) {
  useMapEvents({
    click(event) {
      onPickLocation(event.latlng.lat, event.latlng.lng)
    },
  })

  return null
}

function MapViewport({ selectedCoords }) {
  const map = useMap()

  useEffect(() => {
    map.invalidateSize()
  }, [map])

  useEffect(() => {
    if (!selectedCoords) {
      return
    }

    map.flyTo([selectedCoords.lat, selectedCoords.lng], 13, {
      duration: 0.8,
    })
  }, [map, selectedCoords])

  return null
}

function OptionCard({ label, selected, onClick, multiSelect = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-[1.8rem] border px-5 py-5 text-left transition ${
        selected
          ? 'border-[#54624d] bg-[#54624d] text-white shadow-[0_20px_40px_rgba(84,98,77,0.24)]'
          : 'border-[color:var(--color-stroke)] bg-white hover:-translate-y-0.5 hover:bg-sand'
      }`}
    >
      <p className={`text-xs font-semibold uppercase tracking-[0.22em] ${selected ? 'text-[#ede5d8]' : 'text-gold'}`}>
        {multiSelect ? 'Select if needed' : 'Choose one'}
      </p>
      <p className="mt-3 text-xl font-semibold leading-8">{label}</p>
    </button>
  )
}

function FormField({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-soft-ink">{label}</span>
      {children}
    </label>
  )
}

function ResultRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-soft-ink">{label}</span>
      <span className="text-right text-sm font-semibold text-ink">{value}</span>
    </div>
  )
}

function getCanGoNext(stepId, answers) {
  if (stepId === 'photographyType') {
    return Boolean(answers.photographyType)
  }

  if (stepId === 'location') {
    return Boolean(answers.locationText && answers.locationCoords)
  }

  if (stepId === 'schedule') {
    return answers.isFlexible || (answers.shootDate && answers.startTime && answers.duration)
  }

  if (stepId === 'budget') {
    return Boolean(answers.budget)
  }

  if (stepId === 'style') {
    return Boolean(answers.style)
  }

  if (stepId === 'deliverables') {
    return answers.deliverables.length > 0
  }

  return true
}

function buildMatches(answers, creators) {
  return creators
    .map((creator) => {
      const typeScore = getTypeScore(answers.photographyType, creator)
      const locationResult = getLocationScore(answers, creator)
      const budgetScore = getBudgetScore(answers.budget, creator.startingPrice)
      const styleScore = getStyleScore(answers.style, creator.styles)
      const deliverablesScore = getDeliverablesScore(answers.deliverables, creator)
      const scheduleResult = getScheduleScore(answers, creator)
      const ratingScore = creator.rating

      const rawScore =
        typeScore +
        locationResult.score +
        budgetScore +
        styleScore +
        deliverablesScore +
        scheduleResult.score +
        ratingScore

      return {
        ...creator,
        specialty: creator.specialty || creator.eventCategories[0],
        matchScore: Math.round((rawScore / 99) * 100),
        locationDistanceLabel: locationResult.label,
        estimatedPriceRange: formatEstimatedPriceRange(creator.startingPrice, creator.serviceType),
        availabilityLabel: scheduleResult.label,
      }
    })
    .sort((first, second) => second.matchScore - first.matchScore)
    .slice(0, 3)
}

function getTypeScore(userType, creator) {
  if (!userType || userType === 'Other') {
    return 14
  }

  const categoryMap = {
    Wedding: ['Weddings & Couples'],
    Graduation: ['Family & Personal Milestones', 'Portraits & Personal Branding'],
    Birthday: ['Family & Personal Milestones', 'Social & Cultural Events'],
    'Corporate Event': ['Corporate & Business Events'],
    Portrait: ['Portraits & Personal Branding'],
    Product: ['Commercial & Brand'],
    Food: ['Commercial & Brand', 'Travel & Lifestyle'],
    Family: ['Family & Personal Milestones'],
    'Real Estate': ['Commercial & Brand'],
  }

  const targetCategories = categoryMap[userType] || []
  const matchesCategory = creator.eventCategories.some((category) => targetCategories.includes(category))

  if (matchesCategory) {
    return 28
  }

  if (creator.serviceType === 'Photo + Video') {
    return 12
  }

  return 4
}

function getLocationScore(answers, creator) {
  if (answers.locationCoords) {
    const distanceKm = calculateDistanceKm(
      answers.locationCoords.lat,
      answers.locationCoords.lng,
      creator.lat,
      creator.lng,
    )

    if (distanceKm <= 20) {
      return { score: 18, label: formatLocationDistanceLabel(creator.location, distanceKm) }
    }

    if (distanceKm <= 80) {
      return { score: 14, label: formatLocationDistanceLabel(creator.location, distanceKm) }
    }

    if (distanceKm <= 250) {
      return { score: 9, label: formatLocationDistanceLabel(creator.location, distanceKm) }
    }

    return { score: 4, label: formatLocationDistanceLabel(creator.location, distanceKm) }
  }

  const normalizedLocation = answers.locationText.toLowerCase()
  const normalizedCreatorLocation = creator.location.toLowerCase()

  if (!normalizedLocation) {
    return { score: 8, label: creator.location }
  }

  if (normalizedCreatorLocation.includes(normalizedLocation) || normalizedLocation.includes(normalizedCreatorLocation)) {
    return { score: 18, label: creator.location }
  }

  return { score: 5, label: creator.location }
}

function formatLocationDistanceLabel(location, distanceKm) {
  const roundedDistanceKm = Math.round(distanceKm)

  if (roundedDistanceKm <= 0) {
    return location
  }

  return `${location} · ${roundedDistanceKm} km away`
}

function getBudgetScore(budgetLabel, startingPrice) {
  const budgetCaps = {
    'Below $100': 100,
    '$100 - $300': 300,
    '$300 - $600': 600,
    '$600 - $1000': 1000,
    'Above $1000': 3000,
    'Not sure yet': null,
  }

  const cap = budgetCaps[budgetLabel]

  if (cap === null || cap === undefined) {
    return 11
  }

  if (startingPrice <= cap) {
    return 16
  }

  if (startingPrice - cap <= 180) {
    return 9
  }

  return 3
}

function getStyleScore(styleLabel, creatorStyles) {
  if (!styleLabel || styleLabel === 'Not sure') {
    return 9
  }

  const styleMap = {
    Natural: ['Light and airy', 'Classic and timeless'],
    Candid: ['Candid storytelling'],
    Cinematic: ['Editorial and cinematic'],
    Luxury: ['Editorial and cinematic', 'Classic and timeless'],
    Minimalist: ['Classic and timeless'],
    Colorful: ['Vibrant and energetic', 'Light and airy'],
    Professional: ['Classic and timeless', 'Editorial and cinematic'],
    Moody: ['Editorial and cinematic'],
  }

  const targetStyles = styleMap[styleLabel] || []
  const matches = creatorStyles.some((style) => targetStyles.includes(style))

  return matches ? 15 : 4
}

function getDeliverablesScore(deliverables, creator) {
  if (!deliverables.length || deliverables.includes('Not sure')) {
    return 9
  }

  const supportedDeliverables = creator.supportedDeliverables || []
  let score = 0

  deliverables.forEach((deliverable) => {
    if (supportedDeliverables.includes(deliverable)) {
      score += 4
    } else if (deliverable === 'Short video' && creator.serviceType !== 'Photography') {
      score += 3
    } else if (deliverable !== 'Short video' && creator.serviceType !== 'Videography') {
      score += 2
    }
  })

  return Math.min(score, 15)
}

function getScheduleScore(answers, creator) {
  if (answers.isFlexible) {
    return { score: 10, label: 'Flexible timing accepted' }
  }

  const dayType = getDayType(answers.shootDate)
  const timeSlot = getTimeSlot(answers.startTime)

  const matchesDay = creator.availabilityDays?.includes(dayType) || creator.availabilityDays?.includes('all')
  const matchesTime = creator.timeSlots?.includes(timeSlot) || creator.timeSlots?.includes('all')

  if (matchesDay && matchesTime) {
    return { score: 10, label: `${capitalize(timeSlot)} slot looks available` }
  }

  if (matchesDay || matchesTime) {
    return { score: 6, label: 'Some schedule flexibility may be needed' }
  }

  return { score: 3, label: 'Availability to be confirmed' }
}

function getDayType(dateString) {
  if (!dateString) {
    return 'weekdays'
  }

  const day = new Date(dateString).getDay()
  return day === 0 || day === 6 ? 'weekends' : 'weekdays'
}

function getTimeSlot(timeString) {
  if (!timeString) {
    return 'afternoon'
  }

  const hour = Number(timeString.split(':')[0])

  if (hour < 12) {
    return 'morning'
  }

  if (hour < 17) {
    return 'afternoon'
  }

  return 'evening'
}

function formatStartTimeLabel(timeString) {
  if (!timeString || timeString === 'Flexible') {
    return 'Flexible'
  }

  return new Date(`2026-01-01T${timeString}:00`).toLocaleTimeString('en-SG', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function formatEstimatedPriceRange(startingPrice, serviceType) {
  const rangeBoost = serviceType === 'Photo + Video' ? 500 : serviceType === 'Videography' ? 420 : 320
  return `S$${startingPrice} - S$${startingPrice + rangeBoost}`
}

function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const toRadians = (value) => (value * Math.PI) / 180
  const earthRadiusKm = 6371
  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return earthRadiusKm * c
}

async function searchLocations(query) {
  const params = new URLSearchParams({
    q: query,
    format: 'jsonv2',
    limit: '5',
    addressdetails: '1',
  })

  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`)

  if (!response.ok) {
    throw new Error('Location lookup failed')
  }

  const data = await response.json()

  return data.map((item) => ({
    label: item.display_name,
    primary: item.name || item.display_name.split(',')[0],
    lat: Number(item.lat),
    lng: Number(item.lon),
  }))
}

async function reverseGeocode(lat, lng) {
  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lng),
    format: 'jsonv2',
  })

  const response = await fetch(`https://nominatim.openstreetmap.org/reverse?${params.toString()}`)

  if (!response.ok) {
    throw new Error('Reverse geocode failed')
  }

  const data = await response.json()
  return data.display_name || `Pinned location (${lat.toFixed(4)}, ${lng.toFixed(4)})`
}

function buildStartTimeOptions() {
  const options = []

  for (let hour = 0; hour < 24; hour += 1) {
    for (let minute = 0; minute < 60; minute += 30) {
      const value = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
      const label = new Date(`2026-01-01T${value}:00`).toLocaleTimeString('en-SG', {
        hour: 'numeric',
        minute: '2-digit',
      })
      options.push({ value, label })
    }
  }

  return options
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

const inputClassName =
  'w-full rounded-full border border-[color:var(--color-stroke)] bg-[#fffdf9] px-4 py-3 text-sm text-ink outline-none transition focus:border-gold'

export default BookingPage
