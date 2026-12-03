import { useEffect, useRef, useState } from 'react'
import { routeFromLocation } from './pli'
import Accueil from './pages/Accueil'
import Contribuer from './pages/Contribuer'
import Defis from './pages/Defis'
import Diagnostic from './pages/Diagnostic'
import Parcours from './pages/Parcours'
import Simulateur from './pages/Simulateur'

const PAGES = {
  accueil: { label: 'Accueil', el: <Accueil /> },
  diagnostic: { label: 'Diagnostic', el: <Diagnostic /> },
  simulateur: { label: 'Simulateur', el: <Simulateur /> },
  parcours: { label: 'Feuille de route', el: <Parcours /> },
  contribuer: { label: 'Le mur', el: <Contribuer /> },
  defis: { label: 'Défis', el: <Defis /> },
} as const
type Route = keyof typeof PAGES

function useRoute(): Route {
  const read = () => {
    const r = routeFromLocation(location)
    return (r in PAGES ? r : 'accueil') as Route
  }
  const [route, setRoute] = useState<Route>(read)
  useEffect(() => {
    const onHash = () => setRoute(read())
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  return route
}

export default function App() {
  const route = useRoute()
  const first = useRef(true)

  useEffect(() => {
    document.title = `${PAGES[route].label} · Village Résistant`
    // Après une navigation, le focus va au titre de la page (lecteurs d'écran), sauf au premier chargement.
    if (first.current) {
      first.current = false
      return
    }
    document.getElementById('page-title')?.focus()
    scrollTo(0, 0)
  }, [route])

  // Le retour après abandon est géré par le marque-page intégré à Pli (option bookmark).

  return (
    <div className="min-h-screen bg-[#F5F1E6] text-[#1E2A1F]">
      <a
        href="#contenu"
        className="sr-only rounded bg-white p-2 focus:not-sr-only focus:absolute focus:start-2 focus:top-2"
      >
        Aller au contenu
      </a>
      <header className="border-b border-[#D8CFB9] bg-[#FFFDF7]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <a href="#/" className="text-xl font-extrabold text-[#2F6B3A]">
            Village Résistant
          </a>
          <nav aria-label="Navigation principale">
            <ul className="flex flex-wrap gap-1">
              {(Object.keys(PAGES) as Route[]).map((r) => (
                <li key={r}>
                  <a
                    href={r === 'accueil' ? '#/' : `#/${r}`}
                    aria-current={route === r ? 'page' : undefined}
                    className="inline-flex min-h-11 items-center rounded-lg px-3 font-semibold hover:bg-[#EEF4EC] aria-[current=page]:bg-[#2F6B3A] aria-[current=page]:text-white"
                  >
                    {PAGES[r].label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main id="contenu" className="mx-auto max-w-5xl px-5 pt-8 pb-40">
        {PAGES[route].el}
      </main>

      <footer className="border-t border-[#D8CFB9] bg-[#FFFDF7]">
        <div className="mx-auto max-w-5xl px-5 py-4 text-sm text-[#4A5548]">
          Projet d’entraînement de l’équipe FST (répétition du sujet national 2025 de la Nuit de
          l’Info), non affilié au collectif NIRD. Pour la démarche officielle :{' '}
          <a
            className="underline"
            href="https://nird.forge.apps.education.fr/"
            rel="noopener noreferrer"
          >
            nird.forge.apps.education.fr
          </a>
          . Code sous licence MIT ; aucun traceur, tout reste dans votre navigateur.
        </div>
      </footer>
    </div>
  )
}
