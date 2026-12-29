import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'
import Header from './components/Header'
import SummarySection from './components/SummarySection'
import ApplicationGrid from './components/ApplicationGrid'
import AuthPage from './components/AuthPage'
import { MINISTRIES, getApplicationMeta } from './data/seedData'
import { clearSession, getApplications, getSession } from './utils/storage'

export default function App() {
  const [applications, setApplications] = useState([])
  const [user, setUser] = useState(null)
  const [activeView, setActiveView] = useState('dashboard') // 'dashboard' | 'auth'
  const [activeFilter, setActiveFilter] = useState('Approved') // 'Approved' | 'Pending' | 'Query' | 'Rejected'
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    setApplications(getApplications())
    setUser(getSession())

    const onStorageChange = () => setApplications(getApplications())
    window.addEventListener('storage', onStorageChange)
    return () => window.removeEventListener('storage', onStorageChange)
  }, [])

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
      ministries: MINISTRIES.length,
      total: applications.length,
      approved: counts.Approved,
      pending: counts.Pending,
      query: counts.Query,
      rejected: counts.Rejected,
    }),
    [applications.length, counts]
  )

  function handleAuthSuccess(sessionUser, message) {
    setUser(sessionUser)
    setActiveView('dashboard')
    setNotice(message)
  }

  function handleSignOut() {
    clearSession()
    setUser(null)
    setActiveView('dashboard')
    setNotice('You have been signed out.')
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        stats={stats}
        user={user}
        activeView={activeView}
        onGoHome={() => setActiveView('dashboard')}
        onOpenAuth={() => {
          setNotice(null)
          setActiveView('auth')
        }}
        onSignOut={handleSignOut}
      />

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

      {activeView === 'dashboard' ? (
        <main className="flex-1">
          <SummarySection ministries={MINISTRIES} stats={stats} />
          <ApplicationGrid
            applications={applications}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            counts={counts}
          />
        </main>
      ) : (
        <div className="flex-1">
          <AuthPage
            onBack={() => setActiveView('dashboard')}
            onAuthSuccess={handleAuthSuccess}
          />
        </div>
      )}

      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <span className="font-medium text-slate-700">
            Smart Clearance Voice Agent — Phase 1 Public Portal
          </span>
          <span>Multi-Department Industrial Clearance &amp; Bottleneck AI Agent</span>
        </div>
      </footer>
    </div>
  )
}
