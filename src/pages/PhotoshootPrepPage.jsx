import { Link, useNavigate, useParams } from 'react-router-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

const PREPARATION_CARDS = [
  {
    title: 'What to Wear',
    icon: 'hanger',
    accent: 'border-[#ddd6fe] bg-[#f5f3ff] text-[#5b3df5]',
    key: 'whatToWear',
    helper: 'Outfit ideas, colors, backup looks, styling reminders.',
  },
  {
    title: 'Props to Bring',
    icon: 'gift',
    accent: 'border-[#ffd6df] bg-[#fff1f5] text-[#c24163]',
    key: 'propsToBring',
    helper: 'Bouquets, toys, signs, accessories, sentimental items.',
  },
  {
    title: 'Before the Shoot',
    icon: 'calendar',
    accent: 'border-[#d9ecff] bg-[#eff6ff] text-[#2563eb]',
    key: 'beforeShoot',
    helper: 'Arrival time, hydration, weather, charging devices.',
  },
  {
    title: 'Things to Note',
    icon: 'clipboard',
    accent: 'border-[#fde6b8] bg-[#fff8e6] text-[#8a5a00]',
    key: 'thingsToNote',
    helper: 'Special reminders, expectations, or coordination notes.',
  },
]

const emptyPreparationDraft = {
  whatToWear: '',
  propsToBring: '',
  beforeShoot: '',
  thingsToNote: '',
}

function PhotoshootPrepPage() {
  const navigate = useNavigate()
  const { conversationId } = useParams()
  const { currentUser, updateConversationDetails } = useAuth()
  const conversation = currentUser?.conversations?.find((item) => item.id === conversationId) || null
  const booking = currentUser?.bookings?.find((item) => item.conversationId === conversationId) || null
  const [draft, setDraft] = useState(emptyPreparationDraft)
  const [statusMessage, setStatusMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [saveSucceeded, setSaveSucceeded] = useState(false)
  const previousConversationIdRef = useRef(conversationId || null)

  usePageTitle(conversation ? `Photoshoot Prep | ${conversation.clientName || 'Client'} | PhotoMatch` : 'Photoshoot Prep | PhotoMatch')

  useEffect(() => {
    if (!conversation) {
      setDraft(emptyPreparationDraft)
      setStatusMessage('')
      setSaveSucceeded(false)
      previousConversationIdRef.current = null
      return
    }

    const hasConversationChanged = previousConversationIdRef.current !== conversation.id

    setDraft(buildPreparationDraft(conversation.details?.preparationNotes))
    if (hasConversationChanged) {
      setStatusMessage('')
      setSaveSucceeded(false)
    }

    previousConversationIdRef.current = conversation.id
  }, [conversation])

  const previewNotes = useMemo(
    () => ({
      whatToWear: draft.whatToWear.trim(),
      propsToBring: draft.propsToBring.trim(),
      beforeShoot: draft.beforeShoot.trim(),
      thingsToNote: draft.thingsToNote.trim(),
    }),
    [draft],
  )

  if (!currentUser) {
    return (
      <AccessMessage
        title="Log in to edit photoshoot prep"
        description="Access your photographer workspace to add preparation notes for your clients."
        primaryHref={`/login?redirect=%2Fphotoshoot-prep%2F${conversationId || ''}`}
        primaryLabel="Log In"
        secondaryHref={`/signup?redirect=%2Fphotoshoot-prep%2F${conversationId || ''}`}
        secondaryLabel="Create Account"
      />
    )
  }

  if (currentUser.role !== 'photographer') {
    return (
      <AccessMessage
        title="Photographer access only"
        description="This page is only available inside the photographer workspace."
        primaryHref="/messages"
        primaryLabel="Return to Messages"
      />
    )
  }

  if (!conversation) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-16 lg:px-10">
        <div className="rounded-[2rem] border border-[#e7e7e7] bg-white p-10 text-center shadow-[0_18px_50px_rgba(17,17,17,0.05)]">
          <h1 className="font-display text-5xl text-[#111111]">Conversation not found.</h1>
          <button
            type="button"
            onClick={() => navigate('/photographer-enquiries')}
            className="mt-6 inline-flex rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white transition hover:bg-black"
          >
            Return to Messages
          </button>
        </div>
      </div>
    )
  }

  function handleFieldChange(field, value) {
    setDraft((current) => ({
      ...current,
      [field]: value,
    }))

    if (statusMessage) {
      setStatusMessage('')
    }

    if (saveSucceeded) {
      setSaveSucceeded(false)
    }
  }

  function handleSave() {
    if (isSaving) {
      return
    }

    const nextPreparationNotes = {
      whatToWear: draft.whatToWear.trim(),
      propsToBring: draft.propsToBring.trim(),
      beforeShoot: draft.beforeShoot.trim(),
      thingsToNote: draft.thingsToNote.trim(),
    }

    setIsSaving(true)

    try {
      updateConversationDetails(conversation.id, { preparationNotes: nextPreparationNotes })
      setStatusMessage('Photoshoot prep saved. Clients will see this on the booking page.')
      setSaveSucceeded(true)
    } catch {
      setStatusMessage('We could not save the prep notes right now.')
      setSaveSucceeded(false)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1320px] px-6 py-10 lg:px-10">
      <div className="mb-5 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() =>
            navigate('/photographer-enquiries', {
              state: {
                selectedConversationId: conversation.id,
              },
            })
          }
          className="inline-flex items-center gap-2 rounded-full border border-[#dddddd] bg-white px-4 py-2.5 text-sm font-semibold text-[#111111] transition hover:bg-[#f5f5f5]"
        >
          <BackArrowIcon />
          Return to messages
        </button>

        {booking ? (
          <button
            type="button"
            onClick={() => navigate(`/booking-confirmation/${booking.id}`)}
            className="inline-flex items-center gap-2 rounded-full border border-[#d7c4fb] bg-[#faf7ff] px-4 py-2.5 text-sm font-semibold text-[#6d28d9] transition hover:bg-[#f3ebff]"
          >
            View client booking page
          </button>
        ) : null}
      </div>

      <div className="grid gap-8 xl:grid-cols-[0.95fr_1.05fr]">
        <section className="rounded-[2.2rem] border border-[#ececec] bg-white p-8 shadow-[0_18px_48px_rgba(17,17,17,0.04)]">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#111111]">Photoshoot Prep</p>
          <h1 className="mt-4 font-display text-[2.7rem] leading-none text-[#111111]">
            Prep notes for {conversation.clientName || 'your client'}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-[#666666]">
            Write custom preparation notes and preview exactly how the client will see them after accepting the quote.
          </p>

          <div className="mt-8 space-y-5">
            {PREPARATION_CARDS.map((card) => (
              <PrepEditorField
                key={card.key}
                label={card.title}
                helper={card.helper}
                value={draft[card.key]}
                onChange={(value) => handleFieldChange(card.key, value)}
              />
            ))}
          </div>

          {statusMessage ? <p className="mt-5 text-sm font-semibold text-[#111111]">{statusMessage}</p> : null}

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className={`rounded-full px-6 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                saveSucceeded
                  ? 'bg-[#2f855a] hover:bg-[#276749]'
                  : 'bg-[#111111] hover:bg-black'
              }`}
            >
              {isSaving ? 'Saving...' : saveSucceeded ? 'Saved successfully' : 'Save photoshoot prep'}
            </button>
          </div>
        </section>

        <section className="rounded-[2.2rem] border border-[#ececec] bg-white p-8 shadow-[0_18px_48px_rgba(17,17,17,0.04)]">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#111111]">Client Preview</p>
          <h2 className="mt-4 font-display text-[2.3rem] leading-none text-[#111111]">Photographer&apos;s Preparation Notes</h2>
          <p className="mt-3 text-base text-[#6b6b6b]">Helpful guidance before your shoot.</p>

          <div className="mt-7 grid gap-4 xl:grid-cols-2">
            {PREPARATION_CARDS.map((card) => (
              <div key={card.title} className="rounded-[1.8rem] border border-[#ececec] bg-white p-5">
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-full border ${card.accent}`}>
                  <PrepIcon type={card.icon} />
                </div>
                <h3 className="mt-5 text-[1.45rem] font-medium leading-tight text-[#111111]">{card.title}</h3>
                <PreparationList text={previewNotes[card.key]} />
              </div>
            ))}
          </div>

          <div className="mt-8 border-t border-[#ececec] pt-5">
            <div className="mx-auto flex items-center gap-3 text-base text-[#6b6b6b]">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#f1eeff] text-[#4f46e5]">
                <ChatBubbleIcon />
              </span>
              Need clarification? Message your photographer for more advice.
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function buildPreparationDraft(notes = {}) {
  return {
    whatToWear: normalizeText(notes.whatToWear),
    propsToBring: normalizeText(notes.propsToBring),
    beforeShoot: normalizeText(notes.beforeShoot),
    thingsToNote: normalizeText(notes.thingsToNote),
  }
}

function normalizeText(value) {
  return typeof value === 'string' ? value : ''
}

function PrepEditorField({ label, helper, value, onChange }) {
  return (
    <label className="block">
      <span className="block text-base font-semibold text-[#111111]">{label}</span>
      <span className="mt-1 block text-sm leading-6 text-[#6b6b6b]">{helper}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={5}
        placeholder="Write one tip per line"
        className="mt-3 min-h-[8.5rem] w-full resize-y rounded-[1.35rem] border border-[#ddd7f8] bg-white px-4 py-3 text-sm text-[#111111] outline-none transition focus:border-[#6d28d9]"
      />
    </label>
  )
}

function PreparationList({ text }) {
  const items = String(text || '')
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)

  if (!items.length) {
    return <div className="mt-4 min-h-[7.5rem]" />
  }

  return (
    <ul className="mt-4 space-y-3 text-[1rem] leading-7 text-[#5f5f5f]">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-[#111111]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

function BackArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4.5 w-4.5" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
      <path d="M9 12h10" />
    </svg>
  )
}

function ChatBubbleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4.5 w-4.5" aria-hidden="true">
      <path d="M20 15a3 3 0 0 1-3 3H8l-4 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3Z" />
    </svg>
  )
}

function PrepIcon({ type }) {
  switch (type) {
    case 'hanger':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
          <path d="M10 6a2 2 0 1 1 4 0c0 1.5-2 2-2 4" />
          <path d="M4 18a2 2 0 0 0 2 2h12a2 2 0 0 0 1.5-3.3l-5.7-6.3a2.5 2.5 0 0 0-3.6 0l-5.7 6.3A2 2 0 0 0 4 18Z" />
        </svg>
      )
    case 'gift':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
          <path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7" />
          <path d="M2 7h20v5H2z" />
          <path d="M12 22V7" />
          <path d="M12 7H8.5a2.5 2.5 0 1 1 0-5c2 0 3.5 2 3.5 5Z" />
          <path d="M12 7h3.5a2.5 2.5 0 1 0 0-5c-2 0-3.5 2-3.5 5Z" />
        </svg>
      )
    case 'calendar':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
          <path d="M8 2v4" />
          <path d="M16 2v4" />
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18" />
          <circle cx="17" cy="16" r="3.5" />
          <path d="M17 14.8v1.6l1 1" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
          <path d="M9 3h6" />
          <path d="M10 7h4" />
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M9 12h6" />
          <path d="M9 16h6" />
        </svg>
      )
  }
}

function AccessMessage({ title, description, primaryHref, primaryLabel, secondaryHref, secondaryLabel }) {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16 lg:px-10">
      <div className="rounded-[2rem] border border-[#e7e7e7] bg-white p-8 text-center shadow-[0_18px_50px_rgba(17,17,17,0.05)] sm:p-10">
        <h1 className="font-display text-5xl leading-none text-[#111111]">{title}</h1>
        <p className="mt-5 text-base leading-8 text-[#666666]">{description}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={primaryHref} className="rounded-full bg-[#111111] px-6 py-3 text-sm font-semibold text-white transition hover:bg-black">{primaryLabel}</Link>
          {secondaryHref ? <Link to={secondaryHref} className="rounded-full border border-[#d9d9d9] bg-white px-6 py-3 text-sm font-semibold text-[#111111] transition hover:bg-[#f5f5f5]">{secondaryLabel}</Link> : null}
        </div>
      </div>
    </div>
  )
}

export default PhotoshootPrepPage
