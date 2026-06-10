import { useEffect } from 'react'

function JobDetailsModal({ job, currentUserRole = '', onClose, onMessageClient }) {
  useEffect(() => {
    if (!job) {
      return undefined
    }

    const previousOverflow = document.body.style.overflow

    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [job])

  if (!job) {
    return null
  }

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/45 px-4 py-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-[2.2rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] p-6 shadow-[0_30px_80px_rgba(43,36,31,0.25)] sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-gold">Photography Request</p>
            <h2 className="mt-4 font-display text-5xl leading-none text-ink">{job.title}</h2>
            <p className="mt-3 text-base text-soft-ink">{job.locationName}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-white text-lg text-ink transition hover:-translate-y-0.5"
            aria-label="Close job details"
          >
            ×
          </button>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <DetailBlock label="Photography Type" value={job.photographyType} />
          <DetailBlock label="Budget Range" value={`S$${job.budgetMin} - S$${job.budgetMax}`} />
          <DetailBlock label="Shoot Date" value={formatJobDate(job.shootDate)} />
          <DetailBlock label="Shoot Time" value={`${job.startTime} - ${job.endTime}`} />
          <DetailBlock label="Duration" value={job.duration} />
          <DetailBlock label="Number of People" value={String(job.peopleCount)} />
          <DetailBlock label="Indoor or Outdoor" value={job.indoorOutdoor} />
          <DetailBlock label="Preferred Style" value={job.style} />
        </div>

        <div className="mt-6 rounded-[1.8rem] border border-[color:var(--color-stroke)] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Expected Deliverables</p>
          <p className="mt-3 text-sm leading-7 text-soft-ink sm:text-base">{job.deliverables}</p>
        </div>

        <div className="mt-4 rounded-[1.8rem] border border-[color:var(--color-stroke)] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Client Description</p>
          <p className="mt-3 text-sm leading-7 text-soft-ink sm:text-base">{job.description}</p>
        </div>

        <p className="mt-5 text-sm leading-7 text-soft-ink">
          Contact details and exact addresses stay private until a client accepts a photographer's offer.
        </p>

        {currentUserRole === 'photographer' ? (
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => onMessageClient?.(job)}
              className="rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
            >
              Message Client
            </button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function DetailBlock({ label, value }) {
  return (
    <div className="rounded-[1.5rem] border border-[color:var(--color-stroke)] bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{label}</p>
      <p className="mt-3 text-sm leading-7 text-soft-ink sm:text-base">{value}</p>
    </div>
  )
}

function formatJobDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default JobDetailsModal
