import { useEffect, useRef, useState } from 'react'
import {
  Mic,
  Square,
  Languages,
  CheckCircle2,
  Sparkles,
  Save,
  RotateCcw,
  Volume2,
  VolumeX,
  Loader2,
  AlertCircle,
  Zap,
} from 'lucide-react'
import { VOICE_LANGUAGES } from '../../data/aiContent'
import { SECTORS } from '../../data/seedData'
import {
  listClonedVoices,
  playBase64Wav,
  processVoiceBatch,
  retryExtractTranscript,
  synthesizeSpeech,
} from '../../services/voiceApi'
import { createWavRecorder } from '../../utils/wavRecorder'

const MAX_RECORD_SECONDS = 25

export default function VoiceOnboarding({ profile, onConfirmProfile, onNextStep }) {
  const [langCode, setLangCode] = useState('en')
  const lang = VOICE_LANGUAGES.find((l) => l.code === langCode) || VOICE_LANGUAGES[0]

  const [batchIndex, setBatchIndex] = useState(0) // 0 = Batch 1, 1 = Batch 2, 2 = Done
  const [phase, setPhase] = useState('idle') // 'idle' | 'speaking' | 'recording' | 'processing'
  const [recordSeconds, setRecordSeconds] = useState(0)
  const [muted, setMuted] = useState(false)
  const [voiceError, setVoiceError] = useState('')
  const [geminiCallsUsed, setGeminiCallsUsed] = useState(0)
  const [customVoiceId, setCustomVoiceId] = useState('')
  const [clonedVoices, setClonedVoices] = useState([])
  const [loadingVoices, setLoadingVoices] = useState(false)
  const [activeTtsMode, setActiveTtsMode] = useState('bulbul:v3')
  const [pendingRetry, setPendingRetry] = useState(null) // { transcript, batch, index }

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

  const wavRecorderRef = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current)
      wavRecorderRef.current?.cancel()
    }
  }, [])

  function stopTracks() {
    clearInterval(timerRef.current)
    timerRef.current = null
    wavRecorderRef.current?.cancel()
    wavRecorderRef.current = null
  }

  function handleLanguageSwitch(nextCode) {
    if (phase === 'recording' || phase === 'processing') return
    setLangCode(nextCode)
    const nextLang = VOICE_LANGUAGES.find((l) => l.code === nextCode) || VOICE_LANGUAGES[0]
    setTranscript([{ sender: 'ai', text: nextLang.greeting }])
    setBatchIndex(0)
    setVoiceError('')
  }

  async function handleLoadClonedVoices() {
    setVoiceError('')
    setLoadingVoices(true)
    try {
      const data = await listClonedVoices()
      setClonedVoices(data.voices || [])
      if (!customVoiceId && data.defaultVoiceId) {
        setCustomVoiceId(data.defaultVoiceId)
      } else if (!customVoiceId && data.voices?.[0]?.id) {
        setCustomVoiceId(data.voices[0].id)
      }
      if (!data.voices?.length) {
        setVoiceError('No saved cloned voices found in your Sarvam AI workspace yet.')
      }
    } catch (err) {
      setVoiceError(err.message || 'Could not load Sarvam cloned voices.')
    } finally {
      setLoadingVoices(false)
    }
  }

  async function speakPrompt(text, bcp47) {
    if (muted) return
    try {
      const payload = await synthesizeSpeech(text, bcp47, customVoiceId)
      if (payload?.mode) setActiveTtsMode(payload.mode)
      await playBase64Wav(payload?.audioBase64 || '')
    } catch (err) {
      // Non-fatal: still let the user record even if TTS key isn't set or autoplay is blocked
      setVoiceError(err.message || 'Sarvam TTS unavailable.')
    }
  }

  async function startBatchRecording(targetIdx) {
    const activeBatch = lang.batches[targetIdx]
    if (!activeBatch) return

    setVoiceError('')
    setPhase('speaking')

    // Append AI question to transcript
    setTranscript((prev) => {
      const last = prev[prev.length - 1]
      if (last?.sender === 'ai' && last?.text === activeBatch.question) return prev
      return [...prev, { sender: 'ai', text: activeBatch.question }]
    })

    // Speak prompt via Sarvam Cloned Voice / Bulbul TTS
    await speakPrompt(activeBatch.question, lang.bcp47)
    // Short gap so speaker tail does not bleed into mic capture
    await new Promise((r) => setTimeout(r, 350))

    // Capture crisp 16 kHz mono PCM WAV for optimal Sarvam STT accuracy
    try {
      const recorder = await createWavRecorder()
      wavRecorderRef.current = recorder
      setRecordSeconds(0)
      setPhase('recording')

      timerRef.current = setInterval(() => {
        setRecordSeconds((prev) => {
          if (prev + 1 >= MAX_RECORD_SECONDS) {
            handleStopRecording()
            return MAX_RECORD_SECONDS
          }
          return prev + 1
        })
      }, 1000)
    } catch (err) {
      stopTracks()
      setPhase('idle')
      setVoiceError(
        err?.name === 'NotAllowedError'
          ? 'Microphone permission denied. Please allow mic access in your browser.'
          : err?.message || 'Could not start microphone recording.'
      )
    }
  }

  async function handleStopRecording() {
    const recorder = wavRecorderRef.current
    if (!recorder) return
    clearInterval(timerRef.current)
    timerRef.current = null
    wavRecorderRef.current = null

    const activeBatch = lang.batches[batchIndex] || lang.batches[0]
    const currentIdx = batchIndex < lang.batches.length ? batchIndex : 0

    setPhase('processing')
    const wavBlob = await recorder.stop()
    if (!wavBlob || wavBlob.size < 4000) {
      setPhase('idle')
      setVoiceError('Recording was too short. Please speak clearly for a few seconds and stop.')
      return
    }
    await submitAudioBatch(wavBlob, activeBatch, currentIdx)
  }

  async function applyExtractedResult(result, currentIdx) {
    setGeminiCallsUsed((c) => c + 1)
    setPendingRetry(null)

    const extracted = result.extracted || {}
    setForm((prev) => ({
      ...prev,
      companyName: extracted.companyName || prev.companyName,
      address: extracted.address || prev.address,
      investment: extracted.investment || prev.investment,
      workforce: extracted.workforce || prev.workforce,
      landDetails: extracted.landDetails || prev.landDetails,
    }))
    setConfirmed(false)

    const filledFields = Object.entries(extracted)
      .filter(([, v]) => Boolean(v && String(v).trim()))
      .map(([k, v]) => `${k}: ${v}`)

    const nextIdx = currentIdx + 1
    setBatchIndex(nextIdx)

    if (filledFields.length > 0) {
      setTranscript((prev) => [
        ...prev,
        {
          sender: 'ai',
          text:
            nextIdx < lang.batches.length
              ? `Auto-filled (${filledFields.join(' • ')}). Click the mic once more for Batch 2!`
              : `Auto-filled (${filledFields.join(' • ')}). ${lang.doneMessage}`,
        },
      ])
    } else {
      setTranscript((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'I heard your speech, but could not match the required fields clearly. Please speak again or edit the fields directly on the right.',
        },
      ])
    }

    if (nextIdx >= lang.batches.length) {
      await speakPrompt(lang.doneMessage, lang.bcp47)
    }
  }

  async function handleRetryExtract() {
    if (!pendingRetry) return
    setPhase('processing')
    setVoiceError('')
    try {
      const result = await retryExtractTranscript({
        transcript: pendingRetry.transcript,
        batch: pendingRetry.batch,
      })
      await applyExtractedResult(result, pendingRetry.index)
    } catch (err) {
      setVoiceError(err.message || 'Retry failed. Please try again.')
    } finally {
      setPhase('idle')
    }
  }

  async function submitAudioBatch(audioBlob, activeBatch, currentIdx) {
    setPhase('processing')
    setVoiceError('')
    setPendingRetry(null)
    try {
      const result = await processVoiceBatch({
        audioBlob,
        batch: activeBatch.batch,
        languageCode: lang.bcp47,
      })

      const spokenText = result.transcript || '(No transcript returned)'
      setTranscript((prev) => [
        ...prev,
        { sender: 'user', text: spokenText, model: result.sttModel },
      ])

      await applyExtractedResult(result, currentIdx)
    } catch (err) {
      if (err?.transcript) {
        setTranscript((prev) => [
          ...prev,
          { sender: 'user', text: err.transcript, model: err.sttModel },
        ])
        setPendingRetry({
          transcript: err.transcript,
          batch: err.batch || activeBatch.batch,
          index: currentIdx,
        })
      }
      setVoiceError(err.message || 'Voice processing failed.')
    } finally {
      setPhase('idle')
    }
  }

  function handlePrimaryMicClick() {
    if (phase === 'recording') {
      handleStopRecording()
      return
    }
    if (phase !== 'idle') return
    if (batchIndex >= lang.batches.length) {
      startBatchRecording(0)
      return
    }
    startBatchRecording(batchIndex)
  }

  function handleResetConversation() {
    stopTracks()
    setPhase('idle')
    setBatchIndex(0)
    setVoiceError('')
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

  const activeBatch = lang.batches[batchIndex] || null

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Real Sarvam Saaras + Bulbul + Gemini Batched Voice Panel */}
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
                Sarvam Saaras (STT) + Cloned Voice / Bulbul (TTS) + Gemini 3.5 Flash-Lite
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 transition hover:text-civic-900"
              title={muted ? 'Unmute Sarvam Bulbul TTS' : 'Mute Sarvam Bulbul TTS'}
              aria-label={muted ? 'Unmute voice prompts' : 'Mute voice prompts'}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
              <Languages className="ml-1 h-3.5 w-3.5 text-slate-500" />
              {VOICE_LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  disabled={phase !== 'idle'}
                  onClick={() => handleLanguageSwitch(l.code)}
                  className={`cursor-pointer rounded-md px-2 py-1 text-xs font-semibold transition disabled:opacity-60 ${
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
        </div>

        {/* Credit Saver Batch Progress + Custom Cloned Voice Selector */}
        <div className="space-y-2 border-b border-slate-100 bg-emerald-50/60 px-5 py-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 font-semibold text-emerald-900">
              <Zap className="h-3.5 w-3.5 text-emerald-600" />
              <span>Credit-Saver Mode: 2 Batched Gemini Calls Total</span>
            </div>
            <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
              Calls used: {geminiCallsUsed}/2
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <input
              type="text"
              value={customVoiceId}
              onChange={(e) => setCustomVoiceId(e.target.value)}
              placeholder="Optional: Sarvam Cloned voice_id (defaults to Bulbul / SARVAM_VOICE_ID)"
              className="min-w-[180px] flex-1 rounded-md border border-emerald-200 bg-white px-2.5 py-1 text-[11px] font-mono text-slate-800 placeholder:font-sans placeholder:text-slate-400 focus:border-civic-700 focus:outline-none"
            />
            {clonedVoices.length > 0 && (
              <select
                value={customVoiceId}
                onChange={(e) => setCustomVoiceId(e.target.value)}
                className="rounded-md border border-emerald-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-800"
              >
                <option value="">Default (Bulbul / Secret)</option>
                {clonedVoices.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.status})
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              disabled={loadingVoices}
              onClick={handleLoadClonedVoices}
              className="cursor-pointer rounded-md border border-emerald-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-900 transition hover:bg-emerald-100 disabled:opacity-60"
            >
              {loadingVoices ? 'Loading...' : 'Load My Voices'}
            </button>
            <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
              {customVoiceId || activeTtsMode === 'cloned' ? 'Cloned Voice' : 'Bulbul v3'}
            </span>
          </div>
        </div>

        {/* Conversation Transcript */}
        <div className="max-h-[300px] flex-1 space-y-3 overflow-y-auto bg-slate-50/50 p-5">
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
                  {msg.sender === 'user'
                    ? `Sarvam Transcript${msg.model ? ` (${msg.model})` : ''}`
                    : 'Smart Clearance AI'}
                </div>
                {msg.text}
              </div>
            </div>
          ))}

          {phase === 'speaking' && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-semibold text-sky-800">
                <Volume2 className="h-4 w-4 animate-pulse" />
                Speaking prompt via Sarvam Bulbul...
              </div>
            </div>
          )}

          {phase === 'recording' && (
            <div className="flex justify-end">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-600" />
                Recording ({recordSeconds}s / {MAX_RECORD_SECONDS}s) — Click Stop when done
              </div>
            </div>
          )}

          {phase === 'processing' && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900">
                <Loader2 className="h-4 w-4 animate-spin" />
                Transcribing (Saaras) &amp; extracting fields (Gemini)...
              </div>
            </div>
          )}
        </div>

        {/* Error Alert */}
        {voiceError && (
          <div className="mx-5 mt-3 flex flex-wrap items-start justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
            <div className="flex min-w-0 flex-1 items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span className="break-words">{voiceError}</span>
            </div>
            {pendingRetry && (
              <button
                type="button"
                disabled={phase === 'processing'}
                onClick={handleRetryExtract}
                className="shrink-0 cursor-pointer rounded-md bg-rose-700 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-rose-800 disabled:opacity-60"
              >
                Retry Extract
              </button>
            )}
          </div>
        )}

        {/* Batch Selector Pills + Mic Button */}
        <div className="flex flex-col items-center gap-3 rounded-b-2xl border-t border-slate-200 bg-white p-5">
          <div className="grid w-full grid-cols-2 gap-2">
            {lang.batches.map((b, idx) => (
              <button
                key={b.batch}
                type="button"
                disabled={phase !== 'idle'}
                onClick={() => {
                  setBatchIndex(idx)
                  startBatchRecording(idx)
                }}
                className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-[11px] font-semibold transition disabled:opacity-60 ${
                  batchIndex === idx
                    ? 'border-civic-900 bg-civic-50 text-civic-900'
                    : batchIndex > idx
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span>Step {b.batch}</span>
                  {batchIndex > idx && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                </div>
                <div className="mt-0.5 truncate text-[10px] font-medium opacity-80">
                  {b.batch === 1
                    ? 'Idea / Title + Site Address'
                    : 'Investment + Workforce + Land'}
                </div>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 pt-1">
            <button
              type="button"
              onClick={handlePrimaryMicClick}
              disabled={phase === 'speaking' || phase === 'processing'}
              className={`relative inline-flex h-14 w-14 cursor-pointer items-center justify-center rounded-full text-white shadow-md transition focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 disabled:opacity-60 ${
                phase === 'recording'
                  ? 'scale-105 bg-rose-600 ring-8 ring-rose-100'
                  : 'bg-civic-900 hover:bg-civic-800'
              }`}
              aria-label={phase === 'recording' ? 'Stop recording and extract fields' : 'Start voice capture'}
            >
              {phase === 'recording' ? (
                <Square className="h-5 w-5 fill-current" />
              ) : phase === 'processing' || phase === 'speaking' ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <Mic className="h-6 w-6" />
              )}
            </button>
            <div className="text-left">
              <div className="text-sm font-semibold text-slate-900">
                {phase === 'recording'
                  ? 'Stop & Extract Fields'
                  : phase === 'speaking'
                    ? 'Playing Bulbul TTS Prompt...'
                    : phase === 'processing'
                      ? 'Extracting Fields via Gemini...'
                      : activeBatch
                        ? `Tap Mic: ${activeBatch.title}`
                        : 'Both batches complete (tap to re-record Step 1)'}
              </div>
              <div className="text-xs text-slate-500">
                {activeBatch?.batch === 2
                  ? 'Remember: Industry Sector must be selected manually.'
                  : `Real mic capture in ${lang.label} • 1 Gemini call per batch`}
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
              Fields fill automatically from Sarvam + Gemini. Review, select sector
              manually, and confirm.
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
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>
                  Business Idea / Project Name <span className="text-rose-500">*</span>
                </span>
                <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">
                  Voice Batch 1
                </span>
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
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>
                  Site Address / Address Proof Location{' '}
                  <span className="text-rose-500">*</span>
                </span>
                <span className="rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">
                  Voice Batch 1
                </span>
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

            <div className="sm:col-span-2">
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>Industry Sector (determines relevant ministries)</span>
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                  Select manually
                </span>
              </label>
              <select
                value={form.sector}
                onChange={(e) => {
                  setForm({ ...form, sector: e.target.value })
                  setConfirmed(false)
                }}
                className="w-full rounded-lg border border-amber-300 bg-amber-50/30 px-3.5 py-2 text-sm text-slate-900 focus:border-civic-700 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              >
                {SECTORS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label} ({s.ministries.length} ministries)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>
                  Investment Amount <span className="text-rose-500">*</span>
                </span>
                <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Batch 2
                </span>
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
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>
                  Workforce Size <span className="text-rose-500">*</span>
                </span>
                <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Batch 2
                </span>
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
              <label className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>
                  Land Details (Area &amp; Ownership / Lease){' '}
                  <span className="text-rose-500">*</span>
                </span>
                <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Voice Batch 2
                </span>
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
