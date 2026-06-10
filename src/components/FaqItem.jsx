import { useState } from 'react'

function FaqItem({ item }) {
  const [open, setOpen] = useState(false)

  return (
    <article className="rounded-[1.75rem] border border-[color:var(--color-stroke)] bg-white/70 p-6 shadow-[0_12px_40px_rgba(73,56,37,0.06)]">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-6 text-left"
      >
        <span className="text-lg font-semibold text-ink">{item.question}</span>
        <span className="text-2xl text-gold">{open ? '−' : '+'}</span>
      </button>
      {open ? <p className="mt-4 max-w-3xl text-sm leading-7 text-soft-ink">{item.answer}</p> : null}
    </article>
  )
}

export default FaqItem
