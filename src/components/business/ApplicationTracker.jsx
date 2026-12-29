import { useState } from 'react'
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Clock,
  Lock,
  Ban,
  Send,
  Sparkles,
  Bell,
  Award,
  CalendarClock,
  RefreshCw,
  Mic,
  FilePlus2,
} from 'lucide-react'
import { MINISTRY_BY_ID, getApplicationMeta } from '../../data/seedData'
import {
  getQueryExplanation,
  getRejectionInsights,
} from '../../data/aiContent'

export default function ApplicationTracker({
  user,
  applications,
  notifications,
  onReplyQuery,
  onResubmitRejected,
}) {
  const myApps = applications.filter(
    (a) => a.ownerId === user.id || a.ownerEmail === user.email
  )

  const [draftReplies, setDraftReplies] = useState({})
  const [selectedVoiceAppId, setSelectedVoiceAppId] = useState(null)

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Main Application Tracking Feed */}
      <div className="space-y-5 lg:col-span-8">
        {myApps.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <FilePlus2 className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 font-display text-base font-bold text-slate-900">
              No submitted applications yet
            </h3>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 sm:text-sm">
              Complete your profile and submit your first industrial clearance from the{' '}
              <strong>Roadmap &amp; Payment</strong> tab. It will save directly to Supabase
              and appear here in real time.
            </p>
          </div>
        ) : (
          myApps.map((app) => {
            const meta = getApplicationMeta(app)
            const {
              status,
              isRejected,
              rejectedMinistryId,
              rejectedBy,
              activeItem,
              activeMinistryName,
              stageStates,
            } = meta

            const badgeClasses =
              status === 'Approved'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : status === 'Rejected'
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : status === 'Query'
                    ? 'border-sky-200 bg-sky-50 text-sky-700'
                    : 'border-amber-200 bg-amber-50 text-amber-700'

            const queryHelp =
              status === 'Query' && activeItem
                ? getQueryExplanation(activeItem.note, activeMinistryName)
                : null
            const rejectionItem = isRejected
              ? app.approvals.find((i) => i.status === 'Rejected')
              : null
            const rejectionAI =
              isRejected && rejectedMinistryId
                ? getRejectionInsights(rejectedMinistryId, rejectionItem?.note)
                : null

            const draftValue =
              draftReplies[app.id] !== undefined
                ? draftReplies[app.id]
                : queryHelp?.draftReply || ''

            return (
              <article
                key={app.id}
                className={`rounded-2xl border bg-white p-6 shadow-xs ${
                  isRejected
                    ? 'border-rose-200'
                    : status === 'Query'
                      ? 'border-sky-200'
                      : status === 'Approved'
                        ? 'border-emerald-200'
                        : 'border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {app.companyName}
                      </h3>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClasses}`}
                      >
                        {status}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="font-mono font-medium">{app.id}</span>
                      {app.investment && <span>• {app.investment}</span>}
                      {app.landArea && <span>• {app.landArea}</span>}
                      {app.workforce && <span>• {app.workforce}</span>}
                    </div>
                  </div>
                  <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                    {meta.approvedCount}/{meta.totalCount} Cleared
                  </span>
                </div>

                {/* Sequential Status Timeline */}
                <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {app.approvals.map((item, idx) => {
                    const state = stageStates[idx]
                    const name = MINISTRY_BY_ID[item.ministryId]?.name || item.ministryId
                    return (
                      <div
                        key={item.ministryId}
                        className={`rounded-xl border p-3 text-xs ${
                          state === 'Approved'
                            ? 'border-emerald-200 bg-emerald-50/60'
                            : state === 'Rejected'
                              ? 'border-rose-200 bg-rose-50'
                              : state === 'Query'
                                ? 'border-amber-200 bg-amber-50'
                                : state === 'Active'
                                  ? 'border-sky-200 bg-sky-50'
                                  : 'border-slate-100 bg-slate-50 text-slate-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-semibold">
                          <span className="text-[10px] uppercase tracking-wider text-slate-500">
                            Step {idx + 1}
                          </span>
                          {state === 'Approved' && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          )}
                          {state === 'Rejected' && (
                            <XCircle className="h-4 w-4 text-rose-600" />
                          )}
                          {state === 'Query' && (
                            <HelpCircle className="h-4 w-4 text-amber-600" />
                          )}
                          {state === 'Active' && (
                            <Clock className="h-4 w-4 text-sky-600" />
                          )}
                          {state === 'Queued' && <Lock className="h-3.5 w-3.5 text-slate-400" />}
                          {state === 'Stopped' && <Ban className="h-3.5 w-3.5 text-slate-400" />}
                        </div>
                        <div className="mt-1 font-semibold text-slate-900 line-clamp-1" title={name}>
                          {name}
                        </div>
                        <div className="mt-1 text-[11px] font-medium text-slate-600">
                          {state === 'Approved' && item.renewalDate
                            ? `Renewal: ${item.renewalDate}`
                            : state === 'Active'
                              ? 'Request under officer review'
                              : state === 'Query'
                                ? 'Action needed — reply to query'
                                : state === 'Queued'
                                  ? `Awaiting Step ${idx}`
                                  : state === 'Stopped'
                                    ? 'Process halted'
                                    : state === 'Rejected'
                                      ? 'Rejected by officer'
                                      : 'Cleared'}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* APPROVED */}
                {status === 'Approved' && (
                  <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-bold text-emerald-950">
                        <Award className="h-4.5 w-4.5 text-emerald-600" />
                        All Approvals Cleared — Certificate &amp; Renewal Summary
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        <CalendarClock className="h-3 w-3" />
                        Next Renewal:{' '}
                        {app.approvals.find((a) => a.renewalDate)?.renewalDate || 'N/A'}
                      </span>
                    </div>
                  </div>
                )}

                {/* QUERY RAISED */}
                {status === 'Query' && queryHelp && activeItem && (
                  <div className="mt-5 space-y-3 rounded-xl border border-sky-200 bg-sky-50/70 p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-civic-900">
                      <Sparkles className="h-4 w-4 text-sky-600" />
                      AI Query Explainer — {activeMinistryName}
                    </div>
                    <p className="rounded-lg bg-white p-3 text-xs leading-relaxed text-slate-700 ring-1 ring-sky-100">
                      {queryHelp.simpleExplanation}
                    </p>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                        AI-Drafted Reply (Editable)
                      </label>
                      <textarea
                        rows={3}
                        value={draftValue}
                        onChange={(e) =>
                          setDraftReplies((prev) => ({
                            ...prev,
                            [app.id]: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-sky-200 bg-white p-2.5 text-xs text-slate-800 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onReplyQuery({
                          app,
                          ministryId: activeItem.ministryId,
                          replyText: draftValue,
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-civic-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-civic-800"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send Reply to Officer
                    </button>
                  </div>
                )}

                {/* REJECTED */}
                {isRejected && rejectionAI && (
                  <div className="mt-5 space-y-4 rounded-xl border border-rose-200 bg-rose-50/70 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-bold text-rose-950">
                        <Mic className="h-4 w-4 text-rose-600" />
                        AI Voice Agent — Rejection Analysis ({rejectedBy})
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedVoiceAppId(
                            selectedVoiceAppId === app.id ? null : app.id
                          )
                        }
                        className="cursor-pointer rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
                      >
                        {selectedVoiceAppId === app.id ? 'Speaking...' : 'Play Voice Summary'}
                      </button>
                    </div>

                    {rejectionItem?.note && (
                      <div className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs text-rose-900">
                        <strong>Officer Remark:</strong> {rejectionItem.note}
                      </div>
                    )}

                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-rose-800">
                          4 Possible Reasons for Rejection
                        </h4>
                        <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                          {rejectionAI.reasons.map((reason, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-rose-200 text-[10px] font-bold text-rose-900">
                                {idx + 1}
                              </span>
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                          Suggested Corrections
                        </h4>
                        <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                          {rejectionAI.corrections.map((tip, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onResubmitRejected(app)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-800"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Submit Revised Application to {rejectedBy}
                    </button>
                  </div>
                )}
              </article>
            )
          })
        )}
      </div>

      {/* Right Sidebar: Reminders & Notifications */}
      <aside className="space-y-5 lg:col-span-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-3 flex items-center gap-2">
            <Bell className="h-4.5 w-4.5 text-civic-900" />
            <h3 className="font-display text-sm font-bold text-slate-900">
              Reminders &amp; Live Notifications
            </h3>
          </div>
          {notifications.length === 0 ? (
            <p className="text-xs text-slate-500">No notifications yet.</p>
          ) : (
            <div className="max-h-80 space-y-2.5 overflow-y-auto pr-1">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-xl border p-3 text-xs ${
                    n.type === 'rejected'
                      ? 'border-rose-200 bg-rose-50/70'
                      : n.type === 'query'
                        ? 'border-amber-200 bg-amber-50/70'
                        : n.type === 'approved'
                          ? 'border-emerald-200 bg-emerald-50/70'
                          : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="font-semibold text-slate-900">{n.title}</div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                    {n.message}
                  </p>
                  <div className="mt-1.5 text-[10px] font-medium text-slate-400">
                    {n.createdAt}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}
