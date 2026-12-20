import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import '@fontsource/jersey-10/latin-400.css'
import '@fontsource/silkscreen/latin-400.css'

import App from './App'
import './index.css'
import './race.css'
import { SAVE_KEY } from './services/save/saveGame'
import { startAudio } from './ui/audio/audioDirector'
import { startPersistence } from './ui/stores/persistence'

const startSaving = (): void => {
  try {
    const { reload } = startPersistence(window.localStorage)
    // Keep other open tabs in step, so a stale one cannot overwrite newer progress.
    window.addEventListener('storage', (event) => {
      if (event.key === SAVE_KEY) reload()
    })
  } catch (error) {
    // Some privacy settings block storage entirely. The game still plays.
    console.warn('Saving is unavailable in this browser.', error)
  }
}

startSaving()
startAudio()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
