import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

/** Painel lateral para detalhes e formulários, aberto por parâmetro na URL (?op=, ?c=, ?nova=). */
export default function Drawer({ title, subtitle, onClose, children, wide = false }: { title: string; subtitle?: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      prev?.focus()
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" aria-label="Fechar" onClick={onClose} />
      <div
        ref={ref}
        tabIndex={-1}
        data-drawer
        className={`absolute inset-y-0 right-0 flex w-full flex-col border-l border-line bg-panel shadow-[-40px_0_120px_-40px_rgba(0,0,0,.9)] outline-none ${wide ? 'max-w-[760px]' : 'max-w-[520px]'}`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-5 md:px-7">
          <div className="min-w-0">
            <h2 className="display text-[26px]">{title}</h2>
            {subtitle ? <div className="mt-1.5 text-[13.5px] text-mute">{subtitle}</div> : null}
          </div>
          <button className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-mute hover:text-ink" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-6 md:px-7">{children}</div>
      </div>
    </div>
  )
}
