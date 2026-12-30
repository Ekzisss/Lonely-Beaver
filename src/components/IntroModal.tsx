import { useEffect } from 'react'
import { X } from 'lucide-react'

interface IntroModalProps {
  open: boolean
  onClose: () => void
}

export function IntroModal({ open, onClose }: IntroModalProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-label="Интро Lonely Beaver"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Закрыть видео"
        className="fixed top-6 right-6 z-50 flex h-10 w-10 cursor-pointer items-center justify-center border border-[var(--parchment)]/50 bg-black/60 text-[var(--parchment)] transition-colors hover:bg-[var(--parchment)] hover:text-black"
      >
        <X className="h-5 w-5" />
      </button>

      <video
        src="/assets/lonely-beaver-intro.mp4"
        autoPlay
        playsInline
        controls
        onEnded={onClose}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] w-full max-w-5xl border border-[var(--parchment)]/25 shadow-2xl"
      />
    </div>
  )
}
