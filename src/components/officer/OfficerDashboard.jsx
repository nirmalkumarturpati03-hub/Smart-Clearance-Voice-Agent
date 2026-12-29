import { useEffect, useRef, useState } from 'react'
import {
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  XCircle,
  Lock,
  AlertTriangle,
  ClipboardList,
  Send,
  MessageSquare,
  FileText,
  ExternalLink,
  Loader2,
  FolderOpen,
  RefreshCw,
} from 'lucide-react'
import { MINISTRY_BY_ID, getApplicationMeta } from '../../data/seedData'
import { getDocumentsForMinistry } from '../../data/ministryDocuments'
import {
  fetchApplicantDocuments,
  getVaultFileSignedUrl,
} from '../../services/api'
import BottleneckDetector from './BottleneckDetector'
import DocumentPreviewModal from './DocumentPreviewModal'

const TABS = [
  { id: 'queue', label: 'Approval Requests', icon: ClipboardList },
  { id: 'bottlenecks', label: 'Bottleneck Detector', icon: AlertTriangle },
]

export default function OfficerDashboard({
  user,
  applications,
  onActOnStage,
  onSendReminder,
}) {
  const [activeTab, setActiveTab] = useState('queue')
  const [notesByApp, setNotesByApp] = useState({})
  const [docsByOwner, setDocsByOwner] = useState({})
  const [loadingOwners, setLoadingOwners] = useState({})
  const [openingDocId, setOpeningDocId] = useState(null)
  const [docError, setDocError] = useState('')
  const [previewState, setPreviewState] = useState(null) // { doc, signedUrl }
  const fetchedOwnersRef = useRef(new Set())

  const officerMinistryId = user.ministryId || 'fire'
  const ministryName =
    MINISTRY_BY_ID[officerMinistryId]?.name || user.department

  // Split relevant applications belonging to THIS officer's specific ministry
  const relevantApps = applications
    .map((app) => ({ app, meta: getApplicationMeta(app) }))
    .filter(({ app }) =>
      app.approvals.some((a) => a.ministryId === officerMinistryId)
    )

  const activeInbox = relevantApps.filter(
    ({ meta }) => meta.activeMinistryId === officerMinistryId
  )
  const activeOwnerIdsKey = Array.from(
    new Set(activeInbox.map(({ app }) => app.ownerId).filter(Boolean))
  ).join(',')

  async function loadDocsForOwner(ownerId, force = false) {
    if (!ownerId) return
    if (!force && fetchedOwnersRef.current.has(ownerId)) return
    fetchedOwnersRef.current.add(ownerId)
    setLoadingOwners((prev) => ({ ...prev, [ownerId]: true }))
    setDocError('')
    try {
      const docs = await fetchApplicantDocuments(ownerId)
      setDocsByOwner((prev) => ({ ...prev, [ownerId]: docs }))
    } catch (err) {
      fetchedOwnersRef.current.delete(ownerId)
      setDocError(err.message || 'Unable to load applicant documents.')
    } finally {
      setLoadingOwners((prev) => ({ ...prev, [ownerId]: false }))
    }
  }

  useEffect(() => {
    const ownerIds = activeOwnerIdsKey ? activeOwnerIdsKey.split(',') : []
    ownerIds.forEach((ownerId) => {
      loadDocsForOwner(ownerId, false)
    })
  }, [activeOwnerIdsKey])

  async function handleOpenFile(doc) {
    setDocError('')
    setOpeningDocId(doc.id)
    try {
      const signedUrl = await getVaultFileSignedUrl(doc.storagePath, 300)
      setPreviewState({ doc, signedUrl })
    } catch (err) {
      setDocError(err.message || 'Could not open uploaded file.')
    } finally {
      setOpeningDocId(null)
    }
  }
  const queuedUpcoming = relevantApps.filter(({ app, meta }) => {
    const idx = app.approvals.findIndex((a) => a.ministryId === officerMinistryId)
    return meta.stageStates[idx] === 'Queued'
  })
  const processed = relevantApps.filter(({ app, meta }) => {
    const idx = app.approvals.findIndex((a) => a.ministryId === officerMinistryId)
    const state = meta.stageStates[idx]
    return state === 'Approved' || state === 'Rejected' || state === 'Stopped'
  })

  async function handleAction(app, action) {
    const note = notesByApp[app.id] || ''
    await onActOnStage({
      app,
      ministryId: officerMinistryId,
      action,
      note,
    })
    setNotesByApp((prev) => ({ ...prev, [app.id]: '' }))
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Officer Header Banner */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-civic-900 p-6 text-white shadow-sm md:flex-row md:items-center">
        <div className="flex items-start gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-emerald-300 ring-1 ring-white/20">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-200">
              Ministry Officer Dashboard • Phase 4
            </div>
            <h1 className="font-display text-xl font-bold sm:text-2xl">
              {ministryName}
            </h1>
            <p className="mt-0.5 text-xs text-sky-100/80 sm:text-sm">
              Officer: <strong>{user.fullName}</strong> • Showing only applications
              requiring your ministry&apos;s approval. Changes sync live to the Public
              Dashboard and Business Tracker.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
          <div className="rounded-xl bg-white/10 px-3.5 py-2.5">
            <div className="font-display text-xl font-bold text-sky-300">
              {activeInbox.length}
            </div>
            <div className="text-[10px] font-semibold text-sky-100/80">Action Needed</div>
          </div>
          <div className="rounded-xl bg-white/10 px-3.5 py-2.5">
            <div className="font-display text-xl font-bold text-amber-300">
              {queuedUpcoming.length}
            </div>
            <div className="text-[10px] font-semibold text-sky-100/80">Queued</div>
          </div>
          <div className="rounded-xl bg-white/10 px-3.5 py-2.5">
            <div className="font-display text-xl font-bold text-emerald-300">
              {processed.length}
            </div>
            <div className="text-[10px] font-semibold text-sky-100/80">Processed</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Officer dashboard views"
        className="mb-6 flex gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`flex shrink-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                isActive
                  ? 'bg-civic-900 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* TAB 1: Officer Application Management */}
      {activeTab === 'queue' && (
        <div className="space-y-8">
          {/* Active Approval Requests (Sequential gate reached this ministry!) */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-civic-900">
                Active Approval Requests ({activeInbox.length})
              </h2>
              <span className="text-xs font-medium text-sky-700">
                Previous sequential ministries cleared — ready for your action
              </span>
            </div>

            {activeInbox.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center text-sm text-slate-500">
                No active requests are awaiting <strong>{ministryName}</strong> right now.
              </div>
            ) : (
              <div className="space-y-4">
                {activeInbox.map(({ app, meta }) => {
                  const myItem = app.approvals.find(
                    (a) => a.ministryId === officerMinistryId
                  )
                  const nextStep = app.approvals[meta.activeStageIndex + 1]
                  const nextName = nextStep
                    ? MINISTRY_BY_ID[nextStep.ministryId]?.name || nextStep.ministryId
                    : 'Final Certificate Issued'

                  return (
                    <article
                      key={app.id}
                      className="rounded-2xl border border-sky-200 bg-white p-6 shadow-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-800">
                              <Send className="h-3 w-3" />
                              Request Received
                            </span>
                            {myItem?.status === 'Query' && (
                              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                                Query Open
                              </span>
                            )}
                            <span className="font-mono text-xs text-slate-500">
                              {app.id}
                            </span>
                          </div>
                          <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
                            {app.companyName}
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Step {meta.activeStageIndex + 1} of {meta.totalCount} •
                            Next after approval:{' '}
                            <strong className="text-civic-900">{nextName}</strong>
                            {app.investment ? ` • ${app.investment}` : ''}
                            {app.workforce ? ` • ${app.workforce}` : ''}
                          </p>
                        </div>
                        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                          Waiting: {myItem?.daysWaiting || 1} day(s)
                        </span>
                      </div>

                      {myItem?.note && (
                        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
                          <strong>Current Note / Query:</strong> {myItem.note}
                        </div>
                      )}

                      {myItem?.businessReply && (
                        <div className="mt-2 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-900">
                          <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>
                            <strong>Applicant Reply:</strong> {myItem.businessReply}
                          </span>
                        </div>
                      )}

                      {/* Ministry-Specific Required Applicant Documents */}
                      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                        {(() => {
                          const requiredDocs = getDocumentsForMinistry(officerMinistryId)
                          const uploadedDocs = docsByOwner[app.ownerId] || []
                          const uploadedByKey = Object.fromEntries(
                            uploadedDocs.map((d) => [d.docKey, d])
                          )
                          const matchedCount = requiredDocs.filter(
                            (d) => uploadedByKey[d.docKey]
                          ).length

                          return (
                            <>
                              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                                  <FolderOpen className="h-4 w-4 text-civic-800" />
                                  <span>
                                    {ministryName} Required Documents ({matchedCount}/
                                    {requiredDocs.length} Uploaded)
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  {loadingOwners[app.ownerId] && (
                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                      Loading files...
                                    </span>
                                  )}
                                  {app.ownerId && (
                                    <button
                                      type="button"
                                      onClick={() => loadDocsForOwner(app.ownerId, true)}
                                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-100 hover:text-civic-900"
                                    >
                                      <RefreshCw className="h-3 w-3" />
                                      Refresh
                                    </button>
                                  )}
                                </div>
                              </div>

                              {docError && (
                                <div className="mb-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                                  {docError}
                                </div>
                              )}

                              <div className="grid gap-2 sm:grid-cols-2">
                                {requiredDocs.map((reqDoc) => {
                                  const uploaded = uploadedByKey[reqDoc.docKey]
                                  return (
                                    <div
                                      key={reqDoc.docKey}
                                      className={`flex items-start justify-between gap-3 rounded-lg border px-3 py-2.5 text-xs ${
                                        uploaded
                                          ? 'border-emerald-200 bg-white'
                                          : 'border-dashed border-slate-300 bg-slate-50/80'
                                      }`}
                                    >
                                      <div className="flex min-w-0 items-start gap-2.5">
                                        <FileText
                                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                                            uploaded ? 'text-emerald-600' : 'text-slate-400'
                                          }`}
                                        />
                                        <div className="min-w-0">
                                          <div className="font-semibold text-slate-900">
                                            {reqDoc.title}
                                          </div>
                                          <div className="mt-0.5 text-[11px] text-slate-500">
                                            {uploaded ? (
                                              <span className="font-medium text-emerald-700">
                                                {uploaded.fileName} • {uploaded.status}
                                              </span>
                                            ) : (
                                              <span className="text-amber-700">
                                                Not uploaded yet
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      </div>

                                      {uploaded && (
                                        <button
                                          type="button"
                                          disabled={
                                            !uploaded.storagePath ||
                                            openingDocId === uploaded.id
                                          }
                                          onClick={() => handleOpenFile(uploaded)}
                                          className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-civic-900 transition hover:bg-civic-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                          {openingDocId === uploaded.id ? (
                                            <Loader2 className="h-3 w-3 animate-spin" />
                                          ) : (
                                            <ExternalLink className="h-3 w-3" />
                                          )}
                                          <span>View</span>
                                        </button>
                                      )}
                                    </div>
                                  )
                                })}
                              </div>
                            </>
                          )
                        })()}
                      </div>

                      <div className="mt-4">
                        <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                          Optional Officer Note / Query Question / Rejection Reason
                        </label>
                        <input
                          type="text"
                          value={notesByApp[app.id] || ''}
                          onChange={(e) =>
                            setNotesByApp((prev) => ({
                              ...prev,
                              [app.id]: e.target.value,
                            }))
                          }
                          placeholder="Add verification remark, clarification request, or rejection reason..."
                          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                        />
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleAction(app, 'Approved')}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 sm:text-sm"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Approve &amp; Forward Next
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAction(app, 'Query')}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-600 sm:text-sm"
                        >
                          <HelpCircle className="h-4 w-4" />
                          Raise Query
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAction(app, 'Rejected')}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-700 sm:text-sm"
                        >
                          <XCircle className="h-4 w-4" />
                          Reject &amp; Stop Process
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          {/* Queued (Waiting for earlier ministry) */}
          <section>
            <h2 className="mb-3 font-display text-base font-bold text-slate-800">
              Upcoming / Queued Requests ({queuedUpcoming.length})
            </h2>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {queuedUpcoming.map(({ app, meta }) => (
                <div
                  key={app.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-slate-500">{app.id}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">
                      <Lock className="h-2.5 w-2.5" />
                      Locked
                    </span>
                  </div>
                  <div className="mt-2 font-display text-sm font-bold text-slate-800">
                    {app.companyName}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    Waiting on:{' '}
                    <strong className="text-slate-700">{meta.activeMinistryName}</strong>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Already Processed by this Ministry */}
          <section>
            <h2 className="mb-3 font-display text-base font-bold text-slate-800">
              Processed / Stopped ({processed.length})
            </h2>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {processed.map(({ app, meta }) => {
                const idx = app.approvals.findIndex(
                  (a) => a.ministryId === officerMinistryId
                )
                const state = meta.stageStates[idx]
                return (
                  <div
                    key={app.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-slate-500">{app.id}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          state === 'Approved'
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                            : state === 'Rejected'
                              ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                              : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {state}
                      </span>
                    </div>
                    <div className="mt-2 font-display text-sm font-bold text-slate-900">
                      {app.companyName}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      Overall status: <strong>{meta.status}</strong>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Agentic AI Bottleneck Detector & Escalation */}
      {activeTab === 'bottlenecks' && (
        <BottleneckDetector
          applications={applications}
          onSendReminder={onSendReminder}
        />
      )}

      {previewState && (
        <DocumentPreviewModal
          doc={previewState.doc}
          signedUrl={previewState.signedUrl}
          onClose={() => setPreviewState(null)}
        />
      )}
    </main>
  )
}
