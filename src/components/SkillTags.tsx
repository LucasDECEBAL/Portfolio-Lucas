/* D'après "Expandable Skill Tags" de Ravi Katiyar (21st.dev), réécrit sans dépendance et aux couleurs du site. */
import * as React from "react"

const EXIT_MS = 200

export function SkillTags({ label, skills, initialCount: limit = 7 }: { label: string; skills: string[]; initialCount?: number }) {
  const [state, setState] = React.useState<"closed" | "open" | "closing">("closed")
  const id = React.useId()
  // inutile de replier une ou deux compétences seulement
  const initialCount = skills.length - limit < 3 ? skills.length : limit
  const extra = skills.length - initialCount

  React.useEffect(() => {
    if (state !== "closing") return
    const t = window.setTimeout(() => setState("closed"), EXIT_MS)
    return () => window.clearTimeout(t)
  }, [state])

  const shown = state === "closed" ? skills.slice(0, initialCount) : skills
  return (
    <div className="pf-tags" data-state={state}>
      <ul id={id}>
        {shown.map((s, i) => (
          <li key={s} className={i < initialCount ? "pf-tag" : "pf-tag is-extra"} style={{ "--i": Math.max(0, i - initialCount) } as React.CSSProperties}>
            {s}
          </li>
        ))}
      </ul>
      {extra > 0 && (
        <button
          type="button"
          className="pf-more"
          aria-expanded={state === "open"}
          aria-controls={id}
          aria-label={(state === "open" ? "Voir moins : " : "Voir tout : ") + label}
          onClick={() => setState(state === "open" ? "closing" : "open")}
        >
          {state === "open" ? "Voir moins" : `Voir les ${extra} autres`}
        </button>
      )}
    </div>
  )
}
