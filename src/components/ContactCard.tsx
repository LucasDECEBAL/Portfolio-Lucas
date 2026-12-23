/* D'après "Profile Card" de Ravi Katiyar (21st.dev), réécrit en paysage, sans photo et aux couleurs du site. */
import * as React from "react"
import { CV, EMAIL, GITHUB, LINKEDIN, NAME } from "../content"

const LINKS = [
  {
    label: "GitHub",
    href: GITHUB,
    icon: <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4M9 18c-4.51 2-5-2-7-2" />,
  },
  {
    label: "LinkedIn",
    href: LINKEDIN,
    icon: <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6ZM2 9h4v12H2ZM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z" />,
  },
  {
    label: "Mon CV",
    href: CV,
    icon: <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6M12 12v6M9 15.5l3 3 3-3" />,
  },
]

export function ContactCard() {
  const mail = "mailto:" + EMAIL
  return (
    <div className="pf-card" data-sb-reveal>
      <div className="pf-card-id">
        <p className="pf-card-name">{NAME}</p>
        <p className="pf-card-role">Futur alternant systèmes, réseaux et cybersécurité</p>
        <p className="pf-card-bio">
          Étudiant en 2e année à Sup de Vinci. Disponible à la rentrée 2027 en Île-de-France, ou dès le 10 mai 2027 pour un stage de 2 mois avant l'alternance.
        </p>
      </div>
      <div className="pf-card-act">
        <ul className="pf-social">
          {LINKS.map((l) => (
            <li key={l.label}>
              <a href={l.href} aria-label={l.label} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {l.icon}
                </svg>
                <span className="pf-tip" aria-hidden="true">
                  {l.label}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <a className="sb-cta pf-card-cta" href={mail}>
          Me contacter
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </a>
        <a className="pf-card-mail" href={mail}>
          {EMAIL}
        </a>
      </div>
      <div className="sb-row pf-card-row" data-sb-reveal aria-hidden="true">
        {Array.from({ length: 24 }, (_, i) => (
          <span className="sb-sw sb-sw-s" key={i} style={{ "--i": i } as React.CSSProperties}>
            <span className="sb-sw-knob" />
          </span>
        ))}
      </div>
    </div>
  )
}
