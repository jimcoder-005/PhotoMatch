import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

const roleOptions = [
  {
    value: 'client',
    title: 'I need a photographer',
    description: 'Create a client account to use Smart Match, save photographers, and send requests.',
    signupPath: '/signup/client',
    loginPath: '/login/client',
  },
  {
    value: 'photographer',
    title: 'I am a photographer',
    description: 'Create a photographer profile to showcase your portfolio and receive client messages.',
    signupPath: '/signup/photographer',
    loginPath: '/login/photographer',
  },
]

function SignupPage() {
  const location = useLocation()
  const role = useMemo(() => getRoleFromPath(location.pathname), [location.pathname])

  usePageTitle(role === 'photographer' ? 'Photographer Sign Up | PhotoMatch' : role === 'client' ? 'Client Sign Up | PhotoMatch' : 'Sign Up | PhotoMatch')

  const navigate = useNavigate()
  const { signup } = useAuth()
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: role || 'client',
  })
  const [error, setError] = useState('')

  const redirectTo = new URLSearchParams(location.search).get('redirect') || ''
  const isRoleLocked = Boolean(role)
  const selectedRole = role || form.role

  function handleSelectRole(nextRole) {
    setForm((current) => ({ ...current, role: nextRole }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    try {
      const user = await signup({
        ...form,
        role: selectedRole,
      })
      navigate(getDestinationForUser(user, redirectTo))
    } catch (submissionError) {
      setError(submissionError.message)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-16 lg:px-10">
      <div className="rounded-[2.4rem] border border-[color:var(--color-stroke)] bg-white p-8 shadow-[0_20px_60px_rgba(0,0,0,0.06)] sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.32em] text-soft-ink">Join PhotoMatch</p>
        <h1 className="mt-5 font-display text-6xl leading-none text-ink">
          {selectedRole === 'photographer' ? 'Create photographer account' : selectedRole === 'client' ? 'Create client account' : 'Choose your account type'}
        </h1>
        <p className="mt-5 text-base leading-8 text-soft-ink">
          Keep client and photographer accounts separate so each side enters the right PhotoMatch experience.
        </p>

        {!isRoleLocked ? (
          <div className="mt-8">
            <p className="mb-4 text-sm font-semibold text-soft-ink">What are you using PhotoMatch for?</p>
            <div className="grid gap-4 lg:grid-cols-2">
              {roleOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelectRole(option.value)}
                  className={`rounded-[2rem] border p-6 text-left transition ${
                    selectedRole === option.value
                      ? 'border-[#111111] bg-[#111111] text-white shadow-[0_20px_40px_rgba(0,0,0,0.12)]'
                      : 'border-[color:var(--color-stroke)] bg-white hover:bg-[#f5f5f5]'
                  }`}
                >
                  <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${selectedRole === option.value ? 'text-white/70' : 'text-soft-ink'}`}>
                    Role
                  </p>
                  <h2 className="mt-3 font-display text-4xl leading-none">{option.title}</h2>
                  <p className={`mt-4 text-sm leading-7 ${selectedRole === option.value ? 'text-white/80' : 'text-soft-ink'}`}>
                    {option.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-8 rounded-[1.8rem] border border-[color:var(--color-stroke)] bg-[var(--color-surface)] px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-soft-ink">Account type</p>
            <p className="mt-2 text-base font-semibold text-ink">
              {selectedRole === 'photographer' ? 'Photographer account' : 'Client account'}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Full name" className="sm:col-span-2">
              <input
                type="text"
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className={inputClassName}
                required
              />
            </FormField>

            <FormField label="Email address">
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                className={inputClassName}
                required
              />
            </FormField>

            <FormField label="Phone number">
              <input
                type="tel"
                value={form.phone}
                onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                className={inputClassName}
                required
              />
            </FormField>

            <FormField label="Password">
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                className={inputClassName}
                required
              />
            </FormField>
          </div>

          {error ? (
            <p className="rounded-2xl border border-[#efc3c3] bg-[#fff5f5] px-4 py-3 text-sm text-[#9f3a38]">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="w-full rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2a2a2a]"
          >
            {selectedRole === 'client' ? 'Create Client Account' : 'Create Photographer Account'}
          </button>
        </form>

        <p className="mt-6 text-sm text-soft-ink">
          Already have an account?{' '}
          <Link
            to={selectedRole === 'photographer'
              ? `/login/photographer${buildRedirectQuery(redirectTo)}`
              : `/login/client${buildRedirectQuery(redirectTo)}`}
            className="font-semibold text-ink"
          >
            {selectedRole === 'photographer' ? 'Log in as photographer' : 'Log in as client'}
          </Link>
        </p>
      </div>
    </div>
  )
}

function FormField({ label, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-sm font-semibold text-soft-ink">{label}</span>
      {children}
    </label>
  )
}

function buildRedirectQuery(redirectTo) {
  return redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ''
}

function getRoleFromPath(pathname) {
  if (pathname.endsWith('/photographer')) {
    return 'photographer'
  }

  if (pathname.endsWith('/client')) {
    return 'client'
  }

  return ''
}

function getDestinationForUser(user, redirectTo) {
  if (redirectTo && redirectTo !== '/') {
    return redirectTo
  }

  return user.role === 'photographer' ? '/photographer-dashboard' : '/book'
}

const inputClassName =
  'w-full rounded-full border border-[color:var(--color-border-strong)] bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-black'

export default SignupPage
