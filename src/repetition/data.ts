// Contenu de la répétition générale : sujet national 2025, « Le Village Numérique Résistant ».
// Les faits cités sont volontairement simples et vérifiables ; les chiffres du simulateur sont des hypothèses modifiables.

export type Pillar = 'Inclusif' | 'Responsable' | 'Durable'

export interface Question {
  id: string
  pillar: Pillar
  text: string
  /** Aide affichée par Pli si l'utilisateur hésite (20 mots maximum). */
  help: string
  options: { label: string; score: 0 | 1 | 2 }[]
  /** Action conseillée si la réponse n'est pas la meilleure. */
  advice: string
}

export const QUESTIONS: Question[] = [
  {
    id: 'w10',
    pillar: 'Durable',
    text: 'Vos ordinateurs sous Windows 10 qui ne peuvent pas passer à Windows 11, vous en faites quoi ?',
    help: 'Windows 11 exige un matériel récent : beaucoup d’ordinateurs encore en bon état sont exclus.',
    options: [
      { label: 'On les remplace tous', score: 0 },
      { label: 'On en garde quelques-uns', score: 1 },
      { label: 'On les passe sous Linux', score: 2 },
    ],
    advice:
      'Testez Linux sur un ordinateur exclu de Windows 11, avec une clé USB, sans rien effacer.',
  },
  {
    id: 'donnees',
    pillar: 'Responsable',
    text: 'Où sont stockés les documents des élèves ?',
    help: 'Des données hébergées hors de l’Union européenne peuvent relever d’autres lois que le RGPD.',
    options: [
      { label: 'Sur le cloud d’une grande entreprise américaine', score: 0 },
      { label: 'Un peu partout : clés USB, e-mails…', score: 1 },
      { label: 'Sur un serveur de l’établissement ou de la collectivité', score: 2 },
    ],
    advice:
      'Listez les services où vont les données des élèves et cherchez une solution hébergée en Europe.',
  },
  {
    id: 'bureautique',
    pillar: 'Responsable',
    text: 'Quels logiciels de bureautique utilisez-vous ?',
    help: 'Un logiciel libre peut être utilisé, étudié, modifié et partagé librement. Exemple : LibreOffice.',
    options: [
      { label: 'Une suite payante avec abonnement', score: 0 },
      { label: 'Un mélange des deux', score: 1 },
      { label: 'Des logiciels libres (LibreOffice…)', score: 2 },
    ],
    advice: 'Installez LibreOffice et Firefox sur une salle et comparez avec les élèves.',
  },
  {
    id: 'panne',
    pillar: 'Inclusif',
    text: 'Quand un ordinateur tombe en panne, qui peut aider ?',
    help: 'Former quelques élèves au dépannage rend l’établissement plus autonome et valorise leurs compétences.',
    options: [
      { label: 'Seulement le prestataire extérieur', score: 0 },
      { label: 'Un enseignant référent', score: 1 },
      { label: 'Un club d’élèves formés', score: 2 },
    ],
    advice: 'Créez un club d’élèves dépanneurs encadré par un enseignant référent.',
  },
  {
    id: 'familles',
    pillar: 'Inclusif',
    text: 'Les familles sans ordinateur peuvent-elles en obtenir un ?',
    help: 'Un ordinateur reconditionné est un ancien appareil vérifié, réparé et remis en service.',
    options: [
      { label: 'Non', score: 0 },
      { label: 'Au cas par cas', score: 1 },
      { label: 'Oui : prêt ou don d’ordinateurs reconditionnés', score: 2 },
    ],
    advice: 'Proposez aux familles des ordinateurs reconditionnés par le club d’élèves.',
  },
  {
    id: 'fin-de-vie',
    pillar: 'Durable',
    text: 'Que deviennent les vieux ordinateurs ?',
    help: 'Fabriquer un ordinateur pèse plus lourd sur l’environnement que l’utiliser pendant des années.',
    options: [
      { label: 'Déchetterie', score: 0 },
      { label: 'Stockés au fond d’un placard', score: 1 },
      { label: 'Réparés, reconditionnés ou donnés', score: 2 },
    ],
    advice:
      'Faites l’inventaire du placard : chaque machine réparable est une machine qu’on n’achète pas.',
  },
]

export const LEVELS = [
  {
    min: 0,
    name: 'Hameau exposé',
    text: 'Le village dépend presque entièrement des géants du numérique.',
  },
  {
    min: 4,
    name: 'Village en chantier',
    text: 'Les premières palissades sont posées. Continuez sur votre lancée.',
  },
  { min: 7, name: 'Village fortifié', text: 'Votre établissement a déjà fait des choix forts.' },
  {
    min: 10,
    name: 'Village résistant',
    text: 'Vous pouvez inspirer les écoles voisines : partagez votre expérience.',
  },
]

export function levelFor(score: number) {
  return [...LEVELS].reverse().find((l) => score >= l.min) ?? LEVELS[0]
}

export interface Action {
  id: string
  label: string
  /** Effort estimé : sert à proposer l'action la plus simple. */
  effort: 1 | 2 | 3
}

export const ROADMAP: Record<Pillar, Action[]> = {
  Inclusif: [
    { id: 'referent', label: 'Nommer un référent numérique', effort: 1 },
    { id: 'club', label: 'Créer un club d’élèves dépanneurs', effort: 2 },
    { id: 'atelier', label: 'Organiser un atelier pour les familles', effort: 2 },
    { id: 'pret', label: 'Prêter des ordinateurs reconditionnés', effort: 3 },
  ],
  Responsable: [
    { id: 'inventaire', label: 'Faire l’inventaire des licences payantes', effort: 1 },
    { id: 'libreoffice', label: 'Installer LibreOffice et Firefox sur une salle', effort: 1 },
    { id: 'donnees', label: 'Expliquer aux élèves où vont leurs données', effort: 2 },
    { id: 'hebergement', label: 'Choisir un stockage hébergé en Europe', effort: 3 },
  ],
  Durable: [
    { id: 'recenser', label: 'Recenser les ordinateurs exclus de Windows 11', effort: 1 },
    { id: 'cle', label: 'Tester Linux sur une clé USB, sans rien effacer', effort: 1 },
    { id: 'reparer', label: 'Réparer avant de remplacer', effort: 2 },
    { id: 'salle', label: 'Passer une salle informatique sous Linux', effort: 3 },
  ],
}

export const PILLARS = Object.keys(ROADMAP) as Pillar[]
export const ACTION_COUNT = PILLARS.reduce((n, p) => n + ROADMAP[p].length, 0)

export interface Contribution {
  id: string
  kind: 'temoignage' | 'ressource' | 'question'
  title: string
  link?: string
  message: string
  author?: string
  example?: boolean
}

export const KIND_LABEL: Record<Contribution['kind'], string> = {
  temoignage: 'Témoignage',
  ressource: 'Ressource',
  question: 'Question',
}

export const SEED: Contribution[] = [
  {
    id: 'ex1',
    kind: 'ressource',
    title: 'Le site de la démarche NIRD',
    link: 'https://nird.forge.apps.education.fr/',
    message: 'Point de départ officiel pour comprendre la démarche et rejoindre la communauté.',
    author: 'Équipe',
    example: true,
  },
  {
    id: 'ex2',
    kind: 'question',
    title: 'Par quelle salle commencer ?',
    message:
      'Exemple fictif : nous avons 3 salles informatiques, laquelle passer sous Linux en premier ?',
    author: 'Exemple',
    example: true,
  },
]
