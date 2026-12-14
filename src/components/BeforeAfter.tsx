import { useCallback, useRef, useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { beforeAfter } from '../config/trust'
import { Reveal, SectionHead } from './ui'
import { useRecolorCanvas } from './DesignStudio'

function Slider({ before, after, labelBefore = 'Antes', labelAfter = 'Después' }: { before: React.ReactNode; after: React.ReactNode; labelBefore?: string; labelAfter?: string }) {
  const [pos, setPos] = useState(50)
  const box = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const move = useCallback((clientX: number) => {
    const r = box.current?.getBoundingClientRect()
    if (!r) return
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }, [])

  return (
    <div
      ref={box}
      className="relative aspect-[16/10] touch-pan-y overflow-hidden bg-ink-3 select-none"
      onPointerDown={(e) => {
        dragging.current = true
        ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
        move(e.clientX)
      }}
      onPointerMove={(e) => dragging.current && move(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
    >
      <div className="absolute inset-0">{after}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        {before}
      </div>
      <span className="absolute top-4 left-4 bg-black/60 px-3 py-1 text-xs tracking-widest uppercase backdrop-blur">{labelBefore}</span>
      <span className="absolute top-4 right-4 bg-black/60 px-3 py-1 text-xs tracking-widest uppercase backdrop-blur">{labelAfter}</span>
      <div className="absolute inset-y-0 w-px bg-fg/90" style={{ left: `${pos}%` }} aria-hidden="true">
        <div className="absolute top-1/2 left-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-fg text-ink shadow-xl">
          <MoveHorizontal className="size-5" />
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(pos)}
        onChange={(e) => setPos(Number(e.target.value))}
        className="absolute inset-x-0 bottom-0 h-10 w-full cursor-ew-resize opacity-0"
        aria-label="Deslizar para comparar antes y después"
      />
    </div>
  )
}

function StudioDemo() {
  const before = useRecolorCanvas('img/cfg/deportivo.webp', 'img/cfg/deportivo-mask.png', '#b9bdc3', 'brillante')
  const after = useRecolorCanvas('img/cfg/deportivo.webp', 'img/cfg/deportivo-mask.png', '#1f57f5', 'satinado')
  return (
    <Slider
      before={<canvas ref={before.canvas} className="h-full w-full object-cover" aria-label="Simulación: auto en color plata" />}
      after={<canvas ref={after.canvas} className="h-full w-full object-cover" aria-label="Simulación: auto con wrap azul satinado" />}
    />
  )
}

export default function BeforeAfter() {
  const [cat, setCat] = useState(beforeAfter.find((b) => b.before || b.demo)?.category ?? 'color')
  const item = beforeAfter.find((b) => b.category === cat)!

  return (
    <section id="antes-despues" className="section bg-ink-2">
      <div className="container-x">
        <Reveal>
          <SectionHead eyebrow="Antes y después" title="Desliza. Descubre la diferencia." />
        </Reveal>
        <div className="no-scrollbar -mx-5 mb-6 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label="Categorías">
          {beforeAfter.map((b) => (
            <button key={b.category} type="button" aria-pressed={b.category === cat} onClick={() => setCat(b.category)} className="chip shrink-0">
              {b.label}
            </button>
          ))}
        </div>

        <div className="mx-auto max-w-5xl">
          {item.before && item.after ? (
            <Slider before={<img src={item.before} alt={`${item.label}: antes`} className="h-full w-full object-cover" />} after={<img src={item.after} alt={`${item.label}: después`} className="h-full w-full object-cover" />} />
          ) : item.demo ? (
            <>
              <StudioDemo />
              <p className="mt-3 text-xs text-mute">Ejemplo ilustrativo generado con el Design Studio. Se reemplazará por fotografías reales de Vantore con el mismo encuadre.</p>
            </>
          ) : (
            <div className="grid aspect-[16/10] place-items-center bg-ink-3 p-8 text-center ring-1 ring-white/10">
              <div>
                <p className="font-display text-2xl">{item.label}</p>
                <p className="mt-2 text-sm text-mute">Muy pronto: comparativos con fotos reales de nuestros trabajos.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
