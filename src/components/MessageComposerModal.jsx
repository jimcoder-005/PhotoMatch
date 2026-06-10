import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const initialForm = {
  shootType: '',
  location: '',
  date: '',
  time: '',
  budget: '',
  message: '',
  extraRemarks: '',
}

function MessageComposerModal() {
  const navigate = useNavigate()
  const { messageComposer, closeMessageComposer, startConversation } = useAuth()
  const [form, setForm] = useState(initialForm)

  useEffect(() => {
    if (!messageComposer) {
      setForm(initialForm)
      return
    }

    setForm({
      shootType: messageComposer.shootType || '',
      location: messageComposer.location || '',
      date: messageComposer.date || '',
      time: messageComposer.time || '',
      budget: messageComposer.budget || '',
      message: messageComposer.message || '',
      extraRemarks: messageComposer.extraRemarks || '',
    })
  }, [messageComposer])

  if (!messageComposer) {
    return null
  }

  function updateField(name, value) {
    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!form.message.trim()) {
      return
    }

    startConversation({
      photographerId: messageComposer.photographerId,
      photographerName: messageComposer.photographerName,
      shootType: form.shootType,
      location: form.location,
      date: form.date,
      time: form.time,
      budget: form.budget,
      message: form.message.trim(),
      extraRemarks: form.extraRemarks.trim(),
    })

    closeMessageComposer()
    navigate('/dashboard')
  }

  return (
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center bg-black/45 px-4 py-6 backdrop-blur-sm"
      onClick={closeMessageComposer}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] p-7 shadow-[0_30px_80px_rgba(43,36,31,0.25)] sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">Message photographer</p>
            <h2 className="mt-4 font-display text-5xl leading-none text-ink">
              {messageComposer.photographerName}
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-8 text-soft-ink">
              Share your shoot details and PhotoMatch will save this conversation under your Messages.
            </p>
          </div>

          <button
            type="button"
            onClick={closeMessageComposer}
            className="rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:bg-sand"
          >
            Close
          </button>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Photographer name">
              <input type="text" value={messageComposer.photographerName} readOnly className={inputClassName} />
            </Field>

            <Field label="Shoot type">
              <input
                type="text"
                value={form.shootType}
                onChange={(event) => updateField('shootType', event.target.value)}
                placeholder="Example: Wedding, Portrait, Product"
                className={inputClassName}
              />
            </Field>

            <Field label="Location">
              <input
                type="text"
                value={form.location}
                onChange={(event) => updateField('location', event.target.value)}
                placeholder="Example: Orchard, Singapore"
                className={inputClassName}
              />
            </Field>

            <Field label="Date">
              <input
                type="text"
                value={form.date}
                onChange={(event) => updateField('date', event.target.value)}
                placeholder="Example: 18 July 2026"
                className={inputClassName}
              />
            </Field>

            <Field label="Time">
              <input
                type="text"
                value={form.time}
                onChange={(event) => updateField('time', event.target.value)}
                placeholder="Example: 6:00 PM"
                className={inputClassName}
              />
            </Field>

            <Field label="Budget">
              <input
                type="text"
                value={form.budget}
                onChange={(event) => updateField('budget', event.target.value)}
                placeholder="Example: S$600 - S$1,000"
                className={inputClassName}
              />
            </Field>
          </div>

          <Field label="Message">
            <textarea
              value={form.message}
              onChange={(event) => updateField('message', event.target.value)}
              placeholder="Share what you need for the shoot."
              rows={5}
              className={`${inputClassName} min-h-[9rem] resize-y`}
            />
          </Field>

          <Field label="Extra remarks">
            <textarea
              value={form.extraRemarks}
              onChange={(event) => updateField('extraRemarks', event.target.value)}
              placeholder="Anything else the photographer should know."
              rows={4}
              className={`${inputClassName} min-h-[7rem] resize-y`}
            />
          </Field>

          <div className="flex flex-col justify-end gap-3 border-t border-[color:var(--color-stroke)] pt-6 sm:flex-row">
            <button
              type="button"
              onClick={closeMessageComposer}
              className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
            >
              Send Message
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-soft-ink">{label}</span>
      {children}
    </label>
  )
}

const inputClassName =
  'w-full rounded-[1.4rem] border border-[color:var(--color-stroke)] bg-white px-5 py-3 text-sm text-ink outline-none transition placeholder:text-[#a69c8f] focus:border-olive focus:ring-2 focus:ring-[#6a775d]/20'

export default MessageComposerModal
