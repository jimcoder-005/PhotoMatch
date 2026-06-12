import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

const roleOptions = [
  {
    value: 'client',
    title: 'Client Login',
    description: 'Use Smart Match, save photographers, and manage your messages.',
    loginPath: '/login/client',
    signupPath: '/signup/client',
  },
  {
    value: 'photographer',
    title: 'Photographer Login',
    description: 'Access your photographer dashboard, portfolio tools, and inbound client conversations.',
    loginPath: '/login/photographer',
    signupPath: '/signup/photographer',
  },
]

function LoginPage() {
  const location = useLocation()
  const role = useMemo(() => getRoleFromPath(location.pathname), [location.pathname])

  usePageTitle(role === 'photographer' ? 'Photographer Log In | PhotoMatch' : role === 'client' ? 'Client Log In | PhotoMatch' : 'Log In | PhotoMatch')

  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  const redirectTo = new URLSearchParams(location.search).get('redirect') || '/'
  const selectedRole = role || 'client'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    try {
      const user = await login({
        ...form,
        role: selectedRole,
      })

      if (user.role !== selectedRole) {
        throw new Error(
          selectedRole === 'photographer'
            ? 'This account is registered as a client. Please use the client login instead.'
            : 'This account is registered as a photographer. Please use the photographer login instead.',
        )
      }

      navigate(getDestinationForUser(user, redirectTo))
    } catch (submissionError) {
      setError(submissionError.message)
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-16 lg:px-10">
      <div className="rounded-[2.4rem] border border-[color:var(--color-stroke)] bg-white p-8 shadow-[0_20px_60px_rgba(0,0,0,0.06)] sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.32em] text-soft-ink">Welcome back</p>
        <h1 className="mt-5 font-display text-6xl leading-none text-ink">
          {selectedRole === 'photographer' ? 'Log in as a photographer' : selectedRole === 'client' ? 'Log in as a client' : 'Choose your login type'}
        </h1>
        <p className="mt-5 text-base leading-8 text-soft-ink">
          Keep client and photographer access separate so each side enters the right PhotoMatch workspace.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <label className="block rounded-[1.8rem] border border-[color:var(--color-stroke)] bg-[var(--color-surface)] px-5 py-4">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-soft-ink">Login type</span>
            <select
              value={selectedRole}
              onChange={(event) => {
                const nextRole = event.target.value
                const nextPath = nextRole === 'photographer' ? '/login/photographer' : '/login/client'
                navigate(`${nextPath}${buildRedirectQuery(redirectTo)}`)
              }}
              className="mt-3 w-full bg-transparent text-base font-semibold text-ink outline-none"
            >
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.value === 'photographer' ? 'Photographer account' : 'Client account'}
                </option>
              ))}
            </select>
          </label>

          <FormField label="Email address">
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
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

          {error ? (
            <p className="rounded-2xl border border-[#efc3c3] bg-[#fff5f5] px-4 py-3 text-sm text-[#9f3a38]">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="w-full rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2a2a2a]"
          >
            {selectedRole === 'photographer' ? 'Log In as Photographer' : 'Log In as Client'}
          </button>
        </form>

        <p className="mt-6 text-sm text-soft-ink">
          Need a new account?{' '}
          <Link
            to={selectedRole === 'photographer'
              ? `/signup/photographer${buildRedirectQuery(redirectTo)}`
              : `/signup/client${buildRedirectQuery(redirectTo)}`}
            className="font-semibold text-ink"
          >
            {selectedRole === 'photographer' ? 'Create photographer account' : 'Create client account'}
          </Link>
        </p>

      </div>
    </div>
  )
}

function FormField({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-soft-ink">{label}</span>
      {children}
    </label>
  )
}

function buildRedirectQuery(redirectTo) {
  return redirectTo && redirectTo !== '/' ? `?redirect=${encodeURIComponent(redirectTo)}` : ''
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

export default LoginPage
