import { useEffect, useState } from 'react'
import type { PliStats } from '../../../mascotte-pli/pli.js'
import { btn2 } from '../helpers'
import { getPli, logHistory, subscribeLog, type LogEntry } from '../pli'
import { Card, PageTitle } from '../ui'

// Ce que demande le défi « Faire revenir une mascotte d'antan », et où le voir dans l'application.
const CHECKLIST = [
  [
    'Personnage original',
    'Pli, le coin corné de la page : ni trombone, ni animal, ni humain, sans genre.',
  ],
  [
    'Connaît le contexte',
    'Chaque écran a ses règles : simulateur, diagnostic, feuille de route, mur.',
  ],
  [
    'Aide pour de vrai',
    'Chaque conseil propose une action : corriger le champ, aller au champ manquant, reprendre.',
  ],
  [
    'Sait se taire',
    '« Chut » (15 min, session, toujours), Échap, trois niveaux de fréquence, budget de 3 messages.',
  ],
  ['Explique ses choix', '« Pourquoi je dis ça ? » montre le déclencheur réel.'],
  [
    'Un langage du papier',
    'Son regard désigne le champ concerné, il corne ce champ, baisse les yeux pendant que vous écrivez ; on soulève le coin pour l’ouvrir, on le rabat pour le faire taire.',
  ],
  [
    'Parle de moins en moins',
    'Une astuce commence par un regard muet : si vous vous en sortez seul, il ne dit rien. Après trois refus, il propose de passer en mode discret.',
  ],
  [
    'Garde votre place',
    'Comme une page cornée : au retour, il propose de revenir là où vous étiez.',
  ],
  [
    'Accessible',
    'Clavier (Alt+Maj+B), lecteur d’écran sans vol de focus, mouvement réduit, contraste.',
  ],
]

const STAT_LABELS: [keyof PliStats | string, string][] = [
  ['say:proactive', 'Conseils spontanés'],
  ['say:asked', 'Réponses à la demande'],
  ['queued', 'Gardés en attente (signal)'],
  ['action', 'Actions cliquées'],
  ['dismiss', 'Bulles fermées'],
  ['useless', '« Pas utile »'],
  ['resolved', 'Repliés car le problème était réglé'],
  ['why', '« Pourquoi ? » ouverts'],
  ['glance', 'Regards muets avant une astuce'],
  ['selfSolved', 'Résolus sans un mot (après un regard)'],
  ['gesture', 'Gestes (déplacer, soulever, appuyer)'],
  ['walk', 'Trajets jusqu’à un champ'],
  ['mute', '« Chut »'],
]

export default function Defis() {
  const [stats, setStats] = useState<PliStats>(() => getPli().stats())
  const [log, setLog] = useState<LogEntry[]>(() => [...logHistory])

  useEffect(
    () =>
      subscribeLog(() => {
        setLog([...logHistory])
        setStats(getPli().stats())
      }),
    [],
  )

  return (
    <>
      <PageTitle lead="Répétition générale sur le sujet national 2025, avec notre mascotte Pli. Cette page montre au jury ce que Pli fait et ce qu’il mesure.">
        Défis relevés
      </PageTitle>

      <Card>
        <h2 className="text-lg font-bold">Faire revenir une mascotte d’antan</h2>
        <ul className="mt-3 space-y-2">
          {CHECKLIST.map(([t, d]) => (
            <li key={t} className="flex gap-3">
              <span aria-hidden="true" className="font-bold text-[#2F6B3A]">
                ✓
              </span>
              <span>
                <strong>{t}.</strong> {d}
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mt-4">
        <h2 className="text-lg font-bold">Ce que Pli a mesuré dans ce navigateur</h2>
        <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {STAT_LABELS.map(([k, label]) => (
            <div key={k} className="rounded-xl bg-white p-3">
              <dt className="text-sm text-[#4A5548]">{label}</dt>
              <dd className="text-2xl font-bold">{stats[k] ?? 0}</dd>
            </div>
          ))}
          <div className="rounded-xl bg-white p-3">
            <dt className="text-sm text-[#4A5548]">Conseils suivis d’une action</dt>
            <dd className="text-2xl font-bold">{stats.actionRate} %</dd>
          </div>
        </dl>
        <p className="mt-3 text-sm text-[#4A5548]">
          Budget de cette session : {stats.spokenThisSession} message(s) spontané(s) sur{' '}
          {stats.budget} · mode « {stats.frequency} ».
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={btn2} onClick={() => getPli().open()}>
            Ouvrir Pli (Alt+Maj+B)
          </button>
          <button
            type="button"
            className={btn2}
            onClick={() => {
              getPli().resetStats()
              setStats(getPli().stats())
            }}
          >
            Remettre les compteurs à zéro
          </button>
        </div>
      </Card>

      <Card className="mt-4">
        <h2 className="text-lg font-bold">Coulisses : journal des décisions</h2>
        <ol aria-label="Journal de Pli" className="mt-3 max-h-80 overflow-auto font-mono text-sm">
          {log.length === 0 && (
            <li className="text-[#4A5548]">
              Rien pour l’instant. Naviguez dans l’application, faites des erreurs.
            </li>
          )}
          {log.map((e, i) => (
            <li key={`${e.t}-${i}`} className="border-b border-[#EFE8DA] py-1">
              <b className="text-[#2F6B3A]">{e.type}</b> {e.detail}
            </li>
          ))}
        </ol>
      </Card>
    </>
  )
}
