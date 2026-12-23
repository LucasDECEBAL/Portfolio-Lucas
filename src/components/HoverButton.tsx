/* D'après "Interactive Hover Button" de Magic UI (licence MIT, voir public/LICENCES.txt), aux couleurs du site. */
import * as React from "react"

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  tone?: "white" | "line" | "blue" | "ink"
  icon?: "right" | "down"
  children: string
}

export function HoverButton({ tone = "white", icon = "right", className = "", children, ...props }: Props) {
  return (
    <a className={`sb-cta pf-btn is-${tone} ${className}`} {...props}>
      <span className="pf-btn-dot" aria-hidden="true" />
      <span className="pf-btn-label">{children}</span>
      <span className="pf-btn-over" aria-hidden="true">
        {children}
        <svg viewBox="0 0 24 24">
          <path d={icon === "right" ? "M5 12h14M13 6l6 6-6 6" : "M12 5v14M6 13l6 6 6-6"} />
        </svg>
      </span>
    </a>
  )
}
