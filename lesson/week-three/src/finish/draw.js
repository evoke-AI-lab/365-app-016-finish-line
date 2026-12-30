import { pose, contact, stripFrames } from './model.js'
import { box, dot, line, shape, text, mono, surface, rand, label, lerp } from '../shared/art.js'
import { tx } from '../shared/ui.js'
export const palette = ['#ffae47', '#48e1ea', '#ff82ab', '#b5f556']
const ink = '#141f35',
  skin = ['#a65439', '#cb7850', '#854634', '#ad613f'],
  light = ['#d98150', '#efab78', '#be7551', '#eca678']
const path = (c, d, fill, stroke = '', w = 1) => {
  const p = new Path2D(d)
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = w
    c.stroke(p)
  }
}
function muscle(c, p, q, b, e, main, shadow, shine) {
  const h = Math.hypot(p[0] - q[0], p[1] - q[1])
  c.save()
  c.translate(...p)
  c.rotate(Math.atan2(q[1] - p[1], q[0] - p[0]))
  c.beginPath()
  c.moveTo(0, -b)
  c.bezierCurveTo(h * 0.45, -b * 1.16, h * 0.75, -e * 1.02, h, -e)
  c.arc(h, 0, e, -Math.PI / 2, Math.PI / 2)
  c.bezierCurveTo(h * 0.69, e * 0.83, h * 0.43, b * 1.39, 0, b)
  c.arc(0, 0, b, Math.PI / 2, Math.PI * 1.5)
  c.fillStyle = main
  c.fill()
  c.clip()
  c.fillStyle = shadow
  c.beginPath()
  c.moveTo(-b, 0)
  c.quadraticCurveTo(h * 0.64, b * 0.85, h + e, -e * 0.5)
  c.lineTo(h + e, b * 2)
  c.lineTo(-b, b * 2)
  c.fill()
  if (shine)
    line(
      c,
      [
        [1, -b * 0.77],
        [h * 0.53, -b * 0.65],
      ],
      shine,
      0.92,
    )
  c.restore()
}
function shoes(c, side, i, far) {
  c.save()
  c.translate(...side.foot)
  c.rotate(side.tilt)
  box(c, -4, -9, 8, 11, 1.4, far ? '#aebac5' : '#f9f7ed')
  line(
    c,
    [
      [-4, -6],
      [4, -6],
    ],
    palette[i],
    1.5,
  )
  path(
    c,
    'M-6 -3 Q-1 2 3 -2 L8 2 L19 3 Q23 4 21 7 L-6 7 Q-8 1 -6 -3',
    far ? '#405875' : i ? '#ffec67' : '#eff7eb',
    ink,
    0.7,
  )
  path(c, 'M-7 6 Q0 5 5 6 L21 5 Q24 8 17 9 L-5 9Z', far ? '#1c2d42' : palette[i])
  path(c, 'M-5 2 L9 4 L1 5Z', ink)
  line(
    c,
    [
      [6, 0],
      [4, 3],
    ],
    ink,
    1,
  )
  c.restore()
}
function limbs(c, p, i, far) {
  const s = p.sides[far ? 0 : 1]
  const main = far ? skin[i] : light[i],
    shade = far ? '#773e35' : skin[i]
  const shadow = far ? null : '#ffbf90'
  muscle(c, p.hip, s.knee, 11.5, 6.9, main, shade, shadow)
  muscle(c, s.knee, s.foot, 6.1, 3.6, main, shade, shadow)
  const end = p.hip.map((x, j) => lerp(x, s.knee[j], 0.54))
  muscle(c, p.hip, end, 14.7, 11.6, far ? '#17263a' : '#243752', ink, far ? null : '#455976')
  const angle = Math.atan2(s.knee[1] - p.hip[1], s.knee[0] - p.hip[0])
  c.save()
  c.translate(...p.hip)
  c.rotate(angle)
  box(c, 2, -12, 18, 2.7, 0.9, palette[i])
  box(c, 14, -9, 6, 1.4, 0.6, '#f8fbff')
  c.restore()
  shoes(c, s, i, far)
}
function arms(c, p, i, far) {
  const s = p.sides[far ? 0 : 1]
  const main = far ? skin[i] : light[i],
    shade = far ? '#703835' : skin[i],
    glow = far ? null : '#ffce9d'
  muscle(c, p.shoulder, s.elbow, 6.65, 4.4, main, shade, glow)
  muscle(c, s.elbow, s.wrist, 4.9, 2.85, main, shade, glow)
  c.save()
  c.translate(...s.wrist)
  c.rotate(-s.theta)
  path(c, 'M-2 -1 Q-5 0 -4 7 Q-3 12 0 12 L3 11 Q5 9 3 4 Q6 5 5 2 L2 0Z', main, shade, 0.45)
  for (let z of [3, 5, 7])
    line(
      c,
      [
        [0, z],
        [3, z + 1],
      ],
      shade,
      0.54,
    )
  if (!far) box(c, -3, -4, 6.5, 2, 0.4, palette[i])
  c.restore()
}
function face(c, p, i) {
  c.save()
  c.translate(...p.head)
  c.rotate(p.lean * 0.42)
  if (i % 2) {
    path(c, 'M-9 -9 C-23 -20 -24 -4 -38 -9 C-27 2 -22 -4 -17 -1 Q-20 -7 -9 -2 Z', '#1a2031')
    dot(c, -10, -7, 2.7, palette[i])
  }
  path(c, 'M-9 -2 C-12 -13 6 -18 10 -6 L11 -2 L13 2 L10 3 L10 8 Q9 13 3 11 L-7 8Z', light[i], skin[i], 0.6)
  path(c, 'M-10 3 L-4 4 Q1 10 8 11 L3 13 L-8 8 Z', skin[i])
  path(
    c,
    i % 2
      ? 'M-9 8 Q-16 2 -12 -9 Q-9 -17 2 -14 Q9 -13 10 -7 Q1 -10 -2 -1 L-7 4 Z'
      : 'M-11 5 L-15 0 L-11 -1 L-15 -9 L-10 -8 L-12 -14 L-5 -11 L-2 -17 L2 -13 L9 -15 L13 -9 Q8 -5 -1 -6 L-6 4 Z',
    '#172235',
  )
  dot(c, -5.8, 2, 2.7, light[i])
  dot(c, -6, 2, 0.9, skin[i])
  line(
    c,
    [
      [4.3, -3],
      [8.9, -2],
    ],
    '#41262c',
    1.45,
  )
  dot(c, 7, 0.1, 1.1, ink)
  line(
    c,
    [
      [5, 6],
      [9, 5.6],
    ],
    '#4c292c',
    1.1,
  )
  line(
    c,
    [
      [-10, -8],
      [-2, -11],
      [5, -10],
    ],
    '#42516a',
    1.2,
  )
  if (!(i % 2))
    line(
      c,
      [
        [-11, -4],
        [-2, -6],
        [9, -6],
      ],
      palette[i],
      2,
    )
  c.restore()
}
export function runner(c, r, k, i, mask, p = pose(r, k, i)) {
  c.save()
  c.globalAlpha = mask ? 0.155 : 1
  limbs(c, p, i, true)
  arms(c, p, i, true)
  limbs(c, p, i, false)
  muscle(c, p.shoulder, p.head, 6.3, 5.2, light[i], skin[i])
  face(c, p, i)
  c.globalAlpha = 1
  c.save()
  const uni = c.createLinearGradient(p.hip[0] - 10, 0, p.shoulder[0] + 15, 0)
  uni.addColorStop(0, ['#cd481a','#067998','#a7215a','#51800e'][i])
  uni.addColorStop(0.7, palette[i])
  uni.addColorStop(1, ['#ffe393','#b9ffff','#ffdbeb','#eaffb1'][i])
  shape(c, p.torso, uni, mask ? '#fff' : '#fff6', mask ? 1.35 : 0.55)
  c.clip()
  c.translate(...p.hip)
  c.rotate(p.lean)
  path(c, 'M-15 -35 Q-5 -29 -4 -10 L12 1 L-17 1Z', ['#ed5e26','#007996','#ca3267','#749a0d'][i])
  path(c, 'M-17 -29 L6 -16 L-18 -20Z', '#fff9')
  path(c, 'M-15 -10 L8 -3 L-14 -5 Z', '#162c484d')
  path(c, 'M-5 -57 Q8 -44 13 -49 L7 -56Z', ink)
  box(c, 2, -36, 13, 13, 1, '#faf9eb')
  text(c, String(i + 1).padStart(2,'0'), 8.5, -29, 8, ink, 850, 'center', 12, mono)
  c.restore()
  c.globalAlpha = mask ? 0.13 : 1
  arms(c, p, i, false)
  c.restore()
  return p
}
const sceneCache = new Map()
function background(w, h, i) {
  const key = [w, h, i].join('/')
  if (sceneCache.has(key)) return sceneCache.get(key)
  if (sceneCache.size > 6) sceneCache.clear()
  const img = surface(2 * w, 2 * h),
    c = img.getContext('2d')
  c.scale(2, 2)
  const rng = rand(246 + i)
  const gradient = c.createLinearGradient(0, 0, 0, h)
  gradient.addColorStop(0, '#3a5371')
  gradient.addColorStop(0.53, '#15284a')
  gradient.addColorStop(1, '#394560')
  c.fillStyle = gradient
  c.fillRect(0, 0, w, h)
  for (let j = 0; j < 4; j++) {
    const y = h * (0.03 + j * 0.115)
    line(
      c,
      [
        [0, y + 19],
        [w, y + 19],
      ],
      '#11284988',
      5,
    )
    for (let t = 0; t < w; t += rng() * 10 + 6) {
      const color = ['#38658a', '#efbb77', '#badce8', '#32769c', '#dae7f4', '#df7d74', '#597891'][
        Math.floor(rng() * 7)
      ]
      c.globalAlpha = 0.4 + rng() * 0.4
      box(c, t, y + 5, 6 + rng() * 10, 12, 4, color)
      dot(c, t + 5, y + 3, 4.6, '#1c314c')
    }
  }
  c.globalAlpha = 1
  const stadium = c.createLinearGradient(0, 0, w, h * 0.8)
  stadium.addColorStop(0, '#081733cd')
  stadium.addColorStop(0.53, '#08203463')
  stadium.addColorStop(1, '#152847b0')
  c.fillStyle = stadium
  c.fillRect(0, 0, w, h)
  for (let x = 20; x < w; x += 175) {
    c.fillStyle = '#edf6ff24'
    c.fillRect(x, 0, 3, h * 0.52)
    line(
      c,
      [
        [x + 5, h * 0.04],
        [x + 55, h * 0.045],
      ],
      '#ffffff46',
      1,
    )
    for (let k = 0; k < 5; k++)
      shape(
        c,
        [
          [x + 6 + k * 10, h * 0.044],
          [x + 15 + k * 10, h * 0.044],
          [x + 10 + k * 10, h * 0.082],
        ],
        ['#ffa64dbb', '#00afe48c', '#fff9'][k % 3],
      )
  }
  const y = h * 0.57
  c.fillStyle = '#1d3b56'
  c.fillRect(0, y - h * 0.085, w, h * 0.085)
  for (let j = -50; j < w; j += 120) {
    line(
      c,
      [
        [j, y - 5],
        [j + 56, y - 19],
      ],
      '#93cbd549',
      5,
    )
    line(
      c,
      [
        [j + 24, y - 4],
        [j + 80, y - 18],
      ],
      '#93cbd544',
      2,
    )
  }
  c.fillStyle = '#bfd0d2'
  c.fillRect(0, y - 2, w, 2)
  const track = c.createLinearGradient(0, y, 0, h)
  track.addColorStop(0, i ? '#06638b' : '#aa4735')
  track.addColorStop(1, i ? '#0779a8' : '#d56841')
  c.fillStyle = track
  c.fillRect(0, y, w, h - y)
  for (let j = 0; j < 1600; j++) {
    c.fillStyle = j % 2 ? '#0002' : '#fff2'
    c.fillRect(rng() * w, lerp(y, h, rng()), rng() * 8 + 1, 1)
  }
  for (const ratio of [0.62, 0.72, 0.957]) {
    line(
      c,
      [
        [0, h * ratio],
        [w, h * ratio],
      ],
      '#fff9',
      ratio === 0.957 ? 2.1 : 1.1,
    )
  }
  sceneCache.set(key, img)
  return img
}
// Four times the displayed scale, using the same vest polygon and finish
// plane. A close call can otherwise be smaller than the marker's outline.
function edgeLens(c, w, h, scale, p, tipY, i) {
  const radius = Math.min(61, h * .235, w * .104)
  const gain = scale * 4
  if (radius < 22 || Math.abs(p.lead * gain) > radius - 6) return
  const cx = w - radius - 15, cy = h - radius - 13
  c.save()
  c.translate(cx, cy)
  dot(c, 0, 0, radius + 3, '#081529', '#d7e7fb', 1.4)
  dot(c, 0, 0, radius, '#172b42')
  c.clip()
  c.fillStyle = '#2b4561'
  c.fillRect(0, -radius, radius, radius * 2)
  c.save()
  c.scale(gain, gain)
  c.translate(0, -tipY)
  shape(c, p.torso, palette[i], '#0d1a2b', .9 / gain)
  c.restore()
  line(c, [[0, -radius], [0, radius]], '#0c182bc4', 3.2)
  line(c, [[0, -radius], [0, radius]], '#fff', 1.6)
  const front = p.lead * gain
  line(c, [[front, -10], [front, 10]], '#101c31', 1.2, [2, 2])
  dot(c, front, 0, 2.4, palette[i], '#0f1e31', 1)
  c.restore()
  box(c, cx - 17, cy + radius - 14, 34, 21, 7, '#0c192e', '#d7e7fb', 1)
  text(c, '4×', cx, cy + radius - 3, 14, '#fff', 750, 'center')
}
export function viewLane(
  c,
  w,
  h,
  r,
  k,
  i,
  { view = 'side', mask = false, zoom = false, proof = false } = {},
) {
  c.save()
  c.beginPath()
  c.rect(0, 0, w, h)
  c.clip()
  const oblique = view === 'angle'
  const scale = Math.min(h / 204, w / 262) * (zoom ? 1.64 : 1)
  const cut = w * (w < 420 ? 0.62 : 0.57)
  const x = cut + (oblique ? (i ? -0.11 : 0.105) * w : 0)
  const y = h * 0.9 + (zoom ? 0.45 * h : 0)
  c.drawImage(background(w, h, i), 0, 0, w, h)
  c.save()
  c.translate(x, y)
  c.scale(scale * (oblique ? 0.83 : 1), scale)
  const p = pose(r, k, i)
  if (!zoom) {
    c.fillStyle = '#151e3d60'
    c.beginPath()
    c.ellipse(p.hip[0] - 8, 1, 70, 4, 0, 0, Math.PI * 2)
    c.fill()
  }
  if (oblique) {
    shape(
      c,
      [
        [-45, -70],
        [-39, -70],
        [25, 39],
        [19, 39],
      ],
      '#fffa',
    )
  } else {
    box(c, 0, -68, 5.1, 120, 0, '#fffc')
    box(c, 0, -260, 5.1, 194, 0, '#ffffff30')
  }
  if (!proof && !mask && !oblique && !zoom) {
    const haze = c.createLinearGradient(p.hip[0] - 190, 0, p.hip[0] - 10, 0)
    haze.addColorStop(0, palette[i] + '00')
    haze.addColorStop(0.72, palette[i] + 'aa')
    haze.addColorStop(1, palette[i] + '15')
    for (const [off, width, end] of [
      [-44, 1.7, -25],
      [-36, 2.8, -36],
      [-19, 1.25, -15],
      [-6, 1.8, -69],
      [9, 0.9, -28],
    ]) {
      const ly = p.hip[1] + off
      line(
        c,
        [
          [p.hip[0] - 178, ly],
          [p.hip[0] + end, ly],
        ],
        haze,
        width,
      )
    }
  }
  runner(c, r, k, i, mask)
  c.restore()
  if (!oblique) {
    line(
      c,
      [
        [cut, 0],
        [cut, h],
      ],
      '#fff',
      1.7,
    )
    if (mask) {
      const tx = x + scale * p.lead
      const tipY = Math.min(...p.torso.filter(v => Math.abs(v[0] - p.lead) < 1e-6).map(v => v[1]))
      const yTop = y + scale * tipY
      line(
        c,
        [
          [tx, yTop],
          [tx, yTop - 20],
        ],
        '#fff',
        1.4,
      )
      dot(c, tx, yTop, 4, palette[i], ink, 1.4)
      if (zoom && (!proof || w > 430)) edgeLens(c, w, h, scale, p, tipY, i)
    }
  } else
    line(
      c,
      [
        [cut, 0],
        [cut, h],
      ],
      '#ffe8beaa',
      1.5,
      [5, 7],
    )
  const tiny = w < 460 || h < 130
  const start = tiny ? 10 : 18
  box(c, start, start, tiny ? 31 : 40, tiny ? 31 : 40, 9, palette[i])
  text(
    c,
    i ? 'B' : 'A',
    start + (tiny ? 15.5 : 20),
    start + (tiny ? 16 : 20),
    tiny ? 17 : 22,
    ink,
    840,
    'center',
    42,
    mono,
  )
  if (!tiny && !proof && !mask) {
    text(c, String(i + 1).padStart(2,'0'), w - 22, h - 34, 42, '#ffffff58', 840, 'right', 90, mono)
    text(c, tx('lane'), w - 23, h - 68, 14, '#fff9', 710, 'right', 80, mono)
  }
  if (!proof && mask && !oblique) {
    const yes = contact(r, k)[i]
    label(
      c,
      yes ? tx("k832848281683") : tx("k2ff5a13f5b26"),
      w - start,
      start + 15,
      '#0f213ce8',
      yes ? palette[i] : '#fff',
      14,
      'right',
    )
  }
  c.restore()
}
export function display(c, w, h, r, k, options) {
  const gap = 3,
    dh = (h - gap) / 2
  for (const i of [0, 1]) {
    c.save()
    c.translate(0, i * (dh + gap))
    viewLane(c, w, dh, r, k, i, options)
    c.restore()
  }
}
export function strip(c, w, h, r, k) {
  const samples = stripFrames(r, k, w)
  const cw = w / samples.length,
    hy = (h - 34) / 2
  for (const [idx, j] of samples.entries()) {
    const x = idx * cw
    for (const lane of [0, 1]) {
      c.save()
      const y = lane * hy
      c.beginPath()
      c.rect(x + 1, y + 1, cw - 2, hy - 2)
      c.clip()
      c.fillStyle = j === k ? '#344257' : lane ? '#112c43' : '#1d2b42'
      c.fillRect(x, y, cw, hy)
      c.fillStyle = lane ? '#11628e' : '#a14936'
      c.fillRect(x, y + hy * .89, cw, hy * .11)
      for (const ratio of [.22, .45, .68, .91]) {
        c.fillStyle = '#daeefe29'
        c.fillRect(x, y + hy * ratio, cw, 1)
      }
      c.translate(x + cw / 2, y + hy * 0.94)
      const q = hy / 200
      c.scale(q, q)
      // Stretch a narrow band centred on the optical plane across one frame cell.
      c.scale(cw / (q * 3), 1)
      runner(c, r, j, lane, false)
      c.restore()
    }
    if (j === k) {
      box(c, x + 1, 1, cw - 2, hy * 2 - 2, 3, '', '#fff', 2)
      box(c, x + 1, hy * 2 + 1, cw - 2, 31, 4, '#fff')
    }
    text(
      c,
      String(j).padStart(2, '0'),
      x + cw / 2,
      h - 16,
      14,
      j === k ? '#0d1c32' : '#b0bac9',
      700,
      'center',
      cw - 2,
      mono,
    )
  }
  for (const i of [0, 1]) label(c, i ? 'B' : 'A', 6, i * hy + 20, palette[i], ink, 14, 'left', 7)
}
