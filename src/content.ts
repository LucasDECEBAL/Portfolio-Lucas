const base = import.meta.env.BASE_URL

export const NAME = "Lucas Decebal-Danger"
export const EMAIL = "lucasdecebaldanger09@gmail.com"
export const CV = base + "CV_Lucas_Decebal-Danger.pdf"
export const GITHUB = "https://github.com/LucasDECEBAL"
export const LINKEDIN = "https://www.linkedin.com/in/lucas-decebal-danger/"
export const image = (file: string) => base + "assets/images/" + file

export const CARDS = [
  {
    title: "WebShield",
    kind: "Python · Cybersécurité",
    status: "En cours",
    blurb: "Scanner qui vérifie les en-têtes, les cookies et les redirections d'un site, puis produit un rapport lisible.",
    image: "webshield.webp",
    href: GITHUB + "/WebShield",
  },
  {
    title: "Veille IA automatisée",
    kind: "n8n · Make · OpenAI · Notion",
    status: "Automatisation",
    blurb: "Un workflow qui lit des flux RSS, trie les articles, les résume avec l'IA et les archive dans Notion.",
    image: "veille-ia.webp",
    href: GITHUB + "/veille-ia-automatique",
  },
  {
    title: "Gymshark Sync",
    kind: "Node.js · Express · Ollama",
    status: "Projet collectif",
    blurb: "Assistant IA interne qui tourne en local. J'ai surtout travaillé sur l'interface du chat.",
    image: "gymshark-workflows.webp",
    href: GITHUB + "/Projet-Gymshark---Sync",
  },
]

export const EXPERIENCE = [
  {
    name: "Main Line Bounce",
    work: "Développeur web, Pennsylvanie (États-Unis). Site de location créé en autonomie à partir d'une maquette : paiements Stripe, clés API et saisies protégées. Échanges avec le client en anglais.",
    date: "Juillet 2026",
  },
  {
    name: "Argano",
    work: "Stage de découverte de l'environnement SAP. Observation des usages d'un ERP et des outils informatiques dans un contexte professionnel.",
    date: "Juin 2026",
  },
]

export const EDUCATION = [
  {
    name: "Sup de Vinci, La Défense",
    work: "Bachelor informatique, 2e année. Systèmes, réseaux, environnements IT et cybersécurité.",
    date: "2025 – aujourd'hui",
  },
  {
    name: "Lycée Jean-Jacques Rousseau",
    work: "Baccalauréat général, Physique-Chimie et SVT.",
    date: "2022 – 2025",
  },
]

export const SKILLS = [
  {
    title: "Développement web",
    detail: "HTML, CSS, JavaScript, PHP, Python et SQL.",
    seen: "Main Line Bounce, Kernova",
  },
  {
    title: "Systèmes et réseaux",
    detail: "Linux, Windows Server, Cisco Packet Tracer et VMware.",
    seen: "Kernova",
  },
  {
    title: "Automatisation",
    detail: "n8n et Make, reliés à des services d'IA et à Notion.",
    seen: "Veille IA automatisée",
  },
  {
    title: "Cybersécurité",
    detail: "Des notions, mises en pratique sur la configuration de sécurité des sites web.",
    seen: "WebShield",
  },
]
