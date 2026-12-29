import { useState } from 'react'
import { Mic, MicOff, Languages, CheckCircle2, Sparkles, Save, RotateCcw } from 'lucide-react'
import { VOICE_LANGUAGES } from '../../data/aiContent'
import { SECTORS } from '../../data/seedData'

export default function VoiceOnboarding({ profile, onConfirmProfile, onNextStep }) {
  const [langCode, setLangCode] = useState('en')
  const lang = VOICE_LANGUAGES.find((l) => l.code === langCode) || VOICE_LANGUAGES[0]

  const [stepIndex, setStepIndex] = useState(profile ? lang.prompts.length : 0)
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState(() => [
    { sender: 'ai', text: lang.greeting },
  ])
  const [form, setForm] = useState(() => ({
    companyName: profile?.companyName || '',
    sector: profile?.sector || 'manufacturing',
    address: profile?.address || '',
    investment: profile?.investment || '',
    landDetails: profile?.landDetails || '',
    workforce: profile?.workforce || '',
  }))
  const [confirmed, setConfirmed] = useState(Boolean(profile))

  function handleLanguageSwitch(nextCode) {
    setLangCode(nextCode)
    const nextLang = VOICE_LANGUAGES.find((l) => l.code === nextCode) || VOICE_LANGUAGES[0]
    setTranscript([{ sender: 'ai', text: nextLang.greeting }])
    setStepIndex(0)
    setIsListening(false)
  }

  function handleSimulateVoice() {
    if (isListening) return
    if (stepIndex >= lang.prompts.length) {
      setTranscript((prev) => [
        ...prev,
        { sender: 'ai', text: lang.doneMessage },
      ])
      return
    }

    const currentPrompt = lang.prompts[stepIndex]
    setIsListening(true)

    // Add question if not already last AI line
    setTranscript((prev) => {
      const last = prev[prev.length - 1]
      if (last?.sender === 'ai' && last?.text === currentPrompt.question) return prev
      return [...prev, { sender: 'ai', text: currentPrompt.question }]
    })

    setTimeout(() => {
      setIsListening(false)
      setTranscript((prev) => [
        ...prev,
        { sender: 'user', text: currentPrompt.sampleTranscript },
      ])
      setForm((prev) => ({
        ...prev,
        [currentPrompt.field]: currentPrompt.value,
      }))

      const nextIndex = stepIndex + 1
      setStepIndex(nextIndex)
      setConfirmed(false)

      setTimeout(() => {
        setTranscript((prev) => [
          ...prev,
          {
            sender: 'ai',
            text:
              nextIndex < lang.prompts.length
                ? lang.prompts[nextIndex].question
                : lang.doneMessage,
          },
        ])
      }, 300)
    }, 1000)
  }

  function handleResetConversation() {
    setStepIndex(0)
    setIsListening(false)
    setTranscript([{ sender: 'ai', text: lang.greeting }])
  }

  function handleSave(e) {
    e.preventDefault()
    if (!form.companyName.trim() || !form.address.trim() || !form.investment.trim()) return
    onConfirmProfile(form)
    setConfirmed(true)
  }

  const allCollected =
    form.companyName.trim() &&
    form.address.trim() &&
    form.investment.trim() &&
    form.landDetails.trim() &&
    form.workforce.trim()

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Interactive Voice AI Assistant Panel */}
      <section className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-civic-900 text-sky-300">
              <Sparkles className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                AI Voice Onboarding Assistant
              </h2>
              <p className="text-xs text-slate-500">
                Speak naturally to auto-fill your business profile
              </p>
            </div>
          </div>

          {/* Language Selector: English, Telugu, Hindi */}
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-1">
            <Languages className="ml-1.5 h-3.5 w-3.5 text-slate-500" />
            {VOICE_LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => handleLanguageSwitch(l.code)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  langCode === l.code
                    ? 'bg-civic-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {l.native}
              </button>
            ))}
          </div>
        </div>

        {/* Conversation Transcript */}
        <div className="flex-1 space-y-3 overflow-y-auto p-5 max-h-[330px] bg-slate-50/50">
          {transcript.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-xs ${
                  msg.sender === 'user'
                    ? 'rounded-br-sm bg-civic-900 text-white'
                    : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                }`}
              >
                <div
                  className={`mb-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    msg.sender === 'user' ? 'text-sky-200' : 'text-sky-700'
                  }`}
                >
                  {msg.sender === 'user' ? 'Voice Transcript' : 'Smart Clearance AI'}
                </div>
                {msg.text}
              </div>
            </div>
          ))}

          {isListening && (
            <div className="flex justify-end">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-semibold text-sky-800">
                <span className="flex items-center gap-1">
                  <span className="h-2.5 w-1 animate-pulse rounded-full bg-sky-600" />
                  <span className="h-4 w-1 animate-pulse rounded-full bg-sky-600" style={{ animationDelay: '120ms' }} />
                  <span className="h-3 w-1 animate-pulse rounded-full bg-sky-600" style={{ animationDelay: '240ms' }} />
                  <span className="h-4.5 w-1 animate-pulse rounded-full bg-sky-600" style={{ animationDelay: '360ms' }} />
                </span>
                Listening ({lang.label})...
              </div>
            </div>
          )}
        </div>

        {/* Mic Control Footer */}
        <div className="flex flex-col items-center gap-3 border-t border-slate-200 bg-white p-5 rounded-b-2xl">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleSimulateVoice}
              disabled={isListening}
              className={`relative inline-flex h-14 w-14 cursor-pointer items-center justify-center rounded-full text-white shadow-md transition focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${
                isListening
                  ? 'scale-105 bg-rose-600 ring-8 ring-rose-100'
                  : 'bg-civic-900 hover:bg-civic-800'
              }`}
              aria-label={isListening ? 'Listening to voice input' : 'Start simulated voice input'}
            >
              {isListening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            </button>
            <div className="text-left">
              <div className="text-sm font-semibold text-slate-900">
                {isListening
                  ? 'Capturing voice input...'
                  : stepIndex < lang.prompts.length
                    ? `Tap Mic (${stepIndex + 1}/${lang.prompts.length}): ${lang.prompts[stepIndex].field}`
                    : 'All 5 fields collected'}
              </div>
              <div className="text-xs text-slate-500">
                Simulated voice AI in {lang.label} — click to capture next answer
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetConversation}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-civic-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart voice session
          </button>
        </div>
      </section>

      {/* Auto-Generated Editable Business Profile Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Auto-Generated Business Profile
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Review, edit any field inline, and confirm to tailor your checklist &amp; roadmap
            </p>
          </div>
          {confirmed && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Confirmed
            </span>
          )}
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Business Idea / Project Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.companyName}
                onChange={(e) => {
                  setForm({ ...form, companyName: e.target.value })
                  setConfirmed(false)
                }}
                placeholder="e.g., NovaPack Eco Cartons Pvt Ltd"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Industry Sector (determines relevant ministries only)
              </label>
              <select
                value={form.sector}
                onChange={(e) => {
                  setForm({ ...form, sector: e.target.value })
                  setConfirmed(false)
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              >
                {SECTORS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label} ({s.ministries.length} ministries)
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Site Address / Address Proof Location <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => {
                  setForm({ ...form, address: e.target.value })
                  setConfirmed(false)
                }}
                placeholder="Plot, Industrial Area, City, State"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Investment Amount <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.investment}
                onChange={(e) => {
                  setForm({ ...form, investment: e.target.value })
                  setConfirmed(false)
                }}
                placeholder="e.g., ₹18 Cr"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Workforce Size <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.workforce}
                onChange={(e) => {
                  setForm({ ...form, workforce: e.target.value })
                  setConfirmed(false)
                }}
                placeholder="e.g., 115 workers"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Land Details (Area &amp; Ownership / Lease) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.landDetails}
                onChange={(e) => {
                  setForm({ ...form, landDetails: e.target.value })
                  setConfirmed(false)
                }}
                placeholder="e.g., 3.5 Acres (Industrial Lease)"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-civic-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-civic-800"
            >
              <Save className="h-4 w-4" />
              {confirmed ? 'Update Profile' : 'Confirm Business Profile'}
            </button>
            {confirmed && allCollected && (
              <button
                type="button"
                onClick={onNextStep}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
              >
                Continue to Document Vault →
              </button>
            )}
          </div>
        </form>
      </section>
    </div>
  )
}
