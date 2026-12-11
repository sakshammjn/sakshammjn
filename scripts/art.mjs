/**
 * Draws the profile's static artwork in the style of sakshammjn.dev:
 * the { 0N } chapter headings, the project cards and the "great work starts
 * with a hello" band. The site's fonts are embedded, so GitHub shows them
 * exactly; colours follow the viewer's light/dark preference.
 *
 * Run by hand after changing anything below: node scripts/art.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = (name, svg) => fs.writeFileSync(path.join(root, 'assets', name), svg)
const font = (file) => fs.readFileSync(path.join(root, 'scripts/fonts', file)).toString('base64')
const CLASH = `@font-face{font-family:Clash;font-weight:700;src:url(data:font/woff2;base64,${font('clash-display-700.woff2')}) format('woff2')}`
const MARKER = `@font-face{font-family:Marker;src:url(data:font/woff2;base64,${font('permanent-marker.woff2')}) format('woff2')}`
const MONO = `'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`
const SANS = `Inter,-apple-system,'Segoe UI',system-ui,sans-serif`
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// The site's palette (src/styles/index.css) — dark first, light override.
const THEME = `
  :root{--fg:#ededf0;--muted:#9a9aa3;--faint:#797981;--line:#ffffff1f;--surface:#16161b;--accent:#ff6a3d;--soft:#ffa875}
  @media (prefers-color-scheme: light){:root{--fg:#1a1916;--muted:#57544c;--faint:#757267;--line:#1a19161f;--surface:#ffffff;--soft:#d9541f}}
  @media (prefers-reduced-motion: reduce){*{animation:none!important}}`

// Clash Display 700 advance widths at 100px, measured in Chrome.
const W = { '{ 01 }': 218.3 }

/* ── Chapter headings: { 0N } LABEL ── */
for (const [n, label] of [['01', 'about'], ['02', 'projects'], ['03', "let's connect"]]) {
  const index = (W['{ 01 }'] * 70) / 100
  out(`chapter-${n}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 112" width="1200" height="112" role="img" aria-label="${n} ${label}">
<style>${CLASH}${THEME}
  text{font-family:Clash;font-weight:700}
  @keyframes in{from{opacity:0;transform:translateX(var(--d))}to{opacity:1;transform:none}}
  .l{--d:18px;animation:in .8s cubic-bezier(.2,.7,.2,1) both}.r{--d:-18px;animation:in .8s cubic-bezier(.2,.7,.2,1) both}
</style>
<line x1="0" y1="1" x2="1200" y2="1" stroke="var(--line)" stroke-width="2"/>
<text y="94" font-size="70" letter-spacing="-1" xml:space="preserve" word-spacing="10"><tspan class="l" fill="var(--accent)">{</tspan><tspan fill="var(--faint)"> ${n} </tspan><tspan class="r" fill="var(--accent)">}</tspan></text>
<text x="${Math.round(index + 52)}" y="92" font-size="58" fill="var(--fg)" letter-spacing="-1" word-spacing="14">${label.toUpperCase()}</text>
</svg>`)
}

/* ── Project cards ── */
const cards = [
  ['aspire', 'HACKATOM, RUSSIA · TOP 5 OF 21', 'Aspire', ['Turns nuclear-isotope economics into live', 'predictions anyone can poke at. 36 hours.'], 'TYPESCRIPT · REACT · PYTHON · SCIKIT-LEARN'],
  ['learnova', 'ODOO × SVNIT · TOP 10 OF 2,100', 'Learnova', ['Get a question wrong, get the exact video', 'that fixes it, then a fresh AI quiz.'], 'REACT · NODE.JS · MONGODB'],
  ['phishing', 'SECURITY × MACHINE LEARNING', 'Phishing detector', ['Reads a URL the way a suspicious friend', 'would: structure, domain, content.'], 'PYTHON · SCIKIT-LEARN'],
  ['wimpy', 'CHROME EXTENSION', "Wimpy's List", ['A hand-drawn to-do list that lives in your', 'browser and makes a very satisfying sound.'], 'MANIFEST V3 · WEB AUDIO · VANILLA JS'],
]
for (const [id, eyebrow, name, lines, stack] of cards) {
  out(`card-${id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 590 270" width="590" height="270" role="img" aria-label="${esc(name)}">
<style>${CLASH}${THEME}</style>
<rect x="1" y="1" width="588" height="268" rx="10" fill="var(--surface)" stroke="var(--line)" stroke-width="2"/>
<text x="34" y="52" font-family="${MONO}" font-size="14" letter-spacing="1.6" fill="var(--accent)">${esc(eyebrow)}</text>
<text x="556" y="56" text-anchor="end" font-family="Clash" font-weight="700" font-size="30" fill="var(--accent)">↗</text>
<text x="32" y="114" font-family="Clash" font-weight="700" font-size="44" letter-spacing="-.5" fill="var(--fg)">${esc(name)}</text>
${lines.map((l, i) => `<text x="34" y="${156 + i * 28}" font-family="${SANS}" font-size="19" fill="var(--muted)">${esc(l)}</text>`).join('\n')}
<line x1="34" y1="220" x2="556" y2="220" stroke="var(--line)" stroke-width="1.5"/>
<text x="34" y="246" font-family="${MONO}" font-size="13" letter-spacing="1.2" fill="var(--faint)">${esc(stack)}</text>
</svg>`)
}

/* ── Contact band: GREAT WORK (solid) / STARTS WITH (hollow) / a hello... ── */
out('hello.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400" width="1200" height="400" role="img" aria-label="Great work starts with a hello...">
<style>${CLASH}${MARKER}${THEME}
  .h{font-family:Clash;font-weight:700;font-size:118px;letter-spacing:-2px;word-spacing:22px}
  @keyframes l{from{transform:translateX(-26px)}to{transform:translateX(26px)}}
  @keyframes r{from{transform:translateX(26px)}to{transform:translateX(-26px)}}
  .dl{animation:l 6s ease-in-out infinite alternate}.dr{animation:r 6s ease-in-out infinite alternate}
</style>
<g class="dl"><text class="h" x="600" y="118" text-anchor="middle" fill="var(--fg)">GREAT WORK</text></g>
<g class="dr"><text class="h" x="600" y="236" text-anchor="middle" fill="none" stroke="var(--fg)" stroke-width="2.5">STARTS WITH</text></g>
<g class="dl"><text x="600" y="352" text-anchor="middle" font-family="Marker" font-size="86" fill="var(--accent)">a hello...</text></g>
</svg>`)

console.log('drew 3 chapters, 4 cards, hello')
