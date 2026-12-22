// Draws the metro maps used in the profile README.
// Edit the stops below, then run:  node assets/build-maps.mjs
// Every map comes out four times: light and dark, wide and phone.
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = dirname(fileURLToPath(import.meta.url))

const THEMES = {
  light: { panel: '#F3F5FB', edge: '#D9DFEC', ink: '#101B33', soft: '#4C5873', front: '#7C3AED', back: '#06B6D4', data: '#F59E0B', lang: '#101B33', onFront: '#FFFFFF', onBack: '#062A33', onData: '#3A2400', onLang: '#FFFFFF', train: '#FFFFFF' },
  dark: { panel: '#0D1528', edge: '#24304D', ink: '#EEF2FF', soft: '#A3B0CC', front: '#A78BFA', back: '#22D3EE', data: '#FBBF24', lang: '#8493B5', onFront: '#1C0F3D', onBack: '#062A33', onData: '#3A2400', onLang: '#0D1528', train: '#0D1528' },
}

const FONT = `'Helvetica Neue',Helvetica,Arial,'Liberation Sans',sans-serif`
const cap = s => s[0].toUpperCase() + s.slice(1)
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

// A polyline with rounded corners, the way transit maps bend.
function route(points, r = 16) {
  let d = `M${points[0]}`
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1], [x, y] = points[i], [nx, ny] = points[i + 1]
    const a = Math.hypot(px - x, py - y), b = Math.hypot(nx - x, ny - y)
    const k = Math.min(r, a / 2, b / 2), f = n => Math.round(n * 10) / 10
    d += ` L${f(x + (px - x) / a * k)} ${f(y + (py - y) / a * k)} Q${x} ${y} ${f(x + (nx - x) / b * k)} ${f(y + (ny - y) / b * k)}`
  }
  return `${d} L${points.at(-1)}`
}

function draw({ w, h, title, lines, stops, extra = () => '', size = 14 }, t) {
  let trains = 0
  const track = lines.map(l => `<path d="${route(l.at, l.r)}" stroke="${t[l.c]}"/>`).join('')
  const train = lines.filter(l => l.train).map(l =>
    `<path class="train" pathLength="100" d="${route(l.at, l.r)}" style="animation-duration:${l.train}s;animation-delay:${-2.3 * trains++}s"/>`).join('')
  const stop = stops.map(s => {
    const [x, y] = s.at
    const dot = s.to
      ? `<path d="M${x} ${y} L${s.to}" stroke="${t.ink}" stroke-width="20"/><path d="M${x} ${y} L${s.to}" stroke="${t.panel}" stroke-width="12"/>`
      : `<circle cx="${x}" cy="${y}" r="7.5" fill="${t.panel}" stroke="${t.ink}" stroke-width="3.5"/>`
    const rows = (s.label ?? '').split('\n')
    const [dx, dy, anchor] = {
      up: [0, -20 - (rows.length - 1) * (size + 3), 'middle'],
      down: [0, 20 + size * 0.72, 'middle'],
      right: [18, size * 0.36, 'start'],
      upright: [16, -14, 'start'],
      downright: [16, 28, 'start'],
    }[s.side ?? 'down']
    const [ox, oy] = s.nudge ?? [0, 0]
    const text = rows.map((r, i) => `<text x="${x + dx + ox}" y="${Math.round((y + dy + oy + i * (size + 3)) * 10) / 10}" text-anchor="${anchor}">${esc(r)}</text>`).join('')
    return `<g>${dot}${s.label ? text : ''}</g>`
  }).join('\n')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>
text{font-family:${FONT};font-size:${size}px;font-weight:500;fill:${t.ink}}
.train{stroke:${t.train};stroke-width:4;stroke-dasharray:3 197;stroke-dashoffset:3;animation:run linear infinite}
@keyframes run{to{stroke-dashoffset:-100}}
@media (prefers-reduced-motion:reduce){.train{display:none}}
</style>
<clipPath id="p"><rect width="${w}" height="${h}" rx="14"/></clipPath>
<g clip-path="url(#p)">
<rect width="${w}" height="${h}" fill="${t.panel}"/>
<g fill="none" stroke-width="10" stroke-linecap="round">${track}${train}</g>
<g stroke-linecap="round">${stop}</g>
${extra(t)}
</g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="13.5" fill="none" stroke="${t.edge}"/>
</svg>
`
}

// A coloured sign that names a line.
const sign = (t, c, x, y, label, width) =>
  `<rect x="${x}" y="${y}" width="${width}" height="22" rx="4" fill="${t[c]}"/><text x="${x + width / 2}" y="${y + 15.5}" text-anchor="middle" style="font-size:12.5px;font-weight:700;fill:${t['on' + cap(c)]}">${label}</text>`

const heroTitle = 'Somanath Reddy, Full Stack Developer. A metro map with lines running to Web, Mobile, Backend, Cloud and Data.'
const stackTitle = 'My stack as a metro map. Languages: C++, Java, JavaScript, TypeScript. Frontend: React, React Router, Redux, Tailwind CSS, React Native. Backend: Node.js, Express, Socket.IO, JWT, Nodemon, Prisma, AWS. Data, reached through Prisma: PostgreSQL, MySQL, MongoDB, Redis.'


const MAPS = {
  'hero-wide': {
    w: 846, h: 320, title: heroTitle, size: 18,
    lines: [
      { c: 'front', at: [[-10, 206], [486, 206], [622, 70], [716, 70]], train: 9 },
      { c: 'front', at: [[-10, 206], [486, 206], [550, 142], [716, 142]] },
      { c: 'back', at: [[-10, 220], [716, 220]], train: 11 },
      { c: 'data', at: [[-10, 234], [500, 234], [550, 284], [716, 284]], train: 10 },
    ],
    stops: [
      { at: [716, 70], label: 'Web', side: 'right' },
      { at: [716, 142], label: 'Mobile', side: 'right' },
      { at: [610, 220], label: 'Backend', side: 'down' },
      { at: [716, 220], label: 'Cloud', side: 'right' },
      { at: [716, 284], label: 'Data', side: 'right' },
    ],
    extra: t => `<text x="38" y="98" style="font-size:62px;font-weight:700;letter-spacing:-2px">Somanath Reddy</text><text x="41" y="137" style="font-size:24px;fill:${t.soft}">Full Stack Developer</text>`,
  },
  'hero-phone': {
    w: 320, h: 330, title: heroTitle, size: 15,
    lines: [
      { c: 'front', at: [[-10, 212], [104, 212], [148, 168], [236, 168]], train: 8 },
      { c: 'front', at: [[-10, 212], [236, 212]] },
      { c: 'back', at: [[-10, 226], [40, 226], [66, 252], [236, 252]], train: 9 },
      { c: 'data', at: [[-10, 240], [26, 240], [84, 298], [236, 298]], train: 10 },
    ],
    stops: [
      { at: [236, 168], label: 'Web', side: 'right' },
      { at: [236, 212], label: 'Mobile', side: 'right' },
      { at: [146, 252], label: 'Backend', side: 'down', nudge: [0, -3] },
      { at: [236, 252], label: 'Cloud', side: 'right' },
      { at: [236, 298], label: 'Data', side: 'right' },
    ],
    extra: t => `<text x="20" y="62" style="font-size:50px;font-weight:700;letter-spacing:-1.8px">Somanath</text><text x="20" y="108" style="font-size:50px;font-weight:700;letter-spacing:-1.8px">Reddy</text><text x="22" y="138" style="font-size:19px;fill:${t.soft}">Full Stack Developer</text>`,
  },
  'stack-wide': {
    w: 846, h: 420, title: stackTitle,
    lines: [
      { c: 'lang', at: [[60, 82], [60, 240]] },
      { c: 'front', at: [[60, 202], [130, 202], [236, 96], [776, 96]], train: 11 },
      { c: 'back', at: [[60, 240], [776, 240]], train: 12 },
      { c: 'data', at: [[668, 240], [668, 304], [620, 352], [236, 352]], train: 9, r: 20 },
    ],
    stops: [
      { at: [60, 82], label: 'C++', side: 'right' },
      { at: [60, 136], label: 'Java', side: 'right' },
      { at: [60, 202], to: [60, 240], label: 'JavaScript\nTypeScript', side: 'down', nudge: [6, 40] },
      ...['React', 'React Router', 'Redux', 'Tailwind CSS', 'React Native'].map((label, i) => ({ at: [276 + i * 125, 96], label })),
      ...['Node.js', 'Express', 'Socket.IO', 'JWT', 'Nodemon'].map((label, i) => ({ at: [216 + i * 90, 240], label })),
      { at: [668, 240], label: 'Prisma', side: 'up' },
      { at: [776, 240], label: 'AWS' },
      ...['Redis', 'MongoDB', 'MySQL', 'PostgreSQL'].map((label, i) => ({ at: [236 + i * 112, 352], label })),
    ],
    extra: t => sign(t, 'lang', 28, 32, 'Languages', 84) + sign(t, 'front', 244, 32, 'Frontend', 76) + sign(t, 'back', 184, 190, 'Backend', 74) + sign(t, 'data', 204, 304, 'Data', 50),
  },
  'stack-phone': {
    w: 320, h: 624, title: stackTitle,
    lines: [
      { c: 'lang', at: [[36, 78], [270, 78]] },
      { c: 'front', at: [[190, 78], [190, 104], [150, 144], [66, 144], [36, 174], [36, 376]], train: 9 },
      { c: 'back', at: [[190, 78], [190, 454]], train: 10 },
      { c: 'data', at: [[190, 414], [150, 414], [36, 414], [36, 590]], train: 8 },
    ],
    stops: [
      { at: [36, 78], label: 'C++', side: 'down' },
      { at: [104, 78], label: 'Java', side: 'down' },
      { at: [190, 78], to: [270, 78], label: 'JavaScript, TypeScript', side: 'up', nudge: [38, 0] },
      ...['React', 'React Router', 'Redux', 'Tailwind CSS', 'React Native'].map((label, i) => ({ at: [36, 216 + i * 40], label, side: 'right' })),
      ...['Node.js', 'Express', 'Socket.IO', 'JWT', 'Nodemon', 'Prisma', 'AWS'].map((label, i) => ({ at: [190, 214 + i * 40], label, side: 'right' })),
      ...['PostgreSQL', 'MySQL', 'MongoDB', 'Redis'].map((label, i) => ({ at: [36, 470 + i * 40], label, side: 'right' })),
    ],
    extra: t => sign(t, 'lang', 20, 22, 'Languages', 84) + sign(t, 'front', 58, 172, 'Frontend', 76) + sign(t, 'back', 212, 172, 'Backend', 74) + sign(t, 'data', 58, 428, 'Data', 50),
  },
}

for (const [name, map] of Object.entries(MAPS))
  for (const [mode, theme] of Object.entries(THEMES))
    writeFileSync(join(OUT, `${name}-${mode}.svg`), draw(map, theme))
console.log(`Wrote ${Object.keys(MAPS).length * 2} maps`)
