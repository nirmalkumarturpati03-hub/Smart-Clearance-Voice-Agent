import { useEffect, useState } from 'react'
import { X, Download, ExternalLink, Loader2, FileText, Eye, Code2 } from 'lucide-react'

function getExtension(fileName = '') {
  const parts = fileName.toLowerCase().split('.')
  return parts.length > 1 ? parts.pop() : ''
}

export default function DocumentPreviewModal({ doc, signedUrl, onClose }) {
  const ext = getExtension(doc?.fileName)
  const isPdf = ext === 'pdf'
  const isImage = ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)
  const isOffice = ['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx'].includes(ext)
  const isTextOrHtml = ['txt', 'html', 'htm', 'csv', 'json'].includes(ext)

  const [textContent, setTextContent] = useState('')
  const [textLoading, setTextLoading] = useState(false)
  const [textError, setTextError] = useState('')
  const [htmlViewMode, setHtmlViewMode] = useState('preview') // 'preview' | 'raw'

  const looksLikeHtml =
    isTextOrHtml && /<!doctype\s+html|<html[\s>]/i.test(textContent)

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  useEffect(() => {
    if (!isTextOrHtml || !signedUrl) return
    let active = true
    setTextLoading(true)
    setTextError('')
    fetch(signedUrl)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load document text.')
        return res.text()
      })
      .then((txt) => {
        if (active) setTextContent(txt)
      })
      .catch((err) => {
        if (active) setTextError(err.message || 'Could not read document preview.')
      })
      .finally(() => {
        if (active) setTextLoading(false)
      })
    return () => {
      active = false
    }
  }, [isTextOrHtml, signedUrl])

  if (!doc || !signedUrl) return null

  const officeEmbedUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(signedUrl)}`

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-preview-title"
      onClick={onClose}
    >
      <div
        className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-civic-900 px-5 py-3.5 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sky-300">
              <FileText className="h-4.5 w-4.5" />
            </span>
            <div className="min-w-0">
              <h3
                id="doc-preview-title"
                className="truncate font-display text-sm font-bold sm:text-base"
              >
                {doc.title}
              </h3>
              <div className="flex items-center gap-2 text-[11px] text-sky-100/80">
                <span className="truncate font-mono">{doc.fileName}</span>
                <span>•</span>
                <span
                  className={
                    doc.status === 'Verified'
                      ? 'font-semibold text-emerald-300'
                      : 'font-semibold text-amber-300'
                  }
                >
                  {doc.status}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {looksLikeHtml && (
              <div className="inline-flex rounded-lg bg-white/10 p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setHtmlViewMode('preview')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 transition ${
                    htmlViewMode === 'preview'
                      ? 'bg-white text-civic-900'
                      : 'text-sky-100 hover:bg-white/10'
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => setHtmlViewMode('raw')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 transition ${
                    htmlViewMode === 'raw'
                      ? 'bg-white text-civic-900'
                      : 'text-sky-100 hover:bg-white/10'
                  }`}
                >
                  <Code2 className="h-3 w-3" />
                  Source
                </button>
              </div>
            )}

            <a
              href={signedUrl}
              download={doc.fileName}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Download</span>
            </a>

            <a
              href={signedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
              title="Open in new tab"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Open</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg p-1.5 text-sky-100 transition hover:bg-white/15 hover:text-white"
              aria-label="Close document preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Preview Body */}
        <div className="relative flex-1 overflow-auto bg-slate-100">
          {isPdf && (
            <iframe
              src={signedUrl}
              title={doc.title}
              className="h-full w-full border-0 bg-white"
            />
          )}

          {isImage && (
            <div className="flex min-h-full items-center justify-center p-6">
              <img
                src={signedUrl}
                alt={doc.title}
                className="max-h-[74vh] max-w-full rounded-lg border border-slate-200 bg-white shadow-sm"
              />
            </div>
          )}

          {isOffice && (
            <div className="flex h-full flex-col">
              <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
                Previewing <strong>{doc.fileName}</strong> via Office viewer. If the frame
                is blank, click <strong>Download</strong> above to view locally.
              </div>
              <iframe
                src={officeEmbedUrl}
                title={doc.title}
                className="h-full w-full flex-1 border-0 bg-white"
              />
            </div>
          )}

          {isTextOrHtml && (
            <div className="flex h-full flex-col">
              {textLoading ? (
                <div className="flex h-full items-center justify-center gap-2 text-sm font-medium text-slate-600">
                  <Loader2 className="h-5 w-5 animate-spin text-civic-800" />
                  Loading document preview...
                </div>
              ) : textError ? (
                <div className="p-6 text-center text-sm text-rose-700">{textError}</div>
              ) : looksLikeHtml && htmlViewMode === 'preview' ? (
                <iframe
                  sandbox=""
                  srcDoc={textContent}
                  title={doc.title}
                  className="h-full w-full border-0 bg-white"
                />
              ) : (
                <pre className="h-full overflow-auto whitespace-pre-wrap bg-white p-6 font-mono text-xs leading-relaxed text-slate-800">
                  {textContent}
                </pre>
              )}
            </div>
          )}

          {!isPdf && !isImage && !isOffice && !isTextOrHtml && (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
              <FileText className="h-12 w-12 text-slate-400" />
              <div className="text-sm font-semibold text-slate-800">
                Preview is not available for .{ext || 'unknown'} files
              </div>
              <p className="max-w-sm text-xs text-slate-500">
                Click Download to open <strong>{doc.fileName}</strong> on your computer.
              </p>
              <a
                href={signedUrl}
                download={doc.fileName}
                className="mt-1 inline-flex items-center gap-2 rounded-lg bg-civic-900 px-4 py-2 text-xs font-semibold text-white hover:bg-civic-800"
              >
                <Download className="h-4 w-4" />
                Download {doc.fileName}
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
