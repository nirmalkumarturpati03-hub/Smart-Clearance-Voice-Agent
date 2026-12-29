import { useState } from 'react'
import { Mic, X, Sparkles, Languages } from 'lucide-react'
import { VOICE_LANGUAGES } from '../../data/aiContent'

export default function FloatingVoiceAgent({ onJumpTab }) {
  const [open, setOpen] = useState(false)
  const [langCode, setLangCode] = useState('en')
  const [listening, setListening] = useState(false)
  const lang = VOICE_LANGUAGES.find((l) => l.code === langCode) || VOICE_LANGUAGES[0]
  const [messages, setMessages] = useState([
    { sender: 'ai', text: 'Hi! Tap a topic or the mic for instant voice help across approvals, vault documents, or queries.' },
  ])

  function askTopic(key, label) {
    setListening(true)
    setTimeout(() => {
      setListening(false)
      setMessages((prev) => [
        ...prev,
        { sender: 'user', text: label },
        { sender: 'ai', text: lang.floatingReplies[key] },
      ])
    }, 500)
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 flex w-[330px] max-w-[90vw] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-civic-900 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sky-300" />
              <span className="font-display text-sm font-bold">AI Voice Assistant</span>
            </div>
            <div className="flex items-center gap-1">
              <Languages className="h-3.5 w-3.5 text-sky-200" />
              {VOICE_LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLangCode(l.code)}
                  className={`cursor-pointer rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    langCode === l.code ? 'bg-white text-civic-900' : 'text-sky-100 hover:bg-white/10'
                  }`}
                >
                  {l.code.toUpperCase()}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="ml-1 cursor-pointer rounded p-0.5 text-sky-100 hover:bg-white/10"
                aria-label="Close AI assistant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="max-h-60 space-y-2.5 overflow-y-auto bg-slate-50 p-3.5 text-xs">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-civic-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {listening && (
              <div className="text-[11px] font-semibold text-sky-700">Listening...</div>
            )}
          </div>

          <div className="space-y-2 border-t border-slate-200 bg-white p-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  askTopic('status', 'Check my application status')
                  onJumpTab?.('tracking')
                }}
                className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-civic-50"
              >
                My Status
              </button>
              <button
                type="button"
                onClick={() => askTopic('docs', 'Vault reuse help')}
                className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-civic-50"
              >
                Vault Reuse
              </button>
              <button
                type="button"
                onClick={() => askTopic('roadmap', 'How sequential approvals work')}
                className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-civic-50"
              >
                Blocked Steps
              </button>
            </div>
            <button
              type="button"
              onClick={() => askTopic('status', 'Give me a voice status summary')}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-civic-900 py-2 text-xs font-semibold text-white hover:bg-civic-800"
            >
              <Mic className="h-3.5 w-3.5" />
              Simulate Voice Question
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-14 cursor-pointer items-center gap-2.5 rounded-full bg-civic-900 px-5 text-sm font-semibold text-white shadow-xl ring-4 ring-white transition hover:scale-105 hover:bg-civic-800"
        aria-label="Open Floating AI Voice Assistant"
      >
        <Mic className="h-5 w-5 text-sky-300" />
        <span>Voice AI Help</span>
      </button>
    </div>
  )
}
