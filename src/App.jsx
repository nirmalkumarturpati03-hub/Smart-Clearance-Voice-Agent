import { useCallback, useEffect, useMemo, useState } from 'react'
import { CheckCircle2, X, Database, AlertTriangle, Loader2 } from 'lucide-react'
import Header from './components/Header'
import Logo from './components/Logo'
import SummarySection from './components/SummarySection'
import ApplicationGrid from './components/ApplicationGrid'
import AuthPage from './components/AuthPage'
import BusinessDashboard from './components/business/BusinessDashboard'
import OfficerDashboard from './components/officer/OfficerDashboard'
import { MINISTRIES as FALLBACK_MINISTRIES, getApplicationMeta } from './data/seedData'
import { isSupabaseConfigured } from './lib/supabase'
import {
  actOnApplicationStage,
  createNotification,
  fetchApplications,
  fetchBusinessProfile,
  fetchMinistries,
  fetchNotifications,
  fetchVaultDocuments,
  getCurrentSessionUser,
  replyToQuery,
  resubmitRejectedApplication,
  signOutUser,
  submitNewApplication,
  subscribeToUpdates,
  upsertBusinessProfile,
  upsertVaultDocument,
} from './services/api'

export default function App() {
  const [ministries, setMinistries] = useState(FALLBACK_MINISTRIES)
  const [applications, setApplications] = useState([])
  const [notifications, setNotifications] = useState([])
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [vault, setVault] = useState({})
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [errorBanner, setErrorBanner] = useState('')
  const [activeView, setActiveView] = useState('dashboard') // 'dashboard' | 'auth' | 'business' | 'officer'
  const [activeFilter, setActiveFilter] = useState('Approved')
  const [notice, setNotice] = useState(null)

  const refreshData = useCallback(async () => {
    if (!isSupabaseConfigured) return
    try {
      const [dbMinistries, dbApps, dbNotifs] = await Promise.all([
        fetchMinistries(),
        fetchApplications(),
        fetchNotifications(),
      ])
      if (dbMinistries.length > 0) setMinistries(dbMinistries)
      setApplications(dbApps)
      setNotifications(dbNotifs)
      setErrorBanner('')
    } catch (err) {
      setErrorBanner(
        err.message ||
          'Failed to load data from Supabase. Verify supabase/schema.sql has been executed.'
      )
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true

    async function bootstrap() {
      setLoading(true)
      try {
        const [sessionUser] = await Promise.all([
          getCurrentSessionUser(),
          refreshData(),
        ])
        if (!active) return
        setUser(sessionUser)
        if (sessionUser?.role === 'business') {
          const [bizProfile, bizVault] = await Promise.all([
            fetchBusinessProfile(sessionUser.id),
            fetchVaultDocuments(sessionUser.id),
          ])
          if (!active) return
          setProfile(bizProfile)
          setVault(bizVault)
        }
      } catch (err) {
        if (active) setErrorBanner(err.message || 'Supabase initialization failed.')
      } finally {
        if (active) setLoading(false)
      }
    }

    bootstrap()
    const unsubscribe = subscribeToUpdates(() => {
      refreshData()
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [refreshData])

  const counts = useMemo(() => {
    let approved = 0
    let pending = 0
    let query = 0
    let rejected = 0

    applications.forEach((app) => {
      const { status } = getApplicationMeta(app)
      if (status === 'Approved') approved += 1
      else if (status === 'Rejected') rejected += 1
      else if (status === 'Query') query += 1
      else pending += 1
    })

    return {
      Approved: approved,
      Pending: pending,
      Query: query,
      Rejected: rejected,
    }
  }, [applications])

  const stats = useMemo(
    () => ({
      ministries: ministries.length,
      total: applications.length,
      approved: counts.Approved,
      pending: counts.Pending,
      query: counts.Query,
      rejected: counts.Rejected,
    }),
    [ministries.length, applications.length, counts]
  )

  async function handleAuthSuccess(sessionUser, message) {
    setUser(sessionUser)
    if (sessionUser.role === 'business') {
      try {
        const [bizProfile, bizVault] = await Promise.all([
          fetchBusinessProfile(sessionUser.id),
          fetchVaultDocuments(sessionUser.id),
        ])
        setProfile(bizProfile)
        setVault(bizVault)
      } catch {
        setProfile(null)
        setVault({})
      }
      setActiveView('business')
    } else {
      setActiveView('officer')
    }
    setNotice(message)
    refreshData()
  }

  async function handleSignOut() {
    await signOutUser()
    setUser(null)
    setProfile(null)
    setVault({})
    setActiveView('dashboard')
    setNotice('You have been signed out.')
  }

  function handleGoPortal() {
    if (!user) {
      setActiveView('auth')
      return
    }
    setActiveView(user.role === 'officer' ? 'officer' : 'business')
  }

  async function handleSaveProfile(nextProfile) {
    if (!user) return
    try {
      const saved = await upsertBusinessProfile(user.id, nextProfile)
      setProfile(saved)
      setNotice('Business profile saved to Supabase.')
    } catch (err) {
      setErrorBanner(err.message || 'Could not save business profile.')
    }
  }

  async function handleSaveVaultDoc(docRecord, file) {
    if (!user) return
    const saved = await upsertVaultDocument(user.id, docRecord, file)
    setVault((prev) => ({ ...prev, [saved.id]: saved }))
  }

  async function handleSubmitApplication(payload) {
    const appId = await submitNewApplication(payload)
    await refreshData()
    setNotice(`Submitted ${appId} (${payload.companyName}) to Supabase.`)
  }

  async function handleActOnStage(payload) {
    try {
      await actOnApplicationStage(payload)
      await refreshData()
      setNotice(
        `Updated ${payload.app.id} → ${payload.action} in Supabase (synced live).`
      )
    } catch (err) {
      setErrorBanner(err.message || 'Could not update approval stage.')
    }
  }

  async function handleReplyQuery(payload) {
    try {
      await replyToQuery(payload)
      await refreshData()
      setNotice(`Reply saved for ${payload.app.id}. Officer re-review resumed.`)
    } catch (err) {
      setErrorBanner(err.message || 'Could not send query reply.')
    }
  }

  async function handleResubmitRejected(app) {
    try {
      await resubmitRejectedApplication(app)
      await refreshData()
      setNotice(`Revised application ${app.id} resubmitted to Supabase.`)
    } catch (err) {
      setErrorBanner(err.message || 'Could not resubmit application.')
    }
  }

  async function handleSendReminder(notifPayload) {
    try {
      await createNotification(notifPayload)
      await refreshData()
      setNotice(notifPayload.title)
    } catch (err) {
      setErrorBanner(err.message || 'Could not dispatch reminder.')
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="bg-gov-grid flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <Logo />
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <h1 className="font-display text-base font-bold">
                Supabase Database Connection Required
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-amber-900">
                All mock data and local demo credentials have been removed. Connect your
                live Supabase project to load real applications, authentication, and
                document storage.
              </p>
            </div>
          </div>

          <ol className="mt-6 space-y-3 text-sm text-slate-700">
            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <strong className="text-civic-900">1. Run the database schema</strong>
              <p className="mt-1 text-xs text-slate-600">
                Open Supabase Dashboard → <strong>SQL Editor</strong> and execute{' '}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] ring-1 ring-slate-200">
                  supabase/schema.sql
                </code>
                .
              </p>
            </li>
            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <strong className="text-civic-900">2. Configure environment variables</strong>
              <p className="mt-1 text-xs text-slate-600">
                Copy <code className="font-mono">.env.example</code> to{' '}
                <code className="font-mono">.env</code> and set:
              </p>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-civic-900 p-3 font-mono text-[11px] text-emerald-300">
{`VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY`}
              </pre>
            </li>
            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <strong className="text-civic-900">3. Restart Vite dev server</strong>
              <p className="mt-1 text-xs text-slate-600">
                Run <code className="font-mono">npm run dev</code> after adding{' '}
                <code className="font-mono">.env</code>.
              </p>
            </li>
          </ol>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        stats={stats}
        user={user}
        activeView={activeView}
        onGoHome={() => setActiveView('dashboard')}
        onGoPortal={handleGoPortal}
        onOpenAuth={() => {
          setNotice(null)
          setActiveView('auth')
        }}
        onSignOut={handleSignOut}
      />

      {errorBanner && (
        <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900 shadow-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorBanner('')}
              className="cursor-pointer rounded-md p-1 text-rose-700 hover:bg-rose-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {notice && (
        <div className="mx-auto mt-4 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 shadow-xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notification"
              className="cursor-pointer rounded-md p-1 text-emerald-700 transition hover:bg-emerald-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <main className="flex flex-1 items-center justify-center py-20">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-civic-900">
            <Loader2 className="h-5 w-5 animate-spin text-sky-600" />
            Connecting to Supabase...
          </div>
        </main>
      ) : (
        <>
          {activeView === 'dashboard' && (
            <main className="flex-1">
              <SummarySection ministries={ministries} stats={stats} />
              <ApplicationGrid
                applications={applications}
                activeFilter={activeFilter}
                onFilterChange={setActiveFilter}
                counts={counts}
              />
            </main>
          )}

          {activeView === 'auth' && (
            <div className="flex-1">
              <AuthPage
                onBack={() => setActiveView('dashboard')}
                onAuthSuccess={handleAuthSuccess}
              />
            </div>
          )}

          {activeView === 'business' && user?.role === 'business' && (
            <div className="flex-1">
              <BusinessDashboard
                user={user}
                applications={applications}
                notifications={notifications}
                profile={profile}
                vault={vault}
                onSaveProfile={handleSaveProfile}
                onSaveVaultDoc={handleSaveVaultDoc}
                onSubmitApplication={handleSubmitApplication}
                onReplyQuery={handleReplyQuery}
                onResubmitRejected={handleResubmitRejected}
              />
            </div>
          )}

          {activeView === 'officer' && user?.role === 'officer' && (
            <div className="flex-1">
              <OfficerDashboard
                user={user}
                applications={applications}
                onActOnStage={handleActOnStage}
                onSendReminder={handleSendReminder}
              />
            </div>
          )}
        </>
      )}

      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span className="font-medium text-slate-700">
            Smart Clearance Voice Agent — Supabase Live Portal
          </span>
          <span>Multi-Department Industrial Clearance &amp; Bottleneck AI Agent</span>
        </div>
      </footer>
    </div>
  )
}
