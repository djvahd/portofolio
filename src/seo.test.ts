import { existsSync, readdirSync, readFileSync } from 'node:fs'

const html = readFileSync('index.html', 'utf-8')
const meta = (attr: string) => html.match(new RegExp(String.raw`${attr}"\s+content="([^"]+)"`))?.[1]

it('has a title and description', () => {
  expect(html).toContain('<title>Jovanic Adriel Harjanto | Full-Stack Developer &amp; Designer</title>')
  expect(meta('name="description')).toMatch(/^Jovanic Adriel Harjanto builds websites/)
  expect(meta('property="og:description')).toBe(meta('name="description'))
})

it('has Open Graph tags with an image that exists', () => {
  for (const p of ['og:title', 'og:description', 'og:url', 'og:image']) {
    expect(meta(`property="${p}`)).toBeTruthy()
  }
  const image = new URL(meta('property="og:image')!).pathname
  expect(existsSync(`public${image}`)).toBe(true)
})

it('shows, before the JavaScript, the same pictures as the hero', () => {
  const pictures = [...new Set(html.match(/\/images\/[\w-]+\.webp/g))].sort()
  expect(pictures).toEqual(['/images/hero-formal.webp', '/images/hero-fun-badges.webp'])
  const dir = 'src/components/liquid'
  const hero = [
    'src/components/LiquidHero.tsx',
    ...(existsSync(dir) ? readdirSync(dir, { recursive: true }).map((f) => `${dir}/${f}`) : []),
  ].filter((f) => /\.tsx?$/.test(f))
  const code = hero.map((f) => readFileSync(f, 'utf-8')).join('\n')
  for (const picture of pictures) {
    expect(code).toContain(picture)
    expect(existsSync(`public${picture}`)).toBe(true)
  }
})

it('signs the splash with the signature of the stage', () => {
  const signature = readFileSync('src/stage/HeroStage.tsx', 'utf-8').match(/SIGNATURE =\s+'([^']+)'/)![1]
  expect(html).toContain(`d="${signature}"`)
})

it('points robots.txt at the sitemap, which lists the canonical URL', () => {
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1]
  expect(readFileSync('public/robots.txt', 'utf-8')).toContain(`Sitemap: ${canonical}sitemap.xml`)
  expect(readFileSync('public/sitemap.xml', 'utf-8')).toContain(`<loc>${canonical}</loc>`)
})
