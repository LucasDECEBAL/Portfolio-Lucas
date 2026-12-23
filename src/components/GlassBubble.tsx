/* La goutte du menu : deux masses reliées par un filet, fondues ensemble par un filtre SVG. */
import * as React from "react"

type Spring = { p: number; v: number }
const REST = 36

/** Fait avancer un ressort vers sa cible ; renvoie vrai tant qu'il bouge. */
function step(s: Spring, to: number, stiffness: number, damping: number, dt: number) {
  s.v += ((to - s.p) * stiffness - s.v * damping) * dt
  s.p += s.v * dt
  if (Math.abs(to - s.p) < 0.05 && Math.abs(s.v) < 0.5) {
    s.p = to
    s.v = 0
    return false
  }
  return true
}

function place(el: HTMLElement | null, x: number, w: number, h: number) {
  if (!el) return
  const width = Math.max(0, w)
  const height = Math.max(0, h)
  el.style.width = width + "px"
  el.style.height = height + "px"
  el.style.transform = `translate(${x - width / 2}px, ${-height / 2}px)`
}

/** `target` : lien sous la goutte, ou null pour la faire disparaître. */
export function GlassBubble({ target }: { target: HTMLElement | null }) {
  const id = React.useId().replace(/:/g, "")
  const head = React.useRef<HTMLSpanElement>(null)
  const tail = React.useRef<HTMLSpanElement>(null)
  const neck = React.useRef<HTMLSpanElement>(null)
  const s = React.useRef({
    head: { p: 0, v: 0 },
    tail: { p: 0, v: 0 },
    width: { p: 0, v: 0 },
    size: { p: 0, v: 0 },
  }).current

  React.useEffect(() => {
    const goal = () => ({ x: target ? target.offsetLeft + target.offsetWidth / 2 : s.head.p, w: target ? target.offsetWidth : s.width.p })

    const draw = () => {
      const gap = s.head.p - s.tail.p
      const far = Math.min(1, Math.abs(gap) / 90)
      const size = Math.max(0, s.size.p)
      // En mouvement la goutte s'affine, à l'arrivée elle se regonfle.
      const h = REST * size * (1 - far * 0.2)
      place(head.current, s.head.p, s.width.p * size * (1 - far * 0.22), h)
      place(tail.current, s.tail.p, s.width.p * size * (1 - far * 0.55), h * (1 - far * 0.35))
      place(neck.current, (s.head.p + s.tail.p) / 2, Math.abs(gap), h * (1 - far * 0.6))
    }

    const jump = () => {
      const g = goal()
      s.head = { p: g.x, v: 0 }
      s.tail = { p: g.x, v: 0 }
      s.width = { p: g.w, v: 0 }
    }

    if (target && s.size.p < 0.05) jump()
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    if (still) {
      jump()
      s.size = { p: target ? 1 : 0, v: 0 }
      draw()
    }

    let raf = 0
    let last = 0
    const tick = (now: number) => {
      const elapsed = Math.min(0.032, last ? (now - last) / 1000 : 0.016)
      last = now
      const g = goal()
      let moving = false
      for (let i = 0; i < 4; i++) {
        const dt = elapsed / 4
        moving = step(s.head, g.x, 260, 23, dt)
        moving = step(s.tail, s.head.p, 150, 21, dt) || moving
        moving = step(s.width, g.w, 220, 24, dt) || moving
        moving = step(s.size, target ? 1 : 0, 300, 22, dt) || moving
      }
      draw()
      raf = moving ? requestAnimationFrame(tick) : 0
    }
    if (!still) raf = requestAnimationFrame(tick)

    // Police chargée ou passage en mobile : la goutte se recale sur son lien.
    const ro = new ResizeObserver(() => {
      if (raf) return
      jump()
      draw()
    })
    if (target) ro.observe(target)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [target, s])

  return (
    <>
      <span className="pf-drop" aria-hidden="true" style={{ filter: `url(#${id})` }}>
        <span ref={tail} />
        <span ref={neck} />
        <span ref={head} />
      </span>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          {/* Fusion des masses */}
          <feGaussianBlur in="SourceAlpha" stdDeviation="5" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 20 -9" result="drop" />
          {/* Corps presque transparent */}
          <feComponentTransfer in="drop" result="body">
            <feFuncA type="linear" slope="0.3" />
          </feComponentTransfer>
          {/* Bord épais et lumineux, comme une bulle */}
          <feGaussianBlur in="drop" stdDeviation="3.5" result="soft" />
          <feComposite in="drop" in2="soft" operator="out" result="rim" />
          {/* Reflet net en haut, ombre bleutée en bas */}
          <feOffset in="drop" dy="1.6" result="down" />
          <feComposite in="drop" in2="down" operator="out" result="shine" />
          <feOffset in="soft" dy="-4" result="up" />
          <feComposite in="drop" in2="up" operator="out" />
          <feColorMatrix values="0 0 0 0 .13  0 0 0 0 .21  0 0 0 0 .85  0 0 0 .5 0" result="shade" />
          {/* Ombre portée */}
          <feGaussianBlur in="drop" stdDeviation="3" />
          <feOffset dy="3" />
          <feColorMatrix values="0 0 0 0 .02  0 0 0 0 .04  0 0 0 0 .3  0 0 0 .28 0" />
          <feComposite in2="drop" operator="out" result="shadow" />
          <feMerge>
            <feMergeNode in="shadow" />
            <feMergeNode in="body" />
            <feMergeNode in="shade" />
            <feMergeNode in="rim" />
            <feMergeNode in="shine" />
          </feMerge>
        </filter>
      </svg>
    </>
  )
}
