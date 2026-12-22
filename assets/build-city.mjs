// Draws the cutaway city in the profile README: the whole stack, street to bedrock.
// Edit the names below, then run:  node assets/build-city.mjs
// It writes four pictures: day (light theme) and night (dark theme), wide and phone.
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = dirname(fileURLToPath(import.meta.url))
const FRONTEND = ['Redux', 'React Router', 'Tailwind CSS', 'React Native', 'React']
const BACKEND = ['Nodemon', 'JWT', 'Socket.IO', 'Express', 'Node.js'] // last one is the engine
const DATA = ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis'] // Prisma feeds the first three
const LANGUAGES = ['C++', 'Java', 'JavaScript', 'TypeScript']

const SKY = {
  day: { top: '#8FD0FF', low: '#FFE9D0', ink: '#141B3C', soft: '#33406B', hillA: '#BBD3F2', hillB: '#9DBBE6', cloud: '#FFFFFF', cloudInk: '#33406B', walls: ['#7C3AED', '#4F46E5', '#0E8FB0', '#E2557B', '#4338CA'], lit: '#FFF3C4', unlit: '#FFFFFF', unlitO: 0.28, litShare: 0.45, street: '#46507A', tree: '#2F9E7A' },
  night: { top: '#0A0F2C', low: '#4A2A78', ink: '#F4F2FF', soft: '#C3BFEA', hillA: '#241C55', hillB: '#1B1645', cloud: '#5B4B9A', cloudInk: '#F4F2FF', walls: ['#4C2A9E', '#352F96', '#0B5C78', '#94305A', '#2C2780'], lit: '#FFD66B', unlit: '#0A0F2C', unlitO: 0.4, litShare: 0.62, street: '#2B2F57', tree: '#1C6B5E' },
}
const DEEP = { soil: ['#2A2150', '#211A44', '#181337'], rock: '#120E2B', pebble: '#3A2F68', tunnel: '#0C0A20', text: '#F4F2FF', soft: '#B9B2E0', violet: '#A78BFA', cyan: '#22D3EE', amber: '#FBBF24', pink: '#FB7AA0' }
const FONT = `'Helvetica Neue',Helvetica,Arial,'Liberation Sans',sans-serif`

const R = n => Math.round(n * 10) / 10
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647
const rect = (x, y, w, h, fill, rx = 0, more = '') => `<rect x="${R(x)}" y="${R(y)}" width="${R(w)}" height="${R(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${more && ' ' + more}/>`
const text = (x, y, s, size, fill, more = '') => `<text x="${R(x)}" y="${R(y)}" font-size="${size}" fill="${fill}"${more && ' ' + more}>${s}</text>`
const mid = 'text-anchor="middle"'

function windows(x, y, w, h, sky, rand) {
  const cols = Math.max(2, Math.floor((w - 10) / 17)), rows = Math.floor((h - 6) / 21)
  const gap = (w - cols * 9) / (cols + 1)
  let out = ''
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const lit = rand() < sky.litShare, blink = lit && rand() < 0.22
    out += rect(x + gap + c * (9 + gap), y + 6 + r * 21, 9, 12, lit ? sky.lit : sky.unlit, 1.5, lit ? (blink ? `class="blink" style="animation-delay:-${R(rand() * 9)}s"` : '') : `opacity="${sky.unlitO}"`)
  }
  return out
}

// What stands on each roof, so every building is its own.
function roof(name, x, y, sky, k = 1) {
  const s = sky.ink
  const at = (dx, dy, body) => `<g transform="translate(${R(x + dx)} ${R(y + dy)}) scale(${k})">${body}</g>`
  if (name === 'React') return at(0, -30 * k, `<path d="M0 8V31" stroke="${s}" stroke-width="3"/><g class="spin" fill="none" stroke="${sky === SKY.day ? '#0891B2' : '#67E8F9'}" stroke-width="2.6"><ellipse rx="25" ry="9.5"/><ellipse rx="25" ry="9.5" transform="rotate(60)"/><ellipse rx="25" ry="9.5" transform="rotate(120)"/></g><circle r="4.5" fill="${sky === SKY.day ? '#0891B2' : '#67E8F9'}"/>`)
  if (name === 'Tailwind CSS') return at(0, -44 * k, `<path d="M-2 0L-4 45H4L2 0Z" fill="${s}"/><g class="spin fast" fill="${s}">${[0, 120, 240].map(a => `<path d="M0 0Q8 -14 1 -36Q-4 -14 0 0Z" transform="rotate(${a})"/>`).join('')}</g><circle r="4" fill="${DEEP.pink}"/>`)
  if (name === 'React Router') return at(0, -34 * k, `<path d="M0 -4V35" stroke="${s}" stroke-width="3.5"/><path d="M-4 -4H20L27 3L20 10H-4Z" fill="${DEEP.amber}"/><path d="M4 13H-18L-25 20L-18 27H4Z" fill="${DEEP.cyan}"/>`)
  if (name === 'Redux') return at(0, 0, `<path d="M-30 1A30 24 0 0 1 30 1Z" fill="${DEEP.violet}"/><path d="M0 -23V-40" stroke="${s}" stroke-width="3"/><circle class="beacon" cy="-42" r="4" fill="${DEEP.pink}"/>`)
  return ''
}

function building(name, i, x, w, h, ground, sky, rand, phone) {
  const y = ground - h, wall = sky.walls[i], native = name === 'React Native'
  let out = roof(name, x + w / 2, y, sky, phone ? 0.72 : 1)
  out += rect(x, y, w, h, wall, native ? 14 : 3)
  if (native) out += rect(x + 5, y + 5, w - 10, h - 5, '#0F1230', 10) + rect(x + w / 2 - 12, y + 10, 24, 5, wall, 2.5)
  out += rect(x + w - 8, y + (native ? 14 : 0), 8, h - (native ? 14 : 0), '#000', 0, 'opacity=".14"')
  if (phone) {
    const cy = y + h / 2 + (native ? 4 : 0)
    out += rect(x + 9, y + (native ? 20 : 10), 22, h - (native ? 30 : 20), '#0F1230', 4)
    out += text(0, 0, name, 14, '#FFF', `${mid} class="b" transform="translate(${R(x + 25)} ${R(cy)}) rotate(-90)"`)
    return out + windows(x + 30, y + (native ? 18 : 8), w - (native ? 38 : 33), h - (native ? 36 : 24), sky, rand)
  }
  const top = y + (native ? 26 : 16)
  out += windows(x + 4, top + 32, w - 12, h - (top - y) - 58, sky, rand)
  out += rect(x + 7, top, w - 14, 28, '#0F1230', 5, native ? `stroke="${DEEP.pink}" stroke-width="1.5"` : '')
  out += text(x + w / 2, top + 19, name, 14.5, '#FFF', `${mid} class="b"`)
  return out + rect(x + w / 2 - 9, ground - 22, 18, 22, sky.lit, 2)
}

function tunnel(x, y, w, cars, carW, back, tag) {
  const colors = [DEEP.violet, DEEP.cyan, DEEP.pink, DEEP.amber, DEEP.violet]
  const n = Math.ceil(w / 80) + 2, total = cars.length * (carW + 5)
  const start = x + (w - total) / 2, cy = y + 30
  let out = rect(x, y, w, 108, DEEP.tunnel, 22)
  out += `<g clip-path="url(#t${tag})"><g class="${back ? 'pass back' : 'pass'}">${Array.from({ length: n }, (_, i) => rect(x - 80 + i * 80, y + 12, 34, 4, DEEP.amber, 2, 'opacity=".75"') + rect(x - 80 + i * 80, y + 97, 48, 3, DEEP.pebble)).join('')}</g></g>`
  out += rect(x, y + 91, w, 3, '#6B62A0')
  const bodies = cars.map((name, i) => {
    const cx = start + i * (carW + 5), engine = back ? i === 0 : i === cars.length - 1, r = 9
    const shape = !engine ? rect(cx, cy, carW, 52, '#F4F2FF', r)
      : back ? `<path d="M${R(cx + 28)} ${cy}H${R(cx + carW - r)}q${r} 0 ${r} ${r}V${cy + 43}q0 ${r} -${r} ${r}H${R(cx + 6)}q-9 0 -6 -12Q${R(cx + 6)} ${cy} ${R(cx + 28)} ${cy}Z" fill="#F4F2FF"/>`
        : `<path d="M${R(cx + carW - 28)} ${cy}H${R(cx + r)}q-${r} 0 -${r} ${r}V${cy + 43}q0 ${r} ${r} ${r}H${R(cx + carW - 6)}q9 0 6 -12Q${R(cx + carW - 6)} ${cy} ${R(cx + carW - 28)} ${cy}Z" fill="#F4F2FF"/>`
    const beam = !engine ? '' : back ? `<path d="M${R(cx)} ${cy + 36}L${R(cx - 60)} ${cy + 20}V${cy + 60}Z" fill="${DEEP.amber}" opacity=".35"/>` : `<path d="M${R(cx + carW)} ${cy + 36}L${R(cx + carW + 90)} ${cy + 14}V${cy + 60}Z" fill="${DEEP.amber}" opacity=".35"/>`
    const wheels = [18, carW - 18].map(o => `<circle cx="${R(cx + o)}" cy="${cy + 54}" r="7" fill="#2A2150" stroke="#8D83C4" stroke-width="2.5"/>`).join('')
    return beam + (i ? rect(cx - 6, cy + 36, 7, 5, '#8D83C4') : '') + shape + rect(cx + (engine && back ? 5 : 0), cy + 38, carW - (engine ? 5 : 0), 5, colors[i % 5]) + wheels + text(cx + carW / 2, cy + 26, name, carW > 100 ? 17 : 15.5, '#141B3C', `${mid} class="b"`)
  }).join('')
  return out + `<g clip-path="url(#t${tag})"><g class="sway">${bodies}</g></g>`
}

function tank(name, x, y, w, h, color, phone, i) {
  const e = phone ? 8 : 12, cx = x + w / 2
  let out = `<path d="M${x} ${y}V${y + h}A${w / 2} ${e} 0 0 0 ${x + w} ${y + h}V${y}Z" fill="${color}"/>`
  out += `<path d="M${x + w * 0.72} ${y}V${R(y + h + e * 0.85)}A${w / 2} ${e} 0 0 0 ${x + w} ${y + h}V${y}Z" fill="#000" opacity=".16"/>`
  out += `<ellipse cx="${cx}" cy="${y}" rx="${w / 2}" ry="${e}" fill="#FFF" opacity=".95"/><ellipse class="glow" cx="${cx}" cy="${y}" rx="${w / 2 - 6}" ry="${e - 4}" fill="${color}" style="animation-delay:-${i * 0.7}s"/>`
  if (phone) return out + text(0, 0, name, 15, '#141B3C', `${mid} class="b" transform="translate(${cx + 5} ${y + h / 2 + 8}) rotate(-90)"`)
  return out + `<path d="M${x} ${y + 30}A${w / 2} ${e} 0 0 0 ${x + w} ${y + 30}" fill="none" stroke="#141B3C" stroke-opacity=".3" stroke-width="2"/>` + text(cx, y + 65, name, 16.5, '#141B3C', `${mid} class="b"`)
}

function prism(px, py, from, tanks, colors, labelRight) {
  const beams = tanks.slice(0, 3).map(([tx, ty], i) => `<path class="flow" d="M${px + (i - 1) * 8} ${py + 14}L${tx} ${ty}" stroke="${colors[i]}" style="animation-delay:-${i * 0.3}s"/><path d="M${px + (i - 1) * 8} ${py + 14}L${tx} ${ty}" stroke="${colors[i]}" opacity=".3"/>`).join('')
  const [rx, ry] = tanks[3]
  return `<g fill="none" stroke-width="5" stroke-linecap="round"><path d="M${px} ${from}V${py - 10}" stroke="#FFF" opacity=".35"/><path class="flow" d="M${px} ${from}V${py - 10}" stroke="#FFF"/>${beams}<path d="M${rx} ${from}V${ry}" stroke="${colors[3]}" opacity=".3"/><path class="flow" d="M${rx} ${from}V${ry}" stroke="${colors[3]}"/></g>`
    + `<path d="M${px} ${py - 24}L${px + 27} ${py + 20}H${px - 27}Z" fill="#EDEBFF" stroke="#FFF" stroke-width="2"/><path d="M${px} ${py - 24}L${px + 27} ${py + 20}L${px + 3} ${py + 20}Z" fill="${DEEP.violet}" opacity=".55"/>`
    + text(px + (labelRight ? 36 : -36), py + 4, 'Prisma', 16.5, DEEP.text, `class="b" text-anchor="${labelRight ? 'start' : 'end'}"`)
}

const tree = (x, g, s) => `<rect x="${x - 2}" y="${g - 14}" width="4" height="14" fill="#5B3F2E"/><circle cx="${x}" cy="${g - 22}" r="12" fill="${s.tree}"/>`
const cloud = (x, y, s, label) => `<g class="drift"><path d="M${x} ${y + 34}a17 17 0 0 1 2-34a25 25 0 0 1 46-8a20 20 0 0 1 32 12a15 15 0 0 1 0 30Z" fill="${s.cloud}"/>${label ? text(x + 40, y + 24, label, 18, s.cloudInk, `${mid} class="b"`) : ''}</g>`

function city(mode, phone) {
  const s = SKY[mode], rand = rng(phone ? 77 : 41)
  const W = phone ? 320 : 846, G = phone ? 412 : 410, L = phone
    ? { t1: 448, t2: 572, prism: 730, tank: 782, tankH: 108, base: 930, H: 1050 }
    : { t1: 452, prism: 608, tank: 668, tankH: 92, base: 806, H: 896 }
  const colors = [DEEP.cyan, DEEP.amber, '#6EE7A8', DEEP.pink]
  let o = ''
  // sky
  o += rect(0, 0, W, G + 4, 'url(#sky)')
  if (mode === 'night') {
    for (let i = 0; i < (phone ? 60 : 120); i++) { const r = rand(), x = rand() * W, y = rand() * (G - 150); if (y < 150 && x < (phone ? 262 : 575)) continue; o += `<circle cx="${R(x)}" cy="${R(y)}" r="${R(0.6 + r * 1.1)}" fill="#FFF"${r > 0.72 ? ` class="blink" style="animation-delay:-${R(rand() * 9)}s"` : ' opacity=".7"'}/>` }
    o += phone ? `<circle cx="284" cy="44" r="17" fill="#FFE9B0"/><circle cx="277" cy="39" r="15" fill="#0D1231"/>` : `<circle cx="786" cy="66" r="28" fill="#FFE9B0"/><circle cx="774" cy="58" r="25" fill="#10143A"/>`
  } else o += phone ? `<circle cx="284" cy="44" r="30" fill="#FFF" opacity=".35"/><circle cx="284" cy="44" r="19" fill="#FFC94D"/>` : `<circle cx="786" cy="66" r="48" fill="#FFF" opacity=".35"/><circle cx="786" cy="66" r="31" fill="#FFC94D"/>`
  const skyline = (seed, base, vary, fill) => { const q = rng(seed); let d = `M0 ${G}`, x = 0; while (x < W) { const w = 22 + q() * 34, y = G - base - q() * vary; d += `V${R(y)}H${R(Math.min(W, x + w))}`; x += w } return `<path d="${d}V${G}Z" fill="${fill}"/>` }
  o += skyline(9, 90, 70, s.hillA) + skyline(23, 45, 60, s.hillB)
  o += phone ? cloud(30, 172, s, 'AWS') : cloud(616, 46, s, 'AWS') + cloud(-30, 176, { ...s, cloud: s.cloud + '99' })
  // name
  o += phone
    ? text(18, 62, 'Somanath', 50, s.ink, 'class="h" letter-spacing="-1.8"') + text(18, 108, 'Reddy', 50, s.ink, 'class="h" letter-spacing="-1.8"') + text(20, 137, 'Full Stack Developer', 18.5, s.soft, 'class="b"')
    : text(36, 98, 'Somanath Reddy', 68, s.ink, 'class="h" letter-spacing="-2.4"') + text(40, 134, 'Full Stack Developer', 24, s.soft, 'class="b"')
  // street
  const plan = phone ? [[6, 58, 142], [68, 58, 162], [130, 60, 148], [194, 58, 186], [256, 58, 170]] : [[36, 116, 142], [166, 126, 176], [306, 132, 158], [452, 128, 216], [594, 126, 254]]
  o += FRONTEND.map((n, i) => building(n, i, ...plan[i], G, s, rand, phone)).join('')
  if (!phone) o += [159, 299, 445, 587].map(x => tree(x, G, s)).join('')
  o += rect(0, G, W, 12, s.street)
  // ground
  const cut = [G + 12, phone ? 690 : 572, phone ? 916 : 786]
  o += rect(0, cut[0], W, L.H - cut[0], DEEP.soil[0]) + rect(0, cut[1], W, L.H - cut[1], DEEP.soil[1]) + rect(0, cut[2], W, L.H - cut[2], DEEP.soil[2])
  for (let i = 0; i < (phone ? 40 : 95); i++) { const y = cut[0] + 6 + rand() * (cut[2] - cut[0] - 10); o += `<ellipse cx="${R(rand() * W)}" cy="${R(y)}" rx="${R(2 + rand() * 6)}" ry="${R(1.5 + rand() * 2.5)}" fill="${DEEP.pebble}" opacity=".7"/>` }
  // backend
  const clip = (id, x, y, w) => `<clipPath id="t${id}"><rect x="${x}" y="${y}" width="${w}" height="108" rx="22"/></clipPath>`
  let clips
  if (phone) {
    clips = clip(1, 8, L.t1, 304) + clip(2, 8, L.t2, 304)
    o += tunnel(8, L.t1, 304, BACKEND.slice(2), 90, false, 1) + tunnel(8, L.t2, 304, BACKEND.slice(0, 2).reverse(), 104, true, 2)
  } else { clips = clip(1, 24, L.t1, 720); o += tunnel(24, L.t1, 720, BACKEND, 122, false, 1) }
  // data
  const tw = phone ? 60 : 136, tx = i => phone ? 16 + i * 76 : 36 + i * 178
  const from = (phone ? L.t2 : L.t1) + 108
  o += prism(phone ? 122 : 282, L.prism, from, DATA.map((_, i) => [tx(i) + tw / 2, L.tank]), colors, true)
  o += DATA.map((n, i) => tank(n, tx(i), L.tank, tw, L.tankH, colors[i], phone, i)).join('')
  // languages, the foundation
  if (phone) LANGUAGES.forEach((n, i) => { const bx = 10 + (i % 2) * 152, by = L.base + (i >> 1) * 54; o += rect(bx, by, 148, 48, i % 3 ? '#4B3F86' : '#5A4C9C', 5) + text(bx + 74, by + 30, n, 17, DEEP.text, `${mid} class="b"`) })
  else LANGUAGES.forEach((n, i) => { const bx = 24 + i * 201; o += rect(bx, L.base, 195, 62, i % 2 ? '#4B3F86' : '#5A4C9C', 6) + rect(bx, L.base + 54, 195, 8, '#000', 4, 'opacity=".18"') + text(bx + 97.5, L.base + 38, n, 20, DEEP.text, `${mid} class="b"`) })
  // a lift that carries each request from the street to the data and back
  if (!phone) {
    const bottom = L.tank + L.tankH + 12
    o += rect(768, G + 12, 44, bottom - G - 12, DEEP.tunnel, 6) + `<path d="M775 ${G + 14}V${bottom - 2}M805 ${G + 14}V${bottom - 2}" stroke="#6B62A0" stroke-width="2"/>`
    o += rect(744, L.t1 + 70, 26, 24, DEEP.tunnel) + rect(706, L.tank + 40, 64, 6, DEEP.pink, 3)
    o += `<path d="M762 ${G}V${G - 36}Q790 ${G - 62} 818 ${G - 36}V${G}Z" fill="#0F1230"/><path d="M762 ${G - 36}Q790 ${G - 62} 818 ${G - 36}Z" fill="${DEEP.cyan}"/>` + rect(774, G - 28, 32, 28, s.lit, 2)
    o += `<g class="lift">${rect(774, G + 18, 32, 40, DEEP.cyan, 6)}${rect(780, G + 25, 20, 16, '#FFF', 3)}</g>`
  }
  const title = `Somanath Reddy, Full Stack Developer. A cutaway city that shows the whole stack. Street level, frontend: ${FRONTEND.join(', ')}. In the sky: AWS. Underground, a backend train: ${[...BACKEND].reverse().join(', ')}. Below it, Prisma and the databases: ${DATA.join(', ')}. The foundation, languages: ${LANGUAGES.join(', ')}.`
  const drop = phone ? 0 : L.tank + L.tankH - G - 52
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${L.H}" width="${W}" height="${L.H}" role="img" aria-label="${title}">
<title>${title}</title>
<style>
text{font-family:${FONT}}.b{font-weight:600}.h{font-weight:800}
.spin{animation:spin 14s linear infinite}.fast{animation-duration:5s}
.blink{animation:blink 9s ease-in-out infinite}.beacon{animation:blink 2.4s ease-in-out infinite}
.glow{animation:glow 2.8s ease-in-out infinite}
.pass{animation:pass 1.1s linear infinite}.back{animation-direction:reverse}
.sway{animation:sway .9s ease-in-out infinite alternate}
.drift{animation:drift 11s ease-in-out infinite alternate}
.flow{stroke-dasharray:4 20;animation:flow 1s linear infinite}
.lift{animation:lift 12s ease-in-out infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes blink{0%,88%,100%{opacity:1}94%{opacity:.25}}
@keyframes glow{50%{opacity:.35}}
@keyframes pass{to{transform:translateX(-80px)}}
@keyframes sway{to{transform:translateY(-1.2px)}}
@keyframes drift{from{transform:translateX(-8px)}to{transform:translateX(12px)}}
@keyframes flow{to{stroke-dashoffset:-24}}
@keyframes lift{0%,10%{transform:translateY(0)}45%,60%{transform:translateY(${drop}px)}95%,100%{transform:translateY(0)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.top}"/><stop offset="1" stop-color="${s.low}"/></linearGradient>${clips}<clipPath id="card"><rect width="${W}" height="${L.H}" rx="${phone ? 14 : 18}"/></clipPath></defs>
<g clip-path="url(#card)">${o}</g>
</svg>
`
}

for (const mode of ['day', 'night']) for (const phone of [false, true])
  writeFileSync(join(OUT, `city-${phone ? 'phone' : 'wide'}-${mode}.svg`), city(mode, phone))
console.log('Wrote 4 pictures')
