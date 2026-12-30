import { validJury } from './jury-model.js'
// One metre in the model is 100 units. Stride phase and the lean are independent of
// the crossing order. A sample can only be assessed against other recorded samples.
export const races = [
  { hz: 50, cross: [0.414, 0.433], phase: [0.258, 0.93], speed: [795, 817], lean: [0.56, 0.25] },
  { hz: 100, cross: [0.467, 0.428], phase: [0.935, 0.2], speed: [745, 812], lean: [0.27, 0.52] },
  { hz: 12, cross: [0.437, 0.478], phase: [0.72, 0.94], speed: [757, 820], lean: [0.3, 0.46] },
  { hz: 60, cross: [0.434, 0.445], phase: [0.97, 0.46], speed: [731, 850], lean: [0.28, 0.59] },
  { hz: 100, cross: [0.472, 0.459], phase: [0.42, 0.81], speed: [791, 778], lean: [0.55, 0.25] },
  { hz: 25, cross: [0.423, 0.418], phase: [0.22, 0.36], speed: [849, 803], lean: [0.32, 0.44] },
]
export const limit = (r) => Math.ceil(r.hz * 0.89)
export const sourceTime = (r, k) => k / r.hz
export const frame = (r, t) => Math.min(limit(r), Math.max(0, Math.round(t * r.hz)))
export const contact = (r, k) => r.cross.map((t) => sourceTime(r, k) >= t)
export function first(r) {
  return Math.ceil(r.hz * Math.min(...r.cross) - 1e-8)
}
export function decide(r) {
  const [a, b] = contact(r, first(r))
  return a && b ? 2 : a ? 0 : 1
}
export function judge(r, k, pick, view) {
  const answer = decide(r),
    correct = first(r)
  const reason =
    view === 'angle'
      ? 'angle'
      : k !== correct
        ? k < correct
          ? 'early'
          : 'late'
        : pick !== answer
          ? 'order'
          : 'ok'
  return { answer, correct, reason, ok: reason === 'ok' }
}
const angle = (t) => Math.PI * 2 * t
// Relative ankle targets for ground contact, push-off, recovery and swing.
// Equal link lengths prevent the knee from dislocating or feet stretching on kick.
const track = [
  [0, 31, -10],
  [0.07, 4, -10],
  [0.15, -27, -9],
  [0.24, -56, -25],
  [0.34, -68, -58],
  [0.47, -49, -78],
  [0.59, -9, -66],
  [0.68, 18, -44],
  [0.81, 54, -34],
  [0.9, 54, -25],
  [1, 31, -10],
]
function ankle(phase) {
  let i = 1
  while (track[i][0] < phase) i++
  const [a, x, y] = track[i - 1],
    [b, u, v] = track[i],
    f = (phase - a) / (b - a)
  return [x + (u - x) * f, y + (v - y) * f]
}
function leg(hip, t, launch, side) {
  let [dx, fy] = ankle(t)
  const released = launch?.feet[side] ?? 1
  if (released < 1) {
    // Keep each spike planted on its own block until that foot pushes away.
    const planted = (side ? -6041 : -6082) - hip[0]
    dx = planted + released * (dx - planted)
    fy = -10 + released * (fy + 10)
  }
  const dy = fy - hip[1],
    length = Math.min(92, Math.hypot(dx, dy)),
    theta = Math.atan2(dx, dy)
  const bend = Math.acos(Math.max(-1, Math.min(1, length / 92)))
  const foot = [hip[0] + length * Math.sin(theta), hip[1] + length * Math.cos(theta)]
  const knee = [hip[0] + 46 * Math.sin(theta + bend), hip[1] + 46 * Math.cos(theta + bend)]
  return { knee, foot, tilt: (0.08 + Math.sin(angle(t - 0.03)) * 0.75) * released }
}
function arm(shoulder, t, launch, side) {
  const swing = launch?.hands ?? 1
  const phi = (-0.38 - 1.02 * Math.cos(angle(t + 0.11))) * swing + (1-swing) * (side ? .02 : -.18)
  const elbow = [shoulder[0] + 33 * Math.sin(phi), shoulder[1] + 33 * Math.cos(phi)]
  const theta = phi + (1.68 + 0.1 * Math.cos(angle(t - 0.18))) * swing + (1-swing)*.32
  const wrist = [elbow[0] + 28 * Math.sin(theta), elbow[1] + 28 * Math.cos(theta)]
  return { elbow, wrist, theta }
}
export function pose(r, k, lane, motion) {
  const time = sourceTime(r, k),
    elapsed = time - r.cross[lane],
    lead = motion?.lead ?? elapsed * r.speed[lane]
  const phase = (((motion?.stride ?? (r.phase[lane] + elapsed / 0.464)) % 1) + 1) % 1
  const lean = 0.21 + (r.lean[lane] - 0.21) * Math.exp(-((elapsed / 0.18) ** 2)) + (motion?.pitch ?? 0)
  const sy = Math.sin(lean),
    cy = Math.cos(lean)
  const y = -71 + (motion?.lower ?? 0) + (-22 + 3.5 * Math.cos(angle(phase * 2 - 0.18))) * (motion?.rise ?? 1)
  const contour = [
    [-14, 2],
    [-13, -18],
    [-15, -34],
    [-11, -52],
    [0, -56],
    [10, -52],
    [14, -43],
    [15, -36],
    [14, -30],
    [11, -22],
    [12, -7],
    [14, 3],
    [5, 6],
    [-7, 6],
  ]
  const tip = Math.max(...contour.map(([x, y]) => x * cy - y * sy))
  const hip = [lead - tip, y]
  const transform = ([x, y]) => [hip[0] + x * cy - y * sy, hip[1] + x * sy + y * cy]
  const torso = contour.map(transform)
  const shoulder = transform([0, -46])
  const head = transform([4, -70])
  const sides = [(phase + 0.5) % 1, phase].map((t, i) => ({ ...leg(hip, t, motion, i), ...arm(shoulder, t, motion, i) }))
  return { phase, lean, lead, hip, torso, head, shoulder, sides }
}
export function initial() {
  return {
    race: 0,
    frame: first(races[0]) - 1,
    view: 'side',
    mask: false,
    zoom: false,
    prediction: null,
    vote: null,
    pinned: null,
    pick: null,
    book: [],
  }
}
export function clean(s) {
  try {
    const id = (k) => Number.isInteger(k) && k >= 0 && k < races.length
    const tick = (r, n) => Number.isInteger(n) && n >= 0 && n <= limit(r)
    if (
      !id(s.race) ||
      !tick(races[s.race], s.frame) ||
      !['side', 'angle', 'scan'].includes(s.view) ||
      typeof s.mask !== 'boolean' ||
      typeof s.zoom !== 'boolean'
    )
      return null
    const choice = (n) => [null, 0, 1, 2].includes(n)
    if (![s.prediction, s.vote, s.pick].every(choice)) return null
    if (s.pinned !== null && (!s.pinned || !tick(races[s.race], s.pinned))) return null
    if (!Array.isArray(s.book) || s.book.length > races.length) return null
    const book = []
    for (const { race, pick, capture, prediction, vote } of s.book) {
      if (
        !id(race) ||
        !tick(races[race], capture) ||
        pick === null ||
        ![pick, prediction, vote].every(choice) ||
        book.some((b) => b.race === race)
      )
        return null
      if (!judge(races[race], capture, pick, 'side').ok) return null
      book.push({ race, pick, capture, prediction, vote })
    }
    const { race, frame, view, mask, zoom, prediction, vote, pinned, pick } = s
    const work = { race, frame, view, mask, zoom, prediction, vote, pinned, pick, book }
    if ('jury' in s) {
      if (!validJury(s.jury)) return null
      work.jury = structuredClone(s.jury)
    }
    return work
  } catch {
    return null
  }
}

// The book is earned evidence. A preview is a single, fixed approach shot,
// selected independently of the crossing order and of the first sample at the line.
export function albumFrames(r, record) {
  return record ? [record.capture - 1, record.capture] : [frame(r, 0.34)]
}
export function verdictSaved(s) {
  return s.book.some(b => b.race === s.race && b.capture === s.pinned &&
    b.pick === s.pick && b.prediction === s.prediction && b.vote === s.vote)
}
export function ballotStage(s) {
  // The earlier app allowed collecting evidence without either first impression.
  // Keep that record intact without pretending to know the missing votes.
  if (verdictSaved(s)) return 'closed'
  return s.prediction === null ? 'first' : s.vote === null ? 'second' : 'closed'
}
export const approach = r => first(r) - Math.max(2, Math.round(r.hz * 0.065))
export function stripFrames(r, k, width) {
  const count = Math.min(width < 500 ? 7 : 11, limit(r) + 1)
  const start = Math.max(0, Math.min(k - Math.floor(count / 2), limit(r) + 1 - count))
  return Array.from({ length: count }, (_, i) => start + i)
}
// The spacing between recorded frames is measurable. The finishing margin
// is not. Compute the spacing before rounding the individual timestamps.
export function frameInterval(r, from, to) {
  return Number(((to - from) * 1000 / r.hz).toFixed(1)) + ' ms'
}
// Offset changes which frames the lower-rate camera keeps. It cannot add
// an unrecorded frame, or resolve a gap by looking at hidden crossing times.
export function samplePair(r, step, offset = 0) {
  if (!Number.isSafeInteger(step) || step < 1 ||
      !Number.isSafeInteger(offset) || offset < 0 || offset >= step ||
      offset > limit(r) || contact(r, offset).some(Boolean)) return null
  for (let k = offset + step; k <= limit(r); k += step) {
    const [a, b] = contact(r, k)
    if (a || b) return { stages: [k - step, k], hz: r.hz / step, answer: a && b ? 2 : a ? 0 : 1 }
  }
  return null
}
