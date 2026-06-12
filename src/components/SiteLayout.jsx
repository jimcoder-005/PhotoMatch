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
      <header className="sticky top-0 z-[100] border-b border-[color:var(--color-stroke)] bg-white/92 backdrop-blur">
        <div className="flex w-full items-center justify-between px-4 py-4 lg:px-6">
          <NavLink
            to={currentUser?.role === 'client' ? '/book' : currentUser?.role === 'photographer' ? '/portfolio' : '/'}
            className="flex items-center gap-3"
          >
            <img
              src="/photomatch-logo.jpeg"
              alt="PhotoMatch logo"
              className="h-11 w-11 object-contain"
            />
            <span className="flex flex-col">
              <span className="font-display text-3xl leading-none text-ink">PhotoMatch</span>
              <span className="text-xs uppercase tracking-[0.35em] text-soft-ink">Creator Marketplace</span>
            </span>
          </NavLink>

          <nav className={`relative z-[110] hidden items-center text-sm font-semibold text-soft-ink md:flex ${
            isPhotographer
              ? 'rounded-full border border-[color:var(--color-stroke)] bg-white p-2 shadow-[0_14px_40px_rgba(0,0,0,0.06)]'
              : 'gap-2 rounded-full border border-[color:var(--color-stroke)] bg-white p-2 shadow-[0_14px_40px_rgba(0,0,0,0.06)]'
          }`}>
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `relative rounded-full px-4 py-2 font-semibold transition ${
                    isActive
                      ? 'bg-[#111111] !text-white shadow-[0_12px_24px_rgba(0,0,0,0.14)]'
                      : 'text-soft-ink hover:bg-[#f3f4f6] hover:text-ink'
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
                  className="rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-2 text-sm font-semibold text-ink transition hover:bg-[#f5f5f5]"
                >
                  Log In
                </NavLink>
                <NavLink
                  to="/signup"
                  className="rounded-full bg-olive px-5 py-2 text-sm font-semibold !text-white transition hover:bg-[#2a2a2a]"
                >
                  Sign Up
                </NavLink>
              </>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="rounded-full border border-[color:var(--color-stroke)] bg-white px-5 py-2 text-sm font-semibold text-ink transition hover:bg-[#f5f5f5]"
              >
                {isLoggingOut ? 'Logging Out...' : 'Log Out'}
              </button>
            )}
          </div>
        </div>

        <div className="relative z-[110] mt-1 w-full px-4 pb-3 md:hidden lg:px-6">
          <nav className={`flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            isPhotographer
              ? 'gap-2 rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-white p-2 shadow-[0_14px_40px_rgba(0,0,0,0.06)]'
              : 'gap-2 rounded-[1.6rem] border border-[color:var(--color-stroke)] bg-white p-2 shadow-[0_14px_40px_rgba(0,0,0,0.06)]'
          }`}>
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#111111] !text-white shadow-[0_12px_24px_rgba(0,0,0,0.14)]'
                      : 'bg-[#f3f4f6] text-soft-ink'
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
              <NavLink to="/signup" className="rounded-full bg-olive px-4 py-2 text-sm font-semibold !text-white">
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

      <footer className="border-t border-[color:var(--color-stroke)] bg-white">
        <div className="mx-auto flex max-w-7xl justify-center px-6 py-8 lg:px-10">
          <p className="text-center text-sm font-medium text-soft-ink">@2026 PhotoMatch. All rights reserved. Built by Jimmy Sin</p>
        </div>
      </footer>

      <AuthPromptModal />
    </div>
  )
}

export default SiteLayout
