const base = import.meta.env.BASE_URL

export const NAME = "Lucas Decebal-Danger"
export const EMAIL = "lucasdecebaldanger09@gmail.com"
export const CV = base + "CV_Lucas_Decebal-Danger.pdf"
export const GITHUB = "https://github.com/LucasDECEBAL"
export const LINKEDIN = "https://www.linkedin.com/in/lucas-decebal-danger/"
export const image = (file: string) => base + "assets/images/" + file

/** Ce qu'un recruteur doit savoir dès le premier écran. */
export const LOOKING_FOR = [
  { label: "Quand", value: "Rentrée 2027,\npour ma 3e année" },
  { label: "Rythme", value: "2 sem. en entreprise,\n1 sem. en cours" },
  { label: "Où", value: "Île-de-France" },
  { label: "Stage avant", value: "2 mois,\ndès le 10 mai 2027" },
]

export const CARDS = [
  {
    title: "WebShield",
    kind: "Python · Cybersécurité",
    status: "Projet personnel",
    blurb: "Scanner qui vérifie les en-têtes, les cookies et les redirections d'un site, puis produit un rapport lisible.",
    image: "webshield.webp",
    href: GITHUB + "/WebShield",
  },
  {
    title: "CVE Watch",
    kind: "Python · GitHub Actions",
    status: "Projet personnel",
    blurb: "Veille qui récupère les avis de sécurité du CERT-FR (ANSSI), garde les produits surveillés et envoie une synthèse sur Discord.",
    image: "cve-watch.webp",
    href: GITHUB + "/cve-watch",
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

/** Projets sans capture, affichés en ligne au-dessus des cartes. */
export const TEXT_PROJECTS = [
  {
    name: "Serveur Windows",
    work: "Installation et administration de Windows Server 2025 : Active Directory (AD DS), DNS, DHCP et Windows Deployment Services. Comptes créés par script PowerShell, groupes de sécurité et unités d'organisation.",
    date: "Projet scolaire, 2026",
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
    name: "Sup de Vinci, La\u00a0Défense",
    work: "Bachelor informatique, 2e année. Systèmes, réseaux, environnements IT et cybersécurité.",
    date: "2025 – aujourd'hui",
  },
  {
    name: "Lycée Jean\u2011Jacques Rousseau",
    work: "Baccalauréat général, Physique-Chimie et SVT.",
    date: "2022 – 2025",
  },
]

/** Spécialisation visée : affichée en premier et en grand. */
export const CORE_SKILLS = [
  {
    title: "Cybersécurité",
    skills: ["Analyse de surface d'attaque", "Analyse de logs", "Veille CVE (CERT-FR)", "Nmap", "Sécurisation des entrées", "Gestion des secrets", "Root Me", "TryHackMe", "Hygiène et bonnes pratiques"],
  },
  {
    title: "Systèmes",
    skills: ["Linux (Ubuntu, AlmaLinux)", "Windows Server 2025", "Active Directory (AD DS)", "WDS", "Windows 10/11", "Hyper-V", "VMware", "Supervision"],
  },
  {
    title: "Réseaux",
    skills: ["Cisco Packet Tracer", "VLAN", "ACL", "NAT", "OSPF", "EIGRP", "DHCP", "DNS", "TCP/IP", "Modèle OSI", "SSH", "Routeur", "Switch", "RIPv2"],
  },
]

export const MORE_SKILLS = [
  { title: "Cloud", skills: ["AWS", "Azure"] },
  { title: "Scripts et automatisation", skills: ["Bash", "PowerShell", "Python", "n8n", "Make", "VBA"] },
  {
    title: "Développement web",
    skills: ["HTML / CSS", "JavaScript", "TypeScript", "PHP", "SQL", "Git / GitHub", "MongoDB", "WordPress", "Netlify", "Stripe", "Google Ads"],
  },
  { title: "Outils", skills: ["Notion", "Trello", "Microsoft Office", "SAP (découverte)"] },
  { title: "Langues", skills: ["Anglais intermédiaire, pratiqué avec un client américain", "Français, langue maternelle", "Italien débutant"] },
  { title: "Mobilité", skills: ["Permis de conduire", "Île-de-France"] },
]
