/* Adapté de "Switchboard Folio Template" de Kedhareswer Naidu, licence MIT (voir public/LICENCES.txt). */
import * as React from "react"

import { clamp01, damp, reduced } from "./Board"

/** The checkout specimen's state machine: idle -> busy -> done, and a press on done resets it. */
export function payNext(s: "idle" | "busy" | "done"): "idle" | "busy" | "done" {
  return s === "idle" ? "busy" : s === "done" ? "idle" : "busy"
}


/* ---- le bouton de paiement qui répond en un geste ---- */
export function PaySpecimen() {
  const [s, setS] = React.useState("idle" as "idle" | "busy" | "done")
  React.useEffect(() => {
    if (s !== "busy") return
    const t = window.setTimeout(() => setS("done"), reduced() ? 0 : 1500)
    return () => window.clearTimeout(t)
  }, [s])
  return (
    <div className="sb-pay" data-state={s}>
      <div className="sb-receipt">
        <div className="sb-rline sb-meta">
          <span>Démonstration</span>
          <span>1 article</span>
        </div>
        <div className="sb-rline sb-total">
          <span>Total</span>
          <span>250 $</span>
        </div>
        <button type="button" className="sb-paybtn" onClick={() => setS(payNext(s))} aria-label={s === "done" ? "Payé. Appuyer pour recommencer la démonstration" : s === "busy" ? "Paiement en cours" : "Payer 250 $"}>
          <span className="sb-pay-l sb-pay-idle">Payer 250 $</span>
          <svg className="sb-pay-spin" viewBox="0 0 24 24" aria-hidden="true">
            <circle className="sb-spin-track" cx="12" cy="12" r="9" />
            <circle cx="12" cy="12" r="9" />
          </svg>
          <span className="sb-pay-l sb-pay-done">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path className="sb-tick" d="M5 12.5l4.2 4.2L19 7" />
            </svg>
            Payé
          </span>
        </button>
        <span className="sb-vh" role="status">
          {s === "done" ? "Paiement terminé" : s === "busy" ? "Paiement en cours" : ""}
        </span>
      </div>
    </div>
  )
}

/* ---- la courbe que l'on parcourt à la souris ou au clavier ---- */
/** Nombre de leçons par domaine dans Kernova : les quatorze plus fournis, du plus petit au plus grand. */
const DOMAINS: [string, number][] = [
  ["DevOps et CI/CD", 37],
  ["Backend et API", 37],
  ["SQL et bases de données", 40],
  ["Algorithmique et logique", 40],
  ["CSS et design web", 42],
  ["Linux", 45],
  ["TypeScript et frontend", 52],
  ["Python", 61],
  ["JavaScript", 62],
  ["Réseaux informatiques", 80],
  ["Cloud computing", 83],
  ["Intelligence artificielle", 87],
  ["Autres langages", 92],
  ["Cybersécurité", 106],
]
const SERIES = DOMAINS.map(([, lessons]) => lessons)
export function ChartSpecimen({ live }: { live: boolean }) {
  const [t, setT] = React.useState(SERIES.length - 1)
  const cur = React.useRef(0)
  const reach = React.useRef(0)
  const opened = React.useRef(false)
  const clipId = "sb-clip-" + React.useId().replace(/:/g, "")
  const [shown, setShown] = React.useState(0)
  React.useEffect(() => {
    if (!live) return
    if (reduced()) {
      cur.current = t
      reach.current = SERIES.length - 1
      setShown(t)
      return
    }
    let raf = 0
    // the first run waits for the panel to rise, then the dot draws the line behind it
    const first = !opened.current
    opened.current = true
    let last = performance.now() + (first ? 350 : 0)
    const tick = (now: number) => {
      if (now < last) {
        raf = requestAnimationFrame(tick)
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      cur.current = damp(cur.current, t, dt, first ? 0.42 : 0.22)
      if (Math.abs(cur.current - t) < 0.002) cur.current = t
      reach.current = Math.max(reach.current, cur.current)
      setShown(cur.current)
      if (cur.current !== t) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [t, live])
  const W = 400
  const Hh = 170
  const max = 116
  const min = 0
  const X = (i: number) => 14 + (i / (SERIES.length - 1)) * (W - 28)
  const Y = (v: number) => 14 + (1 - (v - min) / (max - min)) * (Hh - 28)
  const pts = SERIES.map((v, i) => [X(i), Y(v)])
  let d = "M" + pts[0][0] + " " + pts[0][1]
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    const mx = (x0 + x1) / 2
    d += " C" + mx + " " + y0 + " " + mx + " " + y1 + " " + x1 + " " + y1
  }
  const i0 = Math.floor(shown)
  const f = shown - i0
  const v = SERIES[i0] + (SERIES[Math.min(SERIES.length - 1, i0 + 1)] - SERIES[i0]) * f
  const idx = Math.round(t)
  const set = (clientX: number, el: HTMLElement) => {
    const b = el.getBoundingClientRect()
    const u = clamp01((clientX - b.left - (b.width * 14) / W) / (b.width * (1 - 28 / W)))
    setT(Math.round(u * (SERIES.length - 1)))
  }
  return (
    <div className="sb-chart">
      <div className="sb-readout sb-meta" aria-hidden="true">
        <span>{DOMAINS[idx][0]}</span>
        <span>{Math.round(v)} leçons</span>
      </div>
      <div
        className="sb-plot"
        role="slider"
        tabIndex={0}
        aria-label="Leçons par domaine dans Kernova"
        aria-valuemin={1}
        aria-valuemax={SERIES.length}
        aria-valuenow={idx + 1}
        aria-valuetext={DOMAINS[idx][0] + ", " + SERIES[idx] + " leçons"}
        onPointerMove={(e) => e.pointerType === "mouse" && set(e.clientX, e.currentTarget)}
        onPointerDown={(e) => set(e.clientX, e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") setT((x) => Math.max(0, x - 1))
          else if (e.key === "ArrowRight" || e.key === "ArrowUp") setT((x) => Math.min(SERIES.length - 1, x + 1))
          else if (e.key === "Home") setT(0)
          else if (e.key === "End") setT(SERIES.length - 1)
          else return
          e.preventDefault()
        }}
      >
        <svg viewBox={"0 0 " + W + " " + Hh} preserveAspectRatio="none" aria-hidden="true">
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} className="sb-grid" x1="14" x2={W - 14} y1={14 + g * (Hh - 28)} y2={14 + g * (Hh - 28)} />
          ))}
          <clipPath id={clipId}>
            <rect x="0" y="0" width={X(reach.current) + 1.5} height={Hh} />
          </clipPath>
          <g clipPath={"url(#" + clipId + ")"}>
            <path className="sb-area" d={d + " L" + X(SERIES.length - 1) + " " + (Hh - 14) + " L14 " + (Hh - 14) + " Z"} />
            <path className="sb-path" d={d} />
          </g>
          <line className="sb-scrub" x1={X(shown)} x2={X(shown)} y1="10" y2={Hh - 10} />
        </svg>
        <span className="sb-dot" style={{ left: (X(shown) / W) * 100 + "%", top: (Y(v) / Hh) * 100 + "%" }} />
      </div>
    </div>
  )
}
