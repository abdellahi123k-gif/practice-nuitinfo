import { useEffect, useRef } from 'react'
import { ACTION_COUNT, PILLARS, ROADMAP, type Pillar } from '../data'
import { btn2, useStored } from '../helpers'
import { getPli } from '../pli'
import PliShowButton from '../PliShowButton'
import { Card, PageTitle, Palissade } from '../ui'

const HESITATION_MS = 25000

export default function Parcours() {
  const [done, setDone] = useStored<Record<string, boolean>>('village-parcours', {})
  const count = Object.values(done).filter(Boolean).length
  const countRef = useRef(count)
  useEffect(() => {
    countRef.current = count
  }, [count])

  // Page ouverte depuis 25 s sans aucune action cochée : Pli peut proposer l'action la plus simple.
  useEffect(() => {
    if (countRef.current > 0) return
    const t = setTimeout(() => {
      if (countRef.current > 0) return
      const easiest = PILLARS.flatMap((p) => ROADMAP[p]).find((a) => a.effort === 1)
      if (!easiest) return
      getPli().emit('parcours:hesitate', {
        label: easiest.label,
        el: document.getElementById(`action-${easiest.id}`)?.closest('label') ?? undefined,
        focus: () => document.getElementById(`action-${easiest.id}`)?.focus(),
      })
    }, HESITATION_MS)
    return () => clearTimeout(t)
  }, [])

  function toggle(pillar: Pillar, id: string, checked: boolean) {
    const next = { ...done, [id]: checked }
    setDone(next)
    if (checked && ROADMAP[pillar].every((a) => next[a.id]))
      getPli().emit('parcours:pillar', { pillar })
  }

  return (
    <>
      <PageTitle lead="Douze actions concrètes. Chaque action cochée ajoute un pieu à la palissade de votre village. Votre progression reste dans ce navigateur.">
        Feuille de route
      </PageTitle>
      <Card>
        <Palissade filled={count} total={ACTION_COUNT} label="Actions réalisées" />
        <p className="font-semibold" aria-live="polite">
          {count} action{count > 1 ? 's' : ''} sur {ACTION_COUNT}
        </p>
      </Card>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {PILLARS.map((p) => {
          const n = ROADMAP[p].filter((a) => done[a.id]).length
          return (
            <Card key={p}>
              <fieldset>
                <legend className="text-lg font-bold">
                  {p}{' '}
                  <span className="text-sm font-normal text-[#4A5548]">
                    ({n}/{ROADMAP[p].length})
                  </span>
                </legend>
                <ul className="mt-2 space-y-2">
                  {ROADMAP[p].map((a) => (
                    <li key={a.id}>
                      <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-[#F3EEE1]">
                        <input
                          id={`action-${a.id}`}
                          type="checkbox"
                          checked={!!done[a.id]}
                          onChange={(e) => toggle(p, a.id, e.target.checked)}
                          className="mt-1 size-5 shrink-0 accent-[#2F6B3A]"
                        />
                        <span>
                          {a.label}
                          <span className="block text-xs text-[#4A5548]">
                            Effort : {['', 'faible', 'moyen', 'important'][a.effort]}
                          </span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>
            </Card>
          )
        })}
      </div>
      <Card className="mt-4">
        <h2 className="text-lg font-bold">Voir avec Pli</h2>
        <p className="mt-1 text-[#4A5548]">
          Pli transforme sa page de papier en écran le temps de vous montrer, puis redevient papier.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <PliShowButton
            content={{
              type: 'video',
              src: '/videos/linux-3-etapes.webm',
              captions: '/videos/linux-3-etapes.fr.vtt',
              lang: 'fr',
              captionsLabel: 'Français',
              title: 'Tester Linux en 3 étapes',
              intro: 'Je deviens un écran pour vous montrer les trois étapes.',
            }}
          >
            Tester Linux : la vidéo (9 s)
          </PliShowButton>
          <PliShowButton
            content={{
              type: 'image',
              src: '/images/cle-usb-linux.svg',
              alt: 'Une clé USB Linux branchée sur un ordinateur portable, avec trois étapes : créer la clé, démarrer dessus, tout tester.',
              width: 640,
              height: 360,
              title: 'La clé USB, en un coup d’œil',
              caption: 'Rien n’est effacé sur l’ordinateur tant que vous n’installez pas.',
            }}
          >
            Le schéma de la clé USB
          </PliShowButton>
        </div>
      </Card>
      <div className="mt-5">
        <a className={btn2} href="#/contribuer">
          Partager votre expérience avec les autres écoles
        </a>
      </div>
    </>
  )
}
