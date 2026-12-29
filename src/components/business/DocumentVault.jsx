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
} from 'lucide-react'
import { getDocumentChecklistForBusinessType } from '../../data/aiContent'

export default function DocumentVault({ user, vault, onSaveDoc, onNextStep }) {
  const checklist = getDocumentChecklistForBusinessType(user.businessType)
  const [checkingId, setCheckingId] = useState(null)
  const [error, setError] = useState('')

  async function handleFileInput(doc, event) {
    const file = event.target.files?.[0]
    if (!file) return
    setError('')
    setCheckingId(doc.id)

    try {
      // Simulate AI document check while persisting real file metadata + upload to Supabase Storage
      await new Promise((resolve) => setTimeout(resolve, 800))
      const isTooLarge = file.size > 10 * 1024 * 1024
      const status = isTooLarge ? 'Expired' : 'Verified'
      await onSaveDoc(
        {
          id: doc.id,
          title: doc.title,
          category: doc.category,
          fileName: file.name,
          status,
          savedInVault: status === 'Verified',
          reason: isTooLarge
            ? 'File exceeds 10 MB limit. Please upload a smaller certified PDF/image.'
            : 'Uploaded and saved to your Supabase Secure Document Vault.',
          verifiedAt: new Date().toLocaleDateString('en-IN'),
        },
        isTooLarge ? null : file
      )
    } catch (err) {
      setError(err.message || 'Could not upload document to Supabase.')
    } finally {
      setCheckingId(null)
      event.target.value = ''
    }
  }

  const verifiedDocs = checklist.filter((d) => vault[d.id]?.status === 'Verified')
  const progressPct = Math.round((verifiedDocs.length / checklist.length) * 100)

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:flex-row md:items-center">
        <div className="flex items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-civic-900 text-emerald-300">
            <FolderLock className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Secure Document Vault &amp; AI Verification
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
              Checklist auto-generated for{' '}
              <strong className="text-civic-900">{user.businessType}</strong>. Uploaded
              documents are stored securely in Supabase for reuse in future clearances.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-center">
            <div className="font-display text-lg font-bold text-emerald-900">
              {verifiedDocs.length}/{checklist.length}
            </div>
            <div className="text-[11px] font-semibold text-emerald-700">
              {progressPct}% Verified
            </div>
          </div>
          <button
            type="button"
            disabled={verifiedDocs.length < checklist.length}
            onClick={onNextStep}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              verifiedDocs.length === checklist.length
                ? 'cursor-pointer bg-civic-900 text-white hover:bg-civic-800'
                : 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400'
            }`}
            title={
              verifiedDocs.length === checklist.length
                ? 'Proceed to Phase 3: Roadmap & Payment'
                : `Verify all ${checklist.length} documents to unlock Phase 3`
            }
          >
            {verifiedDocs.length < checklist.length && <Lock className="h-3.5 w-3.5" />}
            <span>
              {verifiedDocs.length === checklist.length
                ? 'Continue to Roadmap & Payment →'
                : 'Verify All Docs to Unlock Phase 3'}
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {checklist.map((doc) => {
          const record = vault[doc.id]
          const isChecking = checkingId === doc.id
          const isVerified = record?.status === 'Verified'
          const isExpired = record?.status === 'Expired'

          return (
            <article
              key={doc.id}
              className={`rounded-xl border bg-white p-5 shadow-xs transition ${
                isVerified
                  ? 'border-emerald-200'
                  : isExpired
                    ? 'border-amber-300'
                    : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                    {doc.category}
                  </span>
                  <h3 className="mt-1.5 font-display text-sm font-bold text-slate-900">
                    {doc.title}
                  </h3>
                </div>

                {isChecking ? (
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    AI Checking...
                  </span>
                ) : isVerified ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified
                  </span>
                ) : isExpired ? (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Re-upload needed
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-500">
                    Not Uploaded
                  </span>
                )}
              </div>

              {record && !isChecking && (
                <div
                  className={`mt-3 rounded-lg px-3 py-2 text-xs ${
                    isVerified
                      ? 'bg-emerald-50/70 text-emerald-900'
                      : 'bg-amber-50 text-amber-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 font-medium">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <FileCheck2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{record.fileName}</span>
                    </span>
                    {isVerified && (
                      <span className="shrink-0 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                        Saved in Vault
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] opacity-90">{record.reason}</p>
                </div>
              )}

              <div className="mt-4">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-civic-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-civic-800">
                  {isVerified || isExpired ? (
                    <RefreshCw className="h-3.5 w-3.5" />
                  ) : (
                    <UploadCloud className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {isExpired ? 'Re-upload File' : isVerified ? 'Replace File' : 'Upload File'}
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
    </div>
  )
}
