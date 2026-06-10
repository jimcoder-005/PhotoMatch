import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function AuthPromptModal() {
  const { authPrompt, closeAuthPrompt } = useAuth()

  if (!authPrompt) {
    return null
  }

  const loginTarget = authPrompt.redirectTo
    ? `/login/client?redirect=${encodeURIComponent(authPrompt.redirectTo)}`
    : '/login'
  const signupTarget = authPrompt.redirectTo
    ? `/signup/client?redirect=${encodeURIComponent(authPrompt.redirectTo)}`
    : '/signup'

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/45 px-4 py-6 backdrop-blur-sm"
      onClick={closeAuthPrompt}
    >
      <div
        className="w-full max-w-xl rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] p-7 shadow-[0_30px_80px_rgba(43,36,31,0.25)] sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">Client access</p>
        <h2 className="mt-4 font-display text-5xl leading-none text-ink">{authPrompt.title}</h2>
        <p className="mt-5 text-base leading-8 text-soft-ink">{authPrompt.description}</p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to={signupTarget}
            onClick={closeAuthPrompt}
            className="rounded-full bg-olive px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#46523f]"
          >
            Create Client Account
          </Link>
          <Link
            to={loginTarget}
            onClick={closeAuthPrompt}
            className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-center text-sm font-semibold text-ink transition hover:bg-sand"
          >
            Log In
          </Link>
        </div>
      </div>
    </div>
  )
}

export default AuthPromptModal
