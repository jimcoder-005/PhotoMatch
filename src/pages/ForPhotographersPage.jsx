import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle'

function ForPhotographersPage() {
  usePageTitle('For Photographers | PhotoMatch')

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 lg:px-10">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">For photographers</p>
      <h1 className="mt-5 max-w-4xl font-display text-6xl leading-none text-ink sm:text-7xl">
        Join PhotoMatch and get discovered by clients who are ready to hire.
      </h1>
      <p className="mt-5 max-w-3xl text-lg leading-8 text-soft-ink">
        Build a creator profile, show your portfolio, receive client messages, and appear in client matching flows.
      </p>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {[
          'Showcase your portfolio by category and style.',
          'Appear in Smart Match recommendations when your profile fits the brief.',
          'Receive client messages and visibility through the marketplace.',
        ].map((item) => (
          <article key={item} className="rounded-[2rem] border border-[color:var(--color-stroke)] bg-white/74 p-7 shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
            <p className="text-sm leading-7 text-soft-ink">{item}</p>
          </article>
        ))}
      </div>

      <Link
        to="/signup"
        className="mt-10 inline-flex rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
      >
        Join as a Creator
      </Link>
    </div>
  )
}

export default ForPhotographersPage
