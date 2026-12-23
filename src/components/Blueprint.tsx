/* Adapté de "Synapse Folio Template" de Kedhareswer Naidu, licence MIT (voir public/LICENCES.txt). */
import * as React from "react"
import gsap from "gsap"

const BASE = import.meta.env.BASE_URL + "blueprint/"

export type SynapseSlot = "star" | "links" | "eye" | "coral"
export type SynapseToken = string | { slot: SynapseSlot } | { box: string }
export type SynapseAgent = { name: string; color: string }

const LEAD: SynapseToken[] = ["Je me spécialise en", { box: "cybersécurité," }, { slot: "star" }, "systèmes et réseaux.", { slot: "links" }]
const BODY: SynapseToken[] = ["J'apprends en pratiquant", { slot: "eye" }, "et je construis", { slot: "coral" }, "mes propres outils."]

const AGENTS: SynapseAgent[] = [
  { name: "Linux", color: "#1F2FB0" },
  { name: "Cisco", color: "#5468FF" },
  { name: "Python", color: "#0B1240" },
  { name: "Bash", color: "#3346D8" },
]

const SLOT_LABEL: Record<SynapseSlot, string> = { star: "spark.svg", links: "links.svg", eye: "eye.svg", coral: "coral.webp" }

const useIso = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

// #region choreography

/** Seconds a cursor needs to cross d pixels: quick hops, long trips that slow down (roughly Fitts). */
export function travel(d: number): number {
  return 0.24 + 0.14 * Math.log2(1 + Math.max(0, d) / 60)
}

/** Which agent takes the next job: whoever can be standing on it soonest; ties go to the earlier one. */
export function chooseHand(hands: { x: number; y: number; t: number }[], p: { x: number; y: number }, ready: number): number {
  let best = 0
  let bestT = Infinity
  for (let i = 0; i < hands.length; i++) {
    const h = hands[i]
    const arrive = Math.max(h.t + travel(Math.hypot(p.x - h.x, p.y - h.y)), ready)
    if (arrive < bestT - 1e-6) {
      best = i
      bestT = arrive
    }
  }
  return best
}

/** How long one word takes to "type": short words are quick, long ones a touch longer. */
export function wordTime(word: string): number {
  return 0.045 + 0.013 * Math.min(14, word.length)
}

/** The nearest point just outside a w×h stage, where a finished cursor leaves. */
export function exitPoint(p: { x: number; y: number }, w: number, h: number): { x: number; y: number } {
  const d = [p.x, w - p.x, p.y, h - p.y]
  const m = d.indexOf(Math.min(...d))
  if (m === 0) return { x: -70, y: p.y }
  if (m === 1) return { x: w + 70, y: p.y }
  if (m === 2) return { x: p.x, y: -70 }
  return { x: p.x, y: h + 70 }
}

/** Fewer cursors on narrow screens. */
export function crewSize(width: number, full: number): number {
  if (width < 720) return Math.min(full, 3)
  return full
}

/** Small deterministic wander so idle cursors never sit dead still. */
export function wander(seed: number): { x: number; y: number } {
  const s = Math.sin(seed * 12.9898) * 43758.5453
  const t = Math.sin(seed * 78.233) * 12345.6789
  return { x: (s - Math.floor(s) - 0.5) * 48, y: (t - Math.floor(t) - 0.5) * 34 }
}

/** The grid cell under a point, or null outside the grid. */
export function snapCell(x: number, y: number, size: number, cols: number, rows: number): { x: number; y: number } | null {
  if (size <= 0 || x < 0 || y < 0) return null
  const c = Math.floor(x / size)
  const r = Math.floor(y / size)
  if (c >= cols || r >= rows) return null
  return { x: c * size, y: r * size }
}

/** Meridian half-widths of a wireframe globe turned to phase a (radians). */
export function meridians(a: number, r: number, n: number): number[] {
  const out: number[] = []
  for (let k = 0; k < n; k++) out.push(Math.abs(Math.cos(a + (k * Math.PI) / n)) * r)
  return out
}
// #endregion

type Pt = { x: number; y: number }
type Box = { x: number; y: number; w: number; h: number }
type Tool = "arrow" | "text" | "cross" | "grab"
type Hand = { el: HTMLElement; g: HTMLElement; key: HTMLElement; frm: HTMLElement; badge: HTMLElement; x: number; y: number; t: number; tool: Tool; i: number; idle: number }
type Job = { ready?: number; who?: number }

/** Layout box relative to the stage, read from offsets so transforms already set never skew it. */
function boxOf(el: HTMLElement, stage: HTMLElement): Box {
  let x = 0
  let y = 0
  let n: HTMLElement | null = el
  while (n && n !== stage) {
    x += n.offsetLeft
    y += n.offsetTop
    n = n.offsetParent as HTMLElement | null
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

function director(tl: gsap.core.Timeline, stage: HTMLElement, handEls: HTMLElement[], frames: HTMLElement[], viewH: number) {
  const B = (el: HTMLElement) => boxOf(el, stage)
  const W = stage.offsetWidth
  const starts: Pt[] = [{ x: -60, y: viewH * 0.32 }, { x: W + 60, y: viewH * 0.72 }, { x: W * 0.3, y: viewH + 60 }, { x: W * 0.7, y: -60 }]
  const hands: Hand[] = handEls.map((el, i) => {
    const p = starts[i % starts.length]
    gsap.set(el, { x: p.x, y: p.y, opacity: 1 })
    return {
      el,
      g: el.querySelector(".sy-hg") as HTMLElement,
      key: el.querySelector(".sy-key") as HTMLElement,
      frm: frames[i],
      badge: frames[i].querySelector("b") as HTMLElement,
      x: p.x,
      y: p.y,
      t: 0,
      tool: "arrow" as Tool,
      i,
      idle: 0,
    }
  })

  const tool = (h: Hand, t: Tool, at: number) => {
    if (h.tool === t) return
    tl.set(h.el, { attr: { "data-tool": t } }, Math.max(0, at))
    h.tool = t
  }

  const click = (h: Hand, at: number) => {
    tl.to(h.g, { scale: 0.8, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.out" }, at)
  }

  /** A shortcut chip by the cursor: the crew pastes with the keyboard. */
  const key = (h: Hand, label: string, at: number) => {
    tl.call(() => { h.key.textContent = label }, [], at)
    tl.fromTo(h.key, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.14, ease: "power2.out", immediateRender: false }, at)
    tl.to(h.key, { opacity: 0, duration: 0.2 }, at + 0.55)
  }

  /** Walk on a gentle curve: x and y ease differently, so no two trips look ruled. */
  const walk = (h: Hand, p: Pt, at: number, dur?: number) => {
    const gap = at - h.t
    if (gap > 0.9) {
      const w = wander(h.i * 31 + ++h.idle)
      tl.to(h.el, { x: h.x + w.x, y: h.y + w.y, duration: Math.min(gap - 0.15, 1.1), ease: "sine.inOut" }, h.t + 0.05)
      h.x += w.x
      h.y += w.y
    }
    const d = dur ?? travel(Math.hypot(p.x - h.x, p.y - h.y))
    tl.to(h.el, { x: p.x, duration: d, ease: "power2.inOut" }, at)
    tl.to(h.el, { y: p.y, duration: d, ease: "power1.inOut" }, at)
    h.x = p.x
    h.y = p.y
    h.t = at + d
    return h.t
  }

  /** Carry the cursor in lock-step with whatever it is moving. */
  const glide = (h: Hand, p: Pt, at: number, d: number, ease: string) => {
    tl.to(h.el, { x: p.x, y: p.y, duration: d, ease }, at)
    h.x = p.x
    h.y = p.y
    h.t = at + d
  }

  /** Pick an agent and get them to p by `ready` (or as soon as they are free). */
  const begin = (p: Pt, o: Job = {}) => {
    const ready = o.ready ?? 0
    const h = hands[o.who !== undefined ? o.who % hands.length : chooseHand(hands, p, ready)]
    const tr = travel(Math.hypot(p.x - h.x, p.y - h.y))
    const leave = Math.max(h.t, ready - tr)
    const at = walk(h, p, leave, tr)
    return { h, at }
  }

  /** I-beam along a paragraph: each word lands as the caret passes it. */
  const write = (units: HTMLElement[], o: Job = {}) => {
    if (!units.length) return o.ready ?? 0
    gsap.set(units, { opacity: 0 })
    const b0 = B(units[0])
    const { h, at } = begin({ x: b0.x, y: b0.y + b0.h * 0.55 }, o)
    tool(h, "text", at - 0.12)
    click(h, at)
    let t = at + 0.08
    for (const u of units) {
      const b = B(u)
      const d = wordTime(u.textContent || "xxxx")
      tl.to(h.el, { x: b.x + b.w, y: b.y + b.h * 0.55, duration: d, ease: "none" }, t)
      tl.fromTo(u, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.16, ease: "power2.out", immediateRender: false }, t)
      h.x = b.x + b.w
      h.y = b.y + b.h * 0.55
      t += d
    }
    h.t = t + 0.05
    return h.t
  }

  /** Pick an object up, introduce it with its label, carry it home and paste it. */
  const paste = (el: HTMLElement, from: Pt, o: Job & { ghost?: HTMLElement | null } = {}) => {
    const b = B(el)
    const sel = (el.querySelector(".sy-sel") as HTMLElement) || el
    const off = { x: from.x * b.w, y: from.y * b.h }
    const hold = { x: b.x + b.w * 0.5, y: b.y + b.h * 0.42 }
    gsap.set(el, { x: off.x, y: off.y, opacity: 0, scale: 0.94 })
    const { h, at } = begin({ x: hold.x + off.x, y: hold.y + off.y }, o)
    tool(h, "grab", at - 0.1)
    tl.to(el, { opacity: 1, scale: 1, duration: 0.2, ease: "power2.out" }, at - 0.12)
    click(h, at)
    tl.set(sel, { attr: { "data-on": "1" } }, at)
    const d = Math.min(0.85, travel(Math.hypot(off.x, off.y)) * 1.05 + 0.08)
    const go = at + 0.32
    tl.to(el, { x: 0, y: 0, duration: d, ease: "power3.inOut" }, go)
    glide(h, hold, go, d, "power3.inOut")
    click(h, go + d)
    key(h, "Ctrl V", go + d)
    if (o.ghost) tl.to(o.ghost, { opacity: 0, duration: 0.15 }, go + d)
    tl.set(sel, { attr: { "data-on": "0" } }, go + d + 0.4)
    h.t = go + d + 0.14
    return h.t
  }

  /** Grow a selection frame and its W × H badge. The numbers come from the tween, never the DOM. */
  const sizeFrame = (h: Hand, w1: number, h1: number, at: number, d: number) => {
    const f = h.frm
    const st = { w: 0, h: 0 }
    const paint = () => {
      f.style.width = st.w + "px"
      f.style.height = st.h + "px"
      h.badge.textContent = Math.round(st.w) + " × " + Math.round(st.h)
    }
    tl.to(st, { w: w1, h: h1, duration: d, ease: "power2.inOut", onUpdate: paint, onStart: paint }, at)
  }

  /** Crosshair marquee: the frame grows with the drag and the block is revealed under it. */
  const marquee = (el: HTMLElement, o: Job = {}) => {
    const b = B(el)
    gsap.set(el, { clipPath: "inset(0% 100% 100% 0%)" })
    const { h, at } = begin({ x: b.x, y: b.y }, o)
    tool(h, "cross", at - 0.12)
    click(h, at)
    const d = 0.38 + 0.1 * Math.log2(1 + (b.w + b.h) / 120)
    tl.set(h.frm, { x: b.x, y: b.y, opacity: 1 }, at + 0.02)
    sizeFrame(h, b.w, b.h, at + 0.06, d)
    tl.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: d, ease: "power2.inOut" }, at + 0.06)
    glide(h, { x: b.x + b.w, y: b.y + b.h }, at + 0.06, d, "power2.inOut")
    tl.to(h.frm, { opacity: 0, duration: 0.18 }, at + 0.06 + d + 0.1)
    h.t += 0.1
    return h.t
  }

  /** Pen: drag a rule out from its left end; it grows behind the nib. */
  const pen = (el: HTMLElement, o: Job = {}) => {
    const b = B(el)
    gsap.set(el, { scaleX: 0, transformOrigin: "0% 50%" })
    const { h, at } = begin({ x: b.x, y: b.y + b.h / 2 }, o)
    tool(h, "cross", at - 0.12)
    click(h, at)
    const d = 0.32 + 0.1 * Math.log2(1 + b.w / 40)
    tl.to(el, { scaleX: 1, duration: d, ease: "power1.inOut" }, at + 0.06)
    glide(h, { x: b.x + b.w, y: b.y + b.h / 2 }, at + 0.06, d, "power1.inOut")
    click(h, h.t)
    h.t += 0.08
    return h.t
  }

  /** Grow a disc out from its centre with the crosshair. */
  const disc = (el: HTMLElement, o: Job = {}) => {
    const b = B(el)
    const c = { x: b.x + b.w / 2, y: b.y + b.h / 2 }
    gsap.set(el, { clipPath: "circle(0% at 50% 50%)" })
    const { h, at } = begin(c, o)
    tool(h, "cross", at - 0.12)
    click(h, at)
    tl.to(el, { clipPath: "circle(71% at 50% 50%)", duration: 0.75, ease: "power2.inOut" }, at + 0.06)
    glide(h, { x: c.x + b.w * 0.36, y: c.y + b.h * 0.36 }, at + 0.06, 0.75, "power2.inOut")
    h.t += 0.08
    return h.t
  }

  /** Everyone heads for the nearest edge once the page is built. */
  const leave = (after: number) => {
    let end = after
    for (const h of hands) {
      tool(h, "arrow", Math.max(h.t, after - 0.2))
      const p = exitPoint({ x: h.x, y: h.y }, W, viewH)
      const at = Math.max(h.t, after) + 0.05 + h.i * 0.08
      const d = travel(Math.hypot(p.x - h.x, p.y - h.y))
      tl.to(h.el, { x: p.x, y: p.y, duration: d, ease: "power2.in" }, at)
      end = Math.max(end, at + d)
    }
    return end
  }

  return { B, hands, write, paste, marquee, pen, disc, leave }
}

/** Lay the whole build out on one paused timeline. Elements below the first screen are left alone. */
function buildIntro(hero: HTMLElement, viewH: number) {
  const tl = gsap.timeline({ paused: true })
  const all = Array.from(hero.querySelectorAll(".sy-hand")) as HTMLElement[]
  const frames = Array.from(hero.querySelectorAll(".sy-frm")) as HTMLElement[]
  const n = crewSize(hero.offsetWidth, all.length)
  const D = director(tl, hero, all.slice(0, n), frames, viewH)
  const q = (s: string) => hero.querySelector(s) as HTMLElement | null
  const seen = (el: HTMLElement | null): el is HTMLElement => !!el && D.B(el).y + 24 < viewH
  const units = (s: string) => (Array.from(hero.querySelectorAll(s + " .sy-w, " + s + " .sy-ghost")) as HTMLElement[]).filter(seen)
  const ico = (k: SynapseSlot) => q('.sy-slot[data-slot="' + k + '"] .sy-obj')
  const ghost = (k: SynapseSlot) => q('.sy-slot[data-slot="' + k + '"] .sy-ghost')

  // The slots' dashed ghosts only exist during the build: they are typed in with the words.
  gsap.set(Array.from(hero.querySelectorAll(".sy-ghost")), { opacity: 1 })

  const run = (el: HTMLElement | null, f: (el: HTMLElement) => number) => (seen(el) ? f(el) : 0)
  // The writer types both paragraphs first, so the rest of the crew is scheduled around them.
  const end1 = D.write(units(".sy-p1"), { who: 0, ready: 0.2 })
  const end2 = D.write(units(".sy-p2"), { who: 0, ready: end1 + 0.12 })
  run(q(".sy-gridpanel"), (el) => D.marquee(el, { ready: 0.25 }))
  run(q(".sy-note"), (el) => D.paste(el, { x: 0.15, y: -1.25 }, { ready: 0.45 }))
  const handDone = run(q(".sy-handobj"), (el) => D.paste(el, { x: -0.55, y: 0.35 }, { ready: 0.7 }))
  run(q(".sy-photo"), (el) => D.paste(el, { x: 0.25, y: 0.75 }, { ready: 1.0 }))
  run(q(".sy-wire"), (el) => D.pen(el, { ready: handDone + 0.05 }))
  run(q(".sy-globe"), (el) => D.disc(el, { ready: 1.5 }))
  for (const k of ["star", "links"] as SynapseSlot[]) run(ico(k), (el) => D.paste(el, { x: k === "star" ? -0.6 : 0.9, y: -1.35 }, { ready: end1 - (k === "star" ? 0.3 : 0), ghost: ghost(k) }))
  const armDone = run(q(".sy-armobj"), (el) => D.paste(el, { x: 0.55, y: -0.9 }, { ready: 2.4 }))
  // The arrow between the pair is drawn once the arm is in place, never before.
  const arrow = q(".sy-arrow")
  if (armDone && arrow) {
    gsap.set(arrow, { opacity: 0, x: -8 })
    tl.to(arrow, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, armDone)
  }
  run(q(".sy-bustobj"), (el) => D.paste(el, { x: 0.7, y: 0.5 }, { ready: 2.8 }))
  for (const k of ["eye", "coral"] as SynapseSlot[]) run(ico(k), (el) => D.paste(el, { x: k === "eye" ? 0.6 : -1.2, y: 1.7 }, { ready: end2 - (k === "eye" ? 0.5 : 0.1), ghost: ghost(k) }))
  run(q(".sy-chipsobj"), (el) => D.paste(el, { x: -0.4, y: 1.1 }, { ready: end2 }))
  const essDone = run(q(".sy-ess"), (el) => D.marquee(el, { ready: end2 - 0.2 }))
  // Anything below the first screen just stays where the page put it.
  for (const s of [".sy-p1", ".sy-p2"]) {
    for (const el of Array.from(hero.querySelectorAll(s + " .sy-ghost")) as HTMLElement[]) if (!seen(el)) gsap.set(el, { opacity: 0 })
  }
  const after = Math.max(tl.duration(), end2, essDone) + 0.15
  D.leave(after)
  return tl
}

type CSSVars = React.CSSProperties & Record<string, string | number>

function Mask({ src, ratio, className }: { src: string; ratio: string; className?: string }) {
  const url = "url(" + src + ")"
  return <span className={"sy-mask" + (className ? " " + className : "")} style={{ WebkitMaskImage: url, maskImage: url, aspectRatio: ratio }} aria-hidden="true" />
}

function Icon({ k, base }: { k: SynapseSlot; base: string }) {
  if (k === "star")
    return (
      <svg viewBox="0 0 52 44" aria-hidden="true">
        <path d="M22 4c1.6 10.4 4.6 13.4 15 15-10.4 1.6-13.4 4.6-15 15-1.6-10.4-4.6-13.4-15-15 10.4-1.6 13.4-4.6 15-15z" fill="currentColor" />
        <path d="M40 22c.9 5.6 2.4 7.1 8 8-5.6.9-7.1 2.4-8 8-.9-5.6-2.4-7.1-8-8 5.6-.9 7.1-2.4 8-8z" fill="currentColor" />
      </svg>
    )
  if (k === "links")
    return (
      <svg viewBox="0 0 64 40" aria-hidden="true">
        {[["4", "-16", "21"], ["26", "14", "43"]].map(([x, r, c]) => (
          <g key={x} transform={"rotate(" + r + " " + c + " 20)"}>
            <rect x={x} y="9" width="34" height="22" rx="11" fill="none" stroke="currentColor" strokeWidth="5" />
            <rect x={x} y="9" width="34" height="22" rx="11" fill="none" stroke="var(--bg)" strokeWidth="1.6" />
          </g>
        ))}
      </svg>
    )
  if (k === "eye")
    return (
      <svg viewBox="0 0 84 40" aria-hidden="true">
        <path d="M3 20C16 5 68 5 81 20 68 35 16 35 3 20z" fill="none" stroke="currentColor" strokeWidth="2" />
        <ellipse cx="42" cy="20" rx="26" ry="11" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <g className="sy-pupil">
          <ellipse cx="42" cy="20" rx="14" ry="9" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="42" cy="20" r="5.5" fill="currentColor" />
        </g>
      </svg>
    )
  return <Mask src={base + "coral.webp"} ratio="522 / 418" />
}

/** A paragraph split into word units the crew can type, with object slots between them. */
function Words({ tokens, base }: { tokens: SynapseToken[]; base: string }) {
  const out: React.ReactNode[] = []
  tokens.forEach((t, i) => {
    if (typeof t === "string") {
      t.split(/\s+/).filter(Boolean).forEach((w, j) => {
        out.push(<span key={i + "-" + j} className="sy-w">{w}</span>, " ")
      })
    } else if ("box" in t) {
      out.push(<span key={i} className="sy-w sy-box">{t.box}</span>, " ")
    } else {
      out.push(
        <span key={i} className="sy-slot" data-slot={t.slot}>
          <i className="sy-ghost" aria-hidden="true" />
          <span className="sy-obj" data-label={SLOT_LABEL[t.slot]}>
            <span className="sy-sel">
              <span className="sy-ico"><Icon k={t.slot} base={base} /></span>
              <b className="sy-tag" aria-hidden="true">{SLOT_LABEL[t.slot]}</b>
            </span>
          </span>
        </span>,
        " ",
      )
    }
  })
  return <>{out}</>
}

const GLYPHS = (
  <>
    <svg className="sy-gl sy-gl-arrow" width="22" height="22" viewBox="0 0 22 22"><path d="M1.6 1.6v15.6l4.3-4.1 3.1 6.6 2.9-1.3-3-6.5h6.1z" fill="var(--c)" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
    <svg className="sy-gl sy-gl-text" width="14" height="24" viewBox="0 0 14 24"><path d="M2.5 2h3.5M8 2h3.5M7 2.5v19M2.5 22h3.5M8 22h3.5" fill="none" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" /><path d="M2.5 2h3.5M8 2h3.5M7 2.5v19M2.5 22h3.5M8 22h3.5" fill="none" stroke="var(--c)" strokeWidth="1.8" strokeLinecap="round" /></svg>
    <svg className="sy-gl sy-gl-cross" width="24" height="24" viewBox="0 0 24 24"><path d="M12 1v22M1 12h22" stroke="#fff" strokeWidth="4" /><path d="M12 1v22M1 12h22" stroke="var(--c)" strokeWidth="1.6" /></svg>
    <svg className="sy-gl sy-gl-grab" width="24" height="24" viewBox="0 0 24 24"><path d="M12 1.5l3.2 3.6h-2.1v5.8h5.8V8.8l3.6 3.2-3.6 3.2v-2.1h-5.8v5.8h2.1L12 22.5l-3.2-3.6h2.1v-5.8H5.1v2.1L1.5 12l3.6-3.2v2.1h5.8V5.1H8.8z" fill="var(--c)" stroke="#fff" strokeWidth="1.3" strokeLinejoin="round" /></svg>
  </>
)

function Hands({ agents }: { agents: SynapseAgent[] }) {
  return (
    <div className="sy-hands" aria-hidden="true">
      {agents.map((a, i) => (
        <div key={"f" + i} className="sy-frm" style={{ "--c": a.color } as CSSVars}><b /></div>
      ))}
      {agents.map((a, i) => (
        <div key={"h" + i} className="sy-hand" data-tool="arrow" style={{ "--c": a.color } as CSSVars}>
          <div className="sy-hg">{GLYPHS}</div>
          <span className="sy-name">{a.name}</span>
          <span className="sy-key" />
        </div>
      ))}
    </div>
  )
}

/** A board object: the intro moves .sy-obj, the visitor drags .sy-sel, the pointer sways .sy-par. */
function Obj({ className, label, depth = 0, drag = true, children }: { className: string; label: string; depth?: number; drag?: boolean; children: React.ReactNode }) {
  return (
    <div className={"sy-obj " + className}>
      <div className="sy-sel" data-drag={drag ? "" : undefined} title={drag ? "Déplacez-moi (double-clic pour remettre en place)" : undefined}>
        <div className="sy-par" style={{ "--d": depth } as CSSVars}>{children}</div>
        <b className="sy-tag" aria-hidden="true">{label}</b>
      </div>
    </div>
  )
}

function Globe() {
  return (
    <svg viewBox="0 0 100 100" className="sy-globe-svg" aria-hidden="true">
      <circle cx="50" cy="50" r="46" />
      {[-30, -15, 0, 15, 30].map((y) => (
        <ellipse key={y} cx="50" cy={50 + y} rx={Math.sqrt(46 * 46 - y * y)} ry={Math.max(1.5, 7 - Math.abs(y) / 6)} />
      ))}
      {[0, 1, 2, 3].map((k) => (
        <ellipse key={"m" + k} className="sy-mer" cx="50" cy="50" rx={meridians(0.35, 46, 4)[k]} ry="46" />
      ))}
    </svg>
  )
}

function clock(timeZone: string) {
  try {
    return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone }).format(new Date())
  } catch {
    return ""
  }
}

export default function Blueprint() {
  const heroRef = React.useRef(null as HTMLElement | null)
  const tlRef = React.useRef(null as gsap.core.Timeline | null)
  const [run, setRun] = React.useState(0)
  const [phase, setPhase] = React.useState("done")
  const [dots, setDots] = React.useState(false)
  const [time, setTime] = React.useState("")

  // La construction se lance quand la section arrive à l'écran ; d'ici là, elle reste masquée.
  useIso(() => {
    const hero = heroRef.current
    if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    hero.classList.add("sy-pending")
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        setRun((r) => r || 1)
      },
      { rootMargin: "0px 0px -45% 0px" },
    )
    io.observe(hero)
    return () => {
      io.disconnect()
      hero.classList.remove("sy-pending")
    }
  }, [])

  // The build. Time-based, played once per run; ctx.revert() on finish hands the page back as rendered.
  useIso(() => {
    const hero = heroRef.current
    if (!hero || !run) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let dead = false
    let ctx: gsap.Context | null = null
    hero.classList.add("sy-pending")
    for (const el of Array.from(hero.querySelectorAll("[data-drag]")) as HTMLElement[]) {
      el.style.translate = ""
      delete el.dataset.off
    }
    const finish = () => {
      if (dead) return
      ctx?.revert()
      tlRef.current = null
      hero.removeAttribute("data-phase")
      setPhase("done")
    }
    const start = () => {
      if (dead) return
      ctx = gsap.context(() => {
        const tl = buildIntro(hero, Math.min(hero.offsetHeight, window.innerHeight))
        tl.eventCallback("onComplete", finish)
        tlRef.current = tl
      }, hero)
      hero.classList.remove("sy-pending")
      hero.setAttribute("data-phase", "intro")
      setPhase("intro")
      tlRef.current?.play()
    }
    const fonts = document.fonts
    const ready = fonts ? Promise.all([fonts.load("300 40px SySerif"), fonts.load("400 12px SyMono")]).catch(() => null) : Promise.resolve(null)
    const timer = window.setTimeout(start, 1200)
    ready.then(() => {
      window.clearTimeout(timer)
      start()
    })
    // A resize mid-build would leave measured positions stale: just finish.
    const onResize = () => tlRef.current?.progress(1)
    window.addEventListener("resize", onResize)
    return () => {
      dead = true
      window.clearTimeout(timer)
      window.removeEventListener("resize", onResize)
      tlRef.current?.kill()
      tlRef.current = null
      ctx?.revert()
      hero.classList.remove("sy-pending")
      hero.removeAttribute("data-phase")
    }
  }, [run])

  // Pointer: parallax, the lit grid cell, the eye's pupil, dragging; plus the globe's slow turn.
  React.useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const fine = window.matchMedia("(pointer: fine)").matches
    const grid = hero.querySelector(".sy-grid") as HTMLElement | null
    const cell = hero.querySelector(".sy-cell") as HTMLElement | null
    const pupils = Array.from(hero.querySelectorAll(".sy-pupil")) as SVGGElement[]
    const mers = Array.from(hero.querySelectorAll(".sy-mer")) as SVGEllipseElement[]
    let raf = 0
    let px = -1e4
    let py = -1e4
    let mx = 0
    const paint = () => {
      raf = 0
      const r = hero.getBoundingClientRect()
      mx = Math.max(-1, Math.min(1, ((px - r.left) / r.width) * 2 - 1))
      const my = Math.max(-1, Math.min(1, ((py - r.top) / Math.min(r.height, window.innerHeight)) * 2 - 1))
      if (!reduce) {
        hero.style.setProperty("--mx", mx.toFixed(3))
        hero.style.setProperty("--my", my.toFixed(3))
      }
      if (grid && cell) {
        const g = grid.getBoundingClientRect()
        const size = g.width / 12
        const c = snapCell(px - g.left, py - g.top, size, 12, Math.round(g.height / size))
        if (c) {
          cell.style.width = cell.style.height = size + "px"
          cell.style.transform = "translate(" + c.x + "px," + c.y + "px)"
          cell.style.opacity = "1"
        } else cell.style.opacity = "0"
      }
      for (const p of pupils) {
        const svg = p.ownerSVGElement
        if (!svg) continue
        const b = svg.getBoundingClientRect()
        const dx = px - (b.left + b.width / 2)
        const dy = py - (b.top + b.height / 2)
        const d = Math.hypot(dx, dy) || 1
        const k = reduce ? 0 : Math.min(1, d / 240)
        p.setAttribute("transform", "translate(" + ((dx / d) * 9 * k).toFixed(2) + " " + ((dy / d) * 4 * k).toFixed(2) + ")")
      }
    }
    const onMove = (e: PointerEvent) => {
      px = e.clientX
      py = e.clientY
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const onLeave = () => {
      if (cell) cell.style.opacity = "0"
    }

    // Drag the placed objects around the board; double-click puts one back.
    let drag: { el: HTMLElement; sx: number; sy: number; ox: number; oy: number } | null = null
    const onDown = (e: PointerEvent) => {
      if (!fine || e.button !== 0 || hero.getAttribute("data-phase") === "intro") return
      const el = (e.target as Element).closest("[data-drag]") as HTMLElement | null
      if (!el) return
      e.preventDefault()
      const [ox, oy] = (el.dataset.off || "0,0").split(",").map(Number)
      drag = { el, sx: e.clientX, sy: e.clientY, ox, oy }
      el.setPointerCapture(e.pointerId)
      el.setAttribute("data-dragging", "")
    }
    const onDrag = (e: PointerEvent) => {
      if (!drag) return
      const x = Math.round(drag.ox + e.clientX - drag.sx)
      const y = Math.round(drag.oy + e.clientY - drag.sy)
      drag.el.style.translate = x + "px " + y + "px"
      drag.el.dataset.off = x + "," + y
    }
    const onUp = () => {
      if (!drag) return
      drag.el.removeAttribute("data-dragging")
      drag = null
    }
    const onDbl = (e: MouseEvent) => {
      const el = (e.target as Element).closest("[data-drag]") as HTMLElement | null
      if (!el) return
      el.style.translate = ""
      delete el.dataset.off
    }

    // The globe turns slowly, faster towards whichever side the pointer is on, only while on screen.
    let spin = 0
    let a = 0.35
    let last = 0
    let onScreen = true
    const io = new IntersectionObserver((es) => {
      onScreen = es[0].isIntersecting
      if (onScreen && !spin && !reduce) spin = requestAnimationFrame(turn)
    })
    const turn = (t: number) => {
      spin = 0
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0
      last = t
      a += dt * (0.45 + mx * 0.9)
      const rx = meridians(a, 46, mers.length)
      mers.forEach((m, i) => m.setAttribute("rx", rx[i].toFixed(2)))
      if (onScreen) spin = requestAnimationFrame(turn)
      else last = 0
    }
    io.observe(hero)

    hero.addEventListener("pointermove", onMove)
    hero.addEventListener("pointerleave", onLeave)
    hero.addEventListener("pointerdown", onDown)
    hero.addEventListener("pointermove", onDrag)
    hero.addEventListener("pointerup", onUp)
    hero.addEventListener("pointercancel", onUp)
    hero.addEventListener("dblclick", onDbl)
    return () => {
      cancelAnimationFrame(raf)
      cancelAnimationFrame(spin)
      io.disconnect()
      hero.removeEventListener("pointermove", onMove)
      hero.removeEventListener("pointerleave", onLeave)
      hero.removeEventListener("pointerdown", onDown)
      hero.removeEventListener("pointermove", onDrag)
      hero.removeEventListener("pointerup", onUp)
      hero.removeEventListener("pointercancel", onUp)
      hero.removeEventListener("dblclick", onDbl)
    }
  }, [])

  React.useEffect(() => {
    const tick = () => setTime(clock("Europe/Paris"))
    tick()
    const id = window.setInterval(tick, 20000)
    return () => window.clearInterval(id)
  }, [])

  const replay = () => {
    if (phase === "intro" && tlRef.current) {
      tlRef.current.progress(1)
      return
    }
    setRun((r) => r + 1)
  }

  const img = (f: string) => BASE + f

  return (
    <section ref={heroRef} className="sy-hero" id="apropos" aria-label="À propos">
      <i className="sy-guide" aria-hidden="true" />
      <header className="sy-nav">
        <span className="sy-brand">À propos</span>
        <button type="button" className="sy-replay" onClick={replay} aria-label={phase === "intro" ? "Passer la construction" : "Rejouer la construction"}>
          {phase === "intro" ? "Passer" : "Rejouer"}
        </button>
        <p className="sy-time">
          <span>Heure locale</span>
          <span>Paris {time || "--:--"}</span>
        </p>
      </header>

      <div className="sy-main sy-cols">
        <div className="sy-copy">
          <div className="sy-stmt">
          <h2 className="sy-h sy-p1"><Words tokens={LEAD} base={BASE} /></h2>
          <div className="sy-p2row">
            <p className="sy-h sy-p2"><Words tokens={BODY} base={BASE} /></p>
            <div className="sy-pair" aria-hidden="true">
              <Obj className="sy-armobj" label="prosthesis.webp" depth={6}>
                <span className="sy-armbox"><Mask src={img("arm.webp")} ratio="645 / 214" className="sy-arm" /></span>
              </Obj>
              <svg className="sy-arrow" viewBox="0 0 24 12" aria-hidden="true"><path d="M1 6h20M16 1.5 21 6l-5 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
              <Obj className="sy-bustobj" label="bust.webp" depth={10}>
                <Mask src={img("bust.webp")} ratio="434 / 451" className="sy-bust" />
              </Obj>
            </div>
          </div>
          </div>
          <div className="sy-foot">
            <Obj className="sy-chipsobj" label="pattern.toggle" drag={false}>
              <button type="button" className="sy-toggle" aria-pressed={dots} onClick={() => setDots((d) => !d)} aria-label="Passer du papier quadrillé au papier à points">
                <span className="sy-tg-a"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18M5 7.5h14M5 16.5h14" /></svg></span>
                <span className="sy-tg-b" aria-hidden="true" />
              </button>
            </Obj>
            <div className="sy-obj sy-ess">
              <p className="sy-ess-h">
                En bref
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5a2.6 2.6 0 0 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM8 9.3a2.6 2.6 0 0 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM1.5 8a2.6 2.6 0 0 1 5.2 0 2.6 2.6 0 0 1-5.2 0zM9.3 8a2.6 2.6 0 0 1 5.2 0 2.6 2.6 0 0 1-5.2 0z" fill="currentColor" /></svg>
              </p>
              <p className="sy-ess-p">J'ai administré un Windows Server, simulé des réseaux sur Packet Tracer et codé mes propres outils de sécurité. Je veux maintenant le faire en entreprise.</p>
              <i className="sy-ess-x" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="sy-boardwrap">
          <div className="sy-board" data-paper={dots ? "dots" : "grid"} aria-hidden="true">
            <div className="sy-obj sy-gridpanel"><div className="sy-grid"><i className="sy-cell" /></div></div>
            <Obj className="sy-note" label="note.md" depth={4}>
              <div className="sy-notecard">
                <span className="sy-bars"><i /><i /><i /><i /><b /></span>
                <span className="sy-note-t">Étudiant en 2e année à Sup de Vinci</span>
                <span className="sy-note-t">Apprendre <em>en pratiquant</em></span>
              </div>
            </Obj>
            <Obj className="sy-handobj" label="hand.webp" depth={12}>
              <Mask src={img("hand.webp")} ratio="562 / 231" className="sy-handimg" />
              <svg className="sy-gizmo" viewBox="0 0 562 231" aria-hidden="true">
                <path d="M58 14C10 58 8 150 52 214" />
                <path d="M47 8l13 4-6 12M44 220l10-6-2-13" />
                <path d="M140 118h26M153 105v26M326 34h22M337 23v22" />
              </svg>
            </Obj>
            <div className="sy-obj sy-wire"><i /></div>
            <Obj className="sy-photo" label="cve-watch.webp" depth={7}>
              <div className="sy-win">
                <span className="sy-winbar"><i /></span>
                <img src={import.meta.env.BASE_URL + "assets/images/cve-watch.webp"} alt="" width={740} height={484} loading="lazy" draggable={false} />
              </div>
            </Obj>
            <div className="sy-obj sy-globe"><div className="sy-par" style={{ "--d": 5 } as CSSVars}><Globe /></div></div>
          </div>
        </div>
      </div>
      <Hands agents={AGENTS} />
    </section>
  )
}
