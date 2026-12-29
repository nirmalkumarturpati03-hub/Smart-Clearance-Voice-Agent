import { Landmark, CheckCircle2, Clock, FileStack, XCircle } from 'lucide-react'

export default function SummarySection({ ministries, stats }) {
  const approvalPct =
    stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0
  const pendingTotal = stats.pending + (stats.query || 0)
  const pendingPct =
    stats.total > 0 ? Math.round((pendingTotal / stats.total) * 100) : 0
  const rejectedPct =
    stats.total > 0 ? Math.round((stats.rejected / stats.total) * 100) : 0

  return (
    <section className="bg-gov-grid border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Heading Row */}
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-900">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Single-Window Sequential Clearance Portal
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-civic-900 sm:text-3xl">
              Public Industrial Clearance Dashboard
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              Only relevant ministries are assigned to each application. Requests advance
              strictly in sequence — the next ministry receives the request only after
              the previous one approves.
            </p>
          </div>
          <div className="text-xs font-medium text-slate-500">
            Clearance Rate:{' '}
            <span className="font-semibold text-emerald-700">{approvalPct}% Approved</span>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-5">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Ministries / Depts
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-civic-50 text-civic-900">
                <Landmark className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-civic-900 sm:text-3xl">
                {ministries.length}
              </span>
              <span className="rounded-full bg-civic-50 px-2 py-0.5 text-[11px] font-semibold text-civic-800">
                10+ Integrated
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Applications
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                <FileStack className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                {stats.total}
              </span>
              <span className="text-xs font-medium text-slate-500">Registered</span>
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 shadow-xs sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                Approved
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-emerald-900 sm:text-3xl">
                {stats.approved}
              </span>
              <span className="text-xs font-semibold text-emerald-700">{approvalPct}%</span>
            </div>
          </div>

          <div className="rounded-xl border border-amber-200/80 bg-amber-50/40 p-4 shadow-xs sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-800">
                In Progress
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                <Clock className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-amber-900 sm:text-3xl">
                {pendingTotal}
              </span>
              <span className="text-xs font-semibold text-amber-700">{pendingPct}%</span>
            </div>
          </div>

          <div className="col-span-2 rounded-xl border border-rose-200/80 bg-rose-50/40 p-4 shadow-xs sm:p-5 lg:col-span-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-800">
                Rejected
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
                <XCircle className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-rose-900 sm:text-3xl">
                {stats.rejected}
              </span>
              <span className="text-xs font-semibold text-rose-700">{rejectedPct}%</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
