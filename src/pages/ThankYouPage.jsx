import { Link, useLocation } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle'

function ThankYouPage() {
  usePageTitle('Thank You | PhotoMatch')
  const { state } = useLocation()
  const recommendation = state?.recommendation || 'your recommended package'
  const formData = state?.formData

  const whatsappMessage = formData
    ? `Hello PhotoMatch, my name is ${formData.name}. I just submitted a Smart Match request for a ${formData.eventType} on ${formData.eventDate}. The recommended package was ${recommendation}.`
    : 'Hello PhotoMatch, I just submitted a Smart Match request and would like to follow up.'

  const whatsappLink = `https://wa.me/6591234567?text=${encodeURIComponent(whatsappMessage)}`

  return (
    <div className="mx-auto max-w-4xl px-6 py-16 lg:px-10">
      <div className="rounded-[2.5rem] border border-[color:var(--color-stroke)] bg-white/80 p-10 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)]">
        <p className="text-sm font-semibold uppercase tracking-[0.4em] text-gold">Thank You</p>
        <h1 className="mt-6 font-display text-6xl leading-none text-ink">Your request has been sent.</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-soft-ink">
          The current recommendation is <span className="font-semibold text-ink">{recommendation}</span>.
          You can continue the conversation instantly through WhatsApp if you want a faster reply.
        </p>

        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
          >
            Open WhatsApp Message
          </a>
          <Link
            to="/portfolio"
            className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
          >
            Browse Portfolio Again
          </Link>
        </div>
      </div>
    </div>
  )
}

export default ThankYouPage
