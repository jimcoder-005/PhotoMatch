import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

const roleOptions = [
  {
    value: 'client',
    title: 'Client',
    description: 'Find photographers, manage requests and bookings.',
    loginPath: '/login/client',
    signupPath: '/signup/client',
  },
  {
    value: 'photographer',
    title: 'Photographer',
    description: 'Manage portfolio, calendar and client enquiries.',
    loginPath: '/login/photographer',
    signupPath: '/signup/photographer',
  },
]

const loginShowcaseImage = '/auth/login-workspace-showcase.png?v=2'

function LoginPage() {
  const location = useLocation()
  const role = useMemo(() => getRoleFromPath(location.pathname), [location.pathname])

  usePageTitle(
    role === 'photographer'
      ? 'Photographer Log In | PhotoMatch'
      : role === 'client'
        ? 'Client Log In | PhotoMatch'
        : 'Log In | PhotoMatch',
  )

  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)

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

  function handleRoleSelect(nextRole) {
    const nextPath = nextRole === 'photographer' ? '/login/photographer' : '/login/client'
    navigate(`${nextPath}${buildRedirectQuery(redirectTo)}`)
  }

  return (
    <div className="mx-auto max-w-[92rem] px-6 py-6 lg:px-8">
      <section className="overflow-hidden rounded-[2rem] bg-white shadow-[0_25px_80px_rgba(17,17,17,0.06)]">
        <div className="grid lg:grid-cols-[1.03fr_0.97fr]">
          <div className="px-6 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-8">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-soft-ink">Welcome back</p>
            <h1 className="mt-4 max-w-[10ch] font-display text-[4rem] leading-[0.92] text-ink sm:text-[4.6rem]">
              Log in to PhotoMatch
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-soft-ink">
              Access your workspace to continue finding, booking and creating beautiful photography experiences.
            </p>

            <div className="mt-8">
              <p className="text-sm font-semibold text-ink">Choose your workspace</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {roleOptions.map((option) => {
                  const isActive = selectedRole === option.value

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleRoleSelect(option.value)}
                      className={`relative rounded-[1.25rem] border p-4 text-left transition ${
                        isActive
                          ? 'border-[#111111] bg-white shadow-[0_12px_35px_rgba(17,17,17,0.08)]'
                          : 'border-[color:rgba(17,17,17,0.08)] bg-white hover:border-[color:rgba(17,17,17,0.18)] hover:shadow-[0_10px_28px_rgba(17,17,17,0.05)]'
                      }`}
                    >
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-full ${
                          isActive ? 'bg-[#111111] text-white' : 'bg-[#f3f4f6] text-ink'
                        }`}
                      >
                        {option.value === 'client' ? <UserGroupIcon /> : <CameraIcon />}
                      </div>

                      {isActive ? (
                        <span className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-white">
                          <CheckIcon />
                        </span>
                      ) : null}

                      <h2 className="mt-5 text-[1.85rem] font-medium leading-none text-ink">{option.title}</h2>
                      <p className="mt-2 max-w-[24ch] text-[0.95rem] leading-6 text-soft-ink">{option.description}</p>
                    </button>
                  )
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <FormField label="Email address">
                <div className={fieldShellClassName}>
                  <MailIcon />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                    placeholder="you@example.com"
                    className={inputClassName}
                    required
                  />
                </div>
              </FormField>

              <FormField label="Password">
                <div className={fieldShellClassName}>
                  <LockIcon />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                    placeholder="Enter your password"
                    className={inputClassName}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    className="text-soft-ink transition hover:text-ink"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
              </FormField>

              <div className="flex flex-col gap-3 text-sm text-soft-ink sm:flex-row sm:items-center sm:justify-between">
                <label className="inline-flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-5 w-5 rounded-[0.35rem] border border-[color:var(--color-border-strong)]"
                  />
                  <span>Remember me</span>
                </label>
                <a href="#" className="underline underline-offset-4 transition hover:text-ink">
                  Forgot password?
                </a>
              </div>

              {error ? (
                <p className="rounded-[1.2rem] border border-[#efc3c3] bg-[#fff5f5] px-4 py-3 text-sm text-[#9f3a38]">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                className="w-full rounded-[1rem] bg-[#111111] px-6 py-3.5 text-base font-semibold text-white transition hover:bg-[#222222]"
              >
                Log In
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-soft-ink">
              Need a new account?{' '}
              <Link
                to={
                  selectedRole === 'photographer'
                    ? `/signup/photographer${buildRedirectQuery(redirectTo)}`
                    : `/signup/client${buildRedirectQuery(redirectTo)}`
                }
                className="font-semibold text-ink underline underline-offset-4"
              >
                Create account
              </Link>
            </p>
          </div>

          <div className="hidden bg-white p-2 lg:block">
            <div className="relative h-full min-h-[48rem] overflow-hidden rounded-[1.7rem] bg-white">
              <img
                src={loginShowcaseImage}
                alt="Photography workspace showcase"
                className="absolute inset-0 h-full w-full object-cover object-right"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function FormField({ label, children }) {
  return (
    <label className="block">
      <span className="mb-3 block text-sm font-medium text-ink">{label}</span>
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

function CameraIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 7h3l1.5-2h7L17 7h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  )
}

function UserGroupIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
      <circle cx="9.5" cy="7" r="3.5" />
      <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M14.5 3.13a3.5 3.5 0 0 1 0 6.74" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="11" width="16" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 1 1 8 0v3" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3 3 18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c6.4 0 10 8 10 8a17.6 17.6 0 0 1-3.2 4.19" />
      <path d="M6.61 6.61A17.32 17.32 0 0 0 2 12s3.6 8 10 8a9.77 9.77 0 0 0 5.39-1.61" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 5 5L20 7" />
    </svg>
  )
}

const fieldShellClassName =
  'flex items-center gap-3 rounded-[1rem] border border-[color:var(--color-border-strong)] bg-white px-4 py-4 text-soft-ink transition focus-within:border-black'

const inputClassName =
  'w-full border-0 bg-transparent p-0 text-base text-ink outline-none placeholder:text-[#a1a1aa]'

export default LoginPage
