import { btn, btn2, useStored } from '../helpers'
import { Card, PageTitle } from '../ui'

const ROLES = [
  { id: 'eleve', label: 'Élève', text: 'Devenez dépanneur, testez Linux, aidez votre école.' },
  {
    id: 'enseignant',
    label: 'Enseignant·e',
    text: 'Choisissez des outils libres et formez un club.',
  },
  {
    id: 'famille',
    label: 'Famille',
    text: 'Obtenez un ordinateur reconditionné, protégez vos données.',
  },
  {
    id: 'collectivite',
    label: 'Collectivité',
    text: 'Économisez sur le matériel et les licences.',
  },
] as const

export default function Accueil() {
  const [role, setRole] = useStored<string>('village-role', '')

  return (
    <>
      <PageTitle lead="Depuis le 14 octobre 2025, Windows 10 ne reçoit plus de correctifs gratuits. Faut-il jeter des ordinateurs qui marchent encore ? Votre établissement peut résister, pas à pas.">
        Votre école peut-elle tenir tête aux géants du numérique ?
      </PageTitle>

      <Card>
        <fieldset>
          <legend className="text-lg font-bold">Vous êtes…</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {ROLES.map((r) => (
              <label
                key={r.id}
                className="flex cursor-pointer gap-3 rounded-xl border-2 border-[#D8CFB9] bg-white p-4 has-checked:border-[#2F6B3A] has-checked:bg-[#EEF4EC]"
              >
                <input
                  type="radio"
                  name="role"
                  value={r.id}
                  checked={role === r.id}
                  onChange={() => setRole(r.id)}
                  className="mt-1 size-5 accent-[#2F6B3A]"
                />
                <span>
                  <span className="block font-semibold">{r.label}</span>
                  <span className="text-sm text-[#4A5548]">{r.text}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-5 flex flex-wrap gap-3">
          <a className={btn} href="#/diagnostic">
            Faire le diagnostic (2 minutes)
          </a>
          <a className={btn2} href="#/simulateur">
            Simuler les économies
          </a>
        </div>
      </Card>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {[
          ['Inclusif', 'Personne n’est laissé de côté : élèves, familles, personnels.'],
          ['Responsable', 'Des logiciels libres et des données qui restent sous contrôle.'],
          ['Durable', 'On répare et on prolonge le matériel au lieu de le jeter.'],
        ].map(([t, d]) => (
          <Card key={t}>
            <h2 className="text-lg font-bold">{t}</h2>
            <p className="mt-1 text-[#4A5548]">{d}</p>
          </Card>
        ))}
      </div>
    </>
  )
}
