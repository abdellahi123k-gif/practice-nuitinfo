import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { getPli } from './pli'
import './repetition.css'

getPli() // Pli est créé une seule fois, hors du cycle de vie React

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
