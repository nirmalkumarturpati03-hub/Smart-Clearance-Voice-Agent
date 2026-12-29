import { LogIn, LogOut, ShieldCheck, Building2, LayoutDashboard, Globe } from 'lucide-react'
import Logo from './Logo'

export default function Header({
  stats,
  user,
  onGoHome,
  onGoPortal,
  onOpenAuth,
  onSignOut,
  activeView,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      {/* Subtle institutional top ribbon */}
      <div className="h-1 w-full bg-gradient-to-r from-civic-900 via-sky-700 to-emerald-600" />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onGoHome}
          className="cursor-pointer rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          aria-label="Go to Public Dashboard"
        >
          <Logo />
        </button>

        {/* Quick stats pill bar in header (visible on xl+) */}
        <div
          className="hidden items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 xl:flex"
          aria-label="Quick portal statistics"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-1">
            <span className="text-slate-400">Ministries</span>
            <span className="font-semibold text-civic-900">{stats.ministries}</span>
          </span>
          <span className="h-3.5 w-px bg-slate-200" />
          <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>Approved</span>
            <span className="font-semibold">{stats.approved}</span>
          </span>
          <span className="h-3.5 w-px bg-slate-200" />
          <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-amber-700">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            <span>Pending</span>
            <span className="font-semibold">{stats.pending}</span>
          </span>
          <span className="h-3.5 w-px bg-slate-200" />
          <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-rose-700">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
            <span>Rejected</span>
            <span className="font-semibold">{stats.rejected}</span>
          </span>
        </div>

        {/* Navigation + Auth action area */}
        <div className="flex shrink-0 items-center gap-2">
          {user && (
            <>
              <button
                type="button"
                onClick={onGoHome}
                className={`hidden cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:inline-flex ${
                  activeView === 'dashboard'
                    ? 'bg-slate-100 text-civic-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Public</span>
              </button>
              <button
                type="button"
                onClick={onGoPortal}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
                  activeView === 'business' || activeView === 'officer'
                    ? 'bg-civic-900 text-white shadow-xs'
                    : 'border border-civic-200 bg-civic-50 text-civic-900 hover:bg-civic-100'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>{user.role === 'officer' ? 'Officer Desk' : 'My Dashboard'}</span>
              </button>
              <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 md:flex">
                {user.role === 'officer' ? (
                  <ShieldCheck className="h-4 w-4 text-civic-800" />
                ) : (
                  <Building2 className="h-4 w-4 text-sky-700" />
                )}
                <div className="text-left leading-tight">
                  <div className="max-w-[120px] truncate text-xs font-semibold text-slate-900">
                    {user.fullName}
                  </div>
                  <div className="max-w-[140px] truncate text-[10px] font-medium text-slate-500">
                    {user.role === 'officer' ? user.department : user.businessType}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 sm:px-3"
                title="Sign Out"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          )}

          {!user && (
            <button
              type="button"
              onClick={onOpenAuth}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 sm:px-4 sm:text-sm ${
                activeView === 'auth'
                  ? 'border border-civic-900 bg-civic-50 text-civic-900'
                  : 'bg-civic-900 text-white hover:bg-civic-800'
              }`}
            >
              <LogIn className="h-4 w-4" />
              <span>Login / Register</span>
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile/tablet quick stats strip */}
      <div className="flex items-center justify-center gap-3 overflow-x-auto border-t border-slate-100 bg-slate-50/80 px-4 py-1.5 text-[11px] font-medium text-slate-600 xl:hidden">
        <span>
          Ministries: <strong className="text-civic-900">{stats.ministries}</strong>
        </span>
        <span className="text-slate-300">•</span>
        <span className="text-emerald-700">
          Approved: <strong>{stats.approved}</strong>
        </span>
        <span className="text-slate-300">•</span>
        <span className="text-amber-700">
          Pending: <strong>{stats.pending}</strong>
        </span>
        <span className="text-slate-300">•</span>
        <span className="text-rose-700">
          Rejected: <strong>{stats.rejected}</strong>
        </span>
      </div>
    </header>
  )
}
