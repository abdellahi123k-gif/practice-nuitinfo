import type { ReactNode } from 'react'
import type { PliContent } from '../../mascotte-pli/pli.js'
import { btn2 } from './helpers'
import { getPli } from './pli'

/** Un bouton qui demande à Pli de transformer sa page en écran pour montrer un contenu
 *  (vidéo, image, étapes, texte). Le contenu dépend de la page où le bouton est placé. */
export default function PliShowButton({
  content,
  children,
  className = btn2,
}: {
  content: PliContent
  children: ReactNode
  className?: string
}) {
  return (
    <button type="button" className={className} onClick={() => getPli().present(content)}>
      {children}
    </button>
  )
}
