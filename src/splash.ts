import { prefersReducedMotion } from './hooks/useReducedMotion'

/** When the cover is gone, counted from opening the page */
const LENGTH = 5000
const LIFT = 600
const PORTRAIT_WAIT = 3000

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

/**
 * Lifts the splash of index.html after the signature is written. A page that is still loading by
 * then keeps it a little longer, so the cover never opens on a hero without its portrait.
 */
export async function liftSplash() {
  const splash = document.getElementById('splash')
  if (!splash) return
  if (prefersReducedMotion() || !splash.animate) return splash.remove()
  const side = document.documentElement.dataset.side === 'fun' ? 'fun' : 'formal'
  await wait(Math.max(0, LENGTH - LIFT - performance.now()))
  const portrait = document.querySelector<HTMLImageElement>(`[data-layer="${side}"] img`)
  await Promise.race([portrait?.decode?.().catch(() => {}), wait(PORTRAIT_WAIT)])
  await splash
    .animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], {
      duration: LIFT,
      easing: 'cubic-bezier(0.76, 0, 0.24, 1)', // --ease-sweep
      fill: 'forwards',
    })
    .finished.catch(() => {})
  splash.remove()
}
