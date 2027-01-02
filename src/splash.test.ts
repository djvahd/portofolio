import { liftSplash } from './splash'
import { mockMatchMedia } from './test/matchMedia'

it.each([true, false])('never leaves the page covered (less motion: %s)', async (less) => {
  mockMatchMedia(() => less)
  document.body.innerHTML = '<div id="splash"><svg><path /></svg></div>'
  await liftSplash()
  expect(document.getElementById('splash')).toBeNull()
  await liftSplash() // and nothing to take away is fine too
})
