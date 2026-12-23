/* Menu "liquid glass" : il flotte et déforme ce qui passe derrière, comme une lentille. */
import * as React from "react"
import { GlassBubble } from "./GlassBubble"

const LINKS = [
  { href: "#competences", label: "Compétences" },
  { href: "#projets", label: "Projets" },
  { href: "#experience", label: "Parcours" },
  { href: "#contact", label: "Contact" },
]

/** Carte de déformation : neutre au centre, forte sur les bords (rouge = horizontal, bleu = vertical). */
function lensMap(w: number, h: number) {
  const edge = Math.round(h * 0.16)
  const svg = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="r" x1="1" x2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="red"/></linearGradient><linearGradient id="b" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="blue"/></linearGradient></defs><rect width="${w}" height="${h}"/><rect width="${w}" height="${h}" rx="${h / 2}" fill="url(#r)"/><rect width="${w}" height="${h}" rx="${h / 2}" fill="url(#b)" style="mix-blend-mode:difference"/><rect x="${edge}" y="${edge}" width="${w - edge * 2}" height="${h - edge * 2}" rx="${h / 2 - edge}" fill="hsl(0 0% 50% / .94)" style="filter:blur(${Math.round(h * 0.12)}px)"/></svg>`
  return "data:image/svg+xml," + encodeURIComponent(svg)
}

/** Seuls les navigateurs Chromium (Chrome, Edge, Opera, Brave) savent déformer l'arrière-plan ; ailleurs, verre dépoli simple. */
const canBend = () => "userAgentData" in navigator

/** Lien de la section affichée, ou null tant qu'on est sur l'accueil. */
function useCurrentLink() {
  const [current, setCurrent] = React.useState<string | null>(null)
  React.useEffect(() => {
    const update = () => {
      const line = innerHeight * 0.45
      const passed = LINKS.filter((l) => (document.querySelector(l.href)?.getBoundingClientRect().top ?? Infinity) <= line)
      const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 4
      setCurrent((atEnd ? LINKS[LINKS.length - 1] : passed[passed.length - 1])?.href ?? null)
    }
    update()
    addEventListener("scroll", update, { passive: true })
    addEventListener("resize", update)
    return () => {
      removeEventListener("scroll", update)
      removeEventListener("resize", update)
    }
  }, [])
  return current
}

/** Vrai quand on descend dans la page ; un petit retour vers le haut suffit à faire revenir le menu. */
function useHiddenOnScroll() {
  const [hidden, setHidden] = React.useState(false)
  React.useEffect(() => {
    // Borné à la page : le rebond de Safari en bas d'écran ne compte pas comme une remontée.
    const position = () => Math.min(Math.max(0, scrollY), document.documentElement.scrollHeight - innerHeight)
    let last = position()
    const update = () => {
      const y = position()
      if (y < 80) setHidden(false)
      else if (Math.abs(y - last) < 6) return
      else setHidden(y > last)
      last = y
    }
    addEventListener("scroll", update, { passive: true })
    return () => removeEventListener("scroll", update)
  }, [])
  return hidden
}

export function GlassNav() {
  const ref = React.useRef<HTMLElement>(null)
  const id = React.useId().replace(/:/g, "")
  const current = useCurrentLink()
  const hidden = useHiddenOnScroll()
  const [hovered, setHovered] = React.useState<string | null>(null)
  const [target, setTarget] = React.useState<HTMLElement | null>(null)
  const [size, setSize] = React.useState({ w: 0, h: 0 })

  React.useEffect(() => {
    const el = ref.current
    if (!el || !canBend()) return
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  React.useEffect(() => {
    const href = hovered ?? current
    setTarget(href ? (ref.current?.querySelector<HTMLElement>(`a[href="${href}"]`) ?? null) : null)
  }, [hovered, current])

  const bend = size.w > 0
  return (
    <>
      <nav
        ref={ref}
        className="pf-glass"
        data-bend={bend || undefined}
        data-hidden={hidden || undefined}
        aria-label="Navigation principale"
        style={bend ? { backdropFilter: `url(#${id}) blur(3px) saturate(1.4)` } : undefined}
        onPointerLeave={() => setHovered(null)}
      >
        <GlassBubble target={target} />
        {LINKS.map((l) => (
          <a
            key={l.href}
            href={l.href}
            aria-current={l.href === current ? "location" : undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(l.href)}
          >
            {l.label}
          </a>
        ))}
      </nav>
      {bend && (
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <filter id={id} x="0" y="0" width={size.w} height={size.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={lensMap(size.w, size.h)} x="0" y="0" width={size.w} height={size.h} preserveAspectRatio="none" result="lens" />
            <feDisplacementMap in="SourceGraphic" in2="lens" scale={-70} xChannelSelector="R" yChannelSelector="B" />
          </filter>
        </svg>
      )}
    </>
  )
}
