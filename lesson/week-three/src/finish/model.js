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
function leg(hip, t) {
  const [dx, fy] = ankle(t)
  const dy = fy - hip[1],
    length = Math.min(92, Math.hypot(dx, dy)),
    theta = Math.atan2(dx, dy)
  const bend = Math.acos(Math.max(-1, Math.min(1, length / 92)))
  const foot = [hip[0] + length * Math.sin(theta), hip[1] + length * Math.cos(theta)]
  const knee = [hip[0] + 46 * Math.sin(theta + bend), hip[1] + 46 * Math.cos(theta + bend)]
  return { knee, foot, tilt: 0.08 + Math.sin(angle(t - 0.03)) * 0.75 }
}
function arm(shoulder, t) {
  const phi = -0.38 - 1.02 * Math.cos(angle(t + 0.11))
  const elbow = [shoulder[0] + 33 * Math.sin(phi), shoulder[1] + 33 * Math.cos(phi)]
  const theta = phi + 1.68 + 0.1 * Math.cos(angle(t - 0.18))
  const wrist = [elbow[0] + 28 * Math.sin(theta), elbow[1] + 28 * Math.cos(theta)]
  return { elbow, wrist, theta }
}
export function pose(r, k, lane) {
  const time = sourceTime(r, k),
    elapsed = time - r.cross[lane],
    lead = elapsed * r.speed[lane]
  const phase = (((r.phase[lane] + elapsed / 0.464) % 1) + 1) % 1
  const lean = 0.21 + (r.lean[lane] - 0.21) * Math.exp(-((elapsed / 0.18) ** 2))
  const sy = Math.sin(lean),
    cy = Math.cos(lean)
  const y = -93 + 3.5 * Math.cos(angle(phase * 2 - 0.18))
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
  const sides = [(phase + 0.5) % 1, phase].map((t) => ({ ...leg(hip, t), ...arm(shoulder, t) }))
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
    if (s.pinned != null && (!s.pinned || !tick(races[s.race], s.pinned))) return null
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
    return { race, frame, view, mask, zoom, prediction, vote, pinned, pick, book }
  } catch {
    return null
  }
}
