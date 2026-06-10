function PackageCard({ packageItem, featured = false }) {
  return (
    <article
      className={`rounded-[2rem] border p-7 shadow-[0_20px_60px_rgba(73,56,37,0.08)] ${
        featured
          ? 'border-olive bg-olive text-white'
          : 'border-[color:var(--color-stroke)] bg-[rgba(255,255,255,0.72)]'
      }`}
    >
      <p className={`text-sm font-semibold uppercase tracking-[0.3em] ${featured ? 'text-[#efe2cf]' : 'text-gold'}`}>
        {packageItem.highlight}
      </p>
      <h3 className="mt-4 font-display text-4xl">{packageItem.name}</h3>
      <p className={`mt-3 text-lg ${featured ? 'text-[#f8f2ea]' : 'text-soft-ink'}`}>{packageItem.price}</p>

      <ul className={`mt-6 space-y-3 text-sm leading-7 ${featured ? 'text-[#f7f1e8]' : 'text-soft-ink'}`}>
        {packageItem.features.map((feature) => (
          <li key={feature} className="rounded-full border border-current/15 px-4 py-2">
            {feature}
          </li>
        ))}
      </ul>
    </article>
  )
}

export default PackageCard
