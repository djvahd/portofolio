import { existsSync, readdirSync, readFileSync } from 'node:fs'

const html = readFileSync('index.html', 'utf-8')
const meta = (attr: string) => html.match(new RegExp(String.raw`${attr}"\s+content="([^"]+)"`))?.[1]

it('has a title and description', () => {
  expect(html).toContain('<title>Jovanic Adriel Harjanto | Full-Stack Developer &amp; Designer</title>')
  expect(meta('name="description')).toMatch(/^Portfolio of Jovanic Adriel Harjanto/)
})

it('has Open Graph tags with an image that exists', () => {
  for (const p of ['og:title', 'og:description', 'og:url', 'og:image']) {
    expect(meta(`property="${p}`)).toBeTruthy()
  }
  const image = new URL(meta('property="og:image')!).pathname
  expect(existsSync(`public${image}`)).toBe(true)
})

it('preloads the hero picture the hero shows', () => {
  const href = html.match(/rel="preload" as="image" href="([^"]+)"/)?.[1]
  expect(href).toBe('/images/hero-formal.webp')
  const dir = 'src/components/liquid'
  const hero = [
    'src/components/LiquidHero.tsx',
    ...(existsSync(dir) ? readdirSync(dir, { recursive: true }).map((f) => `${dir}/${f}`) : []),
  ].filter((f) => /\.tsx?$/.test(f))
  expect(hero.map((f) => readFileSync(f, 'utf-8')).join('\n')).toContain(href)
  expect(existsSync(`public${href}`)).toBe(true)
})

it('points robots.txt at the sitemap, which lists the canonical URL', () => {
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1]
  expect(readFileSync('public/robots.txt', 'utf-8')).toContain(`Sitemap: ${canonical}sitemap.xml`)
  expect(readFileSync('public/sitemap.xml', 'utf-8')).toContain(`<loc>${canonical}</loc>`)
})
