import { useEffect, useState, type FormEvent } from 'react'
import { KIND_LABEL, SEED, type Contribution } from '../data'
import { btn, errText, hintText, input, useStored, validate } from '../helpers'
import { app } from '../pli'
import { Card, PageTitle } from '../ui'

export default function Contribuer() {
  const [items, setItems] = useStored<Contribution[]>('village-contributions', [])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [licence, setLicence] = useState(false)
  const [sent, setSent] = useState(false)

  const missing = [
    !title.trim() && { label: 'le titre', id: 'titre' },
    !message.trim() && { label: 'le message', id: 'message' },
    !licence && { label: 'l’accord sur la licence', id: 'licence' },
  ].filter((x): x is { label: string; id: string } => !!x)
  const disabled = missing.length > 0

  // Pli explique le bouton grisé avec l'état réel du formulaire.
  useEffect(() => {
    app.contribMissing = () => missing.map((m) => m.label)
    app.contribFocusMissing = () => {
      if (missing[0]) document.getElementById(missing[0].id)?.focus()
    }
  })

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (disabled) return
    const form = e.currentTarget
    const errs = validate(form)
    setErrors(errs)
    if (Object.keys(errs).length) {
      form.querySelector<HTMLElement>(':invalid')?.focus()
      return
    }
    const data = new FormData(form)
    const c: Contribution = {
      id: String(Date.now()),
      kind: data.get('type') as Contribution['kind'],
      title: title.trim(),
      link: String(data.get('lien') || '') || undefined,
      message: message.trim(),
      author: String(data.get('pseudo') || '').trim() || undefined,
    }
    setItems([c, ...items])
    form.reset()
    setTitle('')
    setMessage('')
    setLicence(false)
    setSent(true)
  }

  const all = [...items, ...SEED]

  return (
    <>
      <PageTitle lead="Un village résiste mieux à plusieurs. Partagez une astuce, une ressource ou une question avec les autres établissements.">
        Le mur du village
      </PageTitle>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card>
          <h2 className="text-lg font-bold">Contribuer</h2>
          <form noValidate onSubmit={onSubmit} onInput={() => setSent(false)} className="mt-3">
            <label htmlFor="type" className="block font-semibold">
              Type
            </label>
            <select id="type" name="type" className={`${input} mt-1`} defaultValue="temoignage">
              {Object.entries(KIND_LABEL).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>

            <label htmlFor="titre" className="mt-4 block font-semibold">
              Titre
            </label>
            <input
              id="titre"
              name="titre"
              required
              minLength={5}
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-invalid={errors.titre ? true : undefined}
              aria-describedby="titre-err"
              className={`${input} mt-1`}
            />
            <p id="titre-err" className={errText}>
              {errors.titre}
            </p>

            <label htmlFor="lien" className="mt-2 block font-semibold">
              Lien <span className="font-normal text-[#4A5548]">(facultatif)</span>
            </label>
            <input
              id="lien"
              name="lien"
              type="url"
              pattern="https?://.+"
              inputMode="url"
              placeholder="https://"
              aria-invalid={errors.lien ? true : undefined}
              aria-describedby="lien-err"
              className={`${input} mt-1`}
            />
            <p id="lien-err" className={errText}>
              {errors.lien}
            </p>

            <label htmlFor="message" className="mt-2 block font-semibold">
              Message
            </label>
            <textarea
              id="message"
              name="message"
              required
              minLength={20}
              maxLength={600}
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              aria-invalid={errors.message ? true : undefined}
              aria-describedby="message-hint message-err"
              className={`${input} mt-1`}
            />
            <p id="message-hint" className={hintText}>
              20 caractères minimum. {message.length}/600
            </p>
            <p id="message-err" className={errText}>
              {errors.message}
            </p>

            <label htmlFor="pseudo" className="mt-2 block font-semibold">
              Pseudonyme{' '}
              <span className="font-normal text-[#4A5548]">(facultatif, pas de nom complet)</span>
            </label>
            <input
              id="pseudo"
              name="pseudo"
              maxLength={40}
              autoComplete="off"
              className={`${input} mt-1`}
            />

            <label className="mt-4 flex cursor-pointer items-start gap-3">
              <input
                id="licence"
                name="licence"
                type="checkbox"
                checked={licence}
                onChange={(e) => setLicence(e.target.checked)}
                className="mt-1 size-5 shrink-0 accent-[#2F6B3A]"
              />
              <span>
                J’accepte que ma contribution soit partagée sous licence libre CC BY-SA 4.0.
              </span>
            </label>

            <div className="mt-5">
              <button
                id="contrib-submit"
                type="submit"
                className={btn}
                aria-disabled={disabled}
                aria-describedby="contrib-why"
              >
                Publier sur le mur
              </button>
              <p id="contrib-why" className={hintText}>
                {disabled
                  ? `Il manque : ${missing.map((m) => m.label).join(', ')}.`
                  : 'Prêt à publier.'}
              </p>
              <p role="status" className="mt-2 font-semibold text-[#2F6B3A]">
                {sent ? 'Merci ! Votre contribution est sur le mur.' : ''}
              </p>
            </div>
          </form>
        </Card>

        <section aria-labelledby="mur">
          <h2 id="mur" className="text-lg font-bold">
            Sur le mur ({all.length})
          </h2>
          <ul className="mt-3 space-y-3">
            {all.map((c) => (
              <li key={c.id} className="rounded-2xl border border-[#D8CFB9] bg-white p-4">
                <p className="text-sm font-semibold text-[#2F6B3A]">
                  {KIND_LABEL[c.kind]}
                  {c.example && ' · exemple'}
                </p>
                <h3 className="font-bold">{c.title}</h3>
                <p className="mt-1 whitespace-pre-line text-[#33402F]">{c.message}</p>
                {c.link && /^https?:\/\//.test(c.link) && (
                  <a
                    className="mt-1 inline-block break-all text-[#2F6B3A] underline"
                    href={c.link}
                    rel="noopener noreferrer nofollow"
                    target="_blank"
                  >
                    {c.link}
                  </a>
                )}
                {c.author && <p className="mt-1 text-sm text-[#4A5548]">— {c.author}</p>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
