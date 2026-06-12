import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import EnlargedMapModal from '../components/EnlargedMapModal'
import JobDetailsModal from '../components/JobDetailsModal'
import JobFilters from '../components/JobFilters'
import JobMapSection from '../components/JobMapSection'
import JobRequestCard from '../components/JobRequestCard'
import usePageTitle from '../hooks/usePageTitle'

const budgetOptions = [
  { label: 'Any budget', value: 'all' },
  { label: 'Under $300', value: 'under-300' },
  { label: '$300 - $600', value: '300-600' },
  { label: '$600 - $1,000', value: '600-1000' },
  { label: '$1,000+', value: '1000-plus' },
]
const sortOptions = ['Recommended', 'Price: Low to High', 'Rating', 'Recently Added']

function PhotographyJobsPage() {
  usePageTitle('Listing | PhotoMatch')
  const location = useLocation()
  const navigate = useNavigate()
  const { currentUser, openAuthPrompt, users, jobRequests, removePostedJobRequest, isJobRequestsLoaded } = useAuth()

  const [filters, setFilters] = useState({
    search: '',
    type: 'All types',
    budget: 'all',
    status: 'All statuses',
    date: '',
    sort: 'Recommended',
  })
  const [selectedJob, setSelectedJob] = useState(null)
  const [isMapOpen, setIsMapOpen] = useState(false)
  const [pageMessage, setPageMessage] = useState('')
  const showPostRequestButton = currentUser?.role !== 'photographer'

  const postedJobs = useMemo(() => jobRequests || [], [jobRequests])

  const allJobs = useMemo(
    () => [...postedJobs].sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt)),
    [postedJobs],
  )

  const photographyTypeOptions = useMemo(
    () => ['All types', ...new Set(allJobs.map((job) => job.photographyType).filter(Boolean))],
    [allJobs],
  )

  const statusOptions = useMemo(
    () => ['All statuses', ...new Set(allJobs.map((job) => job.status).filter(Boolean))],
    [allJobs],
  )

  useEffect(() => {
    if (!location.state?.postedJobId) {
      return
    }

    setPageMessage(`Your request has been posted to Listings.`)
    navigate('/photography-jobs', { replace: true, state: null })
  }, [location.state, navigate])

  const filteredJobs = useMemo(() => {
    const normalizedSearch = filters.search.trim().toLowerCase()

    const results = allJobs.filter((job) => {
      const matchesSearch = normalizedSearch
        ? [job.title, job.photographyType, job.locationName].some((value) =>
            value.toLowerCase().includes(normalizedSearch),
          )
        : true

      const matchesType = filters.type === 'All types' || job.photographyType === filters.type
      const matchesStatus = filters.status === 'All statuses' || job.status === filters.status
      const matchesDate = !filters.date || job.shootDate === filters.date
      const matchesBudget = matchesBudgetRange(job, filters.budget)

      return matchesSearch && matchesType && matchesStatus && matchesDate && matchesBudget
    })

    return results.sort((first, second) => {
      if (filters.sort === 'Price: Low to High') {
        return first.budgetMin - second.budgetMin
      }

      if (filters.sort === 'Rating') {
        return statusPriority(second.status) - statusPriority(first.status)
      }

      if (filters.sort === 'Recently Added') {
        return new Date(second.createdAt) - new Date(first.createdAt)
      }

      return statusPriority(second.status) - statusPriority(first.status)
    })
  }, [allJobs, filters])

  function updateFilter(name, value) {
    setFilters((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function scrollToMap() {
    document.getElementById('jobs-map')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function handlePostRequest() {
    if (!currentUser || currentUser.role !== 'client') {
      openAuthPrompt({
        title: 'Create an account to post a request',
        description: 'Create a client account to post job requests, save your details, and connect with photographers.',
        redirectTo: '/photography-jobs',
      })
      return
    }

    navigate('/book')
  }

  function getPhotographerStyleSamples() {
    const storedPortfolioPhotos = (currentUser?.portfolioCollections || []).flatMap((collection) =>
      (collection.photos || [])
        .map((photo) => photo.url || photo.previewUrl || photo.src)
        .filter(Boolean),
    )

    if (storedPortfolioPhotos.length) {
      return storedPortfolioPhotos
    }

    return currentUser?.profileImageUrl ? [currentUser.profileImageUrl] : []
  }

  function buildPhotographerMessageDefaults(job) {
    return {
      photographerId: currentUser?.id || '',
      photographerUserId: currentUser?.id || '',
      photographerName: currentUser?.name || '',
      photographerImageUrl: currentUser?.profileImageUrl || '',
      clientUserId: '',
      clientName: job.clientName,
      clientImageUrl: job.clientImageUrl,
      shootType: job.photographyType,
      location: job.locationName,
      date: job.shootDate,
      time: `${job.startTime} - ${job.endTime}`,
      estimatedDuration: job.duration,
      budget: `S$${job.budgetMin} - S$${job.budgetMax}`,
      deliverables: job.deliverables,
      extraRemarks: '',
      message: `Hi ${job.clientName}, thanks for sharing your ${job.photographyType.toLowerCase()} request on PhotoMatch. I would love to help with this shoot and I’m sharing a few style references that reflect how I can photograph it.`,
      mode: 'listing-message',
      stylePhotoOptions: getPhotographerStyleSamples(),
      stylePhotoUrls: [],
    }
  }

  function handlePhotographerMessage(job) {
    if (!currentUser || currentUser.role !== 'photographer') {
      openAuthPrompt({
        title: 'Create an account to message clients',
        description: 'Create a photographer account to respond to listings, send style references, and manage your conversations in one place.',
        redirectTo: '/photography-jobs',
      })
      return
    }

    navigate('/photographer-enquiries', {
      state: {
        composer: buildPhotographerMessageDefaults(job),
      },
    })
  }

  async function handleDeleteListing(job) {
    if (!job?.id) {
      return
    }

    const shouldDelete = window.confirm('Delete this listing? This will remove it from the marketplace for everyone.')

    if (!shouldDelete) {
      return
    }

    try {
      await removePostedJobRequest(job.id)
      setPageMessage('Your listing has been deleted.')

      if (selectedJob?.id === job.id) {
        setSelectedJob(null)
      }
    } catch (error) {
      setPageMessage(error?.message || 'We could not delete this listing right now. Please try again.')
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
      <section className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-gold">Photography Marketplace Jobs</p>
          <h1 className="mt-5 font-display text-6xl leading-none text-ink sm:text-7xl">Listing</h1>
          <p className="mt-5 text-lg leading-8 text-soft-ink">
            Browse photography requests posted by clients and find jobs near you.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          {showPostRequestButton ? (
            <button
              type="button"
              onClick={handlePostRequest}
              className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
            >
              Post a Request
            </button>
          ) : null}
          <button
            type="button"
            onClick={scrollToMap}
            className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
          >
            View Map
          </button>
        </div>
      </section>

      {pageMessage ? (
        <div className="mt-6 rounded-[1.6rem] border border-[#c9d5c4] bg-[#f5faf3] px-5 py-4 text-sm font-semibold text-olive shadow-[0_12px_30px_rgba(73,56,37,0.06)]">
          {pageMessage}
        </div>
      ) : null}

      <JobFilters
        searchValue={filters.search}
        onSearchChange={(value) => updateFilter('search', value)}
        typeValue={filters.type}
        onTypeChange={(value) => updateFilter('type', value)}
        budgetValue={filters.budget}
        onBudgetChange={(value) => updateFilter('budget', value)}
        statusValue={filters.status}
        onStatusChange={(value) => updateFilter('status', value)}
        dateValue={filters.date}
        onDateChange={(value) => updateFilter('date', value)}
        typeOptions={photographyTypeOptions}
        budgetOptions={budgetOptions}
        statusOptions={statusOptions}
      />

      <div className="mt-8 flex items-center justify-between gap-4">
        <p className="text-sm font-medium text-soft-ink">
          Showing <span className="font-semibold text-ink">{isJobRequestsLoaded ? filteredJobs.length : 0}</span> listings
        </p>

        <label className="flex items-center gap-3 text-sm font-semibold text-soft-ink">
          <span>Sort</span>
          <select
            value={filters.sort}
            onChange={(event) => updateFilter('sort', event.target.value)}
            className="rounded-full border border-[color:var(--color-border-strong)] bg-white px-4 py-2.5 text-sm text-ink outline-none"
          >
            {sortOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!isJobRequestsLoaded ? (
        <div className="mt-8 rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/78 p-8 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
          <p className="font-display text-4xl text-ink">Loading listings...</p>
          <p className="mt-3 text-sm leading-7 text-soft-ink sm:text-base">
            Fetching the latest requests posted by clients.
          </p>
        </div>
      ) : filteredJobs.length > 0 ? (
        <section className="mt-8 space-y-5">
          {filteredJobs.map((job) => (
            <JobRequestCard
              key={job.id}
              job={job}
              currentUserRole={currentUser?.role || ''}
              canDelete={currentUser?.role === 'client' && currentUser?.id === job.clientUserId}
              onDelete={handleDeleteListing}
              onMoreDetails={setSelectedJob}
              onMessageClient={handlePhotographerMessage}
            />
          ))}
        </section>
      ) : (
        <div className="mt-8 rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/78 p-8 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
          <p className="font-display text-4xl text-ink">No jobs match your filters.</p>
          <p className="mt-3 text-sm leading-7 text-soft-ink sm:text-base">
            Try a broader location, budget range, or photography type to uncover more opportunities.
          </p>
        </div>
      )}

      {!isMapOpen ? (
        <JobMapSection
          jobs={filteredJobs}
          onMoreDetails={setSelectedJob}
          onEnlargeMap={() => setIsMapOpen(true)}
        />
      ) : null}

      <JobDetailsModal
        job={selectedJob}
        currentUserRole={currentUser?.role || ''}
        onMessageClient={handlePhotographerMessage}
        onClose={() => setSelectedJob(null)}
      />
      {isMapOpen ? (
        <EnlargedMapModal
          jobs={filteredJobs}
          onMoreDetails={(job) => {
            setIsMapOpen(false)
            setSelectedJob(job)
          }}
          onClose={() => setIsMapOpen(false)}
        />
      ) : null}
    </div>
  )
}

function matchesBudgetRange(job, budgetValue) {
  if (budgetValue === 'all') {
    return true
  }

  if (budgetValue === 'under-300') {
    return job.budgetMax < 300
  }

  if (budgetValue === '300-600') {
    return job.budgetMin >= 300 && job.budgetMax <= 600
  }

  if (budgetValue === '600-1000') {
    return job.budgetMin >= 600 && job.budgetMax <= 1000
  }

  if (budgetValue === '1000-plus') {
    return job.budgetMax >= 1000
  }

  return true
}

function statusPriority(status) {
  const weights = {
    Urgent: 4,
    New: 3,
    'Closing Soon': 2,
    Open: 1,
  }

  return weights[status] || 0
}

export default PhotographyJobsPage
