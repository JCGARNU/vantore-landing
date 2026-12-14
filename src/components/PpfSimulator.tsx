import { useMemo, useState, type ReactElement } from 'react'
import { Check, ShieldCheck } from 'lucide-react'
import { allZones, packages, zoneLabels, type PackageId, type ZoneId } from '../config/ppf'
import { site } from '../config/site'
import { Reveal, SectionHead } from './ui'
import { track } from '../lib/core'
import { useQuote } from '../lib/quote'

/** Vista superior técnica del auto. Las zonas se recortan con la silueta de la carrocería. */
const BODY =
  'M120 16 Q180 6 240 16 Q300 26 312 74 L320 200 Q326 380 320 560 L316 684 Q308 744 240 752 Q180 758 120 752 Q52 744 44 684 L40 560 Q34 380 40 200 L48 74 Q60 26 120 16 Z'

const zoneShapes: Record<ZoneId, ReactElement[]> = {
  frontBumper: [<rect key="a" x="0" y="0" width="360" height="74" />],
  headlights: [<ellipse key="a" cx="92" cy="66" rx="34" ry="12" />, <ellipse key="b" cx="268" cy="66" rx="34" ry="12" />],
  hoodFront: [<rect key="a" x="66" y="74" width="228" height="62" />],
  hoodRear: [<rect key="a" x="66" y="136" width="228" height="108" />],
  fenders: [<rect key="a" x="0" y="74" width="66" height="176" />, <rect key="b" x="294" y="74" width="66" height="176" />],
  mirrors: [<path key="a" d="M44 262 L14 254 Q6 262 14 280 L44 284 Z" />, <path key="b" d="M316 262 L346 254 Q354 262 346 280 L316 284 Z" />],
  pillars: [<path key="a" d="M66 250 L98 250 L106 346 L68 346 Z" />, <path key="b" d="M294 250 L262 250 L254 346 L292 346 Z" />],
  roof: [<rect key="a" x="104" y="338" width="152" height="176" />],
  doors: [<rect key="a" x="0" y="250" width="66" height="300" />, <rect key="b" x="294" y="250" width="66" height="300" />],
  quarters: [<rect key="a" x="0" y="550" width="70" height="150" />, <rect key="b" x="290" y="550" width="70" height="150" />],
  trunk: [<rect key="a" x="70" y="596" width="220" height="108" />],
  rearBumper: [<rect key="a" x="0" y="704" width="360" height="60" />],
}

function CarTopView({ selected, onToggle, interactive }: { selected: Set<ZoneId>; onToggle: (z: ZoneId) => void; interactive: boolean }) {
  return (
    <svg viewBox="-10 -10 380 780" className="h-full w-full" role="img" aria-label="Vista superior del auto con zonas de protección">
      <defs>
        <clipPath id="body">
          <path d={BODY} />
        </clipPath>
        <linearGradient id="paint" x1="0" x2="1">
          <stop offset="0" stopColor="#1b1b1b" />
          <stop offset="0.5" stopColor="#2a2a2a" />
          <stop offset="1" stopColor="#1b1b1b" />
        </linearGradient>
      </defs>
      <path d={BODY} fill="url(#paint)" stroke="rgba(255,255,255,.35)" strokeWidth="1.2" />
      {/* Ruedas */}
      {[
        [30, 150], [330, 150], [30, 610], [330, 610],
      ].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x - 10} y={y - 46} width="20" height="92" rx="6" fill="#0a0a0a" stroke="rgba(255,255,255,.15)" />
      ))}
      <g clipPath="url(#body)">
        {allZones.map((z) => (
          <g
            key={z}
            className={`transition-all duration-500 ${interactive ? 'cursor-pointer' : ''}`}
            fill={selected.has(z) ? 'rgba(183,140,255,.42)' : 'transparent'}
            stroke={selected.has(z) ? 'rgba(210,190,255,.9)' : 'transparent'}
            strokeWidth="1"
            onClick={interactive ? () => onToggle(z) : undefined}
            role={interactive ? 'button' : undefined}
            aria-pressed={interactive ? selected.has(z) : undefined}
            aria-label={interactive ? zoneLabels[z] : undefined}
            tabIndex={interactive ? 0 : -1}
            onKeyDown={interactive ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onToggle(z)) : undefined}
          >
            {zoneShapes[z]}
          </g>
        ))}
      </g>
      {/* Espejos fuera de la silueta */}
      <g fill={selected.has('mirrors') ? 'rgba(183,140,255,.5)' : '#1d1d1d'} stroke="rgba(255,255,255,.35)" strokeWidth="1" className="transition-all duration-500" onClick={interactive ? () => onToggle('mirrors') : undefined} style={{ cursor: interactive ? 'pointer' : undefined }}>
        <path d="M44 262 L14 254 Q6 262 14 280 L44 284 Z" />
        <path d="M316 262 L346 254 Q354 262 346 280 L316 284 Z" />
      </g>
      {/* Cristales y líneas técnicas */}
      <g fill="rgba(10,10,10,.85)" stroke="rgba(255,255,255,.28)" strokeWidth="1" pointerEvents="none">
        <path d="M96 250 Q180 228 264 250 L256 338 Q180 326 104 338 Z" />
        <path d="M104 520 Q180 532 256 520 L262 590 Q180 604 98 590 Z" />
      </g>
      <g stroke="rgba(255,255,255,.16)" strokeWidth="1" fill="none" pointerEvents="none">
        <path d="M66 74 L66 250 M294 74 L294 250 M48 74 Q180 60 312 74 M66 136 L294 136" strokeDasharray="3 4" />
        <path d="M40 400 L66 400 M294 400 L320 400 M40 550 L70 550 M290 550 L320 550 M70 704 Q180 716 290 704" />
        <ellipse cx="92" cy="66" rx="34" ry="12" />
        <ellipse cx="268" cy="66" rx="34" ry="12" />
      </g>
      <text x="180" y="-0" textAnchor="middle" fill="rgba(255,255,255,.35)" fontSize="11" letterSpacing="3" fontFamily="Inter">FRENTE</text>
    </svg>
  )
}

export default function PpfSimulator() {
  const [pkgId, setPkgId] = useState<PackageId>('fullFront')
  const [custom, setCustom] = useState<Set<ZoneId>>(new Set(['frontBumper', 'mirrors']))
  const { carry } = useQuote()
  const pkg = packages.find((p) => p.id === pkgId)!
  const selected = useMemo(() => (pkgId === 'custom' ? custom : new Set(pkg.zones)), [pkgId, custom, pkg])

  const toggle = (z: ZoneId) =>
    setCustom((prev) => {
      const n = new Set(prev)
      if (n.has(z)) n.delete(z)
      else n.add(z)
      return n
    })

  const zonesText = [...selected].map((z) => zoneLabels[z].toLowerCase()).join(', ')

  return (
    <section id="ppf" className="section">
      <div className="container-x">
        <Reveal>
          <SectionHead eyebrow="Simulador PPF" title={<>Disfruta el camino.<br />Nosotros protegemos la pintura.</>} intro="Elige una cobertura y mira qué piezas quedan protegidas." />
        </Reveal>

        <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Coberturas PPF">
          {packages.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === pkgId}
              onClick={() => {
                setPkgId(p.id)
                track('select_ppf_package', { package: p.id })
              }}
              className="chip shrink-0"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid items-start gap-10 md:grid-cols-[minmax(0,420px)_1fr] md:gap-16">
          <div className="relative mx-auto aspect-[380/780] w-full max-w-[250px] md:max-w-[380px]">
            <div className="absolute inset-x-6 top-1/2 h-2/3 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
            <div className="relative h-full">
              <CarTopView selected={selected} onToggle={toggle} interactive={pkgId === 'custom'} />
            </div>
          </div>

          <div>
            <h3 className="font-display text-3xl font-semibold">{pkg.label}</h3>
            <p className="mt-3 text-[16px] leading-relaxed text-mute">{pkg.description}</p>
            {pkgId === 'custom' && <p className="mt-3 text-sm text-accent">Toca las piezas del auto para agregarlas o quitarlas.</p>}

            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              <div>
                <p className="eyebrow mb-3">Zonas incluidas</p>
                {selected.size ? (
                  <ul className="space-y-2">
                    {allZones.filter((z) => selected.has(z)).map((z) => (
                      <li key={z} className="flex items-center gap-2 text-[15px]">
                        <span className="size-1.5 bg-accent" />
                        {zoneLabels[z]}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-mute">Aún no eliges piezas.</p>
                )}
              </div>
              <div>
                <p className="eyebrow mb-3">Beneficios</p>
                <ul className="space-y-2">
                  {pkg.benefits.map((b) => (
                    <li key={b} className="flex gap-2 text-[15px]">
                      <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-3 border-y border-white/10 py-4 text-[15px]">
              <ShieldCheck className="size-5 text-accent" />
              {site.warranty.label}
            </div>

            <button
              type="button"
              disabled={selected.size === 0}
              className="btn btn-primary mt-8 w-full disabled:opacity-40 sm:w-auto"
              onClick={() => {
                track('start_quote', { source: 'ppf_simulator' })
                carry('ppf', { source: 'ppf', summary: pkgId === 'custom' ? `proteger ${zonesText}` : `la cobertura ${pkg.label}` }, pkgId === 'custom' ? {} : { Paquete: pkg.label })
              }}
            >
              Cotizar esta protección
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
