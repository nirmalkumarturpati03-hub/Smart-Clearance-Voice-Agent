import { CheckCircle2, XCircle, Clock, Ban, Send, HelpCircle, Lock } from 'lucide-react'
import { MINISTRY_BY_ID, getApplicationMeta } from '../data/seedData'

const FILTER_TABS = [
  { key: 'Approved', label: 'Approved' },
  { key: 'Pending', label: 'Pending' },
  { key: 'Query', label: 'Query' },
  { key: 'Rejected', label: 'Rejected' },
]

export default function ApplicationGrid({
  applications,
  activeFilter,
  onFilterChange,
  counts,
}) {
  const enrichedApps = applications.map((app) => ({
    ...app,
    meta: getApplicationMeta(app),
  }))

  const filteredApps = enrichedApps.filter((app) => app.meta.status === activeFilter)

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Section Header & Filter Tabs */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-civic-900 sm:text-xl">
            Registered Applications
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
            Showing {filteredApps.length} of {applications.length} applications — sequential ministry routing active
          </p>
        </div>

        {/* Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter applications by status"
          className="inline-flex w-full flex-wrap rounded-xl border border-slate-200 bg-white p-1 shadow-xs md:w-auto md:flex-nowrap"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.key
            const tabCount = counts[tab.key] || 0

            let activeStyle = 'bg-civic-900 text-white shadow-xs'
            if (tab.key === 'Approved' && isActive) {
              activeStyle = 'bg-emerald-600 text-white shadow-xs'
            } else if (tab.key === 'Pending' && isActive) {
              activeStyle = 'bg-amber-500 text-white shadow-xs'
            } else if (tab.key === 'Query' && isActive) {
              activeStyle = 'bg-sky-600 text-white shadow-xs'
            } else if (tab.key === 'Rejected' && isActive) {
              activeStyle = 'bg-rose-600 text-white shadow-xs'
            }

            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onFilterChange(tab.key)}
                className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1 md:flex-initial sm:text-sm ${
                  isActive
                    ? activeStyle
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {tabCount}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Application Cards Grid */}
      <div className="mt-6 grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredApps.map((app) => {
          const {
            status,
            isRejected,
            rejectedBy,
            activeMinistryName,
            stageStates,
            approvedCount,
            totalCount,
          } = app.meta

          let badgeClasses = 'border border-amber-200 bg-amber-50 text-amber-700'
          if (status === 'Approved') {
            badgeClasses = 'border border-emerald-200 bg-emerald-50 text-emerald-700'
          } else if (status === 'Rejected') {
            badgeClasses = 'border border-rose-200 bg-rose-50 text-rose-700'
          } else if (status === 'Query') {
            badgeClasses = 'border border-sky-200 bg-sky-50 text-sky-700'
          }

          if (status === 'Approved') {
            return (
              <article
                key={app.id}
                className="card-hover flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-white px-5 py-4 shadow-xs hover:border-emerald-300"
              >
                <h3 className="font-display text-[15px] font-semibold leading-snug text-slate-900">
                  {app.companyName}
                </h3>
                <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  Approved
                </span>
              </article>
            )
          }

          return (
            <article
              key={app.id}
              className={`card-hover flex flex-col justify-between rounded-xl border bg-white p-5 shadow-xs ${
                isRejected
                  ? 'border-rose-200 hover:border-rose-300'
                  : status === 'Query'
                    ? 'border-sky-200 hover:border-sky-300'
                    : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                {/* Top Row: Business Name & Overall Status Badge */}
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-[15px] font-semibold leading-snug text-slate-900">
                    {app.companyName}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClasses}`}
                  >
                    {status}
                  </span>
                </div>

                {/* Application ID & Count */}
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-medium tracking-wide text-slate-500">
                    {app.id}
                  </span>
                  <span className="font-medium text-slate-500">
                    {approvedCount}/{totalCount} cleared
                  </span>
                </div>

                {/* Required Ministries Sequential Checklist */}
                <div className="mt-4 border-t border-slate-100 pt-3.5">
                  <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <span>Required Ministries</span>
                    <span className="font-normal normal-case tracking-normal text-slate-400">
                      Sequential order
                    </span>
                  </div>
                  <ol className="space-y-1.5">
                    {app.approvals.map((item, idx) => {
                      const ministry = MINISTRY_BY_ID[item.ministryId]
                      const ministryName = ministry ? ministry.name : item.ministryId
                      const state = stageStates[idx]

                      const rowClass =
                        state === 'Rejected'
                          ? 'border border-rose-200 bg-rose-50 text-rose-800'
                          : state === 'Approved'
                            ? 'bg-emerald-50/60 text-slate-800'
                            : state === 'Active'
                              ? 'border border-sky-200 bg-sky-50/80 text-civic-900'
                              : state === 'Query'
                                ? 'border border-amber-200 bg-amber-50/80 text-amber-900'
                                : state === 'Stopped'
                                  ? 'bg-slate-50 text-slate-400'
                                  : 'bg-slate-50/70 text-slate-500'

                      return (
                        <li
                          key={item.ministryId}
                          className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs ${rowClass}`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                state === 'Approved'
                                  ? 'bg-emerald-600 text-white'
                                  : state === 'Rejected'
                                    ? 'bg-rose-600 text-white'
                                    : state === 'Active'
                                      ? 'bg-sky-600 text-white'
                                      : state === 'Query'
                                        ? 'bg-amber-500 text-white'
                                        : 'bg-slate-200 text-slate-500'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <span
                              className={`truncate font-medium ${
                                state === 'Stopped' ? 'line-through decoration-slate-300' : ''
                              }`}
                              title={ministryName}
                            >
                              {ministryName}
                            </span>
                          </div>

                          {state === 'Approved' && (
                            <span
                              className="inline-flex shrink-0 items-center text-emerald-600"
                              title="Approved"
                              aria-label="Approved"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </span>
                          )}

                          {state === 'Rejected' && (
                            <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-rose-700">
                              <XCircle className="h-4 w-4" />
                              <span>Rejected</span>
                            </span>
                          )}

                          {state === 'Active' && (
                            <span
                              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-sky-700 ring-1 ring-sky-200"
                              title="Approval request sent to this ministry"
                            >
                              <Send className="h-2.5 w-2.5" />
                              <span>Sent</span>
                            </span>
                          )}

                          {state === 'Query' && (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-200">
                              <HelpCircle className="h-2.5 w-2.5" />
                              <span>Query</span>
                            </span>
                          )}

                          {state === 'Queued' && (
                            <span
                              className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium text-slate-400"
                              title="Will receive request only after previous ministry approves"
                            >
                              <Lock className="h-3 w-3" />
                              <span>Queued</span>
                            </span>
                          )}

                          {state === 'Stopped' && (
                            <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium text-slate-400">
                              <Ban className="h-3 w-3" />
                              <span>Stopped</span>
                            </span>
                          )}
                        </li>
                      )
                    })}
                  </ol>
                </div>
              </div>

              {/* Footer Status Context */}
              {isRejected ? (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                  <Ban className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                  <span>
                    Process stopped — rejected by{' '}
                    <strong className="font-semibold">{rejectedBy}</strong>.
                  </span>
                </div>
              ) : activeMinistryName ? (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-600">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                  <span className="truncate">
                    Active request with:{' '}
                    <strong className="text-civic-900">{activeMinistryName}</strong>
                  </span>
                </div>
              ) : (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50/70 px-3 py-2 text-[11px] font-medium text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>All sequential approvals completed.</span>
                </div>
              )}
            </article>
          )
        })}
      </div>

      {filteredApps.length === 0 && (
        <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center text-sm text-slate-500">
          No applications match the <strong>{activeFilter}</strong> filter right now.
        </div>
      )}
    </section>
  )
}
