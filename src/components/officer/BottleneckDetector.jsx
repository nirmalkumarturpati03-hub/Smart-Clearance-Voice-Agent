import { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Lock,
} from 'lucide-react'
import { MINISTRY_BY_ID, getApplicationMeta } from '../../data/seedData'

export default function BottleneckDetector({ applications, onSendReminder }) {
  const [remindedIds, setRemindedIds] = useState({})
  const [escalatedIds, setEscalatedIds] = useState({})

  // Find active stalled applications (waiting >= 5 days OR Query raised)
  const stalledFiles = applications
    .map((app) => ({ app, meta: getApplicationMeta(app) }))
    .filter(
      ({ meta }) =>
        !meta.isRejected &&
        meta.activeStageIndex !== -1 &&
        (meta.stalledDays >= 5 || meta.status === 'Query')
    )
    .sort((a, b) => b.meta.stalledDays - a.meta.stalledDays)

  function handleReminder(app, ministryName, tier) {
    setRemindedIds((prev) => ({ ...prev, [app.id]: tier }))
    onSendReminder({
      title: `Reminder Dispatched — ${app.id}`,
      message: `Automated follow-up sent to ${ministryName} (${tier}) for ${app.companyName}.`,
      type: 'query',
    })
  }

  function handleEscalate(app, ministryName, nextTier) {
    setEscalatedIds((prev) => ({ ...prev, [app.id]: nextTier }))
    onSendReminder({
      title: `Escalated to ${nextTier} — ${app.id}`,
      message: `${app.companyName} stalled at ${ministryName}. Escalated up the official chain.`,
      type: 'rejected',
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-base font-bold text-amber-950">
              AI Bottleneck Detector &amp; Auto-Escalation
            </h2>
            <p className="mt-0.5 text-xs text-amber-900/80">
              Automatically flags stalled files, visualizes blocked downstream approvals,
              and runs the escalation chain: Officer → Senior Officer → Department Head.
            </p>
          </div>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
          {stalledFiles.length} Bottleneck{stalledFiles.length === 1 ? '' : 's'} Detected
        </span>
      </div>

      {stalledFiles.length === 0 ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center text-sm font-medium text-emerald-800">
          No stalled files detected right now — all active clearance queues are within SLA.
        </div>
      ) : (
        <div className="space-y-4">
          {stalledFiles.map(({ app, meta }) => {
            const activeStage = app.approvals[meta.activeStageIndex]
            const activeName =
              MINISTRY_BY_ID[activeStage.ministryId]?.name || activeStage.ministryId
            const downstream = app.approvals.slice(meta.activeStageIndex + 1)

            // Automated escalation tier based on days stalled
            const autoTierIndex =
              escalatedIds[app.id] === 'Department Head'
                ? 2
                : meta.stalledDays >= 10
                  ? 2
                  : meta.stalledDays >= 7 || escalatedIds[app.id] === 'Senior Officer'
                    ? 1
                    : 0
            const tiers = ['Officer', 'Senior Officer', 'Department Head']
            const nextTier = tiers[Math.min(autoTierIndex + 1, 2)]

            return (
              <article
                key={app.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {app.companyName}
                      </h3>
                      <span className="font-mono text-xs text-slate-500">{app.id}</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                        <Clock className="h-3 w-3" />
                        Stalled {meta.stalledDays} days
                      </span>
                      {meta.status === 'Query' && (
                        <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700">
                          Query Open
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Bottleneck at <strong className="text-civic-900">{activeName}</strong>{' '}
                      — blocking{' '}
                      <strong className="text-rose-700">
                        {downstream.length} downstream approval
                        {downstream.length === 1 ? '' : 's'}
                      </strong>
                      .
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleReminder(app, activeName, tiers[autoTierIndex])}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
                    >
                      <BellRing className="h-3.5 w-3.5 text-sky-700" />
                      {remindedIds[app.id] ? 'Reminder Scheduled' : 'Send Reminder'}
                    </button>
                    {autoTierIndex < 2 && (
                      <button
                        type="button"
                        onClick={() => handleEscalate(app, activeName, nextTier)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-800"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Escalate to {nextTier}
                      </button>
                    )}
                  </div>
                </div>

                {/* Visual Dependency Chain */}
                <div className="mt-4 overflow-x-auto pb-1">
                  <div className="flex min-w-max items-center gap-2">
                    <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                        Stalled Node
                      </div>
                      <div className="font-semibold text-slate-900">{activeName}</div>
                    </div>

                    {downstream.map((d) => {
                      const dName = MINISTRY_BY_ID[d.ministryId]?.name || d.ministryId
                      return (
                        <div key={d.ministryId} className="flex items-center gap-2">
                          <ArrowRight className="h-4 w-4 shrink-0 text-rose-400" />
                          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                            <div className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                              <Lock className="h-2.5 w-2.5" />
                              Blocked
                            </div>
                            <div className="font-medium text-slate-700">{dName}</div>
                          </div>
                        </div>
                      )
                    })}

                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-300" />
                    <div className="rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 text-xs text-slate-500">
                      <div className="text-[10px] font-semibold uppercase tracking-wider">
                        Final Impact
                      </div>
                      <div className="font-semibold">Project Launch Delayed</div>
                    </div>
                  </div>
                </div>

                {/* Auto-Escalation Chain */}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5 text-xs">
                  <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Escalation Chain:
                  </span>
                  {tiers.map((tier, idx) => {
                    const isCurrent = idx === autoTierIndex
                    const isPassed = idx < autoTierIndex
                    return (
                      <div key={tier} className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold ${
                            isCurrent
                              ? 'bg-rose-600 text-white shadow-xs'
                              : isPassed
                                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {isPassed && <CheckCircle2 className="h-3 w-3" />}
                          {tier}
                        </span>
                        {idx < tiers.length - 1 && (
                          <ArrowRight className="h-3.5 w-3.5 text-slate-300" />
                        )}
                      </div>
                    )
                  })}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
