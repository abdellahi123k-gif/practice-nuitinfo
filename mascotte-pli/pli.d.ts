/* Types TypeScript de Pli (pli.js est un script global : il définit window.Pli). */

export type PliLevel = 'blocker' | 'hint' | 'praise'
export type PliMood = 'concern' | 'happy'
export type PliState = 'idle' | 'notice' | 'talk' | 'concern' | 'happy' | 'sleep' | 'welcome' | 'think' | 'ready' | 'display'
export type PliFrequency = 'chatty' | 'normal' | 'discreet' | 'silent'
export type PliMute = '15' | 'session' | 'forever'

export interface PliContext {
  context: string | null
  data: Record<string, unknown>
  lang: 'fr' | 'en' | 'ar'
  pli: PliInstance
}

/** Détail d'un événement : libre, avec les champs posés par les capteurs automatiques. */
export interface PliDetail {
  field?: string
  el?: HTMLElement & { validity?: ValidityState; value?: string }
  reason?: string
  validity?: ValidityState
  disabled?: boolean
  [key: string]: unknown
}

type Dyn<T> = T | ((ctx: PliContext, detail: PliDetail) => T)

export interface PliAction {
  label: Dyn<string>
  run?: (ctx: PliContext, detail: PliDetail) => void
  keepOpen?: boolean
}

/** Vidéo montrée par Pli : il tourne sur lui-même et devient une tablette (ou un téléphone en portrait). */
export interface PliVideo {
  src: string
  title?: string
  /** Sous-titres WebVTT (fortement conseillés). */
  captions?: string
  lang?: string
  captionsLabel?: string
  poster?: string
  orientation?: 'landscape' | 'portrait'
  /** Lecture automatique après la rotation (défaut : true ; la vidéo s'ouvre toujours sur demande). */
  autoplay?: boolean
}

/* Contenus montrés sur l'écran (la page de papier devenue écran). */
export interface PliContentBase {
  type: string
  title?: string
  /** Phrase écrite sur la page avant la transformation (si la page était fermée). */
  intro?: string
  /** Libellé du bouton ajouté à une règle qui a ce contenu. */
  label?: string
  maxWidth?: number
}
export interface PliVideoContent extends PliContentBase, Omit<PliVideo, 'title'> { type: 'video' }
export interface PliImageContent extends PliContentBase {
  type: 'image'
  src: string
  /** Obligatoire : décrit l'image pour les lecteurs d'écran. */
  alt: string
  width?: number
  height?: number
  caption?: string
}
export interface PliStepsContent extends PliContentBase { type: 'steps'; steps: string[] }
export interface PliTextContent extends PliContentBase { type: 'text'; text: string }
export type PliContent = PliVideoContent | PliImageContent | PliStepsContent | PliTextContent

/** Ce que renvoie un type de contenu enregistré avec Pli.registerContent. */
export interface PliContentView {
  el: HTMLElement
  aspect?: number
  maxWidth?: number
  focus?: HTMLElement
  media?: HTMLMediaElement
  onShow?: (kit: { motion: boolean; lang: string }) => void
  onHide?: () => void
  onDestroy?: () => void
}

export interface PliRule {
  id: string
  on: string
  level?: PliLevel
  mood?: PliMood
  context?: string
  priority?: number
  when?: (ctx: PliContext, detail: PliDetail) => boolean
  text: Dyn<string>
  why?: Dyn<string>
  label?: Dyn<string>
  actions?: PliAction[]
  /** Ajoute automatiquement un bouton « Voir la vidéo ». */
  video?: PliVideo
  /** Ajoute automatiquement un bouton qui transforme la page en écran pour ce contenu. */
  present?: PliContent
  maxShows?: number
  cooldown?: number
  maxDismiss?: number
}

export interface PliOptions {
  name?: string
  lang?: 'fr' | 'en' | 'ar'
  position?: 'end' | 'start'
  rules?: PliRule[]
  storageKey?: string
  typingPause?: number
  intro?: boolean
  autoSensors?: boolean
  idleDelay?: number
  shortcut?: boolean
  blink?: boolean
  /** Au repos, les yeux sautent en vague toutes les 2 s, 3 fois au plus, puis attendent une action (défaut true). */
  eyeWave?: boolean
  /** En veille (« deux yeux »), intervalle des sauts en vague, en ms (défaut [2000, 2000]). */
  sleepHopEvery?: [number, number]
  /** Sauts au plus par session en veille ; 0 = sans limite (défaut). */
  sleepHopMax?: number
  container?: HTMLElement
  trackRoutes?: boolean
  routeContext?: (location: Location) => string | null | undefined
  /** 'light' (défaut), 'dark' (« papier à la lampe ») ou 'auto' (suit le système). */
  theme?: 'light' | 'dark' | 'auto'
  /** Garde votre place et propose d'y revenir au retour (défaut : true). */
  bookmark?: boolean
  /** ms de regard muet avant une astuce qui vise un élément (défaut 3500 ; 0 = parler directement). */
  glance?: number
  /** Soulever le coin ouvre, le rabattre fait taire (défaut : true). */
  gestures?: boolean
  /** Durée (ms) de la transformation papier ↔ écran en cailloux de lumière (le retour prend 70 % de ce temps). Défaut : 3600. */
  morphMs?: number
  /** Au repos, Pli se poste au sol là où il ne cache aucun texte : chez lui si la place est libre, sinon la place libre
   *  la plus proche, sinon en petit, sinon reculé hors du bord (seule une bande de 24 px dépasse). Défaut : false. */
  avoidText?: boolean
  onEvent?: (type: string, detail: unknown) => void
}

export interface PliStats {
  [key: string]: unknown
  said: number
  actionRate: number
  rejectRate: number
  spokenThisSession: number
  budget: number
  frequency: PliFrequency
  retro: boolean
  mini: boolean
  /** Place choisie au repos (option avoidText) : mode '' (au sol), 'compact' ou 'peek' (reculé hors du bord). */
  place: { x: number; covered: number; mode: '' | 'compact' | 'peek' } | null
}

export interface PliInstance {
  emit(type: string, detail?: PliDetail): boolean
  say(text: string, opts?: Partial<PliRule> & { detail?: PliDetail }): void
  open(): void
  close(): void
  setContext(name: string, data?: Record<string, unknown>): void
  setState(state: PliState): void
  mute(how: PliMute): void
  unmute(): void
  isMuted(): boolean
  setFrequency(f: PliFrequency): void
  getFrequency(): PliFrequency
  /** « Mode d'antan » : à chaque nouvel écran (setContext), Pli propose son aide, comme les assistants d'autrefois. */
  setRetro(on: boolean): void
  isRetro(): boolean
  /** « Me faire tout petit » : Pli rétrécit et ne dit plus que les erreurs (le reste devient un signal). Gardé. */
  minimize(on?: boolean): void
  restore(): void
  isMinimized(): boolean
  setTheme(theme: 'light' | 'dark' | 'auto'): void
  /** L'application met ses animations en pause : Pli aussi (et reprend avec false). */
  pause(on?: boolean): void
  /** Option avoidText : revoit tout de suite sa place au repos. Renvoie true s'il bouge. */
  relocate(): boolean
  addRules(rules: PliRule[]): void
  forget(): void
  stats(): PliStats
  /** La page de papier devient un écran et montre le contenu. */
  present(content: PliContent): boolean
  /** L'écran redevient papier, puis la page se replie dans Pli. */
  dismiss(): void
  showVideo(src: string, opts?: Omit<PliVideo, 'src'>): boolean
  closeVideo(): void
  resetStats(): void
  destroy(): void
  readonly state: PliState
  readonly context: PliContext
}

export interface PliStatic {
  registerContent(type: string, render: (content: PliContentBase & Record<string, unknown>, kit: object) => PliContentView): void
  create(options?: PliOptions): PliInstance
  i18n: Record<string, Record<string, unknown>>
  svg: string
  css: string
  version: string
}

declare global {
  interface Window {
    Pli: PliStatic
  }
}
