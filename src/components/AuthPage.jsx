import { useState } from 'react'
import {
  ArrowLeft,
  Building2,
  ShieldCheck,
  Lock,
  Info,
  AlertCircle,
  KeyRound,
  UserPlus,
  LogIn,
} from 'lucide-react'
import Logo from './Logo'
import { BUSINESS_TYPES, PRECREATED_OFFICERS } from '../data/seedData'
import {
  authenticateBusinessUser,
  authenticateOfficer,
  registerBusinessUser,
} from '../utils/storage'

export default function AuthPage({ onBack, onAuthSuccess }) {
  const [roleTab, setRoleTab] = useState('business') // 'business' | 'officer'
  const [businessMode, setBusinessMode] = useState('login') // 'login' | 'signup'
  const [error, setError] = useState('')

  // Business Login state
  const [bizLoginEmail, setBizLoginEmail] = useState('')
  const [bizLoginPassword, setBizLoginPassword] = useState('')

  // Business Sign Up state
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [signupEmail, setSignupEmail] = useState('')
  const [businessType, setBusinessType] = useState(BUSINESS_TYPES[0])
  const [signupPassword, setSignupPassword] = useState('')

  // Ministry Officer Login state
  const [officerEmail, setOfficerEmail] = useState('')
  const [officerPassword, setOfficerPassword] = useState('')

  function switchRoleTab(nextRole) {
    setRoleTab(nextRole)
    setError('')
  }

  function switchBusinessMode(nextMode) {
    setBusinessMode(nextMode)
    setError('')
  }

  function handleBusinessLogin(e) {
    e.preventDefault()
    setError('')
    const result = authenticateBusinessUser(bizLoginEmail, bizLoginPassword)
    if (!result.ok) {
      setError(result.error)
      return
    }
    onAuthSuccess(result.user, `Signed in as ${result.user.fullName} (${result.user.businessType}).`)
  }

  function handleBusinessSignUp(e) {
    e.preventDefault()
    setError('')

    if (!fullName.trim() || !phone.trim() || !signupEmail.trim() || !signupPassword) {
      setError('Please complete all required registration fields.')
      return
    }
    if (signupPassword.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    const result = registerBusinessUser({
      fullName,
      phone,
      email: signupEmail,
      businessType,
      password: signupPassword,
    })

    if (!result.ok) {
      setError(result.error)
      return
    }
    onAuthSuccess(
      result.user,
      `Account created! Welcome, ${result.user.fullName} (${result.user.businessType}).`
    )
  }

  function handleOfficerLogin(e) {
    e.preventDefault()
    setError('')
    const result = authenticateOfficer(officerEmail, officerPassword)
    if (!result.ok) {
      setError(result.error)
      return
    }
    onAuthSuccess(
      result.user,
      `Officer session active: ${result.user.fullName} — ${result.user.department}.`
    )
  }

  function fillOfficerDemo(officer) {
    setOfficerEmail(officer.email)
    setOfficerPassword(officer.password)
    setError('')
  }

  function fillBusinessDemo() {
    setBizLoginEmail('investor@bharatalloys.in')
    setBizLoginPassword('demo123')
    setError('')
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-civic-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Public Dashboard
      </button>

      <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-12">
        {/* Left Institutional Context Panel */}
        <aside className="flex flex-col justify-between bg-civic-900 p-7 text-white sm:p-9 lg:col-span-5">
          <div>
            <Logo inverted />
            <h1 className="mt-8 font-display text-2xl font-bold leading-snug tracking-tight">
              Unified Portal Access
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-sky-100/80">
              Sign in to access the multi-department industrial clearance gateway.
              Choose your role to continue.
            </p>

            <div className="mt-8 space-y-4">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                  <Building2 className="h-4 w-4 text-sky-300" />
                  Business User (Companies / Investors)
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-sky-100/75">
                  Create a new company account or log in to manage future clearance
                  submissions and track approvals.
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                  <ShieldCheck className="h-4 w-4 text-emerald-300" />
                  Ministry Officer (Government Officials)
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-sky-100/75">
                  Restricted official sign-in only. Government accounts are
                  pre-created in the database.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-2 border-t border-white/10 pt-5 text-xs text-sky-100/70">
            <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
            <span>Phase 1 local authentication stored in browser localStorage.</span>
          </div>
        </aside>

        {/* Right Auth Form Panel */}
        <section className="p-6 sm:p-9 lg:col-span-7">
          {/* Role Switcher Tabs */}
          <div
            role="tablist"
            aria-label="Select login account type"
            className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={roleTab === 'business'}
              onClick={() => switchRoleTab('business')}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
                roleTab === 'business'
                  ? 'bg-white text-civic-900 shadow-xs ring-1 ring-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 className="h-4 w-4" />
              <span>Business User</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={roleTab === 'officer'}
              onClick={() => switchRoleTab('officer')}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
                roleTab === 'officer'
                  ? 'bg-civic-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Ministry Officer</span>
            </button>
          </div>

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* BUSINESS USER VIEW */}
          {roleTab === 'business' && (
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {businessMode === 'login'
                      ? 'Business User Login'
                      : 'Register Business Account'}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    For companies, LLPs, sole proprietorships, and investors
                  </p>
                </div>

                {/* Login / Sign Up Sub-Toggle */}
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => switchBusinessMode('login')}
                    className={`cursor-pointer rounded-md px-3 py-1.5 transition ${
                      businessMode === 'login'
                        ? 'bg-white text-civic-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => switchBusinessMode('signup')}
                    className={`cursor-pointer rounded-md px-3 py-1.5 transition ${
                      businessMode === 'signup'
                        ? 'bg-white text-civic-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              </div>

              {businessMode === 'login' ? (
                <form onSubmit={handleBusinessLogin} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="biz-login-email"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Email Address
                    </label>
                    <input
                      id="biz-login-email"
                      type="email"
                      required
                      value={bizLoginEmail}
                      onChange={(e) => setBizLoginEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="biz-login-password"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Password
                    </label>
                    <input
                      id="biz-login-password"
                      type="password"
                      required
                      value={bizLoginPassword}
                      onChange={(e) => setBizLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>

                  <button
                    type="submit"
                    className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-civic-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-civic-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
                  >
                    <LogIn className="h-4 w-4" />
                    Sign In as Business User
                  </button>

                  {/* Demo Business Credentials */}
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">Demo Investor:</span>{' '}
                        <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-civic-900 ring-1 ring-slate-200">
                          investor@bharatalloys.in
                        </code>{' '}
                        /{' '}
                        <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-civic-900 ring-1 ring-slate-200">
                          demo123
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={fillBusinessDemo}
                        className="shrink-0 cursor-pointer rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-civic-900 transition hover:bg-civic-50"
                      >
                        Fill
                      </button>
                    </div>
                  </div>

                  <p className="text-center text-xs text-slate-500">
                    New investor or company?{' '}
                    <button
                      type="button"
                      onClick={() => switchBusinessMode('signup')}
                      className="cursor-pointer font-semibold text-civic-800 underline-offset-2 hover:underline"
                    >
                      Create a Business Account
                    </button>
                  </p>
                </form>
              ) : (
                <form onSubmit={handleBusinessSignUp} className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="biz-fullname"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="biz-fullname"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g., Arjun Mehta"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="biz-phone"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Phone Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="biz-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="biz-signup-email"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="biz-signup-email"
                      type="email"
                      required
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      placeholder="contact@yourcompany.com"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="biz-type"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Business Type <span className="text-rose-500">*</span>
                      </label>
                      <select
                        id="biz-type"
                        required
                        value={businessType}
                        onChange={(e) => setBusinessType(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      >
                        {BUSINESS_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="biz-signup-password"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Create Password <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="biz-signup-password"
                        type="password"
                        required
                        minLength={6}
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        placeholder="Min. 6 characters"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-civic-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-civic-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
                  >
                    <UserPlus className="h-4 w-4" />
                    Create Business Account
                  </button>

                  <p className="text-center text-xs text-slate-500">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => switchBusinessMode('login')}
                      className="cursor-pointer font-semibold text-civic-800 underline-offset-2 hover:underline"
                    >
                      Sign In
                    </button>
                  </p>
                </form>
              )}
            </div>
          )}

          {/* MINISTRY OFFICER VIEW (LOGIN ONLY — NO SIGN UP) */}
          {roleTab === 'officer' && (
            <div className="mt-6">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-civic-100 bg-civic-50 px-2.5 py-0.5 text-[11px] font-semibold text-civic-800">
                  <Lock className="h-3 w-3" />
                  Login Only
                </div>
                <h2 className="mt-2 font-display text-xl font-bold text-slate-900">
                  Ministry Officer Login
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Authorized portal access for government department officials
                </p>
              </div>

              {/* Required official note */}
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs font-medium text-sky-950">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
                <span>Government accounts are pre-created in the database.</span>
              </div>

              <form onSubmit={handleOfficerLogin} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="officer-email"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Official Government Email
                  </label>
                  <input
                    id="officer-email"
                    type="email"
                    required
                    value={officerEmail}
                    onChange={(e) => setOfficerEmail(e.target.value)}
                    placeholder="officer@fire.gov"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="officer-password"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Password
                  </label>
                  <input
                    id="officer-password"
                    type="password"
                    required
                    value={officerPassword}
                    onChange={(e) => setOfficerPassword(e.target.value)}
                    placeholder="Enter officer password"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-civic-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-civic-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Sign In as Ministry Officer
                </button>
              </form>

              {/* Demo Officer Credentials */}
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <KeyRound className="h-3.5 w-3.5 text-civic-800" />
                  <span>Demo Government Credentials</span>
                </div>
                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {PRECREATED_OFFICERS.map((officer) => (
                    <div
                      key={officer.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800">
                          {officer.department}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-600">
                          {officer.email} <span className="text-slate-300">/</span>{' '}
                          {officer.password}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => fillOfficerDemo(officer)}
                        className="shrink-0 cursor-pointer rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-civic-900 transition hover:bg-civic-900 hover:text-white"
                      >
                        Use
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
