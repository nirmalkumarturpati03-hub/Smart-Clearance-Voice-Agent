import { supabase } from '../lib/supabase'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim()
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

function getFunctionUrl() {
  return `${SUPABASE_URL}/functions/v1/voice-onboarding`
}

async function getAuthHeader() {
  const { data } = await supabase.auth.getSession()
  const token = data?.session?.access_token
  if (!token) {
    throw new Error('Please sign in to use the Sarvam Voice AI assistant.')
  }
  return {
    Authorization: `Bearer ${token}`,
    apikey: SUPABASE_ANON_KEY,
  }
}

export async function listClonedVoices() {
  const authHeaders = await getAuthHeader()
  const res = await fetch(getFunctionUrl(), {
    method: 'POST',
    headers: {
      ...authHeaders,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ action: 'list-voices' }),
  })

  const payload = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(payload?.error || `Failed to load cloned voices (${res.status}).`)
  }
  return payload
}

export async function synthesizeSpeech(text, languageCode, voiceId = '') {
  const authHeaders = await getAuthHeader()
  const res = await fetch(getFunctionUrl(), {
    method: 'POST',
    headers: {
      ...authHeaders,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      action: 'tts',
      text,
      languageCode,
      voiceId: voiceId || undefined,
    }),
  })

  const payload = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(payload?.error || `TTS request failed (${res.status}).`)
  }
  return payload
}

export async function processVoiceBatch({ audioBlob, batch, languageCode }) {
  const authHeaders = await getAuthHeader()
  const ext = audioBlob.type.includes('wav')
    ? 'wav'
    : audioBlob.type.includes('mp4')
      ? 'm4a'
      : audioBlob.type.includes('ogg')
        ? 'ogg'
        : 'webm'

  const form = new FormData()
  form.append('action', 'process')
  form.append('batch', String(batch))
  form.append('languageCode', languageCode)
  form.append('audio', audioBlob, `voice-batch-${batch}.${ext}`)

  const res = await fetch(getFunctionUrl(), {
    method: 'POST',
    headers: authHeaders,
    body: form,
  })

  const payload = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(payload?.error || `Voice processing failed (${res.status}).`)
    err.transcript = payload?.transcript || ''
    err.sttModel = payload?.sttModel || ''
    err.batch = payload?.batch || batch
    err.canRetryExtract = Boolean(payload?.canRetryExtract)
    throw err
  }
  return payload
}

export async function retryExtractTranscript({ transcript, batch }) {
  const authHeaders = await getAuthHeader()
  const res = await fetch(getFunctionUrl(), {
    method: 'POST',
    headers: {
      ...authHeaders,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      action: 'extract',
      transcript,
      batch: String(batch),
    }),
  })

  const payload = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(payload?.error || `Extraction retry failed (${res.status}).`)
  }
  return payload
}

export function playBase64Wav(base64) {
  if (!base64) return Promise.resolve()
  return new Promise((resolve) => {
    const audio = new Audio(`data:audio/wav;base64,${base64}`)
    audio.onended = () => resolve()
    audio.onerror = () => resolve()
    audio.play().catch(() => resolve())
  })
}

export async function runRejectionOcrAnalysis({
  applicationId,
  companyName,
  ministryId,
  officerNote,
}) {
  const authHeaders = await getAuthHeader()
  const res = await fetch(`${SUPABASE_URL}/functions/v1/rejection-ocr`, {
    method: 'POST',
    headers: {
      ...authHeaders,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      applicationId,
      companyName,
      ministryId,
      officerNote,
    }),
  })

  const payload = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(payload?.error || `OCR rejection analysis failed (${res.status}).`)
  }
  return payload
}
