import { useState } from 'react'
import {
  Mic,
  FolderLock,
  GitBranch,
  Activity,
  Building2,
  Lock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import VoiceOnboarding from './VoiceOnboarding'
import DocumentVault from './DocumentVault'
import ApprovalRoadmap from './ApprovalRoadmap'
import ApplicationTracker from './ApplicationTracker'
import FloatingVoiceAgent from './FloatingVoiceAgent'
import { getUniqueRequiredDocsForSector } from '../../data/ministryDocuments'

const TABS = [
  { id: 'onboarding', label: 'AI Voice Onboarding', icon: Mic, stepLabel: 'Phase 1' },
  { id: 'vault', label: 'Document Vault', icon: FolderLock, stepLabel: 'Phase 2' },
  { id: 'roadmap', label: 'Roadmap & Payment', icon: GitBranch, stepLabel: 'Phase 3' },
  { id: 'tracking', label: 'Tracking & AI Help', icon: Activity, stepLabel: 'Phase 4' },
]

export default function BusinessDashboard({
  user,
  applications,
  notifications,
  profile,
  vault,
  onSaveProfile,
  onSaveVaultDoc,
  onSubmitApplication,
  onReplyQuery,
  onResubmitRejected,
}) {
  const [activeTab, setActiveTab] = useState('onboarding')
  const [lockMessage, setLockMessage] = useState('')

  const { uniqueDocs: checklist } = getUniqueRequiredDocsForSector(
    profile?.sector || 'manufacturing'
  )
  const verifiedCount = checklist.filter((d) => vault[d.docKey]?.status === 'Verified').length
  const myApps = applications.filter(
    (a) => a.ownerId === user.id || a.ownerEmail === user.email
  )

  const isPhase1Done = Boolean(
    profile?.companyName?.trim() &&
      profile?.address?.trim() &&
      profile?.investment?.trim() &&
      profile?.landDetails?.trim() &&
      profile?.workforce?.trim()
  )
  const isPhase2Done =
    isPhase1Done && checklist.length > 0 && verifiedCount === checklist.length
  const isPhase3Done = isPhase2Done && myApps.length > 0

  const tabStatus = {
    onboarding: { unlocked: true, completed: isPhase1Done, lockReason: '' },
    vault: {
      unlocked: isPhase1Done,
      completed: isPhase2Done,
      lockReason:
        'Complete and confirm Phase 1 (AI Voice Onboarding) with all 5 profile fields before unlocking Phase 2 (Document Vault).',
    },
    roadmap: {
      unlocked: isPhase2Done,
      completed: isPhase3Done,
      lockReason: `Upload and verify all ${checklist.length} required documents in Phase 2 (Document Vault) — currently ${verifiedCount}/${checklist.length} verified — to unlock Phase 3 (Roadmap & Payment).`,
    },
    tracking: {
      unlocked: isPhase3Done || myApps.length > 0,
      completed: false,
      lockReason:
        'Complete fee payment and submit your application in Phase 3 (Roadmap & Payment) to unlock Phase 4 (Tracking & AI Help).',
    },
  }

  function selectTab(tabId) {
    const status = tabStatus[tabId]
    if (!status?.unlocked) {
      setLockMessage(status?.lockReason || 'Complete the previous phase first.')
      return
    }
    setLockMessage('')
    setActiveTab(tabId)
  }

  async function handleSubmitted(payload) {
    await onSubmitApplication(payload)
    setLockMessage('')
    setActiveTab('tracking')
  }

  // Ensure user never stays on a locked tab if progress changes
  const effectiveTab = tabStatus[activeTab]?.unlocked ? activeTab : 'onboarding'

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8">
      {/* Top Role Banner */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:flex-row md:items-center">
        <div className="flex items-start gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-civic-900 text-sky-300">
            <Building2 className="h-6 w-6" />
          </span>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-sky-700">
              Business User Dashboard • {user.businessType}
            </div>
            <h1 className="font-display text-xl font-bold text-civic-900 sm:text-2xl">
              Welcome, {user.fullName}
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Complete each phase in order (Phase 1 → Phase 2 → Phase 3 → Phase 4). The
              next phase unlocks automatically once the current phase is completed.
            </p>
          </div>
        </div>
      </div>

      {/* Sequential Phase Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Business dashboard phases"
        className="mb-4 flex gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xs"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon
          const status = tabStatus[tab.id]
          const isActive = effectiveTab === tab.id
          const isLocked = !status.unlocked
          const isCompleted = status.completed

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-disabled={isLocked}
              title={isLocked ? status.lockReason : `${tab.stepLabel}: ${tab.label}`}
              onClick={() => selectTab(tab.id)}
              className={`flex shrink-0 flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition sm:text-sm ${
                isActive
                  ? 'cursor-pointer bg-civic-900 text-white shadow-xs'
                  : isLocked
                    ? 'cursor-not-allowed bg-slate-50 text-slate-400 opacity-80'
                    : 'cursor-pointer text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {isLocked ? (
                <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              ) : isCompleted && !isActive ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <Icon className="h-4 w-4 shrink-0" />
              )}
              <span>{tab.label}</span>
              <span
                className={`hidden rounded-full px-1.5 py-0.5 text-[10px] font-semibold lg:inline ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : isLocked
                      ? 'bg-slate-200/70 text-slate-400'
                      : isCompleted
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : 'bg-slate-100 text-slate-500'
                }`}
              >
                {tab.stepLabel}
              </span>
            </button>
          )
        })}
      </div>

      {/* Inline Lock Notice Banner */}
      {lockMessage && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950 sm:text-sm"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>{lockMessage}</span>
        </div>
      )}

      {/* Tab Views */}
      {effectiveTab === 'onboarding' && (
        <VoiceOnboarding
          profile={profile}
          onConfirmProfile={async (nextProfile) => {
            await onSaveProfile(nextProfile)
            setLockMessage('')
          }}
          onNextStep={() => selectTab('vault')}
        />
      )}

      {effectiveTab === 'vault' && (
        <DocumentVault
          user={user}
          profile={profile}
          vault={vault}
          onSaveDoc={onSaveVaultDoc}
          onNextStep={() => selectTab('roadmap')}
        />
      )}

      {effectiveTab === 'roadmap' && (
        <ApprovalRoadmap
          user={user}
          profile={profile}
          vault={vault}
          existingApps={myApps}
          onSubmitApplication={handleSubmitted}
          onGoVault={() => selectTab('vault')}
          onGoTracking={() => selectTab('tracking')}
        />
      )}

      {effectiveTab === 'tracking' && (
        <ApplicationTracker
          user={user}
          vault={vault}
          applications={applications}
          notifications={notifications}
          onReplyQuery={onReplyQuery}
          onResubmitRejected={onResubmitRejected}
        />
      )}

      <FloatingVoiceAgent onJumpTab={selectTab} />
    </main>
  )
}
