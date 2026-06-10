import usePageTitle from '../hooks/usePageTitle'

function PlaceholderAccountPage({ title, description }) {
  usePageTitle(`${title} | PhotoMatch`)

  return (
    <div className="mx-auto max-w-5xl px-6 py-16 lg:px-10">
      <div className="rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-white/78 p-8 shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">Account area</p>
        <h1 className="mt-5 font-display text-6xl leading-none text-ink">{title}</h1>
        <p className="mt-5 max-w-3xl text-base leading-8 text-soft-ink">{description}</p>
      </div>
    </div>
  )
}

export default PlaceholderAccountPage
