import { useEffect, useMemo, useRef, useState } from 'react'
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
  ScanSearch,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { MINISTRY_BY_ID, getApplicationMeta } from '../../data/seedData'
import {
  getQueryExplanation,
  getRejectionInsights,
} from '../../data/aiContent'
import {
  playBase64Wav,
  runRejectionOcrAnalysis,
  synthesizeSpeech,
} from '../../services/voiceApi'

const OCR_CACHE_KEY = 'scva_ocr_cache_v1'

function readOcrCache() {
  try {
    return JSON.parse(window.localStorage.getItem(OCR_CACHE_KEY) || '{}')
  } catch {
    return {}
  }
}

function writeOcrCache(cache) {
  try {
    window.localStorage.setItem(OCR_CACHE_KEY, JSON.stringify(cache))
  } catch {
    // Ignore storage quota errors
  }
}

export default function ApplicationTracker({
  user,
  vault = {},
  applications,
  notifications,
  onReplyQuery,
  onResubmitRejected,
}) {
  const myApps = applications.filter(
    (a) => a.ownerId === user.id || a.ownerEmail === user.email
  )

  // Stable fingerprint changes automatically whenever any document is uploaded or re-uploaded
  const vaultSignature = useMemo(
    () =>
      Object.values(vault)
        .map((d) => `${d.id}:${d.fileName}:${d.storagePath || ''}:${d.status}`)
        .sort()
        .join('|'),
    [vault]
  )

  const [draftReplies, setDraftReplies] = useState({})
  const [selectedVoiceAppId, setSelectedVoiceAppId] = useState(null)
  const [ocrByApp, setOcrByApp] = useState(() => readOcrCache())
  const [ocrLoadingId, setOcrLoadingId] = useState(null)
  const [ocrErrorByApp, setOcrErrorByApp] = useState({})
  const attemptedSigRef = useRef(new Set())

  async function handleRunOcr(app, ministryId, note, sigKey) {
    setOcrErrorByApp((prev) => ({ ...prev, [app.id]: '' }))
    setOcrLoadingId(app.id)
    try {
      const result = await runRejectionOcrAnalysis({
        applicationId: app.id,
        companyName: app.companyName,
        ministryId,
        officerNote: note,
      })
      const stamped = { ...result, _sig: sigKey }
      setOcrByApp((prev) => {
        const next = { ...prev, [app.id]: stamped }
        writeOcrCache(next)
        return next
      })
    } catch (err) {
      setOcrErrorByApp((prev) => ({
        ...prev,
        [app.id]: err.message || 'Could not run OCR analysis.',
      }))
    } finally {
      setOcrLoadingId(null)
    }
  }

  // Automatically trigger OCR whenever a rejected app loads OR when any uploaded/re-uploaded file changes
  useEffect(() => {
    myApps.forEach((app) => {
      const meta = getApplicationMeta(app)
      if (!meta.isRejected || !meta.rejectedMinistryId) return
      const rejItem = app.approvals.find((i) => i.status === 'Rejected')
      const sigKey = `${app.id}|${meta.rejectedMinistryId}|${rejItem?.note || ''}|${vaultSignature}`

      if (ocrByApp[app.id]?._sig === sigKey) return
      if (attemptedSigRef.current.has(sigKey)) return

      attemptedSigRef.current.add(sigKey)
      handleRunOcr(app, meta.rejectedMinistryId, rejItem?.note || '', sigKey)
    })
  }, [myApps, vaultSignature])

  async function handlePlayRejectionVoice(app, textToSpeak) {
    if (selectedVoiceAppId === app.id) {
      setSelectedVoiceAppId(null)
      return
    }
    setSelectedVoiceAppId(app.id)
    try {
      const payload = await synthesizeSpeech(textToSpeak, 'en-IN')
      await playBase64Wav(payload?.audioBase64 || '')
    } catch {
      // Fail quietly if TTS isn't available
    } finally {
      setSelectedVoiceAppId(null)
    }
  }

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
                {isRejected && rejectionAI && (() => {
                  const ocrResult = ocrByApp[app.id]
                  const activeReasons = ocrResult?.reasons?.length
                    ? ocrResult.reasons
                    : rejectionAI.reasons
                  const activeCorrections = ocrResult?.corrections?.length
                    ? ocrResult.corrections
                    : rejectionAI.corrections
                  const voiceText =
                    ocrResult?.summary ||
                    `Your application ${app.companyName} was rejected by ${rejectedBy}. Main possible reasons include: ${activeReasons.slice(0, 2).join(' ')}`

                  return (
                    <div className="mt-5 space-y-4 rounded-xl border border-rose-200 bg-rose-50/70 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-sm font-bold text-rose-950">
                          <Mic className="h-4 w-4 text-rose-600" />
                          AI Voice Agent — Rejection Analysis ({rejectedBy})
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-sky-800 ring-1 ring-sky-200">
                            {ocrLoadingId === app.id ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin text-sky-600" />
                                Auto-Scanning Files...
                              </>
                            ) : ocrResult ? (
                              <>
                                <ScanSearch className="h-3 w-3 text-emerald-600" />
                                Auto-Scanned (updates on re-upload)
                              </>
                            ) : (
                              <>
                                <ScanSearch className="h-3 w-3 text-sky-600" />
                                Auto-Scan Ready
                              </>
                            )}
                          </span>
                          <button
                            type="button"
                            disabled={ocrLoadingId === app.id}
                            onClick={() => {
                              const sigKey = `${app.id}|${rejectedMinistryId}|${rejectionItem?.note || ''}|${vaultSignature}`
                              attemptedSigRef.current.add(sigKey)
                              handleRunOcr(app, rejectedMinistryId, rejectionItem?.note, sigKey)
                            }}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-civic-900 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-civic-800 disabled:opacity-60"
                          >
                            <RefreshCw className="h-3 w-3" />
                            Re-Scan
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePlayRejectionVoice(app, voiceText)}
                            className="cursor-pointer rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
                          >
                            {selectedVoiceAppId === app.id
                              ? 'Speaking...'
                              : 'Play Voice Summary'}
                          </button>
                        </div>
                      </div>

                      {rejectionItem?.note && (
                        <div className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs text-rose-900">
                          <strong>Officer Remark:</strong> {rejectionItem.note}
                        </div>
                      )}

                      {ocrErrorByApp[app.id] && (
                        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                          <span>{ocrErrorByApp[app.id]}</span>
                        </div>
                      )}

                      {ocrResult?.summary && (
                        <div className="rounded-lg border border-sky-200 bg-white px-3.5 py-2.5 text-xs text-slate-800">
                          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-sky-700">
                              <ScanSearch className="h-3.5 w-3.5" />
                              Live OCR Document Audit Complete
                            </span>
                            {ocrResult.geminiModel && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                                {ocrResult.geminiModel}
                              </span>
                            )}
                          </div>
                          <p className="leading-relaxed">{ocrResult.summary}</p>
                        </div>
                      )}

                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <h4 className="text-[11px] font-bold uppercase tracking-wider text-rose-800">
                            {ocrResult
                              ? 'OCR-Detected Reasons for Rejection'
                              : '4 Possible Reasons for Rejection'}
                          </h4>
                          <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                            {activeReasons.map((reason, idx) => (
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
                            {activeCorrections.map((tip, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {ocrResult?.ocrFindings?.length > 0 && (
                        <div className="rounded-xl border border-rose-200/80 bg-white p-3.5">
                          <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            Document-by-Document OCR Findings ({ocrResult.ocrFindings.length})
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {ocrResult.ocrFindings.map((f, idx) => {
                              const badge =
                                f.status === 'Verified'
                                  ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                                  : f.status === 'Missing'
                                    ? 'bg-amber-50 text-amber-800 ring-amber-200'
                                    : 'bg-rose-50 text-rose-700 ring-rose-200'
                              return (
                                <div
                                  key={`${f.title}-${idx}`}
                                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 text-[11px]"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <span className="font-semibold text-slate-900">
                                      {f.title}
                                    </span>
                                    <span
                                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${badge}`}
                                    >
                                      {f.status}
                                    </span>
                                  </div>
                                  <div className="mt-0.5 truncate font-mono text-[10px] text-slate-500">
                                    {f.fileName || '—'}
                                  </div>
                                  <p className="mt-1 leading-relaxed text-slate-600">
                                    {f.finding}
                                  </p>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => onResubmitRejected(app)}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-800"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Submit Revised Application to {rejectedBy}
                      </button>
                    </div>
                  )
                })()}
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
