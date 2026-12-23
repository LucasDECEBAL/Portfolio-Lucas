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

/** Une carte sans `href` n'a pas de code public : elle n'est pas cliquable. */
export const CARDS: { title: string; kind: string; status: string; blurb: string; image: string; alt?: string; href?: string }[] = [
  {
    title: "Serveur Windows",
    kind: "Windows Server 2025 · PowerShell",
    status: "Projet scolaire",
    blurb: "Serveur installé et administré avec Active Directory, DNS, DHCP et WDS. Comptes créés par script, groupes de sécurité et unités d'organisation.",
    image: "serveur-windows.webp",
    alt: "Schéma du projet : Windows Server 2025 avec AD DS, DNS, DHCP, WDS et un script PowerShell",
  },
  {
    title: "WebShield",
    kind: "Python · Cybersécurité",
    status: "Projet personnel",
    blurb: "Scanner qui vérifie les en-têtes, les cookies et les redirections d'un site. Mes corrections ont fait passer Main Line Bounce de 20 à 68/100.",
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
    skills: ["Analyse de surface d'attaque", "Analyse de logs", "Veille CVE (CERT-FR)", "Nmap (en TP)", "Sécurisation des entrées", "Gestion des secrets", "Root Me : 8 défis résolus", "TryHackMe : 5 salles terminées", "Hygiène et bonnes pratiques"],
  },
  {
    title: "Systèmes",
    skills: ["Linux (Ubuntu, AlmaLinux)", "Windows Server 2025", "Active Directory (AD DS)", "WDS", "Windows 10/11", "Hyper-V", "VMware", "Supervision"],
  },
  {
    title: "Réseaux",
    skills: ["Cisco Packet Tracer (en TP)", "VLAN", "ACL", "NAT", "OSPF", "EIGRP", "DHCP", "DNS", "TCP/IP", "Modèle OSI", "SSH", "Routeur", "Switch", "RIPv2"],
  },
]

export const MORE_SKILLS = [
  { title: "Cloud", skills: ["AWS (notions)", "Azure (notions)"] },
  { title: "Scripts et automatisation", skills: ["Bash", "PowerShell", "Python", "n8n", "Make", "VBA"] },
  {
    title: "Développement web",
    skills: ["HTML / CSS", "JavaScript", "TypeScript", "PHP", "SQL", "Git / GitHub", "MongoDB", "WordPress", "Netlify", "Stripe", "Google Ads"],
  },
  { title: "Outils", skills: ["Notion", "Trello", "Microsoft Office", "SAP (découverte)"] },
  { title: "Langues", skills: ["Anglais intermédiaire, pratiqué avec un client américain", "Français, langue maternelle", "Italien débutant"] },
  { title: "Mobilité", skills: ["Permis de conduire", "Île-de-France"] },
]
