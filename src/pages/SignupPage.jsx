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

const signupShowcaseImage = '/auth/signup-workspace-showcase.png'

function SignupPage() {
  const location = useLocation()
  const role = useMemo(() => getRoleFromPath(location.pathname), [location.pathname])

  usePageTitle(
    role === 'photographer'
      ? 'Photographer Sign Up | PhotoMatch'
      : role === 'client'
        ? 'Client Sign Up | PhotoMatch'
        : 'Sign Up | PhotoMatch',
  )

  const navigate = useNavigate()
  const { signup } = useAuth()
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: role || 'client',
  })
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const redirectTo = new URLSearchParams(location.search).get('redirect') || ''
  const isRoleLocked = Boolean(role)
  const selectedRole = role || form.role

  function handleSelectRole(nextRole) {
    if (isRoleLocked) {
      return
    }

    setForm((current) => ({ ...current, role: nextRole }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccessMessage('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      const user = await signup({
        ...form,
        role: selectedRole,
      })

      if (user?.requiresEmailConfirmation) {
        setSuccessMessage(
          'Account created. Please confirm your email first, then log in from the correct workspace.',
        )
        return
      }

      navigate(getDestinationForUser(user, redirectTo))
    } catch (submissionError) {
      setError(submissionError.message)
    }
  }

  return (
    <div className="mx-auto max-w-[92rem] px-6 py-4 lg:px-8">
      <section className="overflow-hidden rounded-[2rem] bg-white shadow-[0_25px_80px_rgba(17,17,17,0.06)]">
        <div className="grid lg:grid-cols-[1.03fr_0.97fr]">
          <div className="px-6 py-5 sm:px-8 sm:py-6 lg:px-10 lg:py-6">
            <h1 className="max-w-[10ch] font-display text-[3.3rem] leading-[0.95] text-ink sm:text-[3.9rem]">
              Create your PhotoMatch account
            </h1>
            <p className="mt-4 max-w-xl text-[0.98rem] leading-7 text-soft-ink">
              Keep client and photographer accounts separate so each side enters the right PhotoMatch experience.
            </p>

            <div className="mt-6">
              <p className="text-sm font-semibold text-ink">Choose your workspace</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {roleOptions.map((option) => {
                  const isActive = selectedRole === option.value

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelectRole(option.value)}
                      disabled={isRoleLocked && !isActive}
                      className={`relative rounded-[1.2rem] border p-3.5 text-left transition ${
                        isActive
                          ? 'border-[#111111] bg-white shadow-[0_12px_35px_rgba(17,17,17,0.08)]'
                          : 'border-[color:rgba(17,17,17,0.08)] bg-white hover:border-[color:rgba(17,17,17,0.18)] hover:shadow-[0_10px_28px_rgba(17,17,17,0.05)]'
                      } ${isRoleLocked && !isActive ? 'cursor-not-allowed opacity-60' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span
                          className={`flex h-12 w-12 items-center justify-center rounded-full border ${
                            isActive
                              ? 'border-[rgba(17,17,17,0.12)] bg-white text-ink'
                              : 'border-[rgba(17,17,17,0.08)] bg-[#fafafa] text-ink'
                          }`}
                        >
                          {option.value === 'client' ? <UserGroupIcon /> : <CameraIcon />}
                        </span>
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                            isActive
                              ? 'border-[#111111] bg-[#111111] text-white'
                              : 'border-[color:rgba(17,17,17,0.12)] bg-white text-transparent'
                          }`}
                        >
                          <CheckIcon />
                        </span>
                      </div>

                      <h2 className="mt-4 font-display text-[1.8rem] leading-[1.04] text-ink">{option.title}</h2>
                      <p className="mt-2 max-w-[24ch] text-[0.95rem] leading-6 text-soft-ink">{option.description}</p>
                    </button>
                  )
                })}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              <FormField label="Full name">
                <div className={fieldShellClassName}>
                  <UserIcon />
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                    placeholder="Enter your full name"
                    className={inputClassName}
                    required
                  />
                </div>
              </FormField>

              <div className="grid gap-4 sm:grid-cols-2">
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

                <FormField label="Phone number">
                  <div className={fieldShellClassName}>
                    <PhoneIcon />
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                      placeholder="1234 5678"
                      className={inputClassName}
                      required
                    />
                  </div>
                </FormField>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Password">
                  <div className={fieldShellClassName}>
                    <LockIcon />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                      placeholder="........"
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

                <FormField label="Confirm password">
                  <div className={fieldShellClassName}>
                    <LockIcon />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={form.confirmPassword}
                      onChange={(event) => setForm((current) => ({ ...current, confirmPassword: event.target.value }))}
                      placeholder="........"
                      className={inputClassName}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((current) => !current)}
                      className="text-soft-ink transition hover:text-ink"
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </div>
                </FormField>
              </div>

              {error ? (
                <p className="rounded-[1.2rem] border border-[#efc3c3] bg-[#fff5f5] px-4 py-3 text-sm text-[#9f3a38]">
                  {error}
                </p>
              ) : null}

              {successMessage ? (
                <p className="rounded-[1.2rem] border border-[#cfe3c8] bg-[#f5fbf1] px-4 py-3 text-sm text-[#40663d]">
                  {successMessage}
                </p>
              ) : null}

              <button
                type="submit"
                className="w-full rounded-[1rem] bg-[#111111] px-6 py-3.5 text-base font-semibold text-white transition hover:bg-[#222222]"
              >
                Create Account
              </button>
            </form>

            <p className="mt-4 text-center text-sm text-soft-ink">
              Already have an account?{' '}
              <Link
                to={
                  selectedRole === 'photographer'
                    ? `/login/photographer${buildRedirectQuery(redirectTo)}`
                    : `/login/client${buildRedirectQuery(redirectTo)}`
                }
                className="font-semibold text-ink underline underline-offset-4"
              >
                Log in
              </Link>
            </p>
          </div>

          <div className="hidden bg-white p-2 lg:block">
            <div className="relative h-full min-h-[43rem] overflow-hidden rounded-[1.7rem] bg-white">
              <img
                src={signupShowcaseImage}
                alt="PhotoMatch signup showcase"
                className="absolute inset-0 h-full w-full object-cover"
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

function UserIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="8" r="4" />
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

function PhoneIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.77.63 2.61a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6.27 6.27l1.29-1.29a2 2 0 0 1 2.11-.45c.84.3 1.71.51 2.61.63A2 2 0 0 1 22 16.92Z" />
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
  'flex items-center gap-3 rounded-[1rem] border border-[color:var(--color-border-strong)] bg-white px-4 py-3.5 text-soft-ink transition focus-within:border-black'

const inputClassName =
  'w-full border-0 bg-transparent p-0 text-base text-ink outline-none placeholder:text-[#a1a1aa]'

export default SignupPage
