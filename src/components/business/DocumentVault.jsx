import { useState } from 'react'
import {
  UploadCloud,
  ShieldCheck,
  AlertTriangle,
  Loader2,
  FolderLock,
  RefreshCw,
  FileCheck2,
  Lock,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react'
import { MINISTRIES, MINISTRY_BY_ID } from '../../data/seedData'
import {
  getDocumentsForMinistry,
  getUniqueRequiredDocsForSector,
} from '../../data/ministryDocuments'

export default function DocumentVault({ user, profile, vault, onSaveDoc, onNextStep }) {
  const { sector, ministryIds, uniqueDocs } = getUniqueRequiredDocsForSector(
    profile?.sector || 'manufacturing'
  )

  const [checkingKey, setCheckingKey] = useState(null)
  const [error, setError] = useState('')
  const [expandedMinistryId, setExpandedMinistryId] = useState(ministryIds[0] || null)
  const activeExpandedId =
    expandedMinistryId === null
      ? null
      : ministryIds.includes(expandedMinistryId)
        ? expandedMinistryId
        : ministryIds[0]
  const excludedCount = Math.max(0, MINISTRIES.length - ministryIds.length)

  // Count how many ministries reference each canonical docKey (for "Reused across N ministries" badge)
  const usageCounts = {}
  ministryIds.forEach((mId) => {
    getDocumentsForMinistry(mId).forEach((d) => {
      usageCounts[d.docKey] = (usageCounts[d.docKey] || 0) + 1
    })
  })

  async function handleFileInput(doc, event) {
    const file = event.target.files?.[0]
    if (!file) return
    setError('')
    setCheckingKey(doc.docKey)

    try {
      await new Promise((resolve) => setTimeout(resolve, 650))
      const isTooLarge = file.size > 10 * 1024 * 1024
      const status = isTooLarge ? 'Expired' : 'Verified'
      await onSaveDoc(
        {
          id: doc.docKey,
          title: doc.title,
          category: doc.category,
          fileName: file.name,
          status,
          savedInVault: status === 'Verified',
          reason: isTooLarge
            ? 'File exceeds 10 MB limit. Please upload a smaller certified PDF/image.'
            : 'Uploaded and saved to your Supabase Secure Document Vault (auto-reused across ministries).',
          verifiedAt: new Date().toLocaleDateString('en-IN'),
        },
        isTooLarge ? null : file
      )
    } catch (err) {
      setError(err.message || 'Could not upload document to Supabase.')
    } finally {
      setCheckingKey(null)
      event.target.value = ''
    }
  }

  const verifiedUniqueCount = uniqueDocs.filter(
    (d) => vault[d.docKey]?.status === 'Verified'
  ).length
  const totalUniqueCount = uniqueDocs.length
  const progressPct =
    totalUniqueCount > 0
      ? Math.round((verifiedUniqueCount / totalUniqueCount) * 100)
      : 0
  const allVerified = verifiedUniqueCount === totalUniqueCount && totalUniqueCount > 0

  return (
    <div className="space-y-6">
      {/* Top Vault Summary */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:flex-row lg:items-center">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-civic-900 text-emerald-300">
            <FolderLock className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Ministry-Wise Document Vault
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
              Showing <strong>only</strong> the{' '}
              <strong className="text-civic-900">
                {ministryIds.length} of {MINISTRIES.length} departments
              </strong>{' '}
              required for <strong className="text-civic-900">{sector.label}</strong>
              {profile?.companyName ? ` (${profile.companyName})` : ''}.{' '}
              {excludedCount > 0 && (
                <span>
                  {excludedCount} non-applicable department
                  {excludedCount === 1 ? '' : 's'} automatically excluded.
                </span>
              )}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {ministryIds.map((mId) => (
                <span
                  key={mId}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                >
                  <span className="font-mono text-[10px] font-bold text-civic-800">
                    {MINISTRY_BY_ID[mId]?.shortCode || mId}
                  </span>
                  <span>{MINISTRY_BY_ID[mId]?.name || mId}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-center">
            <div className="font-display text-lg font-bold text-emerald-900">
              {verifiedUniqueCount}/{totalUniqueCount}
            </div>
            <div className="text-[11px] font-semibold text-emerald-700">
              {progressPct}% Unique Docs
            </div>
          </div>
          <button
            type="button"
            disabled={!allVerified}
            onClick={onNextStep}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
              allVerified
                ? 'cursor-pointer bg-civic-900 text-white hover:bg-civic-800'
                : 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400'
            }`}
            title={
              allVerified
                ? 'Proceed to Phase 3: Roadmap & Payment'
                : `Upload all ${totalUniqueCount} unique required documents to unlock Phase 3`
            }
          >
            {!allVerified && <Lock className="h-3.5 w-3.5" />}
            <span>
              {allVerified
                ? 'Continue to Roadmap & Payment →'
                : 'Upload All Docs to Unlock Phase 3'}
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
          {error}
        </div>
      )}

      {/* Ministry-by-Ministry Accordions */}
      <div className="space-y-4">
        {ministryIds.map((ministryId, mIdx) => {
          const ministry = MINISTRY_BY_ID[ministryId]
          const ministryName = ministry?.name || ministryId
          const docs = getDocumentsForMinistry(ministryId)
          const verifiedInMinistry = docs.filter(
            (d) => vault[d.docKey]?.status === 'Verified'
          ).length
          const isComplete = verifiedInMinistry === docs.length && docs.length > 0
          const isExpanded = activeExpandedId === ministryId

          return (
            <section
              key={ministryId}
              className={`overflow-hidden rounded-2xl border bg-white shadow-xs transition ${
                isComplete ? 'border-emerald-200' : 'border-slate-200'
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedMinistryId(isExpanded ? null : ministryId)
                }
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-slate-50/70"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      isComplete
                        ? 'bg-emerald-600 text-white'
                        : 'bg-civic-900 text-white'
                    }`}
                  >
                    {mIdx + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-sm font-bold text-slate-900 sm:text-base">
                      {ministryName}
                    </h3>
                    <div className="text-[11px] font-medium text-slate-500">
                      {docs.length} required documents • Sequential Step {mIdx + 1}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      isComplete
                        ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border border-amber-200 bg-amber-50 text-amber-800'
                    }`}
                  >
                    {verifiedInMinistry}/{docs.length} Verified
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="h-4.5 w-4.5 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4.5 w-4.5 text-slate-400" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="grid gap-3.5 border-t border-slate-100 bg-slate-50/50 p-5 md:grid-cols-2">
                  {docs.map((doc) => {
                    const record = vault[doc.docKey]
                    const isChecking = checkingKey === doc.docKey
                    const isVerified = record?.status === 'Verified'
                    const isExpired = record?.status === 'Expired'
                    const sharedAcross = usageCounts[doc.docKey] || 1

                    return (
                      <article
                        key={`${ministryId}-${doc.docKey}`}
                        className={`flex flex-col justify-between rounded-xl border bg-white p-4 shadow-xs ${
                          isVerified
                            ? 'border-emerald-200'
                            : isExpired
                              ? 'border-amber-300'
                              : 'border-slate-200'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                                {doc.category}
                              </span>
                              {sharedAcross > 1 && (
                                <span className="inline-flex items-center gap-1 rounded bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700 ring-1 ring-sky-200">
                                  <Sparkles className="h-2.5 w-2.5" />
                                  Shared ({sharedAcross} ministries)
                                </span>
                              )}
                            </div>

                            {isChecking ? (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                Checking...
                              </span>
                            ) : isVerified ? (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                <ShieldCheck className="h-3 w-3" />
                                Verified
                              </span>
                            ) : isExpired ? (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                                <AlertTriangle className="h-3 w-3" />
                                Re-upload
                              </span>
                            ) : (
                              <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                                Required
                              </span>
                            )}
                          </div>

                          <h4 className="mt-2 font-display text-sm font-bold text-slate-900">
                            {doc.title}
                          </h4>
                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {doc.description}
                          </p>

                          {record && !isChecking && (
                            <div
                              className={`mt-3 rounded-lg px-3 py-2 text-[11px] ${
                                isVerified
                                  ? 'bg-emerald-50/70 text-emerald-900'
                                  : 'bg-amber-50 text-amber-900'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 font-medium">
                                <span className="inline-flex min-w-0 items-center gap-1.5">
                                  <FileCheck2 className="h-3.5 w-3.5 shrink-0" />
                                  <span className="truncate">{record.fileName}</span>
                                </span>
                                {isVerified && (
                                  <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                                    In Vault
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="mt-3.5">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-civic-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-civic-800">
                            {isVerified || isExpired ? (
                              <RefreshCw className="h-3.5 w-3.5" />
                            ) : (
                              <UploadCloud className="h-3.5 w-3.5" />
                            )}
                            <span>
                              {isExpired
                                ? 'Re-upload File'
                                : isVerified
                                  ? 'Replace File'
                                  : 'Upload Document'}
                            </span>
                            <input
                              type="file"
                              className="hidden"
                              disabled={isChecking}
                              onChange={(e) => handleFileInput(doc, e)}
                            />
                          </label>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
