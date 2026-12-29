// Pure browser 16 kHz mono 16-bit PCM WAV recorder for optimal Sarvam STT accuracy.

function encodeWav(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2)
  const view = new DataView(buffer)

  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i))
    }
  }

  writeString(0, 'RIFF')
  view.setUint32(4, 36 + samples.length * 2, true)
  writeString(8, 'WAVE')
  writeString(12, 'fmt ')
  view.setUint32(16, 16, true) // PCM chunk size
  view.setUint16(20, 1, true) // PCM format
  view.setUint16(22, 1, true) // Mono
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * 2, true) // byte rate
  view.setUint16(32, 2, true) // block align
  view.setUint16(34, 16, true) // bits per sample
  writeString(36, 'data')
  view.setUint32(40, samples.length * 2, true)

  let offset = 44
  for (let i = 0; i < samples.length; i += 1) {
    const s = Math.max(-1, Math.min(1, samples[i]))
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true)
    offset += 2
  }

  return new Blob([view], { type: 'audio/wav' })
}

function downsample(buffer, inputRate, outputRate) {
  if (inputRate === outputRate) return buffer
  const ratio = inputRate / outputRate
  const newLength = Math.round(buffer.length / ratio)
  const result = new Float32Array(newLength)
  let offsetResult = 0
  let offsetBuffer = 0
  while (offsetResult < result.length) {
    const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio)
    let accum = 0
    let count = 0
    for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i += 1) {
      accum += buffer[i]
      count += 1
    }
    result[offsetResult] = count > 0 ? accum / count : 0
    offsetResult += 1
    offsetBuffer = nextOffsetBuffer
  }
  return result
}

export async function createWavRecorder() {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      channelCount: 1,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  })

  const AudioCtx = window.AudioContext || window.webkitAudioContext
  const audioCtx = new AudioCtx()
  const source = audioCtx.createMediaStreamSource(stream)
  const processor = audioCtx.createScriptProcessor(4096, 1, 1)
  const chunks = []

  processor.onaudioprocess = (event) => {
    const channelData = event.inputBuffer.getChannelData(0)
    chunks.push(new Float32Array(channelData))
  }

  source.connect(processor)
  processor.connect(audioCtx.destination)

  const inputSampleRate = audioCtx.sampleRate
  let stopped = false

  return {
    async stop() {
      if (stopped) return null
      stopped = true

      processor.disconnect()
      source.disconnect()
      stream.getTracks().forEach((t) => t.stop())
      await audioCtx.close().catch(() => {})

      const totalLength = chunks.reduce((sum, arr) => sum + arr.length, 0)
      if (totalLength === 0) return null

      const merged = new Float32Array(totalLength)
      let offset = 0
      for (const chunk of chunks) {
        merged.set(chunk, offset)
        offset += chunk.length
      }

      const targetRate = 16000
      const resampled = downsample(merged, inputSampleRate, targetRate)

      // Trim only leading/trailing dead silence (keeps natural mid-sentence pauses)
      const silenceThreshold = 0.008
      const padSamples = Math.round(targetRate * 0.15)
      let start = 0
      while (start < resampled.length && Math.abs(resampled[start]) < silenceThreshold) {
        start += 1
      }
      let end = resampled.length - 1
      while (end > start && Math.abs(resampled[end]) < silenceThreshold) {
        end -= 1
      }
      start = Math.max(0, start - padSamples)
      end = Math.min(resampled.length - 1, end + padSamples)
      const trimmed = start < end ? resampled.subarray(start, end + 1) : resampled

      // Gentle peak normalization for quiet microphones
      let peak = 0
      for (let i = 0; i < trimmed.length; i += 1) {
        const a = Math.abs(trimmed[i])
        if (a > peak) peak = a
      }
      if (peak > 0.02 && peak < 0.7) {
        const gain = Math.min(3.0, 0.85 / peak)
        for (let i = 0; i < trimmed.length; i += 1) {
          trimmed[i] = Math.max(-1, Math.min(1, trimmed[i] * gain))
        }
      }

      return encodeWav(trimmed, targetRate)
    },
    cancel() {
      if (stopped) return
      stopped = true
      processor.disconnect()
      source.disconnect()
      stream.getTracks().forEach((t) => t.stop())
      audioCtx.close().catch(() => {})
    },
  }
}
