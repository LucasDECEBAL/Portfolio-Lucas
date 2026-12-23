/* Assemblage des modèles Switchboard et Synapse de Kedhareswer Naidu, licence MIT (voir public/LICENCES.txt). */
import * as React from "react"
import Blueprint from "./components/Blueprint"
import { Board, clamp01, easeInOut, reduced } from "./components/Board"
import { ContactCard } from "./components/ContactCard"
import { GlassNav } from "./components/GlassNav"
import { HoverButton } from "./components/HoverButton"
import { SkillTags } from "./components/SkillTags"
import { CARDS, CORE_SKILLS, CV, EDUCATION, EMAIL, EXPERIENCE, GITHUB, LOOKING_FOR, MORE_SKILLS, NAME, TEXT_PROJECTS, image } from "./content"

const delay = (d: string) => ({ "--d": d }) as React.CSSProperties
const order = (i: number) => ({ "--i": i }) as React.CSSProperties
const external = { target: "_blank", rel: "noopener noreferrer" }

/** Le panneau attend les polices (1,6 s au plus) pour ne se dessiner qu'une fois, autour du vrai texte. */
function useFonts() {
  const [ok, setOk] = React.useState(false)
  React.useEffect(() => {
    const done = () => setOk(true)
    const t = window.setTimeout(done, 1600)
    Promise.all(['600 40px "Funnel Display"', '400 17px "Funnel Sans"', '400 13px "Martian Mono"'].map((f) => document.fonts.load(f))).then(done, done)
    return () => window.clearTimeout(t)
  }, [])
  return ok
}

/** Les blocs apparaissent quand ils arrivent à l'écran. */
function useReveal() {
  React.useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue
          target.classList.add("is-in")
          target.setAttribute("data-in", "")
          io.unobserve(target)
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    )
    document.querySelectorAll("[data-sb-reveal],[data-rv]").forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

/** Durée d'ouverture d'une ligne et décalage entre deux lignes qui arrivent ensemble (ms). */
const OPEN_MS = 1000
const STAGGER_MS = 140

/** Chaque compétence s'ouvre et allume son interrupteur quand elle arrive à l'écran, puis reste ouverte. */
function Skills() {
  const listRef = React.useRef<HTMLOListElement>(null)
  React.useEffect(() => {
    const rows = Array.from(listRef.current?.children ?? []) as HTMLElement[]
    if (reduced()) {
      rows.forEach((row) => row.style.setProperty("--p", "1"))
      return
    }
    const start = rows.map(() => -1)
    const shown = rows.map(() => 0)
    let lastStart = 0
    let raf = 0
    const tick = (now: number) => {
      const vh = window.innerHeight
      rows.forEach((row, i) => {
        if (shown[i] === 1) return
        const { top } = row.getBoundingClientRect()
        if (start[i] < 0) {
          if (top > vh * 0.86) return
          start[i] = lastStart = Math.max(now, lastStart + STAGGER_MS)
        }
        const timed = easeInOut(clamp01((now - start[i]) / OPEN_MS))
        // en descente rapide, la ligne est forcément ouverte avant d'atteindre le haut de l'écran
        const forced = clamp01((vh * 0.5 - top) / (vh * 0.3))
        const p = Math.max(shown[i], timed, forced)
        if (p === shown[i]) return
        shown[i] = p
        row.style.setProperty("--p", p.toFixed(4))
      })
      if (shown.some((p) => p < 1)) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <ol className="sb-steps" ref={listRef}>
      {CORE_SKILLS.map((s) => (
        <li className="sb-step" key={s.title}>
          <span className="sb-sw" aria-hidden="true">
            <span className="sb-sw-knob" />
          </span>
          <h3 className="sb-step-t">{s.title}</h3>
          <div className="sb-step-d">
            <SkillTags label={s.title} skills={s.skills} />
          </div>
        </li>
      ))}
    </ol>
  )
}

function RowList({ rows }: { rows: typeof EXPERIENCE }) {
  return (
    <ul className="sy-rows">
      {rows.map((r, i) => (
        <li key={r.name} className="sy-row" data-rv="" style={order(i)}>
          <span className="sy-rname">{r.name}</span>
          <span className="sy-rwork">{r.work}</span>
          <span className="sy-ryear">{r.date}</span>
        </li>
      ))}
    </ul>
  )
}

function Rows({ id, title, intro, rows }: { id: string; title: string; intro: string; rows: typeof EXPERIENCE }) {
  return (
    <section className="sy-sec sy-cols sy-line" id={id} aria-labelledby={id + "-h"}>
      <header className="sy-label" data-rv="">
        <h2 id={id + "-h"}>{title}</h2>
        <p>{intro}</p>
      </header>
      <RowList rows={rows} />
    </section>
  )
}

export default function App() {
  const heroRef = React.useRef<HTMLElement>(null)
  const fontsOk = useFonts()
  const [ready, setReady] = React.useState(false)
  useReveal()
  const onReady = React.useCallback(() => setReady(true), [])
  const mail = "mailto:" + EMAIL

  return (
    <>
      <GlassNav />
      <div className={"sb-root" + (ready ? " is-ready" : "")}>
        <section ref={heroRef} className="sb-hero" style={{ minHeight: "min(100svh, 900px)" }} id="top">
          <Board hostRef={heroRef} word="LUCAS" armed={fontsOk} onReady={onReady} />
          <header className="sb-head">
            <a className="sb-logo sb-in" href="#top" data-quiet style={delay("0.1s")}>
              <span className="sb-mark" aria-hidden="true" />
              {NAME}
            </a>
          </header>
          <h1 className="pf-h1" data-quiet>
            <span className="sb-vh">{NAME}. </span>
            <span className="sb-line">Je cherche une alternance</span>{" "}
            <span className="sb-line">en systèmes, réseaux et cybersécurité.</span>
          </h1>
          <div className="pf-brief" data-quiet>
            <dl className="pf-facts">
              {LOOKING_FOR.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="sb-actions">
              <HoverButton icon="down" href={CV} download>
                Télécharger le CV
              </HoverButton>
              <HoverButton tone="line" href={mail}>
                M'écrire
              </HoverButton>
            </div>
          </div>
        </section>

        <section className="sb-page sb-process" id="competences" aria-labelledby="competences-h">
          <header className="pf-skills-h" data-sb-reveal>
            <h2 className="sb-h2" id="competences-h">
              Ma spécialisation : systèmes, réseaux et cybersécurité
            </h2>
            <p className="sb-body">C'est le domaine où je veux progresser en alternance. Je m'entraîne sur Root Me, TryHackMe et Cisco Packet Tracer.</p>
          </header>
          <Skills />
          <div className="pf-more-skills" data-sb-reveal>
            {MORE_SKILLS.map((g) => (
              <div key={g.title}>
                <h3 className="pf-group-t">{g.title}</h3>
                <SkillTags label={g.title} skills={g.skills} initialCount={6} />
              </div>
            ))}
          </div>
        </section>

        <section className="sb-page sb-work" id="projets" aria-labelledby="projets-h">
          <h2 className="sb-h2 sb-work-h" id="projets-h" data-sb-reveal>
            Projets
          </h2>
          <article className="sb-project" data-sb-reveal>
            <div className="sb-ptext">
              <h3 className="sb-h2">Kernova</h3>
              <p className="sb-body">
                Plateforme que j'ai créée seul pour apprendre l'informatique en pratiquant : 273 cours, un terminal Linux simulé et un simulateur réseau (adressage, routage, pare-feu, DNS). Sans compte ni abonnement, et vérifiée par 34 suites de tests.
              </p>
              <p className="sb-meta sb-credit">HTML, CSS, JavaScript</p>
              <div className="sb-actions">
                <HoverButton tone="blue" href="https://lucasdecebal.github.io/kernova/" {...external}>
                  Voir le site
                </HoverButton>
                <HoverButton tone="ink" href={GITHUB + "/kernova"} {...external}>
                  Code source
                </HoverButton>
              </div>
            </div>
            <div className="sb-spec">
              <span className="sb-shot">
                <img src={image("kernova.webp")} alt="Accueil de Kernova, avec une leçon dans un terminal" width={1440} height={900} loading="lazy" />
              </span>
            </div>
          </article>
          <article className="sb-project is-flip" data-sb-reveal>
            <div className="sb-ptext">
              <h3 className="sb-h2">Main Line Bounce</h3>
              <p className="sb-body">
                Site e-commerce en ligne, créé pour une entreprise américaine de location de châteaux gonflables. Panier, paiement Stripe, clés API protégées et référencement.
              </p>
              <p className="sb-meta sb-credit">HTML, CSS, JavaScript, Stripe, Netlify</p>
              <div className="sb-actions">
                <HoverButton tone="blue" href="https://mainlinebounce.com/" {...external}>
                  Voir le site
                </HoverButton>
                <HoverButton tone="ink" href={GITHUB + "/mainlinebounce"} {...external}>
                  Code source
                </HoverButton>
              </div>
            </div>
            <div className="sb-spec">
              <span className="sb-shot">
                <img src={image("mainlinebounce.webp")} alt="Page d'accueil du site Main Line Bounce" width={1400} height={637} />
              </span>
            </div>
          </article>
        </section>
      </div>

      <div className="sy-root sy-js sy-block">
        <section className="sy-sec sy-cols" aria-labelledby="autres-h">
          <header className="sy-label" data-rv="">
            <h2 id="autres-h">Autres projets</h2>
            <p>Systèmes, sécurité, automatisation et IA. Chaque carte ouvre le code source.</p>
          </header>
          <div className="pf-others">
            <RowList rows={TEXT_PROJECTS} />
            <div className="sy-cards">
              {CARDS.map((p, i) => (
                <a key={p.title} className="sy-card" href={p.href} {...external} data-rv="" style={order(i)}>
                  <span className="sy-cimg">
                    <img src={image(p.image)} alt={"Capture de " + p.title} width={740} height={484} loading="lazy" draggable={false} />
                    <b className="sy-tag" aria-hidden="true">
                      {p.image}
                    </b>
                  </span>
                  <span className="sy-cmeta">{p.status}</span>
                  <span className="sy-ctitle">{p.title}</span>
                  <span className="sy-ckind">{p.kind}</span>
                  <span className="sy-cblurb">{p.blurb}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
        <Rows id="experience" title="Expérience" intro="Un site livré à un client américain et un stage de découverte." rows={EXPERIENCE} />
        <Rows id="formation" title="Formation" intro="En Bachelor, avant une 3e année en alternance." rows={EDUCATION} />
        <div className="sy-sep">
          <Blueprint />
        </div>
      </div>

      <div className="sb-root">
        <main className="sb-page">
          <section className="sb-contact" id="contact" aria-labelledby="contact-h">
            <h2 className="sb-h2" id="contact-h" data-sb-reveal>
              Une alternance à me proposer ?
            </h2>
            <ContactCard />
          </section>
        </main>
        <footer className="sb-foot">
          <span className="sb-meta">© 2026 {NAME}</span>
          <nav className="sb-foot-nav sb-meta" aria-label="Pied de page">
            <a href="#competences">Compétences</a>
            <a href="#projets">Projets</a>
            <a href="#experience">Expérience</a>
            <a href="#formation">Formation</a>
            <a href="#apropos">À propos</a>
            <a href="#top">Haut de page</a>
          </nav>
        </footer>
      </div>
    </>
  )
}
