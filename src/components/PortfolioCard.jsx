function PortfolioCard({ category }) {
  return (
    <article className="group overflow-hidden rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/70 shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
      <div className="relative h-72 overflow-hidden">
        <img
          src={category.image}
          alt={category.name}
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <div className="absolute bottom-0 p-6 text-white">
          <p className="text-sm uppercase tracking-[0.3em] text-white/75">Category</p>
          <h3 className="mt-2 font-display text-4xl">{category.name}</h3>
        </div>
      </div>
      <p className="px-6 py-5 text-sm leading-7 text-soft-ink">{category.description}</p>
    </article>
  )
}

export default PortfolioCard
