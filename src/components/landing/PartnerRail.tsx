/**
 * PartnerRail — onboarded-company spotlights as a drifting poster rail.
 * Drifts slowly; hovering eases it to a stop; grab-and-throw carries the
 * release velocity and decays back into the drift. Reduced motion: plain
 * horizontal scroll, no drift.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRightIcon } from '@phosphor-icons/react/ArrowUpRight'
import { api } from '../../lib/api'
import { Reveal } from '../ui/Reveal'
import { cn } from '../../lib/cn'

export type Spotlight = {
  id: string
  title: string
  description: string
  imageUrl: string
  linkUrl: string | null
}

const DRIFT = 36 // px/s

function PosterCard({ s, hidden }: { s: Spotlight; hidden?: boolean }) {
  const external = s.linkUrl ? /^https?:\/\//i.test(s.linkUrl) : false
  const inner = (
    <>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[0.9rem] bg-accent-subtle">
        <img
          src={s.imageUrl}
          alt=""
          draggable={false}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:scale-[1.04]"
        />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent" />
        <span className="absolute left-3 top-3 rounded-full bg-white/85 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-[#21143a] backdrop-blur-md">
          Featured
        </span>
        {s.linkUrl ? (
          <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-white text-[#21143a] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:-translate-y-0.5 group-hover/card:translate-x-0.5">
            <ArrowUpRightIcon size={15} weight="bold" aria-hidden="true" />
          </span>
        ) : null}
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <h3 className="font-display text-lg font-semibold leading-tight tracking-[-0.01em]">
            {s.title}
          </h3>
          {s.description ? (
            <p className="mt-1.5 line-clamp-2 text-sm leading-snug text-white/80">
              {s.description}
            </p>
          ) : null}
        </div>
      </div>
    </>
  )
  const cls =
    'group/card block w-[15.5rem] shrink-0 rounded-[1.1rem] border border-line bg-surface p-1.5 shadow-[0_18px_36px_-24px_rgba(0,0,0,0.35)] transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_26px_44px_-24px_rgba(0,0,0,0.45)] sm:w-[17rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40'
  if (!s.linkUrl) {
    return (
      <div className={cls} aria-hidden={hidden || undefined}>
        {inner}
      </div>
    )
  }
  if (!external) {
    return (
      <Link
        to={s.linkUrl}
        className={cls}
        aria-hidden={hidden || undefined}
        tabIndex={hidden ? -1 : undefined}
        aria-label={s.title}
        draggable={false}
      >
        {inner}
      </Link>
    )
  }
  return (
    <a
      href={s.linkUrl}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer sponsored' : undefined}
      className={cls}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      aria-label={s.title}
      draggable={false}
    >
      {inner}
    </a>
  )
}

/** The drifting, throwable poster rail. Used on the landing page and in the app. */
export function SpotlightRail({
  items,
  header,
  className,
  bleed,
}: {
  items: Spotlight[]
  header?: ReactNode
  className?: string
  /** Extra classes on the rail viewport (e.g. negative margins to run edge to edge). */
  bleed?: string
}) {
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [reduce] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  // Repeat short lists so one "lap" is wider than the screen
  const lap = useMemo(() => {
    if (!items.length) return []
    const out: Spotlight[] = []
    while (out.length < 8) out.push(...items)
    return out
  }, [items])

  useEffect(() => {
    const vp = viewport.current
    const tr = track.current
    if (!vp || !tr || !lap.length || reduce) return

    let x = 0
    let v = -DRIFT // current velocity px/s
    let target = -DRIFT
    let dragging = false
    let moved = 0
    let lastX = 0
    let hist: { x: number; t: number }[] = []
    let last = performance.now()
    let raf = 0

    const wrap = () => {
      const half = tr.scrollWidth / 2
      if (half <= 0) return
      if (x <= -half) x += half
      if (x > 0) x -= half
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!dragging) {
        // Momentum decays exponentially toward the drift target
        v = target + (v - target) * Math.pow(0.04, dt)
        x += v * dt
      }
      wrap()
      tr.style.transform = `translate3d(${x}px,0,0)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const onEnter = () => {
      target = 0
    }
    const onLeave = () => {
      if (!dragging) target = -DRIFT
    }
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return
      dragging = true
      moved = 0
      lastX = e.clientX
      hist = [{ x: e.clientX, t: performance.now() }]
      vp.setPointerCapture(e.pointerId)
      vp.dataset.dragging = 'true'
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      x += dx
      moved += Math.abs(dx)
      hist.push({ x: e.clientX, t: performance.now() })
      if (hist.length > 5) hist.shift()
    }
    const onUp = (e: PointerEvent) => {
      if (!dragging) return
      dragging = false
      delete vp.dataset.dragging
      const a = hist[0]
      const b = hist[hist.length - 1]
      const span = Math.max(16, b.t - a.t) / 1000
      v = (b.x - a.x) / span // hand release velocity to the momentum
      target = e.pointerType === 'mouse' && vp.matches(':hover') ? 0 : -DRIFT
    }
    // A throw shouldn't also open the card under the pointer
    const onClick = (e: MouseEvent) => {
      if (moved > 6) {
        e.preventDefault()
        e.stopPropagation()
      }
    }

    vp.addEventListener('pointerenter', onEnter)
    vp.addEventListener('pointerleave', onLeave)
    vp.addEventListener('pointerdown', onDown)
    vp.addEventListener('pointermove', onMove)
    vp.addEventListener('pointerup', onUp)
    vp.addEventListener('pointercancel', onUp)
    vp.addEventListener('click', onClick, true)
    return () => {
      cancelAnimationFrame(raf)
      vp.removeEventListener('pointerenter', onEnter)
      vp.removeEventListener('pointerleave', onLeave)
      vp.removeEventListener('pointerdown', onDown)
      vp.removeEventListener('pointermove', onMove)
      vp.removeEventListener('pointerup', onUp)
      vp.removeEventListener('pointercancel', onUp)
      vp.removeEventListener('click', onClick, true)
    }
  }, [lap, reduce])

  if (!items.length) return null

  return (
    <div className={className}>
      {header ? (
        <Reveal className="flex items-end justify-between gap-6">
          <div className="min-w-0">{header}</div>
          {!reduce ? (
            <p className="hidden shrink-0 text-xs text-ink-muted md:block">
              Drag to browse
            </p>
          ) : null}
        </Reveal>
      ) : null}

      <div
        ref={viewport}
        className={cn(
          'relative select-none',
          header ? 'mt-6 md:mt-8' : '',
          reduce
            ? 'overflow-x-auto'
            : 'cursor-grab touch-pan-y data-[dragging=true]:cursor-grabbing',
          '[mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]',
          bleed,
        )}
      >
        <div
          ref={track}
          className="flex w-max gap-4 py-3 will-change-transform sm:gap-5"
        >
          {lap.map((s, i) => (
            <PosterCard key={`a-${s.id}-${i}`} s={s} hidden={i >= items.length} />
          ))}
          {!reduce
            ? lap.map((s, i) => (
                <PosterCard key={`b-${s.id}-${i}`} s={s} hidden />
              ))
            : null}
        </div>
      </div>
    </div>
  )
}

const FALLBACK_SPOTLIGHTS: Spotlight[] = [
  {
    id: 'fallback-1',
    title: 'Real-world projects',
    description: 'Students work on challenges set by real companies — building portfolios that matter.',
    imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&h=500&fit=crop&q=80',
    linkUrl: '/about',
  },
  {
    id: 'fallback-2',
    title: 'Career discovery',
    description: 'Find your strengths and explore career paths matched to your interests.',
    imageUrl: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=400&h=500&fit=crop&q=80',
    linkUrl: '/#survey',
  },
  {
    id: 'fallback-3',
    title: 'Parent-approved',
    description: 'Parents stay informed and approve opportunities — safety built in from day one.',
    imageUrl: 'https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?w=400&h=500&fit=crop&q=80',
    linkUrl: '/about',
  },
  {
    id: 'fallback-4',
    title: 'Company partnerships',
    description: 'Organisations set challenges and discover emerging talent early.',
    imageUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=400&h=500&fit=crop&q=80',
    linkUrl: '/register?role=company',
  },
]

/** Landing page section: public spotlights with fallback content. */
export function PartnerRail() {
  const [items, setItems] = useState<Spotlight[]>(FALLBACK_SPOTLIGHTS)

  useEffect(() => {
    let alive = true
    api<{ spotlights: Spotlight[] }>('/spotlights/public')
      .then((d) => d.spotlights.filter((s) => s.imageUrl))
      .catch(() => [] as Spotlight[])
      .then((list) => {
        if (alive && list.length) setItems(list)
      })
    return () => {
      alive = false
    }
  }, [])

  return (
    <section
      aria-labelledby="partners-heading"
      className="overflow-hidden border-t border-line bg-paper py-14 sm:py-16 md:py-20"
    >
      <SpotlightRail
        items={items}
        className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8"
        bleed="-mx-4 sm:-mx-6 lg:mx-0"
        header={
          <div className="max-w-xl">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-brand">
              Spotlight
            </p>
            <h2
              id="partners-heading"
              className="mt-3 font-display text-[1.75rem] font-semibold tracking-[-0.03em] text-ink sm:text-3xl md:text-4xl"
            >
              Discover what 12 Star Learning offers
            </h2>
          </div>
        }
      />
    </section>
  )
}
