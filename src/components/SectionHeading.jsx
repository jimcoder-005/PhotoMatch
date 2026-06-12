function SectionHeading({ eyebrow, title, description, align = 'left' }) {
  const alignment = align === 'center' ? 'mx-auto text-center' : ''

  return (
    <div className={`max-w-2xl ${alignment}`}>
      {eyebrow ? (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.35em] text-soft-ink">
          {eyebrow}
        </p>
      ) : null}
      <h2 className="font-display text-4xl leading-tight text-ink sm:text-5xl">{title}</h2>
      {description ? (
        <p className="mt-4 text-base leading-8 text-soft-ink sm:text-lg">{description}</p>
      ) : null}
    </div>
  )
}

export default SectionHeading
