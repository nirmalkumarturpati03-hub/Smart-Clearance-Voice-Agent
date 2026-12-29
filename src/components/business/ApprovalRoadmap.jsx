import { useState } from 'react'
import {
  GitBranch,
  Lock,
  ArrowRight,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  X,
  IndianRupee,
  FolderCheck,
} from 'lucide-react'
import {
  SECTORS,
  MINISTRY_BY_ID,
  DEPENDENCY_RULES,
} from '../../data/seedData'
import { getUniqueRequiredDocsForSector } from '../../data/ministryDocuments'

export default function ApprovalRoadmap({
  user,
  profile,
  vault,
  existingApps = [],
  onSubmitApplication,
  onGoVault,
  onGoTracking,
}) {
  const sector =
    SECTORS.find((s) => s.id === (profile?.sector || 'manufacturing')) || SECTORS[0]
  const requiredMinistryIds = sector.ministries
  const { uniqueDocs: checklist } = getUniqueRequiredDocsForSector(sector.id)
  const verifiedCount = checklist.filter((d) => vault[d.docKey]?.status === 'Verified').length

  const activeDependencies = DEPENDENCY_RULES.filter(
    (rule) =>
      requiredMinistryIds.includes(rule.from) &&
      requiredMinistryIds.includes(rule.to)
  )

  const baseFee = 12500
  const perMinistryFee = 2500
  const scrutinyFee = requiredMinistryIds.length * perMinistryFee
  const subtotal = baseFee + scrutinyFee
  const convenienceRate = subtotal >= 28000 ? 0.02 : subtotal >= 25000 ? 0.015 : 0.01
  const conveniencePctLabel = `${(convenienceRate * 100).toFixed(convenienceRate === 0.015 ? 1 : 0)}%`
  const convenienceFee = Math.round(subtotal * convenienceRate)
  const totalFee = subtotal + convenienceFee
  const totalDays = requiredMinistryIds.reduce(
    (sum, id) => sum + (MINISTRY_BY_ID[id]?.slaDays || 5),
    0
  )

  const [showPayment, setShowPayment] = useState(false)
  const [showAlreadyPaid, setShowAlreadyPaid] = useState(false)
  const [payMethod, setPayMethod] = useState('upi')
  const [processing, setProcessing] = useState(false)
  const [paidReceipt, setPaidReceipt] = useState(null)
  const [submitError, setSubmitError] = useState('')

  const effectiveCompanyName =
    profile?.companyName?.trim() || `${user.fullName}'s Industrial Project`

  const alreadyPaidApp = existingApps.find(
    (app) =>
      app.companyName?.trim().toLowerCase() ===
        effectiveCompanyName.trim().toLowerCase() &&
      Boolean(app.paymentRef)
  )

  async function handleConfirmPayment() {
    if (alreadyPaidApp) {
      setShowPayment(false)
      setShowAlreadyPaid(true)
      return
    }
    setProcessing(true)
    setSubmitError('')
    try {
      const paymentRef = `PAY-SCVA-${Math.floor(100000 + Math.random() * 899999)}`
      await onSubmitApplication({
        ownerId: user.id,
        ownerEmail: user.email,
        companyName: effectiveCompanyName,
        sector: sector.id,
        investment: profile?.investment || '',
        landArea: profile?.landDetails || '',
        workforce: profile?.workforce || '',
        ministryIds: requiredMinistryIds,
        paymentRef,
      })
      setPaidReceipt(paymentRef)
    } catch (err) {
      setSubmitError(err.message || 'Failed to save application to Supabase.')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:flex-row lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-900">
            <GitBranch className="h-3.5 w-3.5" />
            Sequential Routing + Dependency Graph
          </span>
          <h2 className="mt-2 font-display text-lg font-bold text-slate-900 sm:text-xl">
            Approval Roadmap — {effectiveCompanyName}
          </h2>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Sector: <strong>{sector.label}</strong> • Only{' '}
            <strong>{requiredMinistryIds.length} relevant ministries</strong> required
            (estimated {totalDays} total working days).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onGoVault}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <FolderCheck className="h-4 w-4 text-emerald-600" />
            Vault Ready: {verifiedCount}/{checklist.length}
          </button>
          <button
            type="button"
            onClick={() => {
              if (alreadyPaidApp) {
                setShowAlreadyPaid(true)
                return
              }
              setPaidReceipt(null)
              setSubmitError('')
              setShowPayment(true)
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-civic-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-civic-800"
          >
            {alreadyPaidApp ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
            ) : (
              <CreditCard className="h-4 w-4" />
            )}
            Pay Fee &amp; Submit Application
          </button>
        </div>
      </div>

      {/* Sequential Visual Roadmap */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-700">
            Sequential Approval Flow (Step 1 dispatched first)
          </h3>
          <span className="text-xs text-slate-500">
            Next ministry receives request only after prior approval completes
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {requiredMinistryIds.map((ministryId, idx) => {
            const m = MINISTRY_BY_ID[ministryId]
            const isFirst = idx === 0
            return (
              <div
                key={ministryId}
                className={`relative flex flex-col justify-between rounded-xl border p-4 ${
                  isFirst
                    ? 'border-sky-300 bg-sky-50/70'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                        isFirst
                          ? 'bg-civic-900 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    {isFirst ? (
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-sky-700 ring-1 ring-sky-200">
                        Receives First Request
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-slate-500 ring-1 ring-slate-200">
                        <Lock className="h-2.5 w-2.5" />
                        Unlocks after Step {idx}
                      </span>
                    )}
                  </div>
                  <h4 className="mt-3 font-display text-sm font-bold text-slate-900">
                    {m?.name || ministryId}
                  </h4>
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-slate-500">
                  <span className="font-mono">{m?.shortCode}</span>
                  <span>Est. SLA: {m?.slaDays || 5} days</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Dependencies */}
      {activeDependencies.length > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-6">
          <h3 className="font-display text-sm font-bold text-amber-950">
            Dependency &amp; Blocking Rules Detected
          </h3>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {activeDependencies.map((rule) => (
              <div
                key={`${rule.from}-${rule.to}`}
                className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-white p-4 text-xs shadow-xs"
              >
                <div className="flex flex-wrap items-center gap-1.5 font-semibold text-civic-900">
                  <span className="rounded bg-civic-50 px-2 py-0.5">
                    {MINISTRY_BY_ID[rule.from]?.shortCode}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-amber-600" />
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-900">
                    {MINISTRY_BY_ID[rule.to]?.shortCode}
                  </span>
                </div>
                <p className="leading-relaxed text-slate-600">{rule.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-civic-900 px-5 py-4 text-white">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-300" />
                <div>
                  <h3 className="font-display text-sm font-bold">
                    Single-Window Payment Gateway
                  </h3>
                  <p className="text-[11px] text-sky-200/80">
                    Saves application directly to Supabase
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPayment(false)}
                className="cursor-pointer rounded p-1 text-sky-100 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {paidReceipt ? (
              <div className="space-y-4 p-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div>
                  <h4 className="font-display text-lg font-bold text-slate-900">
                    Payment Confirmed &amp; Saved!
                  </h4>
                  <p className="mt-1 text-xs text-slate-600">
                    Receipt ID: <strong className="font-mono">{paidReceipt}</strong>
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    Your application is saved in Supabase and dispatched first to{' '}
                    <strong className="text-civic-900">
                      {MINISTRY_BY_ID[requiredMinistryIds[0]]?.name}
                    </strong>
                    .
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowPayment(false)
                    onGoTracking?.()
                  }}
                  className="w-full cursor-pointer rounded-lg bg-civic-900 py-2.5 text-sm font-semibold text-white hover:bg-civic-800"
                >
                  View Application Tracker
                </button>
              </div>
            ) : (
              <div className="space-y-4 p-5">
                {submitError && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                    {submitError}
                  </div>
                )}

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Single-Window Processing Fee</span>
                    <span className="font-semibold text-slate-900">
                      ₹{baseFee.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="mt-2 flex justify-between text-slate-600">
                    <span>
                      Department Scrutiny ({requiredMinistryIds.length} × ₹
                      {perMinistryFee.toLocaleString('en-IN')})
                    </span>
                    <span className="font-semibold text-slate-900">
                      ₹{scrutinyFee.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="mt-2 flex justify-between border-t border-slate-200/80 pt-2 text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-900">
                      ₹{subtotal.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="mt-2 flex justify-between text-slate-600">
                    <span>
                      Convenience Fee{' '}
                      <span className="rounded bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                        {conveniencePctLabel}
                      </span>
                    </span>
                    <span className="font-semibold text-slate-900">
                      ₹{convenienceFee.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2.5 text-sm font-bold text-civic-900">
                    <span>Total Payable</span>
                    <span className="inline-flex items-center gap-0.5">
                      <IndianRupee className="h-3.5 w-3.5" />
                      {totalFee.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="mt-2 text-[10px] text-slate-500">
                    Tiered convenience fee: 1% under ₹25,000 • 1.5% for ₹25,000–₹27,999 • 2% for ₹28,000+.
                  </p>
                </div>

                <div>
                  <div className="mb-2 text-xs font-semibold text-slate-700">
                    Select Payment Method
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
                    {[
                      { id: 'upi', label: 'UPI / QR' },
                      { id: 'card', label: 'Card' },
                      { id: 'netbanking', label: 'Net Banking' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPayMethod(opt.id)}
                        className={`cursor-pointer rounded-lg border py-2 transition ${
                          payMethod === opt.id
                            ? 'border-civic-900 bg-civic-50 text-civic-900'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={processing}
                  onClick={handleConfirmPayment}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  {processing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving to Supabase...
                    </>
                  ) : (
                    <>Pay ₹{totalFee.toLocaleString('en-IN')} &amp; Submit</>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      {/* Already Paid Prompt Modal */}
      {showAlreadyPaid && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="already-paid-title"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between bg-civic-900 px-5 py-4 text-white">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-300" />
                <h3 className="font-display text-sm font-bold">Payment Status</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAlreadyPaid(false)}
                className="cursor-pointer rounded p-1 text-sky-100 hover:bg-white/10"
                aria-label="Close payment status dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-6 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div>
                <h4
                  id="already-paid-title"
                  className="font-display text-lg font-bold text-slate-900"
                >
                  You have already completed the payment
                </h4>
                <p className="mt-2 text-xs text-slate-600">
                  No additional payment is needed for{' '}
                  <strong className="text-slate-900">{effectiveCompanyName}</strong>.
                </p>
                {alreadyPaidApp && (
                  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                    <div>
                      Application ID:{' '}
                      <strong className="font-mono text-civic-900">
                        {alreadyPaidApp.id}
                      </strong>
                    </div>
                    <div className="mt-1">
                      Receipt ID:{' '}
                      <strong className="font-mono text-civic-900">
                        {alreadyPaidApp.paymentRef}
                      </strong>
                    </div>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAlreadyPaid(false)}
                  className="flex-1 cursor-pointer rounded-lg border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAlreadyPaid(false)
                    onGoTracking?.()
                  }}
                  className="flex-1 cursor-pointer rounded-lg bg-civic-900 py-2.5 text-sm font-semibold text-white hover:bg-civic-800"
                >
                  View Tracker
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
