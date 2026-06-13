function JobRequestCard({ job, currentUserRole = '', canDelete = false, onDelete, onMoreDetails, onMessageClient }) {
  const visibleTags = [job.style, job.service].filter(
    (tag) => tag && String(tag).trim().toLowerCase() !== 'not specified',
  )

  return (
    <article className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/80 p-6 shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-7">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-4xl flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-sand px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink">
              {job.photographyType}
            </span>
            <StatusBadge status={job.status} />
          </div>

          <div className="mt-5 flex items-center gap-4">
            <img
              src={job.clientImageUrl}
              alt={job.clientName}
              className="h-16 w-16 rounded-full border border-[color:var(--color-stroke)] object-cover shadow-[0_10px_24px_rgba(43,36,31,0.14)]"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Client</p>
              <p className="mt-1 text-base font-semibold text-ink">{job.clientName}</p>
            </div>
          </div>

          <h2 className="mt-6 text-3xl font-semibold leading-tight text-ink sm:text-[2.2rem]">
            {job.title}
          </h2>
          <p className="mt-3 text-base font-medium text-soft-ink">{job.locationName}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-base font-medium text-soft-ink">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true">🗓</span>
              {formatJobDate(job.shootDate)}
            </span>
            <span className="text-soft-ink/60">•</span>
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true">◷</span>
              {job.duration}
            </span>
          </div>

          <p className="mt-5 max-w-3xl text-base leading-8 text-soft-ink">{job.summary}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            <Tag>{job.photographyType}</Tag>
            {visibleTags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
        </div>

        <div className="flex w-full flex-col gap-4 lg:w-auto lg:min-w-[230px] lg:items-end">
          <div className="w-full rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] p-5 text-sm text-soft-ink lg:w-[230px]">
            <InfoRow label="Budget" value={`S$${job.budgetMin} - S$${job.budgetMax}`} />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {canDelete ? (
              <button
                type="button"
                onClick={() => onDelete?.(job)}
                className="rounded-full border border-[#e7c2c2] bg-[#fff5f5] px-5 py-3 text-sm font-semibold text-[#b44f4f] transition hover:bg-[#ffe8e8]"
              >
                Delete Listing
              </button>
            ) : null}
            {currentUserRole === 'photographer' ? (
              <button
                type="button"
                onClick={() => onMessageClient?.(job)}
                className="rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
              >
                Message Client
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => onMoreDetails(job)}
              className="rounded-full bg-olive px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
            >
              More Details
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-xs font-semibold uppercase tracking-[0.18em] text-soft-ink">{label}</span>
      <span className="text-sm font-semibold text-ink">{value}</span>
    </div>
  )
}

function Tag({ children }) {
  return (
    <span className="rounded-full border border-[color:var(--color-stroke)] bg-white px-3 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-soft-ink">
      {children}
    </span>
  )
}

function StatusBadge({ status }) {
  const styles = {
    Open: 'bg-[#eef5ec] text-[#48633b]',
    Urgent: 'bg-[#fff0ec] text-[#a64e32]',
    New: 'bg-[#eef3ff] text-[#3b5796]',
    'Closing Soon': 'bg-[#fff6e7] text-[#9a6d20]',
  }

  return (
    <span className={`rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] ${styles[status] || 'bg-sand text-ink'}`}>
      {status}
    </span>
  )
}

function formatJobDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-SG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default JobRequestCard
