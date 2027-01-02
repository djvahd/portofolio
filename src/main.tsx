import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { liftSplash } from './splash'
import './styles/index.css'

const start = () =>
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )

/**
 * index.html already shows the hero portrait. On a slow phone starting the app holds up painting,
 * so the picture goes first, but never for long.
 */
async function pictureFirst() {
  const picture = document.getElementById('first') as HTMLImageElement | null
  const frame = () => new Promise((done) => requestAnimationFrame(done))
  // Two frames: the first one draws the picture, by the second it is on the screen
  const painted = picture?.decode().then(frame).then(frame)
  await Promise.race([painted, new Promise((done) => setTimeout(done, 1200))]).catch(() => {})
}

pictureFirst().then(start, start).then(liftSplash)
