import { useEffect, useRef } from 'react'
import { QUESTIONS, levelFor } from '../data'
import { btn, btn2, useStored } from '../helpers'
import { getPli } from '../pli'
import { Card, PageTitle, Palissade } from '../ui'

/** Réponse : index de l'option, ou -1 pour « Je ne sais pas ». */
type Answers = Record<string, number>

const HESITATION_MS = 20000

export default function Diagnostic() {
  const [answers, setAnswers] = useStored<Answers>('village-diag', {})
  const [index, setIndex] = useStored<number>('village-diag-index', 0)
  const done = index >= QUESTIONS.length
  const q = QUESTIONS[Math.min(index, QUESTIONS.length - 1)]
  const answered = answers[q.id] !== undefined
  const legendRef = useRef<HTMLLegendElement>(null)
  const fieldsetRef = useRef<HTMLFieldSetElement>(null)

  // Hésitation : 20 s sur une question sans réponse → Pli peut proposer une explication.
  useEffect(() => {
    if (done || answered) return
    const t = setTimeout(() => {
      getPli().emit('quiz:hesitate', {
        question: q.id,
        el: fieldsetRef.current ?? undefined, // Pli regarde la question et la corne avant de parler
        help: q.help,
        skip: () => setAnswers((a) => ({ ...a, [q.id]: -1 })),
      })
    }, HESITATION_MS)
    return () => clearTimeout(t)
  }, [done, answered, q, setAnswers])

  function go(n: number) {
    setIndex(n)
    requestAnimationFrame(() =>
      (n < QUESTIONS.length ? legendRef.current : document.getElementById('resultat'))?.focus(),
    )
  }

  if (done) {
    const score = QUESTIONS.reduce(
      (s, x) => s + (answers[x.id] >= 0 ? x.options[answers[x.id]].score : 0),
      0,
    )
    const level = levelFor(score)
    const todo = QUESTIONS.filter(
      (x) => !(answers[x.id] >= 0 && x.options[answers[x.id]].score === 2),
    )
    const unknown = QUESTIONS.filter((x) => answers[x.id] === -1).length
    return (
      <>
        <PageTitle>Diagnostic de votre village</PageTitle>
        <Card>
          <h2 id="resultat" tabIndex={-1} className="text-2xl font-bold outline-none">
            {level.name}
          </h2>
          <p className="mt-1 text-[#4A5548]">{level.text}</p>
          <Palissade filled={score} total={12} label="Points de résistance" />
          <p className="font-semibold">
            {score} points sur 12
            {unknown > 0 && ` · ${unknown} réponse${unknown > 1 ? 's' : ''} « Je ne sais pas »`}
          </p>
        </Card>
        {todo.length > 0 && (
          <Card className="mt-4">
            <h2 className="text-lg font-bold">
              Vos prochaines étapes, de la plus simple à la plus ambitieuse
            </h2>
            <ol className="mt-2 list-decimal space-y-2 ps-6">
              {todo.slice(0, 3).map((x) => (
                <li key={x.id}>
                  <span className="me-2 rounded bg-[#EEF4EC] px-2 py-0.5 text-sm font-semibold text-[#2F6B3A]">
                    {x.pillar}
                  </span>
                  {x.advice}
                </li>
              ))}
            </ol>
          </Card>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <a className={btn} href="#/parcours">
            Voir ma feuille de route
          </a>
          <button
            type="button"
            className={btn2}
            onClick={() => {
              setAnswers({})
              go(0)
            }}
          >
            Recommencer
          </button>
        </div>
      </>
    )
  }

  const options = [
    ...q.options.map((o, i) => ({ label: o.label, value: i })),
    { label: 'Je ne sais pas', value: -1 },
  ]

  return (
    <>
      <PageTitle lead="Six questions, sans bonne ou mauvaise note : juste pour savoir par où commencer.">
        Diagnostic de votre village
      </PageTitle>
      <Card>
        <p className="text-sm font-semibold text-[#4A5548]" aria-hidden="true">
          Question {index + 1} sur {QUESTIONS.length} · {q.pillar}
        </p>
        <div className="mt-2 h-2 rounded bg-[#E6DFCC]" aria-hidden="true">
          <div
            className="h-2 rounded bg-[#2F6B3A]"
            style={{ width: `${(index / QUESTIONS.length) * 100}%` }}
          />
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (answered) go(index + 1)
          }}
        >
          <fieldset ref={fieldsetRef} className="mt-4">
            <legend ref={legendRef} tabIndex={-1} className="text-xl font-bold outline-none">
              <span className="sr-only">
                Question {index + 1} sur {QUESTIONS.length}.{' '}
              </span>
              {q.text}
            </legend>
            <div className="mt-3 grid gap-2">
              {options.map((o) => (
                <label
                  key={o.value}
                  className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border-2 border-[#D8CFB9] bg-white px-4 py-2 has-checked:border-[#2F6B3A] has-checked:bg-[#EEF4EC]"
                >
                  <input
                    type="radio"
                    name="reponse"
                    value={o.value}
                    checked={answers[q.id] === o.value}
                    onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.value }))}
                    className="size-5 accent-[#2F6B3A]"
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-5 flex flex-wrap gap-3">
            {index > 0 && (
              <button type="button" className={btn2} onClick={() => go(index - 1)}>
                Précédent
              </button>
            )}
            <button
              id="quiz-next"
              type="submit"
              className={btn}
              aria-disabled={!answered}
              aria-describedby="quiz-next-hint"
            >
              {index === QUESTIONS.length - 1 ? 'Voir le résultat' : 'Suivant'}
            </button>
          </div>
          <p id="quiz-next-hint" className="mt-2 text-sm text-[#4A5548]">
            {answered ? '' : 'Choisissez une réponse pour continuer.'}
          </p>
        </form>
      </Card>
    </>
  )
}
