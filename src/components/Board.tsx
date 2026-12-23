/* Adapté de "Switchboard Folio Template" de Kedhareswer Naidu, licence MIT (voir public/LICENCES.txt). */
import * as React from "react"

// #region motion

export function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x
}

/** Frame-rate independent approach of cur to target, with time constant tau seconds. */
export function damp(cur: number, target: number, dt: number, tau: number): number {
  return cur + (target - cur) * (1 - Math.exp(-dt / tau))
}

export function easeInOut(t: number): number {
  const x = clamp01(t)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

/** How long one switch takes to flip, in seconds. */
export const FLIP = 0.34
/** Reflet sur le prénom : départ après l'ouverture, durée d'un passage, intervalle (s) et demi-largeur de bande. */
const SHINE_START = 2.4
const SHINE_SWEEP = 1.3
const SHINE_EVERY = 3.2
const SHINE_WIDTH = 0.13

/** Hand-drawn letters, 7 switches wide and 11 tall, two-switch strokes. */
export const GLYPHS: Record<string, string[]> = {
  L: ["##.....", "##.....", "##.....", "##.....", "##.....", "##.....", "##.....", "##.....", "##.....", "#######", "#######"],
  U: ["##...##", "##...##", "##...##", "##...##", "##...##", "##...##", "##...##", "##...##", "###.###", ".#####.", "..###.."],
  C: ["..####.", ".######", "###..##", "##.....", "##.....", "##.....", "##.....", "##.....", "###..##", ".######", "..####."],
  A: ["..###..", ".#####.", "###.###", "##...##", "##...##", "#######", "#######", "##...##", "##...##", "##...##", "##...##"],
  S: [".#####.", "#######", "##...##", "##.....", "######.", ".######", ".....##", ".....##", "##...##", "#######", ".#####."],
}
export const GW = 7
export const GH = 11

export type Rect = { x: number; y: number; w: number; h: number }
export type BoardLayout = {
  /** Cell pitch in device pixels (a whole number) and in CSS pixels. */
  pDev: number
  pitch: number
  cols: number
  rows: number
  /** Grid origin in CSS pixels (the top-left of cell 0,0). */
  ox: number
  oy: number
  /** Letter cells, as row * cols + col. */
  lit: number[]
  /** Cells the copy keeps empty. */
  quiet: Uint8Array
  /** Bounding box of the word in CSS pixels. */
  word: Rect
  lines: number
}

/** The word as a bitmap: one line when there is room, else split over two lines. */
export function wordBitmap(word: string, lines: number): { w: number; h: number; on: [number, number][] } {
  const letters = Array.from(word.toUpperCase()).filter((ch) => GLYPHS[ch])
  const per = lines === 1 ? letters.length : Math.ceil(letters.length / 2)
  const rowsOf = [letters.slice(0, per), letters.slice(per)].filter((r) => r.length)
  const w = Math.max(...rowsOf.map((r) => r.length * GW + (r.length - 1)))
  const h = rowsOf.length * GH + (rowsOf.length - 1) * 2
  const on: [number, number][] = []
  rowsOf.forEach((r, li) => {
    const lw = r.length * GW + (r.length - 1)
    const x0 = Math.floor((w - lw) / 2)
    r.forEach((ch, i) => {
      GLYPHS[ch].forEach((row, y) => {
        for (let x = 0; x < GW; x++) if (row[x] === "#") on.push([x0 + i * (GW + 1) + x, li * (GH + 2) + y])
      })
    })
  })
  return { w, h, on }
}

const hit = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

/** Lays the board out over a W x H hero. `quiet` are the copy's boxes in hero CSS pixels: the board leaves
    every cell that touches one empty, and the word sits in the free band between the top and bottom copy. */
export function layoutBoard(W: number, H: number, quiet: Rect[], dpr: number, word: string): BoardLayout {
  // les textes réservent toute la largeur, jusqu'au bord du bloc : le panneau reste un rectangle net
  const isTop = (q: Rect) => q.y + q.h / 2 < H / 2
  quiet = quiet.map((q) => (isTop(q) ? { x: 0, y: 0, w: W, h: q.y + q.h } : { x: 0, y: q.y, w: W, h: H - q.y }))
  const top = quiet.filter((q) => q.y === 0)
  const bottom = quiet.filter((q) => q.y > 0)
  const bandTop = Math.max(0, ...top.map((q) => q.y + q.h))
  const bandBottom = Math.min(H, ...bottom.map((q) => q.y))
  const band = Math.max(40, bandBottom - bandTop)
  let best: { pitch: number; lines: number } = { pitch: 0, lines: 1 }
  // un prénom court reste sur une seule ligne, même sur téléphone
  for (const lines of word.length > 5 ? [1, 2] : [1]) {
    const bm = wordBitmap(word, lines)
    const pw = (W * (lines === 1 ? 0.9 : 0.86)) / bm.w
    // au moins deux rangées éteintes de chaque côté du prénom, puis autant qu'il en faut pour remplir la bande pile
    const margin = Math.max(2, Math.ceil((band / Math.min(pw, 34) - bm.h) / 2))
    const p = band / (bm.h + margin * 2)
    // the name reads best on one line: stack it only when that makes the switches clearly bigger (phones)
    if (p > best.pitch * 1.35) best = { pitch: p, lines }
  }
  const pDev = Math.max(6, Math.floor(best.pitch * dpr))
  const pitch = pDev / dpr
  const bm = wordBitmap(word, best.lines)
  const cols = Math.floor(W / pitch)
  const ox = (W - cols * pitch) / 2
  // rows are placed so the word is centred in the band, then the grid repeats up and down from it
  const wordTopWanted = bandTop + (band - bm.h * pitch) / 2
  const firstRow = Math.ceil(wordTopWanted / pitch)
  const oy = wordTopWanted - firstRow * pitch
  const rows = Math.floor((H - oy) / pitch)
  const c0 = Math.floor((cols - bm.w) / 2)
  const quietMask = new Uint8Array(cols * rows)
  // tolérance d'un demi-pixel : les rangées des bords touchent les textes sans être effacées par l'arrondi
  const pad = -0.5
  const zones = quiet.map((q) => ({ x: q.x - pad, y: q.y - pad, w: q.w + pad * 2, h: q.h + pad * 2 }))
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const cell = { x: ox + c * pitch, y: oy + r * pitch, w: pitch, h: pitch }
      if (cell.y < 0 || zones.some((z) => hit(cell, z))) quietMask[r * cols + c] = 1
    }
  const lit: number[] = []
  for (const [x, y] of bm.on) {
    const c = c0 + x
    const r = firstRow + y
    if (c >= 0 && c < cols && r >= 0 && r < rows && !quietMask[r * cols + c]) lit.push(r * cols + c)
  }
  return {
    pDev, pitch, cols, rows, ox, oy, lit, quiet: quietMask, lines: best.lines,
    word: { x: ox + c0 * pitch, y: oy + firstRow * pitch, w: bm.w * pitch, h: bm.h * pitch },
  }
}

/** When letter cell (c, r) starts flipping on in the opening wave: left to right, a hair later per row. */
export function waveDelay(c: number, r: number, c0: number, w: number): number {
  return 0.25 + clamp01((c - c0) / Math.max(1, w)) * 1.05 + (r % 13) * 0.012
}

// #endregion

const OFF_TRACK = [27, 43, 184]
const OFF_KNOB = [122, 139, 246]
const ON_TRACK = [244, 245, 250]
const ON_KNOB = [34, 54, 217]

function mix(a: number[], b: number[], t: number) {
  return "rgb(" + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",") + ")"
}
const STEPS = 48
const TRACKS = Array.from({ length: STEPS + 1 }, (_, i) => mix(OFF_TRACK, ON_TRACK, i / STEPS))
const KNOBS = Array.from({ length: STEPS + 1 }, (_, i) => mix(OFF_KNOB, ON_KNOB, i / STEPS))

export const reduced = () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Offset box of el inside host, ignoring transforms (the copy is still rising when the board is laid out). */
function boxIn(el: HTMLElement, host: HTMLElement): Rect {
  let x = 0
  let y = 0
  let n: HTMLElement | null = el
  while (n && n !== host) {
    x += n.offsetLeft
    y += n.offsetTop
    n = n.offsetParent as HTMLElement | null
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight }
}

export function Board({ hostRef, word, armed, onReady }: { hostRef: React.RefObject<HTMLElement | null>; word: string; armed: boolean; onReady: () => void }) {
  const canvasRef = React.useRef(null as HTMLCanvasElement | null)

  React.useEffect(() => {
    const host = hostRef.current
    const cv = canvasRef.current
    // wait for the web fonts: laying the board out around fallback type makes its quiet zones jump later
    if (!host || !cv || !armed) return
    const ctx = cv.getContext("2d")
    if (!ctx) return
    const still = reduced()
    let L: BoardLayout | null = null
    let n = 0
    let on = new Uint8Array(0)
    // interrupteurs du prénom et leur position (0 à gauche, 1 à droite), pour le reflet
    let home = new Float32Array(0)
    let from = new Float32Array(0)
    let start = new Float32Array(0)
    let lean = new Float32Array(0)
    let drawn = new Float32Array(0)
    let raf = 0
    let last = performance.now()
    let clock = 0
    let opened = false
    let waveAt = -1
    let visible = true
    const ptr = { x: -1e4, y: -1e4, inside: false, fine: false }
    let stroke: { mode: number; seen: Set<number>; lx: number; ly: number } | null = null

    // the field powers up in a diagonal sweep (0 to 0.55 s) before the letters flip on
    const shownAt = (i: number) => {
      if (!L || still) return -9
      const c = i % L.cols
      return waveAt + ((c + (i - c) / L.cols) / (L.cols + L.rows)) * 0.55
    }
    // reflet : une bande diagonale traverse le prénom, éteint puis rallume ce qu'elle croise
    const shine = (x: number) => {
      const t = clock - waveAt - SHINE_START
      if (still || t < 0) return 0
      const front = ((t % SHINE_EVERY) / SHINE_SWEEP) * (1 + SHINE_WIDTH * 2) - SHINE_WIDTH
      return easeInOut(clamp01((1 - Math.abs(x - front) / SHINE_WIDTH) * 1.8))
    }
    const pos = (i: number) => {
      const t = clock - start[i]
      let base = t <= 0 ? from[i] : from[i] + (on[i] - from[i]) * (still ? 1 : easeInOut(t / FLIP))
      if (home[i] >= 0) base *= 1 - shine(home[i])
      return clamp01(base + lean[i] * (on[i] ? -0.42 : 0.42))
    }

    const drawCell = (i: number, p: number, a = 1) => {
      if (!L) return
      const P = L.pDev
      const dpr = P / L.pitch
      const c = i % L.cols
      const r = (i - c) / L.cols
      const x0 = Math.round((L.ox + c * L.pitch) * dpr)
      const y0 = Math.round((L.oy + r * L.pitch) * dpr)
      ctx.clearRect(x0, y0, P, P)
      drawn[i] = p + a * 2
      if (a <= 0) return
      ctx.globalAlpha = a
      const w = Math.max(5, Math.round(P * 0.76))
      const h = Math.max(3, Math.round(P * 0.44))
      const tx = x0 + Math.round((P - w) / 2)
      const ty = y0 + Math.round((P - h) / 2)
      const rad = h / 2
      const k = Math.round(p * STEPS)
      ctx.fillStyle = TRACKS[k]
      ctx.beginPath()
      ctx.moveTo(tx + rad, ty)
      ctx.lineTo(tx + w - rad, ty)
      ctx.arc(tx + w - rad, ty + rad, rad, -Math.PI / 2, Math.PI / 2)
      ctx.lineTo(tx + rad, ty + h)
      ctx.arc(tx + rad, ty + rad, rad, Math.PI / 2, Math.PI * 1.5)
      ctx.fill()
      const inset = Math.max(1, Math.round(h * 0.13))
      const kr = rad - inset
      ctx.fillStyle = KNOBS[k]
      ctx.beginPath()
      ctx.arc(tx + rad + (w - h) * p, ty + rad, kr, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
    }
    const alphaOf = (i: number) => clamp01((clock - shownAt(i)) / 0.22)

    const layout = () => {
      const W = host.clientWidth
      const H = host.clientHeight
      if (!W || !H) return
      const dpr = Math.min(3, window.devicePixelRatio || 1)
      const quiet = Array.from(host.querySelectorAll("[data-quiet]")).map((el) => boxIn(el as HTMLElement, host))
      const prev = L
      const prevOn = on
      L = layoutBoard(W, H, quiet, dpr, word)
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      cv.style.width = W + "px"
      cv.style.height = H + "px"
      cv.dataset.pitch = String(L.pitch)
      cv.dataset.word = [L.word.x, L.word.y, L.word.w, L.word.h].map((v) => v.toFixed(1)).join(",")
      n = L.cols * L.rows
      on = new Uint8Array(n)
      home = new Float32Array(n).fill(-1)
      from = new Float32Array(n)
      start = new Float32Array(n)
      lean = new Float32Array(n)
      drawn = new Float32Array(n).fill(-1)
      const c0 = Math.round((L.word.x - L.ox) / L.pitch)
      const wCells = Math.round(L.word.w / L.pitch)
      const r0 = Math.round((L.word.y - L.oy) / L.pitch)
      if (waveAt < 0) waveAt = clock
      // relayouts during the opening wave (fonts arriving, the first resize) keep the wave's timing
      const waving = !still && clock < waveAt + 2
      for (const i of L.lit) {
        on[i] = 1
        const col = i % L.cols
        home[i] = (col - c0 + ((i - col) / L.cols - r0) * 0.5) / (wCells + 5)
        if (waving) {
          const c = i % L.cols
          start[i] = waveAt + waveDelay(c, (i - c) / L.cols, c0, wCells)
        } else start[i] = -9
      }
      // a resize keeps the visitor's flips when the grid kept its shape
      if (prev && !waving && prev.cols === L.cols && prev.rows === L.rows && prev.pDev === L.pDev && prevOn.length === n) on.set(prevOn)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, cv.width, cv.height)
      for (let i = 0; i < n; i++) if (!L.quiet[i]) drawCell(i, pos(i), alphaOf(i))
      if (!opened) {
        opened = true
        onReady()
      }
    }

    const cellAt = (x: number, y: number) => {
      if (!L) return -1
      const c = Math.floor((x - L.ox) / L.pitch)
      const r = Math.floor((y - L.oy) / L.pitch)
      if (c < 0 || r < 0 || c >= L.cols || r >= L.rows) return -1
      const i = r * L.cols + c
      return L.quiet[i] ? -1 : i
    }

    const flip = (i: number, to: number) => {
      if (i < 0 || on[i] === to) return
      from[i] = pos(i)
      lean[i] = 0
      on[i] = to
      start[i] = clock
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      clock += dt
      if (!L || !visible) return
      const R = L.pitch * 3.4
      // an ambient front crosses the board every 9 s, diagonally, and leans what it passes
      const cyc = clock % 9
      const front = still ? -1 : (cyc - 2.6) / 2.6
      const span = L.cols + L.rows
      for (let i = 0; i < n; i++) {
        if (L.quiet[i]) continue
        let target = 0
        if (!still) {
          const c = i % L.cols
          const r = (i - c) / L.cols
          if (ptr.inside && ptr.fine && !stroke) {
            const dx = L.ox + (c + 0.5) * L.pitch - ptr.x
            const dy = L.oy + (r + 0.5) * L.pitch - ptr.y
            const d = Math.sqrt(dx * dx + dy * dy) / R
            if (d < 1) target = (1 - d) * (1 - d)
          }
          if (front >= 0 && front <= 1.3) {
            const u = Math.abs((c + r) / span - front)
            if (u < 0.06) target = Math.max(target, 0.32 * (1 - u / 0.06))
          }
          if (target > 0 || lean[i] > 0.001) lean[i] = damp(lean[i], target, dt, 0.16)
          else lean[i] = 0
        }
        const p = pos(i)
        const a = alphaOf(i)
        if (Math.abs(p + a * 2 - drawn[i]) > 0.004) drawCell(i, p, a)
      }
    }

    const local = (e: PointerEvent) => {
      const b = host.getBoundingClientRect()
      return { x: e.clientX - b.left, y: e.clientY - b.top }
    }
    const isCopy = (e: PointerEvent) => !!(e.target as HTMLElement).closest("a,button,[data-quiet]")
    const onMove = (e: PointerEvent) => {
      const p = local(e)
      ptr.x = p.x
      ptr.y = p.y
      ptr.inside = true
      ptr.fine = e.pointerType === "mouse" || e.pointerType === "pen"
      if (stroke) {
        // walk the segment so a fast drag never skips cells
        const steps = Math.max(1, Math.ceil(Math.hypot(p.x - stroke.lx, p.y - stroke.ly) / ((L ? L.pitch : 10) * 0.4)))
        for (let s = 1; s <= steps; s++) {
          const i = cellAt(stroke.lx + ((p.x - stroke.lx) * s) / steps, stroke.ly + ((p.y - stroke.ly) * s) / steps)
          if (i >= 0 && !stroke.seen.has(i)) {
            stroke.seen.add(i)
            flip(i, stroke.mode)
          }
        }
        stroke.lx = p.x
        stroke.ly = p.y
      }
    }
    const onDown = (e: PointerEvent) => {
      if (isCopy(e) || e.button > 0) return
      const p = local(e)
      const i = cellAt(p.x, p.y)
      if (i < 0) return
      const mode = on[i] ? 0 : 1
      if (e.pointerType === "touch") {
        // a tap flips the cell and its four neighbours; scrolling stays the page's
        if (!L) return
        const cols = L.cols
        for (const j of [i, i - 1, i + 1, i - cols, i + cols]) if (j >= 0 && j < n && Math.abs((j % cols) - (i % cols)) <= 1 && !L.quiet[j]) flip(j, mode)
        return
      }
      stroke = { mode, seen: new Set([i]), lx: p.x, ly: p.y }
      flip(i, mode)
      try {
        host.setPointerCapture(e.pointerId)
      } catch {
        /* synthetic pointers cannot be captured */
      }
      e.preventDefault()
    }
    const onUp = () => {
      stroke = null
    }
    const onLeave = () => {
      ptr.inside = false
    }

    const ro = new ResizeObserver(() => layout())
    ro.observe(host)
    // the copy's boxes change when the web fonts swap in, and the board has to make room again
    host.querySelectorAll("[data-quiet]").forEach((el) => ro.observe(el))
    const io = new IntersectionObserver((es) => {
      visible = es[0].isIntersecting
    })
    io.observe(host)
    host.addEventListener("pointermove", onMove)
    host.addEventListener("pointerdown", onDown)
    host.addEventListener("pointerup", onUp)
    host.addEventListener("pointercancel", onUp)
    host.addEventListener("pointerleave", onLeave)
    const fonts = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts
    if (fonts) fonts.ready.then(() => layout())
    layout()
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      host.removeEventListener("pointermove", onMove)
      host.removeEventListener("pointerdown", onDown)
      host.removeEventListener("pointerup", onUp)
      host.removeEventListener("pointercancel", onUp)
      host.removeEventListener("pointerleave", onLeave)
    }
  }, [hostRef, word, armed, onReady])

  return <canvas ref={canvasRef} className="sb-board" aria-hidden="true" />
}
