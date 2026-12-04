// Coastline: a sea coast with a lighthouse on a headland, under a wide sky.
// Morning in light mode, a moonlit night in dark. Pure vector, built as a string.
//
// The scene is built again whenever the session's state changes, and a new
// document starts its animations from zero. So every loop is given a negative
// delay worked out from the clock: the swell carries on from where it was.

const W = 1600
const H = 1000
const HORIZON = 500

// Seconds the working parts take to arrive, and to leave once the turn ends.
export const ARRIVE_SECONDS = 3
export const SETTLE_SECONDS = 6

// How long a tool call's flight stays in the sky: gulls cross slowly by day,
// a shooting star is quick by night, and a failed call's cloud rolls past.
export const FLIGHT_SECONDS = 11
export const STAR_SECONDS = 2.6
export const CLOUD_SECONDS = 16

// Seconds the fog bank takes to move to a new level as the context fills,
// and how long the light lasts when a compaction clears it.
export const WEATHER_SECONDS = 5
export const CLEARING_SECONDS = 9

// How long the lamp flashes red after a failed call.
export const FLARE_SECONDS = 6

// The sides of the scene: the outer three tenths at the left and the right.
// The app lays the conversation over the middle, so what moves keeps to these.
const SIDE = 0.3 * W

// The lighthouse stands on a headland at the right, its lamp here.
const LAMP = [1450, 384]

// A small seeded generator, so the scene is the same every time it is built.
function seeded(seed) {
  let a = seed >>> 0

  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function stars(seed, count, className) {
  const rnd = seeded(seed)
  let out = `<g class="${className}">`

  for (let i = 0; i < count; i += 1) {
    const x = Math.round(rnd() * W)
    const y = Math.round(rnd() * rnd() * 640)
    const r = (0.6 + rnd() * 1.1).toFixed(1)
    const o = (0.45 + rnd() * 0.5).toFixed(2)

    out += `<circle cx="${x}" cy="${y}" r="${r}" opacity="${o}"/>`
  }

  return `${out}</g>`
}

// A band of sea: a gentle wave line from beyond the left edge to beyond the
// right, so it can drift either way and never show an end.
function wavePath(base, amp, length, phase) {
  let d = `M-260 ${H}`

  for (let x = -260; x <= W + 260; x += 20) {
    d += `L${x} ${(base + amp * Math.sin(x / length + phase)).toFixed(1)}`
  }

  return `${d}L${W + 260} ${H}Z`
}

// The light on the water under the sun or the moon: short strokes that widen
// toward the shore.
function glade(seed, cx) {
  const rnd = seeded(seed)
  let out = ''

  for (let i = 0; i < 16; i += 1) {
    const y = HORIZON + 8 + i * 20
    const w = 30 + i * 12 + rnd() * 30
    const x = Math.round(cx - w / 2 + (rnd() - 0.5) * (20 + i * 6))
    const o = (0.75 - i * 0.04).toFixed(2)

    out += `<rect class="t${1 + (i % 3)}" x="${x}" y="${y}" width="${Math.round(w)}" height="3" rx="1.5" opacity="${o}"/>`
  }

  return out
}

// Where a shooting star sets off, drawn for each flight: at one side of the
// sky, and placed so that its whole fall stays on that side.
const STAR_SIDES = [
  [30, SIDE - 10],
  [W - SIDE + 10, W - 30],
]

function starStart(at, vx) {
  const rnd = seeded((Math.floor(at) + 13) % 2147483647)
  const [x0, x1] = STAR_SIDES[rnd() < 0.5 ? 0 : 1]
  const low = x0 + Math.max(0, -vx)
  const high = x1 - Math.max(0, vx)

  return [Math.round(low + rnd() * (high - low)), Math.round(50 + rnd() * 200)]
}

// One loop, picked up where the clock says it is.
function loop(name, seconds, t, { alternate = true, offset = 0 } = {}) {
  const cycle = alternate ? seconds * 2 : seconds
  const at = ((t + offset) % cycle).toFixed(2)

  return alternate
    ? `animation: ${name} ${seconds}s ease-in-out -${at}s infinite alternate;`
    : `animation: ${name} ${seconds}s linear -${at}s infinite;`
}

function style(t, work, sky, weather, lamp) {
  return `
:root {
  --sky-top: #a9c9d3;
  --sky-mid: #e8dcc6;
  --sky-low: #f5d9ad;
  --sun: #fff0cc;
  --glint: #fff6dd;
  --sea-1: #6aa5a9;
  --sea-2: #4a8a90;
  --sea-3: #2f6a71;
  --sea-4: #24575d;
  --sand-1: #e3d0a9;
  --sand-2: #cfb68a;
  --rock: #66736f;
  --tower: #f1ece2;
  --band: #b8473a;
  --wisp: #ffffff;
  --wisp-o: 0.55;
  --beam-o: 0.28;
  --day: 1;
  --bird: #2b3a3e;
  --deck: #f4efe6;
  --break: #fff2d2;
  --break-o: 0.9;
  --cloud: #5e6d70;
  --cloud-o: 0.42;
  --night: 0;
}
@media (prefers-color-scheme: dark) {
  :root {
    --sky-top: #06121a;
    --sky-mid: #0d2430;
    --sky-low: #1b3a44;
    --sun: #e8eef0;
    --glint: #dfe9ea;
    --sea-1: #143a44;
    --sea-2: #0f2f38;
    --sea-3: #0a242b;
    --sea-4: #071b21;
    --sand-1: #26322f;
    --sand-2: #1c2624;
    --rock: #0d1719;
    --tower: #1c2a2d;
    --band: #4a2420;
    --wisp: #cfe3e6;
    --wisp-o: 0.3;
    --beam-o: 0.5;
    --day: 0;
    --bird: #cfe3e6;
    --deck: #3a5258;
    --break: #b9d8e0;
    --break-o: 0.5;
    --cloud: #02080a;
    --cloud-o: 0.7;
    --night: 1;
  }
}
.s1 { stop-color: var(--sky-top); }
.s2 { stop-color: var(--sky-mid); }
.s3 { stop-color: var(--sky-low); }
.u1 { stop-color: var(--sun); stop-opacity: 0.9; }
.u2 { stop-color: var(--sun); stop-opacity: 0; }
.v1 { stop-color: var(--wisp); stop-opacity: 1; }
.v2 { stop-color: var(--wisp); stop-opacity: 0; }
.sun { fill: var(--sun); }
.glint { fill: var(--glint); }
.sea1 { fill: var(--sea-1); }
.sea2 { fill: var(--sea-2); }
.sea3 { fill: var(--sea-3); }
.sea4 { fill: var(--sea-4); }
.sand1 { fill: var(--sand-1); }
.sand2 { fill: var(--sand-2); }
.rock { fill: var(--rock); }
.tower { fill: var(--tower); }
.band { fill: var(--band); }
.wisps { opacity: var(--wisp-o); }
.beam { opacity: var(--beam-o); }
.night { opacity: var(--night); }
.day { opacity: var(--day); }
.bird { fill: none; stroke: var(--bird); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.c1 { stop-color: var(--cloud); stop-opacity: 1; }
.c2 { stop-color: var(--cloud); stop-opacity: 0.85; }
.c3 { stop-color: var(--cloud); stop-opacity: 0; }
.cloud { opacity: var(--cloud-o); }
.k1 { stop-color: var(--deck); stop-opacity: 1; }
.k2 { stop-color: var(--deck); stop-opacity: 0.9; }
.k3 { stop-color: var(--deck); stop-opacity: 0; }
.r1 { stop-color: var(--break); stop-opacity: 1; }
.r2 { stop-color: var(--break); stop-opacity: 0; }
.break { opacity: var(--break-o); }
.stars { fill: #e6f2f4; }
.cap { fill: none; stroke: #ffffff; stroke-width: 2.5; stroke-linecap: round; opacity: 0.7; }
@keyframes drift-a { from { transform: translateX(-120px); } to { transform: translateX(120px); } }
@keyframes drift-b { from { transform: translateX(100px); } to { transform: translateX(-100px); } }
@keyframes twinkle { from { opacity: 1; } to { opacity: 0.55; } }
@keyframes breathe { from { opacity: 1; } to { opacity: 0.8; } }
@keyframes sweep { from { transform: rotate(-14deg); } to { transform: rotate(10deg); } }
@keyframes gust { from { transform: translateX(-1800px); } to { transform: translateX(1800px); } }
@keyframes arrive { from { opacity: 0; } to { opacity: 1; } }
@keyframes settle { from { opacity: 1; } to { opacity: 0; } }
.m1 { ${loop('drift-a', 110, t)} }
.m2 { ${loop('drift-b', 90, t)} }
.m3 { ${loop('drift-a', 70, t)} }
.m4 { ${loop('drift-b', 55, t)} }
.t1 { ${loop('twinkle', 3, t)} }
.t2 { ${loop('twinkle', 4.4, t)} }
.t3 { ${loop('twinkle', 6.1, t)} }
.breathe { ${loop('breathe', 24, t)} }
.sweep { ${loop('sweep', 7, t)} }
.w1 { ${loop('gust', 22, t, { alternate: false })} }
.w2 { ${loop('gust', 29, t, { alternate: false, offset: 9 })} }
.w3 { ${loop('gust', 18, t, { alternate: false, offset: 5 })} }
${work.css}
${lamp.css}
${sky.css}
${weather.css}
`
}

// How the working parts are shown: arriving while a turn runs, leaving for a
// few seconds after it ends, and otherwise not drawn at all.
function workLayer(state, nowMs) {
  if (state.changedAt === undefined) {
    return { isDrawn: false, isWorking: false, elapsed: 0, css: '', opacity: '0' }
  }
  const elapsed = Math.max(0, (nowMs - state.changedAt) / 1000)

  if (state.working) {
    const at = Math.min(elapsed, ARRIVE_SECONDS).toFixed(2)

    return {
      isDrawn: true,
      isWorking: true,
      elapsed,
      css: `.work { animation: arrive ${ARRIVE_SECONDS}s ease-out -${at}s both; }`,
      opacity: '1',
    }
  }

  if (elapsed >= SETTLE_SECONDS) {
    return { isDrawn: false, isWorking: false, elapsed, css: '', opacity: '0' }
  }

  return {
    isDrawn: true,
    isWorking: false,
    elapsed,
    css: `.work { animation: settle ${SETTLE_SECONDS}s ease-in -${elapsed.toFixed(2)}s both; }`,
    opacity: '0',
  }
}

// One working part's own arrival or leaving: it starts `wait` seconds after
// the turn started or ended, and takes `span`.
function part(name, work, wait, span) {
  const delay = (wait - work.elapsed).toFixed(2)

  return work.isWorking
    ? `.${name} { animation: arrive ${span}s ease-out ${delay}s both; }\n`
    : `.${name} { animation: settle ${span}s ease-in ${delay}s both; }\n`
}

// The lamp and its beam. The tower always stands. While Claude works the lamp
// lights and the beam sweeps the sky over the sea; when the turn ends it goes
// dark. A failed call in a turn makes the lamp flash red.
function lampLayer(state, work, nowMs) {
  let css = ''
  let body = ''

  if (!work.isDrawn) {
    return { css, body }
  }
  const flaredFor = state.cloudAt === undefined ? -1 : (nowMs - state.cloudAt) / 1000
  let flare = ''

  if (flaredFor >= 0 && flaredFor < FLARE_SECONDS) {
    css +=
      '@keyframes flare { 0% { opacity: 0; } 10% { opacity: 1; } 40% { opacity: 0.45; } 60% { opacity: 1; } 100% { opacity: 0; } }\n' +
      `.fl0 { animation: flare ${FLARE_SECONDS}s ease-out -${flaredFor.toFixed(2)}s both; }\n`
    flare = '<circle class="flare fl0" opacity="0" r="60" fill="url(#flare)"/>'
  }
  css += part('lamp', work, 0, work.isWorking ? 1 : 1.5)
  css += part('beam-on', work, work.isWorking ? 0.6 : 0, work.isWorking ? 2 : 1)
  body =
    `<g transform="translate(${LAMP[0]} ${LAMP[1]})">` +
    `<g class="beam"><g class="beam-on" opacity="${work.isWorking && work.elapsed >= 0.6 ? 1 : 0}"><g class="sweep">` +
    '<path d="M0 0L-1500 -170L-1500 70Z" fill="url(#beam)"/>' +
    '</g></g></g>' +
    `<g class="lamp" opacity="${work.isWorking ? 1 : 0}"><circle class="breathe" r="40" fill="url(#lampglow)"/><circle r="6" fill="#fff3c4"/></g>` +
    flare +
    '</g>'

  return { css, body }
}

// The tower: white with a red band by day, a dark shape by night, on its rock.
function lighthouse() {
  const [x, y] = LAMP

  return (
    `<path class="rock" d="M1300 ${HORIZON + 70}L1370 ${y + 90}L1420 ${y + 80}L1500 ${y + 82}L1600 ${y + 95}L1600 ${HORIZON + 130}Z"/>` +
    `<path class="tower" d="M${x - 14} ${y + 84}L${x - 9} ${y + 10}L${x + 9} ${y + 10}L${x + 14} ${y + 84}Z"/>` +
    `<path class="band" d="M${x - 12.3} ${y + 58}L${x - 11.3} ${y + 42}L${x + 11.3} ${y + 42}L${x + 12.3} ${y + 58}Z"/>` +
    `<path class="rock" d="M${x - 12} ${y + 10}L${x + 12} ${y + 10}L${x + 12} ${y + 6}L${x - 12} ${y + 6}Z"/>` +
    `<path class="rock" d="M${x - 8} ${y - 6}L${x + 8} ${y - 6}L${x} ${y - 18}Z"/>`
  )
}

// While Claude works, the swell picks up: whitecaps break on the nearer bands,
// and a breeze crosses the scene.
function swell(opacity) {
  const caps = [
    [140, 700], [380, 735], [620, 712], [980, 742], [1240, 705], [1500, 730],
    [260, 790], [760, 805], [1110, 795], [1420, 812],
  ]

  return (
    `<g class="work" opacity="${opacity}">` +
    '<g class="m3">' +
    caps.map(([x, y], i) => `<path class="cap t${1 + (i % 3)}" d="M${x - 22} ${y}q11 -7 22 0q11 -7 22 0"/>`).join('') +
    '</g>' +
    '<g class="wisps">' +
    '<ellipse class="w1" cx="500" cy="260" rx="420" ry="6" fill="url(#gust)"/>' +
    '<ellipse class="w2" cx="1100" cy="380" rx="360" ry="8" fill="url(#gust)"/>' +
    '<ellipse class="w3" cx="800" cy="620" rx="460" ry="5" fill="url(#gust)"/>' +
    '</g></g>'
  )
}

// What each kind of tool call sends across the sky. A star's path is how far
// its head falls, across and down; a flock is a list of birds as x, y and size.
const KINDS = {
  edit: {
    color: '#ffd27a',
    star: [300, 330],
    bird: { from: [-320, 340], to: [1920, 270], flock: [[0, 0, 1.3]] },
  },
  shell: {
    color: '#cfe0ff',
    star: [-280, 300],
    bird: {
      from: [1920, 220],
      to: [-320, 260],
      flock: [[0, 0, 0.9], [50, -24, 0.8], [50, 24, 0.8], [100, -48, 0.75], [100, 48, 0.75]],
    },
  },
  web: {
    color: '#7ef0d0',
    star: [320, 240],
    bird: { from: [-320, 170], to: [1920, 110], flock: [[0, 0, 0.75], [-60, 10, 0.7], [-120, 20, 0.65]] },
  },
  other: {
    color: '#ffffff',
    star: [-300, 260],
    bird: { from: [1920, 430], to: [-320, 400], flock: [[0, 0, 0.95], [56, 18, 0.8]] },
  },
}

// A steady small shift for one flight, so two of a kind do not retrace a path.
function jitter(at, span) {
  const rnd = seeded(Math.floor(at) % 2147483647)

  return Math.round((rnd() - 0.5) * span)
}

function once(name, seconds, elapsed, easing) {
  return `animation: ${name} ${seconds}s ${easing} -${elapsed.toFixed(2)}s both;`
}

// The flights in the air now, and the cloud of a failed call. Each is drawn
// with no opacity of its own, so a surface that holds the scene still shows a
// clear sky and not a bird stopped in the middle of it.
function skyLayer(state, nowMs) {
  let css = ''
  let defs = ''
  let body = ''
  const kinds = new Set()

  ;(state.flights ?? []).forEach((flight, i) => {
    const kind = KINDS[flight.kind]
    const elapsed = (nowMs - flight.at) / 1000

    if (kind === undefined || elapsed < 0 || elapsed >= FLIGHT_SECONDS) {
      return
    }
    kinds.add(flight.kind)
    const dx = jitter(flight.at, 240)
    const dy = jitter(flight.at + 7, 90)

    css += `.d${i} { ${once(`bird-${flight.kind}`, FLIGHT_SECONDS, elapsed, 'linear')} }\n`
    body +=
      `<g class="day"><g transform="translate(${dx} ${dy})"><g class="d${i}" opacity="0">` +
      kind.bird.flock
        .map(
          ([x, y, size]) =>
            `<g transform="translate(${x} ${y}) scale(${size})"><path class="bird flap" d="M-28 2Q-15 -15 0 0Q15 -15 28 2"/></g>`,
        )
        .join('') +
      '</g></g></g>'

    if (elapsed < STAR_SECONDS) {
      const [vx, vy] = kind.star
      const angle = Math.round((Math.atan2(vy, vx) * 180) / Math.PI)
      const [sx, sy] = starStart(flight.at, vx)

      css += `.n${i} { ${once(`star-${flight.kind}`, STAR_SECONDS, elapsed, 'ease-in')} }\n`
      body +=
        `<g class="night"><g transform="translate(${sx} ${sy})"><g class="n${i}" opacity="0"><g transform="rotate(${angle})">` +
        `<path d="M0 0L-300 -2.2L-300 2.2Z" fill="url(#tail-${flight.kind})"/>` +
        `<circle r="11" fill="url(#halo-${flight.kind})"/><circle r="2.6" fill="#ffffff"/>` +
        '</g></g></g></g>'
    }
  })

  for (const name of kinds) {
    const { color, star, bird } = KINDS[name]

    css +=
      `@keyframes bird-${name} { 0% { transform: translate(${bird.from[0]}px, ${bird.from[1]}px); opacity: 0; } 6% { opacity: 1; } 94% { opacity: 1; } 100% { transform: translate(${bird.to[0]}px, ${bird.to[1]}px); opacity: 0; } }\n` +
      `@keyframes star-${name} { 0% { transform: translate(0px, 0px); opacity: 0; } 15% { opacity: 1; } 70% { opacity: 1; } 100% { transform: translate(${star[0]}px, ${star[1]}px); opacity: 0; } }\n`
    defs +=
      `<linearGradient id="tail-${name}" x1="1" y1="0" x2="0" y2="0">` +
      `<stop offset="0" stop-color="${color}" stop-opacity="1"/><stop offset="1" stop-color="${color}" stop-opacity="0"/>` +
      '</linearGradient>' +
      `<radialGradient id="halo-${name}" cx="0.5" cy="0.5" r="0.5">` +
      `<stop offset="0" stop-color="${color}" stop-opacity="0.8"/><stop offset="1" stop-color="${color}" stop-opacity="0"/>` +
      '</radialGradient>'
  }

  if (kinds.size > 0) {
    css += '@keyframes flap { from { transform: scaleY(1); } to { transform: scaleY(0.5); } }\n.flap { animation: flap 0.55s ease-in-out infinite alternate; }\n'
  }

  const cloudFor = state.cloudAt === undefined ? -1 : (nowMs - state.cloudAt) / 1000

  if (cloudFor >= 0 && cloudFor < CLOUD_SECONDS) {
    css +=
      '@keyframes cloud { 0% { transform: translate(-620px, 300px); opacity: 0; } 8% { opacity: 1; } 92% { opacity: 1; } 100% { transform: translate(2220px, 330px); opacity: 0; } }\n' +
      `.roll { ${once('cloud', CLOUD_SECONDS, cloudFor, 'linear')} }\n`
    defs +=
      '<radialGradient id="cloud" cx="0.5" cy="0.5" r="0.5"><stop class="c1" offset="0"/><stop class="c2" offset="0.55"/><stop class="c3" offset="1"/></radialGradient>'
    body +=
      '<g class="cloud"><g class="roll" opacity="0">' +
      '<ellipse cx="-170" cy="20" rx="190" ry="70" fill="url(#cloud)"/>' +
      '<ellipse cx="-30" cy="-25" rx="200" ry="90" fill="url(#cloud)"/>' +
      '<ellipse cx="150" cy="-5" rx="190" ry="80" fill="url(#cloud)"/>' +
      '<ellipse cx="280" cy="30" rx="160" ry="60" fill="url(#cloud)"/>' +
      '<ellipse cx="40" cy="45" rx="300" ry="62" fill="url(#cloud)"/>' +
      '</g></g>'
  }

  return { css, defs, body }
}

// How the fog bank looks at a level from 0 (clear) to 1 (the context is
// nearly full): thicker, and standing higher over the horizon.
export function deckLook(level) {
  const at = Math.min(1, Math.max(0, level))

  return { opacity: at <= 0 ? 0 : 0.35 + 0.6 * at, y: Math.round(220 * (1 - at)) }
}

function weatherLayer(state, nowMs) {
  let css = ''
  let defs = ''
  let body = ''
  const clearedFor = state.clearedAt === undefined ? -1 : (nowMs - state.clearedAt) / 1000

  if (clearedFor >= 0 && clearedFor < CLEARING_SECONDS) {
    css +=
      '@keyframes clearing { 0% { opacity: 0; } 30% { opacity: 1; } 100% { opacity: 0; } }\n' +
      `.clearing { ${once('clearing', CLEARING_SECONDS, clearedFor, 'ease-in-out')} }\n`
    defs +=
      '<radialGradient id="break" cx="0.5" cy="0.5" r="0.5"><stop class="r1" offset="0"/><stop class="r2" offset="1"/></radialGradient>'
    body +=
      '<g class="break"><ellipse class="clearing" opacity="0" cx="800" cy="420" rx="1100" ry="420" fill="url(#break)"/></g>'
  }
  const change = state.weather

  if (change !== undefined) {
    const elapsed = Math.min(Math.max(0, (nowMs - change.at) / 1000), WEATHER_SECONDS)
    const from = deckLook(change.from)
    const to = deckLook(change.to)
    const isGone = to.opacity <= 0 && elapsed >= WEATHER_SECONDS

    if (!isGone && (from.opacity > 0 || to.opacity > 0)) {
      css +=
        `@keyframes deck { from { opacity: ${from.opacity.toFixed(2)}; transform: translateY(${from.y}px); } to { opacity: ${to.opacity.toFixed(2)}; transform: translateY(${to.y}px); } }\n` +
        `.deck { ${once('deck', WEATHER_SECONDS, elapsed, 'ease-in-out')} }\n`
      defs +=
        '<radialGradient id="deck" cx="0.5" cy="0.5" r="0.5"><stop class="k1" offset="0"/><stop class="k2" offset="0.5"/><stop class="k3" offset="1"/></radialGradient>'
      body +=
        `<g class="deck" opacity="${to.opacity.toFixed(2)}" transform="translate(0 ${to.y})"><g class="m2">` +
        '<ellipse cx="800" cy="500" rx="1300" ry="150" fill="url(#deck)"/>' +
        '<ellipse cx="200" cy="440" rx="620" ry="170" fill="url(#deck)"/>' +
        '<ellipse cx="820" cy="420" rx="640" ry="150" fill="url(#deck)"/>' +
        '<ellipse cx="1420" cy="450" rx="600" ry="170" fill="url(#deck)"/>' +
        '</g></g>'
    }
  }

  return { css, defs, body }
}

/**
 * The scene as one SVG document.
 * `now` is the clock in milliseconds, `working` whether a turn is running, and
 * `changedAt` when that last changed (left out before the first turn), and
 * `startedAt` when the last turn started.
 * `flights` are the tool calls in the air, each a `kind` and the `at` it set
 * off, and `cloudAt` when the last failed call's cloud set off.
 * `weather` is the fog bank moving `from` one level `to` another since `at`,
 * and `clearedAt` when a compaction last cleared it.
 */
export function buildScene(state = {}) {
  const nowMs = state.now ?? 0
  const work = workLayer(state, nowMs)
  const sky = skyLayer(state, nowMs)
  const weather = weatherLayer(state, nowMs)
  const lamp = lampLayer(state, work, nowMs)

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">` +
    `<style>${style(nowMs / 1000, work, sky, weather, lamp)}</style>` +
    '<defs>' +
    '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">' +
    '<stop class="s1" offset="0"/><stop class="s2" offset="0.38"/><stop class="s3" offset="0.5"/>' +
    '</linearGradient>' +
    '<radialGradient id="halo" cx="0.5" cy="0.5" r="0.5"><stop class="u1" offset="0"/><stop class="u2" offset="1"/></radialGradient>' +
    '<linearGradient id="beam" x1="1" y1="0" x2="0" y2="0">' +
    '<stop offset="0" stop-color="#fff1c2" stop-opacity="1"/><stop offset="1" stop-color="#fff1c2" stop-opacity="0"/>' +
    '</linearGradient>' +
    '<radialGradient id="lampglow" cx="0.5" cy="0.5" r="0.5">' +
    '<stop offset="0" stop-color="#ffe7a0" stop-opacity="0.95"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<radialGradient id="flare" cx="0.5" cy="0.5" r="0.5">' +
    '<stop offset="0" stop-color="#ff4a3a" stop-opacity="0.95"/><stop offset="1" stop-color="#ff4a3a" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<radialGradient id="gust" cx="0.5" cy="0.5" r="0.5"><stop class="v1" offset="0"/><stop class="v2" offset="1"/></radialGradient>' +
    sky.defs +
    weather.defs +
    '</defs>' +
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    '<g class="night"><g class="stars">' +
    stars(11, 34, 't1') +
    stars(23, 30, 't2') +
    stars(37, 26, 't3') +
    '</g>' +
    '<circle cx="1120" cy="200" r="150" fill="url(#halo)"/><circle class="sun" cx="1120" cy="200" r="32"/>' +
    '</g>' +
    '<g class="day"><circle class="breathe" cx="1060" cy="390" r="260" fill="url(#halo)"/><circle class="sun" cx="1060" cy="390" r="50"/></g>' +
    sky.body +
    `<rect class="sea1" y="${HORIZON}" width="${W}" height="${H - HORIZON}"/>` +
    `<path class="sea1 m1" d="${wavePath(560, 4, 50, 0.3)}"/>` +
    `<path class="sea2 m2" d="${wavePath(630, 6, 70, 1.1)}"/>` +
    lighthouse() +
    `<path class="sea3 m3" d="${wavePath(730, 9, 90, 2.4)}"/>` +
    `<path class="sea4 m4" d="${wavePath(800, 10, 110, 0.7)}"/>` +
    '<g class="glint"><g class="day">' +
    glade(41, 1060) +
    '</g><g class="night">' +
    glade(43, 1120) +
    '</g></g>' +
    (work.isDrawn ? swell(work.opacity) : '') +
    `<path class="sand1" d="M0 ${H}L0 850Q300 790 620 860T1600 880L1600 ${H}Z"/>` +
    `<path class="sand2" d="M0 ${H}L0 925Q400 885 900 940T1600 950L1600 ${H}Z"/>` +
    weather.body +
    lamp.body +
    '</svg>'
  )
}
