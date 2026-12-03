// Branchement de Pli (mascotte-pli/pli.js) sur l'application de répétition.
// Une seule instance pour toute l'application, créée avant le premier rendu React.
import '../../mascotte-pli/pli.js'
import type { PliDetail, PliInstance, PliRule } from '../../mascotte-pli/pli.js'

/** État partagé que les règles consultent (rempli par les pages). */
export const app = {
  simHadError: false,
  contribMissing: (): string[] => [],
  contribFocusMissing: (): void => {},
}

export const routeFromLocation = (l: Location) => l.hash.replace(/^#\/?/, '') || 'accueil'

type Field = HTMLInputElement | HTMLTextAreaElement

function fieldLabel(d: PliDetail) {
  const el = d.el as Field | undefined
  return el?.labels?.[0]?.textContent?.replace(/\s+/g, ' ').trim() || 'Ce champ'
}
function fix(d: PliDetail) {
  const el = d.el as Field | undefined
  if (!el) return
  el.focus()
  el.select()
}
const corriger = { label: 'Corriger', run: (_c: unknown, d: PliDetail) => fix(d) }
/** « a », « a et b », « a, b et c » */
const frenchList = (xs: string[]) =>
  xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} et ${xs[xs.length - 1]}`

/* Les moments où l'utilisateur risque de bloquer, une règle par moment, plus l'aide à la demande. */
const rules: PliRule[] = [
  // Simulateur : nombres hors limites
  {
    id: 'sim-pcs',
    on: 'field:error',
    level: 'blocker',
    mood: 'concern',
    context: 'simulateur',
    when: (_c, d) => d.field === 'pcs',
    text: (_c, d) => {
      const v = d.validity
      if (v?.valueMissing)
        return 'Indiquez combien d’ordinateurs sont sous Windows 10. Une estimation suffit.'
      if (v?.rangeUnderflow) return 'Il faut au moins 1 ordinateur pour lancer la simulation.'
      if (v?.rangeOverflow)
        return 'Au-delà de 5 000 postes, simulez établissement par établissement.'
      return 'Indiquez un nombre entier en chiffres, par exemple 120.'
    },
    why: 'Le champ « Ordinateurs sous Windows 10 » a été refusé au calcul.',
    actions: [corriger],
  },
  {
    id: 'sim-range',
    on: 'field:error',
    level: 'blocker',
    mood: 'concern',
    context: 'simulateur',
    when: (_c, d) => d.field !== 'pcs',
    text: (_c, d) => {
      const el = d.el as HTMLInputElement
      return `« ${fieldLabel(d)} » attend un nombre entre ${el.min} et ${el.max}.`
    },
    why: (_c, d) => `Le champ « ${fieldLabel(d)} » a été refusé au calcul.`,
    actions: [corriger],
  },
  {
    id: 'sim-bravo',
    on: 'sim:done',
    level: 'praise',
    mood: 'happy',
    when: () => app.simHadError,
    text: 'Calcul fait. Ces chiffres peuvent aider à convaincre votre collectivité.',
  },

  // Diagnostic : hésitation sur une question, bouton « Suivant » inactif
  {
    id: 'quiz-hesitate',
    on: 'quiz:hesitate',
    level: 'hint',
    context: 'diagnostic',
    maxShows: 2,
    cooldown: 60000,
    text: (_c, d) => String(d.help),
    why: 'Vous êtes resté 20 secondes sur cette question sans répondre.',
    actions: [{ label: 'Répondre « Je ne sais pas »', run: (_c, d) => (d.skip as () => void)() }],
  },
  {
    id: 'quiz-next',
    on: 'user:rageclick',
    level: 'blocker',
    mood: 'concern',
    context: 'diagnostic',
    when: (_c, d) => d.el?.id === 'quiz-next' && !!d.disabled,
    text: 'Choisissez d’abord une réponse. « Je ne sais pas » est une réponse acceptée.',
    why: 'Vous avez cliqué plusieurs fois sur « Suivant », encore inactif.',
    actions: [
      {
        label: 'Aller aux réponses',
        run: () => document.querySelector<HTMLInputElement>('input[name="reponse"]')?.focus(),
      },
    ],
  },

  // Feuille de route : page ouverte, aucune action cochée
  {
    id: 'parcours-start',
    on: 'parcours:hesitate',
    level: 'hint',
    context: 'parcours',
    maxShows: 1,
    text: (_c, d) =>
      `Commencez petit : une seule action suffit cette semaine. Par exemple : « ${d.label} ».`,
    why: 'Vous êtes sur la feuille de route depuis un moment sans avoir coché d’action.',
    actions: [{ label: 'Montrer cette action', run: (_c, d) => (d.focus as () => void)() }],
  },
  {
    id: 'parcours-pilier',
    on: 'parcours:pillar',
    level: 'praise',
    mood: 'happy',
    text: (_c, d) => `Pilier « ${d.pillar} » complet : la palissade monte d’un cran.`,
  },

  // Contribuer : lien invalide, texte trop court, bouton grisé
  {
    id: 'contrib-lien',
    on: 'field:error',
    level: 'blocker',
    mood: 'concern',
    context: 'contribuer',
    when: (_c, d) => d.field === 'lien',
    text: 'Le lien doit être complet, avec https:// devant. Exemple : https://nird.forge.apps.education.fr',
    why: 'Le champ « Lien » n’a pas été reconnu comme une adresse web.',
    actions: [corriger],
  },
  {
    id: 'contrib-texte',
    on: 'field:error',
    level: 'blocker',
    mood: 'concern',
    context: 'contribuer',
    when: (_c, d) => d.field === 'titre' || d.field === 'message',
    text: (_c, d) => {
      const el = d.el as Field
      if (!el.value) return `« ${fieldLabel(d)} » est vide : quelques mots suffisent.`
      const n = el.minLength - el.value.length
      return `Encore ${n} caractère${n > 1 ? 's' : ''} : un peu plus de détails aidera les autres écoles.`
    },
    why: (_c, d) => `Le champ « ${fieldLabel(d)} » a été refusé à l’envoi.`,
    actions: [corriger],
  },
  {
    id: 'contrib-bouton',
    on: 'user:rageclick',
    level: 'blocker',
    mood: 'concern',
    context: 'contribuer',
    when: (_c, d) => d.el?.id === 'contrib-submit' && !!d.disabled,
    text: () => `Le bouton reste grisé : il manque ${frenchList(app.contribMissing())}.`,
    why: 'Vous avez cliqué plusieurs fois sur un bouton inactif.',
    actions: [{ label: 'Aller au champ manquant', run: () => app.contribFocusMissing() }],
  },

  // Aide à la demande (clic sur Pli)
  {
    id: 'ask-nird',
    on: 'ask',
    label: 'C’est quoi, NIRD ?',
    text: 'Numérique Inclusif, Responsable et Durable : une démarche née dans un lycée pour garder le matériel et choisir le libre.',
    present: {
      type: 'steps',
      label: 'Les trois piliers',
      title: 'NIRD en trois piliers',
      steps: [
        'Inclusif : personne n’est laissé de côté, ni les élèves, ni les familles, ni les personnels.',
        'Responsable : des logiciels libres et des données qui restent sous contrôle.',
        'Durable : on répare et on prolonge le matériel au lieu de le jeter.',
      ],
    },
  },
  {
    id: 'ask-w10',
    on: 'ask',
    context: 'simulateur',
    label: 'Pourquoi Windows 10 pose problème ?',
    text: 'Son support a pris fin le 14 octobre 2025 : plus de correctifs gratuits. Linux peut prolonger ces ordinateurs.',
  },
  // Vidéo : Pli tourne sur lui-même, devient une tablette, montre la vidéo, puis redevient Pli
  {
    id: 'ask-video-linux',
    on: 'ask',
    label: 'Comment tester Linux ? (vidéo, 9 s)',
    text: 'Je deviens un écran le temps de vous montrer les trois étapes. Rien n’est effacé sur l’ordinateur.',
    video: {
      src: '/videos/linux-3-etapes.webm',
      captions: '/videos/linux-3-etapes.fr.vtt',
      title: 'Tester Linux en 3 étapes',
      lang: 'fr',
      captionsLabel: 'Français',
    },
  },
  {
    id: 'ask-libre',
    on: 'ask',
    context: 'diagnostic',
    label: 'Un logiciel libre, c’est quoi ?',
    text: 'Un logiciel qu’on peut utiliser, étudier, modifier et partager. Exemples : LibreOffice, Firefox.',
  },
  {
    id: 'ask-contrib',
    on: 'ask',
    context: 'contribuer',
    label: 'Que devient ma contribution ?',
    text: 'Dans cette répétition, elle reste dans votre navigateur. Rien n’est envoyé.',
  },
  {
    id: 'ask-silence',
    on: 'ask',
    label: 'Comment vous faire taire ?',
    text: 'Cliquez sur « Chut » ou appuyez sur Échap. Les réglages permettent de ne jamais parler de moi-même.',
  },
]

/* Journal partagé (page « Défis ») */
export interface LogEntry {
  t: number
  type: string
  detail: string
}
const logListeners = new Set<(e: LogEntry) => void>()
export const logHistory: LogEntry[] = []

function describe(d: unknown): string {
  if (d == null) return ''
  if (typeof d !== 'object') return String(d)
  const o = d as Record<string, unknown>
  const head = String(o.rule ?? o.type ?? '')
  if (o.text) return `${head} — « ${String(o.text)} »`
  return o.detail ? `${head} (${String(o.detail)})` : head
}

function onEvent(type: string, d: unknown) {
  const entry = { t: Date.now(), type, detail: describe(d) }
  logHistory.unshift(entry)
  if (logHistory.length > 80) logHistory.pop()
  logListeners.forEach((fn) => fn(entry))
}

export function subscribeLog(fn: (e: LogEntry) => void) {
  logListeners.add(fn)
  return () => {
    logListeners.delete(fn)
  }
}

let instance: PliInstance | null = null

export function getPli(): PliInstance {
  if (!instance) {
    instance = window.Pli.create({
      lang: 'fr',
      rules,
      storageKey: 'village-pli',
      idleDelay: 12000,
      trackRoutes: true,
      routeContext: routeFromLocation,
      onEvent,
    })
    instance.setContext(routeFromLocation(location))
  }
  return instance
}
