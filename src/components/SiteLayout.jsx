import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import AuthPromptModal from './AuthPromptModal'
import { useAuth } from '../context/AuthContext'

const guestLinks = [
  { name: 'Home', to: '/' },
  { name: 'Smart Match', to: '/book' },
  { name: 'Event', to: '/event' },
  { name: 'Photographers', to: '/photographers' },
  { name: 'Listings', to: '/photography-jobs' },
  { name: 'For Photographers', to: '/for-photographers' },
]

const clientLinks = [
  { name: 'Smart Match', to: '/book' },
  { name: 'Event', to: '/portfolio' },
  { name: 'Photographers', to: '/photographers' },
  { name: 'Listings', to: '/photography-jobs' },
  { name: 'Messages', to: '/messages' },
  { name: 'Compare', to: '/compare-shortlist' },
  { name: 'My Dashboard', to: '/dashboard' },
]

const photographerLinks = [
  { name: 'Portfolio', to: '/portfolio' },
  { name: 'Listings', to: '/photography-jobs' },
  { name: 'Messages', to: '/photographer-enquiries' },
  { name: 'Packages', to: '/photographer/packages-pricing' },
  { name: 'Calendar', to: '/photographer-calendar' },
  { name: 'Profile Settings', to: '/photographer/profile-settings' },
  { name: 'My Dashboard', to: '/photographer-dashboard' },
]

function SiteLayout() {
  const navigate = useNavigate()
  const { currentUser, isAuthenticated, logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const navLinks = !currentUser
    ? guestLinks
    : currentUser.role === 'photographer'
      ? photographerLinks
      : clientLinks
  const isPhotographer = currentUser?.role === 'photographer'

  async function handleLogout() {
    if (isLoggingOut) {
      return
    }

    setIsLoggingOut(true)

    try {
      await logout()
      navigate('/', { replace: true })
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-[100] border-b border-[color:var(--color-stroke)] bg-[rgba(255,250,244,0.82)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
          <NavLink to={currentUser?.role === 'client' ? '/book' : currentUser?.role === 'photographer' ? '/portfolio' : '/'} className="flex flex-col">
            <span className="font-display text-3xl leading-none text-ink">PhotoMatch</span>
            <span className="text-xs uppercase tracking-[0.35em] text-soft-ink">Creator Marketplace</span>
          </NavLink>

          <nav className={`relative z-[110] hidden items-center text-sm font-semibold text-soft-ink md:flex ${
            isPhotographer
              ? 'rounded-full border border-[color:var(--color-stroke)] bg-white/78 p-2 shadow-[0_14px_40px_rgba(73,56,37,0.08)]'
              : 'gap-2 rounded-full border border-[color:var(--color-stroke)] bg-white/78 p-2 shadow-[0_14px_40px_rgba(73,56,37,0.08)]'
          }`}>
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative rounded-full px-4 py-2 font-semibold transition ${
                    isActive
                      ? 'bg-[#2B2723] !text-white shadow-[0_12px_24px_rgba(43,39,35,0.18)]'
                      : 'text-soft-ink hover:bg-[#f7f1e7] hover:text-ink'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </nav>

          <div className="relative z-[110] hidden items-center gap-3 md:flex">
            {!isAuthenticated ? (
              <>
                <NavLink
                  to="/login"
                  className="rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-2 text-sm font-semibold text-ink transition hover:bg-sand"
                >
                  Log In
                </NavLink>
                <NavLink
                  to="/signup"
                  className="rounded-full bg-olive px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#46523f]"
                >
                  Sign Up
                </NavLink>
              </>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-2 text-sm font-semibold text-ink transition hover:bg-sand"
              >
                {isLoggingOut ? 'Logging Out...' : 'Log Out'}
              </button>
            )}
          </div>
        </div>

        <div className="relative z-[110] mx-auto mt-1 w-full max-w-7xl px-6 pb-3 md:hidden lg:px-10">
          <nav className={`flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            isPhotographer
              ? 'gap-2 rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-white/82 p-2 shadow-[0_14px_40px_rgba(73,56,37,0.08)]'
              : 'gap-2 rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-white/82 p-2 shadow-[0_14px_40px_rgba(73,56,37,0.08)]'
          }`}>
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#2B2723] !text-white'
                      : 'bg-[#fffaf4] text-soft-ink'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </nav>

          {!isAuthenticated ? (
            <div className="mt-3 flex gap-2">
              <NavLink to="/login" className="rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-sm font-semibold text-ink">
                Log In
              </NavLink>
              <NavLink to="/signup" className="rounded-full bg-olive px-4 py-2 text-sm font-semibold text-white">
                Sign Up
              </NavLink>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="mt-3 rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-2 text-sm font-semibold text-ink"
            >
              {isLoggingOut ? 'Logging Out...' : 'Log Out'}
            </button>
          )}
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="border-t border-[color:var(--color-stroke)] bg-[rgba(255,250,244,0.92)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 lg:flex-row lg:items-end lg:justify-between lg:px-10">
          <div>
            <p className="font-display text-3xl text-ink">PhotoMatch</p>
            <p className="mt-2 max-w-xl text-sm leading-7 text-soft-ink">
              A niche marketplace for photography and videography, designed to help clients find
              the right creator and send a guided Smart Match request in one place.
            </p>
          </div>

          <div className="flex gap-6 text-sm font-semibold text-soft-ink">
            <a href="mailto:hello@photomatch.com">hello@photomatch.com</a>
            <a href="https://wa.me/6591234567" target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          </div>
        </div>
      </footer>

      <AuthPromptModal />
    </div>
  )
}

export default SiteLayout
