/**
 * Rebuilds the live parts of the profile README:
 *   - assets/activity-dark.svg / activity-light.svg — the last year of
 *     contributions as an ember dot-grid (same look as sakshammjn.dev),
 *     with streak stats, drawn from GitHub's GraphQL API
 *   - the "latest writing" list in README.md, from sakshammjn.dev/rss.xml
 *
 * Run by .github/workflows/build.yml every day; locally:
 *   GITHUB_TOKEN=$(gh auth token) node scripts/build.mjs
 * Node 20+, no dependencies.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const USER = 'sakshammjn'
const FEED = 'https://sakshammjn.dev/rss.xml'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const token = process.env.GITHUB_TOKEN
if (!token) throw new Error('GITHUB_TOKEN is required')

/* ---------------- contributions ---------------- */

const query = `query($login:String!){user(login:$login){contributionsCollection{
  contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}}}}`
const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ query, variables: { login: USER } }),
})
const json = await res.json()
if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors ?? json))
const cal = json.data.user.contributionsCollection.contributionCalendar
const weeks = cal.weeks.map((w) => w.contributionDays)
const days = weeks.flat()

// Streaks over the year shown. Today not yet committed doesn't break the current streak.
let longest = 0
let run = 0
for (const d of days) {
  run = d.contributionCount > 0 ? run + 1 : 0
  longest = Math.max(longest, run)
}
let current = 0
for (let i = days.length - 1; i >= 0; i--) {
  if (days[i].contributionCount > 0) current++
  else if (i === days.length - 1) continue
  else break
}
const busiest = days.reduce((a, b) => (b.contributionCount > a.contributionCount ? b : a))
const byWeekday = Array(7).fill(0)
for (const d of days) byWeekday[d.weekday] += d.contributionCount
const WEEKDAYS = ['sundays', 'mondays', 'tuesdays', 'wednesdays', 'thursdays', 'fridays', 'saturdays']
const favourite = WEEKDAYS[byWeekday.indexOf(Math.max(...byWeekday))]
const max = Math.max(1, ...days.map((d) => d.contributionCount))
const fmt = (iso) =>
  new Date(iso + 'T00:00:00Z')
    .toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
    .toLowerCase()

/* ---------------- svg ---------------- */

const THEMES = {
  dark: { bg: '#0d1117', fg: '#ededf0', faint: '#8b8b94', empty: '#ffffff17', accent: '#ff6a3d' },
  light: { bg: '#ffffff', fg: '#1a1916', faint: '#6e6b62', empty: '#1a191617', accent: '#e8552a' },
}
const STEP = 14
const R = 4.4
const PAD_X = 28
const GRID_Y = 74
const W = PAD_X * 2 + weeks.length * STEP - (STEP - R * 2)
const H = GRID_Y + 7 * STEP + 58
const MONO = "ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, Consolas, monospace"
const SANS = "'Segoe UI', -apple-system, Helvetica, Arial, sans-serif"

function svg(t) {
  const level = (n) => (n === 0 ? 0 : 0.28 + 0.72 * Math.min(1, n / Math.max(4, max * 0.6)))
  const cols = weeks
    .map((week, x) => {
      const dots = week
        .map((d) => {
          const cx = PAD_X + R + x * STEP
          const cy = GRID_Y + R + d.weekday * STEP
          const fill = d.contributionCount ? t.accent : t.empty
          const op = d.contributionCount ? ` fill-opacity="${level(d.contributionCount).toFixed(2)}"` : ''
          return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${fill}"${op}><title>${d.contributionCount} on ${fmt(d.date)}</title></circle>`
        })
        .join('')
      return `<g class="c" style="animation-delay:${(x * 18).toFixed(0)}ms">${dots}</g>`
    })
    .join('\n')
  const last = days[days.length - 1]
  const lastCol = weeks.length - 1
  const todayX = PAD_X + R + lastCol * STEP
  const todayY = GRID_Y + R + last.weekday * STEP
  const label = (x, y, text, anchor = 'start', fill = t.faint) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-family="${MONO}" font-size="11" letter-spacing="2.2">${text}</text>`
  const stats = [
    [`${longest} DAYS`, 'LONGEST STREAK'],
    [`${current} ${current === 1 ? 'DAY' : 'DAYS'}`, 'CURRENT STREAK'],
    [fmt(busiest.date).toUpperCase(), `BUSIEST DAY · ${busiest.contributionCount}`],
    [favourite.toUpperCase(), 'MOST ACTIVE ON'],
  ]
  const colW = (W - PAD_X * 2) / stats.length
  const statsSvg = stats
    .map(
      ([v, k], i) =>
        `<text x="${PAD_X + i * colW}" y="${H - 30}" fill="${t.fg}" font-family="${SANS}" font-size="15" font-weight="700">${v}</text>` +
        label(PAD_X + i * colW, H - 13, k),
    )
    .join('')

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${cal.totalContributions} GitHub contributions in the last year">
<style>
.c{animation:in .5s cubic-bezier(.22,1,.36,1) both}
@keyframes in{from{opacity:0;transform:translateY(6px)}}
.pulse{transform-origin:${todayX}px ${todayY}px;animation:p 2.4s ease-out infinite 1.4s}
@keyframes p{0%{opacity:.9;transform:scale(1)}80%,100%{opacity:0;transform:scale(2.6)}}
@media (prefers-reduced-motion:reduce){.c,.pulse{animation:none}}
</style>
<rect width="100%" height="100%" rx="6" fill="${t.bg}"/>
<text x="${PAD_X}" y="40" fill="${t.accent}" font-family="${SANS}" font-size="26" font-weight="800">{</text>
<text x="${PAD_X + 18}" y="40" fill="${t.fg}" font-family="${SANS}" font-size="26" font-weight="800">${cal.totalContributions}</text>
<text x="${PAD_X + 18 + String(cal.totalContributions).length * 15.5 + 4}" y="40" fill="${t.accent}" font-family="${SANS}" font-size="26" font-weight="800">}</text>
${label(PAD_X + 18 + String(cal.totalContributions).length * 15.5 + 26, 38, 'CONTRIBUTIONS · LAST 365 DAYS')}
${label(W - PAD_X, 38, 'SHIPPING, ONE DOT A DAY', 'end')}
${cols}
<circle class="pulse" cx="${todayX}" cy="${todayY}" r="${R}" fill="none" stroke="${t.accent}" stroke-width="1.5"/>
<line x1="${PAD_X}" x2="${W - PAD_X}" y1="${H - 56}" y2="${H - 56}" stroke="${t.empty}"/>
${statsSvg}
</svg>
`
}

fs.mkdirSync(path.join(root, 'assets'), { recursive: true })
for (const [name, t] of Object.entries(THEMES)) {
  fs.writeFileSync(path.join(root, 'assets', `activity-${name}.svg`), svg(t))
}

/* ---------------- latest writing ---------------- */

const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim()
const tag = (item, name) => decode(item.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`))?.[1] ?? '')

const rss = await (await fetch(FEED)).text()
const posts = [...rss.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 3).map(([, item]) => ({
  title: tag(item, 'title'),
  link: tag(item, 'link'),
  description: tag(item, 'description'),
  date: new Date(tag(item, 'pubDate'))
    .toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    .toLowerCase(),
}))

if (posts.length) {
  const list = posts
    .map((p) => `<a href="${p.link}"><b>${p.title}</b></a> <sub>· ${p.date}</sub><br>\n<sub>${p.description}</sub>`)
    .join('\n<br><br>\n')
  const readmePath = path.join(root, 'README.md')
  const readme = fs.readFileSync(readmePath, 'utf8')
  const next = readme.replace(
    /(<!-- WRITING:START -->)[\s\S]*?(<!-- WRITING:END -->)/,
    `$1\n${list}\n$2`,
  )
  fs.writeFileSync(readmePath, next)
}

console.log(`contributions ${cal.totalContributions} · longest ${longest} · current ${current} · posts ${posts.length}`)
