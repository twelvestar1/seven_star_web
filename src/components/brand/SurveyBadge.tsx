/**
 * Round "Take the survey" badge: rotating ring text, magnetic hover,
 * grab-and-throw with a spring back home, bounce-in when scrolled into view.
 * Pointer-driven motion uses a velocity-aware spring so it can be grabbed mid-flight.
 */
import { useEffect, useRef, useState } from 'react'
import { ArrowRightIcon } from '@phosphor-icons/react/ArrowRight'
import { cn } from '../../lib/cn'

const LABEL = 'Take the survey · Take the survey · '

export function SurveyBadge({
  onActivate,
  className,
}: {
  onActivate: () => void
  className?: string
}) {
  const el = useRef<HTMLButtonElement>(null)
  const [seen, setSeen] = useState(false)

  // Bounce in once visible
  useEffect(() => {
    const node = el.current
    if (!node) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.6 },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [])

  // Spring physics: position + velocity, animated toward target
  useEffect(() => {
    const node = el.current
    if (!node) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const s = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 }
    let dragging = false
    let moved = 0
    let grab = { x: 0, y: 0 }
    let hist: { x: number; y: number; t: number }[] = []
    let raf = 0
    let last = performance.now()

    const paint = () => {
      const tilt = Math.max(-14, Math.min(14, s.vx / 60))
      node.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) rotate(${tilt}deg)`
    }

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      if (!dragging) {
        // response ~0.45s, damping ~0.55 → a lively bounce home after a throw
        const k = 190
        const c = 15
        s.vx += (-(s.x - s.tx) * k - s.vx * c) * dt
        s.vy += (-(s.y - s.ty) * k - s.vy * c) * dt
        s.x += s.vx * dt
        s.y += s.vy * dt
      }
      paint()
      const settled =
        !dragging &&
        Math.abs(s.x - s.tx) < 0.3 &&
        Math.abs(s.y - s.ty) < 0.3 &&
        Math.abs(s.vx) + Math.abs(s.vy) < 2
      if (settled) {
        s.x = s.tx
        s.y = s.ty
        s.vx = s.vy = 0
        paint()
        raf = 0
        return
      }
      raf = requestAnimationFrame(tick)
    }
    const run = () => {
      if (reduce) return
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }

    const home = () => {
      const r = node.getBoundingClientRect()
      return { cx: r.left + r.width / 2 - s.x, cy: r.top + r.height / 2 - s.y }
    }

    const onMove = (e: PointerEvent) => {
      if (dragging) {
        const { cx, cy } = home()
        s.x = e.clientX - cx - grab.x
        s.y = e.clientY - cy - grab.y
        moved = Math.max(moved, Math.hypot(s.x, s.y))
        hist.push({ x: e.clientX, y: e.clientY, t: performance.now() })
        if (hist.length > 5) hist.shift()
        run()
        return
      }
      if (e.pointerType !== 'mouse') return
      // Magnetic lean toward the cursor
      const { cx, cy } = home()
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const d = Math.hypot(dx, dy)
      const near = d < 160
      s.tx = near ? dx * 0.22 : 0
      s.ty = near ? dy * 0.22 : 0
      run()
    }

    const onDown = (e: PointerEvent) => {
      if (reduce) return
      dragging = true
      moved = 0
      node.setPointerCapture(e.pointerId)
      const { cx, cy } = home()
      grab = { x: e.clientX - cx - s.x, y: e.clientY - cy - s.y }
      hist = [{ x: e.clientX, y: e.clientY, t: performance.now() }]
      s.vx = s.vy = 0
      node.dataset.dragging = 'true'
    }

    const onUp = () => {
      if (!dragging) return
      dragging = false
      delete node.dataset.dragging
      // Hand the release velocity to the spring
      const a = hist[0]
      const b = hist[hist.length - 1]
      const dt = Math.max(1, b.t - a.t) / 1000
      s.vx = (b.x - a.x) / dt
      s.vy = (b.y - a.y) / dt
      s.tx = 0
      s.ty = 0
      run()
    }

    const onLeave = () => {
      s.tx = 0
      s.ty = 0
      run()
    }

    // Swallow the click that ends a throw
    const onClick = (e: MouseEvent) => {
      if (moved > 8) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
    }

    window.addEventListener('pointermove', onMove)
    node.addEventListener('pointerdown', onDown)
    node.addEventListener('pointerup', onUp)
    node.addEventListener('pointercancel', onUp)
    document.addEventListener('mouseleave', onLeave)
    node.addEventListener('click', onClick, true)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      node.removeEventListener('pointerdown', onDown)
      node.removeEventListener('pointerup', onUp)
      node.removeEventListener('pointercancel', onUp)
      document.removeEventListener('mouseleave', onLeave)
      node.removeEventListener('click', onClick, true)
    }
  }, [])

  return (
    <div
      className={cn(
        'opacity-0',
        seen && 'animate-[badgeIn_900ms_cubic-bezier(0.34,1.56,0.64,1)_forwards]',
        className,
      )}
    >
      <button
        ref={el}
        type="button"
        onClick={onActivate}
        aria-label="Take the survey"
        className="group relative grid size-28 touch-none select-none place-items-center rounded-full bg-brand text-white shadow-[0_18px_40px_-16px_rgba(0,0,0,0.45)] will-change-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/30 data-[dragging=true]:cursor-grabbing sm:size-40 cursor-grab"
      >
        <svg
          viewBox="0 0 160 160"
          aria-hidden="true"
          className="absolute inset-0 size-full animate-[spin_16s_linear_infinite] motion-reduce:animate-none group-hover:[animation-duration:6s]"
        >
          <defs>
            <path
              id="survey-ring"
              d="M80,80 m-58,0 a58,58 0 1,1 116,0 a58,58 0 1,1 -116,0"
            />
          </defs>
          <text
            className="fill-white/90 text-[13px] font-bold uppercase tracking-[0.28em]"
            style={{ fontSize: 13 }}
          >
            <textPath href="#survey-ring">{LABEL}</textPath>
          </text>
        </svg>
        <span className="grid size-11 sm:size-14 place-items-center rounded-full bg-white text-brand transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-active:scale-95">
          <ArrowRightIcon
            size={22}
            weight="bold"
            className="transition-transform duration-300 group-hover:-rotate-45"
          />
        </span>
      </button>
    </div>
  )
}
