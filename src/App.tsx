/* Assemblage des modèles Switchboard et Synapse de Kedhareswer Naidu, licence MIT (voir public/LICENCES.txt). */
import * as React from "react"
import Blueprint from "./components/Blueprint"
import { Board, clamp01, damp, reduced } from "./components/Board"
import { SkillTags } from "./components/SkillTags"
import { CARDS, CORE_SKILLS, CV, EDUCATION, EMAIL, EXPERIENCE, GITHUB, LINKEDIN, MORE_SKILLS, NAME, image } from "./content"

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

/** Chaque compétence se déplie et allume son interrupteur au défilement, avec amorti. */
function Skills() {
  const listRef = React.useRef<HTMLOListElement>(null)
  React.useEffect(() => {
    const rows = Array.from(listRef.current?.children ?? []) as HTMLElement[]
    const cur = rows.map(() => 0)
    const shown = rows.map(() => 0)
    const still = reduced()
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const vh = window.innerHeight
      rows.forEach((row, i) => {
        const { top } = row.getBoundingClientRect()
        if (top > vh * 1.5 && cur[i] === 0) return
        const target = clamp01((vh * 0.85 - top) / (vh * 0.35))
        let next = still ? target : damp(cur[i], target, dt, 0.45)
        if (Math.abs(next - target) < 0.002) next = target
        cur[i] = next
        if (Math.abs(next - shown[i]) > 0.0005 || (next === target && shown[i] !== target)) {
          shown[i] = next
          row.style.setProperty("--p", next.toFixed(4))
        }
      })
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

function Rows({ id, title, intro, rows }: { id: string; title: string; intro: string; rows: typeof EXPERIENCE }) {
  return (
    <section className="sy-sec sy-cols sy-line" id={id} aria-labelledby={id + "-h"}>
      <header className="sy-label" data-rv="">
        <h2 id={id + "-h"}>{title}</h2>
        <p>{intro}</p>
      </header>
      <ul className="sy-rows">
        {rows.map((r, i) => (
          <li key={r.name} className="sy-row" data-rv="" style={order(i)}>
            <span className="sy-rname">{r.name}</span>
            <span className="sy-rwork">{r.work}</span>
            <span className="sy-ryear">{r.date}</span>
          </li>
        ))}
      </ul>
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
      <div className={"sb-root" + (ready ? " is-ready" : "")}>
        <section ref={heroRef} className="sb-hero" style={{ minHeight: "min(100svh, 900px)" }} id="top">
          <Board hostRef={heroRef} word="LUCAS" armed={fontsOk} onReady={onReady} />
          <header className="sb-head">
            <a className="sb-logo sb-in" href="#top" data-quiet style={delay("0.1s")}>
              <span className="sb-mark" aria-hidden="true" />
              {NAME}
            </a>
            <nav className="sb-nav sb-in" aria-label="Navigation principale" data-quiet style={delay("0.2s")}>
              <a href="#projets">Projets</a>
              <a href="#competences">Compétences</a>
              <a href="#contact">Contact</a>
            </nav>
          </header>
          <div className="sb-copy">
            <h1 className="sb-h1" data-quiet>
              <span className="sb-vh">{NAME}. </span>
              <span className="sb-line sb-in" style={delay("1.15s")}>
                Je cherche une alternance
              </span>
              <span className="sb-line sb-in" style={delay("1.5s")}>
                pour la rentrée 2027.
              </span>
            </h1>
            <div className="sb-side" data-quiet>
              <p className="sb-lede sb-in" style={delay("1.3s")}>
                2e année d'informatique, en Île-de-France. 2 semaines en formation, 2 en entreprise. Stage possible dès le 10 mai 2027.
              </p>
              <div className="sb-actions sb-in" style={delay("1.5s")}>
                <a className="sb-cta" href={CV} download>
                  Télécharger le CV
                </a>
                <a className="sb-cta sb-cta-line" href={mail}>
                  M'écrire
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="sb-page sb-process" id="competences" aria-labelledby="competences-h">
          <header className="pf-skills-h" data-sb-reveal>
            <h2 className="sb-h2" id="competences-h">
              Ma spécialisation : systèmes, réseaux et cybersécurité
            </h2>
            <p className="sb-body">C'est le métier que je veux apprendre en alternance. Je m'entraîne sur Root Me, TryHackMe et Cisco Packet Tracer.</p>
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
                Plateforme pour apprendre l'informatique en pratiquant : 273 cours, un terminal Linux simulé et un simulateur réseau (adressage, routage, pare-feu, DNS), sans compte ni abonnement.
              </p>
              <p className="sb-meta sb-credit">HTML, CSS, JavaScript, 34 suites de tests</p>
              <div className="sb-actions">
                <a className="sb-cta sb-cta-blue" href="https://lucasdecebal.github.io/kernova/" {...external}>
                  Voir le site
                </a>
                <a className="sb-cta sb-cta-ink" href={GITHUB + "/kernova"} {...external}>
                  Code source
                </a>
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
                <a className="sb-cta sb-cta-blue" href="https://mainlinebounce.com/" {...external}>
                  Voir le site
                </a>
                <a className="sb-cta sb-cta-ink" href={GITHUB + "/mainlinebounce"} {...external}>
                  Code source
                </a>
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
            <p>Sécurité, automatisation et IA. Chaque carte ouvre le code source.</p>
          </header>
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
        </section>
        <div className="sy-sep">
          <Blueprint />
        </div>
        <Rows id="experience" title="Expérience" intro="Deux expériences en entreprise, en France et aux États-Unis." rows={EXPERIENCE} />
        <Rows id="formation" title="Formation" intro="En Bachelor, avant une 3e année en alternance." rows={EDUCATION} />
      </div>

      <div className="sb-root">
        <main className="sb-page">
          <section className="sb-contact" id="contact" aria-labelledby="contact-h">
            <h2 className="sb-h2" id="contact-h" data-sb-reveal>
              Une alternance à proposer ?
            </h2>
            <a className="sb-mail" href={mail} data-sb-reveal>
              {EMAIL}
            </a>
            <div className="sb-row" data-sb-reveal aria-hidden="true">
              {Array.from({ length: 24 }, (_, i) => (
                <span className="sb-sw sb-sw-s" key={i} style={order(i)}>
                  <span className="sb-sw-knob" />
                </span>
              ))}
            </div>
            <div className="sb-actions">
              <a className="sb-cta sb-cta-blue" href={CV} download>
                Télécharger le CV
              </a>
              <a className="sb-cta sb-cta-ink" href={LINKEDIN} {...external}>
                LinkedIn
              </a>
              <a className="sb-cta sb-cta-ink" href={GITHUB} {...external}>
                GitHub
              </a>
            </div>
          </section>
        </main>
        <footer className="sb-foot">
          <span className="sb-meta">© 2026 {NAME}</span>
          <nav className="sb-foot-nav sb-meta" aria-label="Pied de page">
            <a href="#projets">Projets</a>
            <a href="#apropos">À propos</a>
            <a href="#experience">Expérience</a>
            <a href="#formation">Formation</a>
            <a href={import.meta.env.BASE_URL + "LICENCES.txt"}>Licences</a>
            <a href="#top">Haut de page</a>
          </nav>
        </footer>
      </div>
    </>
  )
}
