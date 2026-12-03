import { useState, type FormEvent } from 'react'
import { btn, errText, hintText, input, validate } from '../helpers'
import { app, getPli } from '../pli'
import { Card, PageTitle } from '../ui'

interface FieldDef {
  name: string
  label: string
  unit: string
  min: number
  max: number
  value: number | ''
  hint?: string
}

const FIELDS: FieldDef[] = [
  {
    name: 'pcs',
    label: 'Ordinateurs sous Windows 10',
    unit: 'postes',
    min: 1,
    max: 5000,
    value: '',
    hint: 'Une estimation suffit.',
  },
  { name: 'ok', label: 'Part encore en bon état', unit: '%', min: 0, max: 100, value: 70 },
  {
    name: 'prix',
    label: 'Prix d’un ordinateur neuf',
    unit: '€',
    min: 100,
    max: 3000,
    value: 600,
    hint: 'Hypothèse modifiable.',
  },
  {
    name: 'linux',
    label: 'Coût du passage à Linux par poste',
    unit: '€',
    min: 0,
    max: 300,
    value: 20,
    hint: 'Temps de technicien, clé USB… Hypothèse modifiable.',
  },
  {
    name: 'co2',
    label: 'Émissions de fabrication d’un ordinateur neuf',
    unit: 'kg CO₂e',
    min: 50,
    max: 1000,
    value: 250,
    hint: 'Ordre de grandeur, à ajuster selon le modèle.',
  },
]

interface Result {
  saved: number
  euros: number
  tonnes: number
}

const fmt = new Intl.NumberFormat('fr-FR')

export default function Simulateur() {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [result, setResult] = useState<Result | null>(null)

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const errs = validate(form) // déclenche les événements « invalid » : Pli les entend
    setErrors(errs)
    if (Object.keys(errs).length) {
      app.simHadError = true
      setResult(null)
      form.querySelector<HTMLInputElement>(':invalid')?.focus()
      return
    }
    const n = (k: string) => Number((form.elements.namedItem(k) as HTMLInputElement).value)
    const saved = Math.round((n('pcs') * n('ok')) / 100)
    setResult({
      saved,
      euros: saved * Math.max(0, n('prix') - n('linux')),
      tonnes: (saved * n('co2')) / 1000,
    })
    getPli().emit('sim:done', { saved })
    app.simHadError = false
  }

  return (
    <>
      <PageTitle lead="Et si, au lieu de remplacer les ordinateurs exclus de Windows 11, on les passait sous Linux ? Changez les hypothèses : le calcul est fait dans votre navigateur.">
        Simulateur : sauver les vieux ordinateurs
      </PageTitle>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card>
          <form
            noValidate
            onSubmit={onSubmit}
            onInput={(e) => {
              // L'erreur affichée disparaît dès que le champ redevient valide.
              const t = e.target as HTMLInputElement
              if (errors[t.name] && t.validity.valid) {
                const next = { ...errors }
                delete next[t.name]
                setErrors(next)
              }
            }}
          >
            {FIELDS.map((f) => (
              <div key={f.name} className="mb-4">
                <label htmlFor={f.name} className="block font-semibold">
                  {f.label} <span className="font-normal text-[#4A5548]">({f.unit})</span>
                </label>
                <input
                  id={f.name}
                  name={f.name}
                  type="number"
                  inputMode="numeric"
                  required
                  step={1}
                  min={f.min}
                  max={f.max}
                  defaultValue={f.value}
                  aria-invalid={errors[f.name] ? true : undefined}
                  aria-describedby={`${f.name}-err${f.hint ? ` ${f.name}-hint` : ''}`}
                  className={`${input} mt-1 max-w-48`}
                />
                {f.hint && (
                  <p id={`${f.name}-hint`} className={hintText}>
                    {f.hint}
                  </p>
                )}
                <p id={`${f.name}-err`} className={errText}>
                  {errors[f.name]}
                </p>
              </div>
            ))}
            <button type="submit" className={btn}>
              Calculer
            </button>
          </form>
        </Card>

        <Card className="self-start">
          <h2 className="text-lg font-bold">Résultat</h2>
          <div aria-live="polite">
            {result ? (
              <dl className="mt-3 grid gap-3">
                <div>
                  <dt className="text-sm text-[#4A5548]">Ordinateurs gardés en service</dt>
                  <dd className="text-3xl font-bold text-[#2F6B3A]">{fmt.format(result.saved)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-[#4A5548]">Dépense de matériel évitée</dt>
                  <dd className="text-3xl font-bold text-[#2F6B3A]">
                    {fmt.format(result.euros)} €
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-[#4A5548]">Émissions de fabrication évitées</dt>
                  <dd className="text-3xl font-bold text-[#2F6B3A]">
                    {fmt.format(Math.round(result.tonnes * 10) / 10)} t CO₂e
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-2 text-[#4A5548]">
                Remplissez le formulaire puis cliquez sur « Calculer ».
              </p>
            )}
          </div>
          <p className="mt-4 text-sm text-[#4A5548]">
            Ces résultats dépendent entièrement des hypothèses saisies. Ils servent à ouvrir la
            discussion, pas à remplacer un audit.
          </p>
        </Card>
      </div>
    </>
  )
}
