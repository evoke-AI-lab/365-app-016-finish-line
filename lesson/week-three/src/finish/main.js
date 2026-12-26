// icons: Flag Film Timer Gauge Trophy ScanLine UsersRound Focus StepBack StepForward FastForward Camera Video Activity Pin Target BookCheck Waypoints PersonStanding
import {
  $,
  btn,
  ib,
  chosen,
  segments,
  esc,
  icon,
  modal,
  tx,
  run,
  listen,
  resize,
  cleanup,
  show,
  toast,
  clamp,
  page,
  en,
} from '../shared/ui.js'
import { fit, poster, text, mono } from '../shared/art.js'
import { first, limit, frame, sourceTime, decide, contact, races, initial, clean, judge } from './model.js'
import { display, strip } from './draw.js'
import { localView, mountLocal, localPoster, removeClip } from './local.js'
let state = initial(),
  feedback = '',
  speed = 0.33
const race = () => races[state.race]
const votes = () => ['A', 'B', tx("k4fc929cff730")]
const n = (i) => String(i + 1).padStart(2, '0')
const frameNo = (i) => String(i).padStart(2, '0')
const index = (t) => (t == null ? '—' : votes()[t])
const eventNames = () => [
  tx("k4c90666bee58"),
  tx("k81ab82b3f99b"),
  tx("kc94331067883"),
  tx("kccc315dbfd23"),
  tx("ke7dc06c89f09"),
  tx("k616ea566ad14"),
]
const reason = (r) =>
  ({
    angle: tx("k4a811ac4731e"),
    early: tx("kd00587e9d1dc"),
    late: tx("k7b86fd925ade"),
    order: tx("ke53eaa8af2ea"),
    ok: tx("k5c5e74aeb7eb"),
  })[r]
function explanation(r) {
  const verdict = decide(r)
  if (verdict === 2)
    return tx("k69a095a318c3")
  return (
    (en() ? 'In frame ' : '第 ') +
    frameNo(first(r)) +
    (en() ? ', only runner ' : ' 格，只有 ') +
    votes()[verdict] +
    tx("k891b76819420")
  )
}
function votesUI(key, selected) {
  return `<div class="voteRow">${votes()
    .map((v, j) => btn(key + ':' + j, v, '', 'vote v' + j, chosen(j === selected)))
    .join('')}</div>`
}
function lanePage() {
  const r = race(),
    v = state.view,
    scan = v === 'scan',
    diag = v === 'angle'
  const capture = state.pinned
  const finished = state.book.some((v) => v.race === state.race)
  return `<div class="titleRow"><div class="row raceTitle"><button data-act="races" type="button"><span class="over">HEAT ${n(state.race)}</span>${esc(eventNames()[state.race])}${icon('ChevronDown')}</button><span class="fps num">${r.hz} FPS</span></div>
 ${segments(
   'view',
   [
     ['side', tx("kf948895fea73"), 'Focus'],
     ['angle', tx("k6c556e4114c3"), 'Video'],
     ['scan', tx("kcc45221985b6"), 'ScanLine'],
   ],
   v,
 )}</div>
 <div class="split arena"><section class="panel arenaScreen">
 <div class="pitch"><canvas id="race" tabindex="0" aria-label="${tx("kbf90eb245a3f")}"></canvas></div>
 <div class="transport stack">
 <div class="between"><div class="row">${ib('play', tx("k6ce3fbd80415"), 'Play', 'solid')}${ib('step:-1', tx("ke12e79ff4277"), 'StepBack')}${ib('step:1', tx("k7432985194a0"), 'StepForward')}</div>
 <div class="row"><output id="clock" class="num"></output><button class="speed" type="button" data-act="speed">${speed === 1 ? '1×' : speed === 0.33 ? '⅓×' : '⅛×'}</button></div></div>
 <div class="timeline"><div class="ticks"></div><input type="range" min="0" max="${limit(r)}" step="1" value="${state.frame}" aria-label="${tx("k85f6fd4aed5b")}" id="frame"></div>
 <div class="between toggles">${btn('isolate', state.mask ? tx("kbe6d50fa6926") : tx("k5378c2b52a5d"), 'PersonStanding', '', chosen(state.mask) + (scan ? ' disabled' : ''))}${ib('magnify', tx("kaa1d3a28f5f6"), 'ZoomIn', '', chosen(state.zoom) + (scan ? ' disabled' : ''))}
 <div class="grow"></div>${btn('pin', tx("k616f1b071fde"), 'Pin', 'solid', v === 'side' ? '' : 'disabled')}</div>
 <span class="note">${diag ? tx("k7600ef393ddc") : scan ? tx("kc6f1b33288f0") : tx("kdbe8459a6c41")}</span>
 </div></section>
 <aside class="panel stack pad verdict">
 <div class="between"><span class="over">${tx("k1de9b8c15d53")}</span><span class="note">${state.book.length} / ${races.length} ${tx("k9a488ec687d7")}</span></div>
 <h2>${tx("k3c972114f1a1")}</h2>
 ${
   capture === null
     ? `<p class="note">${tx("k7846da0697b6")}</p>
 <div class="call"><b>${tx("k3b725e32e461")}</b>${votesUI('predict', state.prediction)}</div>
 <div class="call"><b>${tx("k764738e5230b")}</b>${votesUI('vote', state.vote)}</div>
 <div class="coach"><b>${icon('Target')}${tx("k7b3ed5276e19")}</b>${tx("k174e356236fc")}</div>
 ${v === 'side' ? btn('hint', tx("kc4e907d59ba3"), 'CircleHelp', 'ghost') : btn('view:side', tx("k9e8b1077f43e"), 'Focus', 'solid')}`
     : `<div class="pair proofFrames">${[capture - 1, capture].map((k) => `<button data-act="goto:${k}" type="button"><canvas id="proof-${k}"></canvas><span>${tx("k8bb42f58d426")}${frameNo(k)}${tx("kefafaca0d4f0")}</span></button>`).join('')}</div>
 <p>${tx("k8831cf3bf4ae")}</p>${votesUI('pick', state.pick)}
 ${feedback ? `<div class="coach" role="status">${feedback === 'ok' ? explanation(r) : reason(feedback)}</div>` : ''}
 <div class="actions">${btn('unpin', tx("k55f5dc13e350"), 'Undo2', 'ghost')}${feedback === 'ok' ? btn('next', tx("ka5a51f77de03"), 'ArrowRight', 'solid grow') : btn('verify', tx("kb1c320ff712c"), 'Check', 'solid grow', state.pick === null ? 'disabled' : '')}</div>`
 }
 ${finished ? `<span class="stamped">${icon('CircleCheck')}${tx("kcdbd3ec7a5dc")}</span>` : ''}
 </aside></div>`
}
function book() {
  return `<div class="titleRow"><h2>${tx("k5074e35ed9f7")}</h2>${btn('_tab:track', tx("kf3360ad9dfb9"), 'Flag')}</div>
 <div class="raceBook">${races
   .map((r, i) => {
     const rec = state.book.find((x) => x.race === i)
     return `<article class="stack pad panel"><div class="between"><strong>${n(i)}　${eventNames()[i]}</strong><span class="note num">${r.hz} FPS</span></div>
 <canvas id="heat${i}"></canvas><span>${rec ? tx("kd4f7abb49485") + '　' + index(rec.prediction) + ' / ' + index(rec.vote) : tx("k25110eff202c")}</span>
 ${rec ? `<p class="note">${explanation(r)}</p>` : ''}${btn('race:' + i, rec ? tx("k24f34bccba12") : tx("k2780c89048ac"), rec ? 'BookCheck' : 'Play', rec ? '' : 'solid')}</article>`
   })
   .join('')}</div>`
}
function boardMount() {
  for (const [i, r] of races.entries()) {
    const el = $('#heat' + i)
    resize(el, () => display(fit(el), el.clientWidth, el.clientHeight, r, first(r) - 1, { proof: true }))
  }
}
function mount() {
  const r = race(),
    c = $('#race'),
    bar = $('#frame'),
    player = $('[data-act=play]')
  let raf = 0,
    on = false
  function render() {
    const w = c.clientWidth,
      h = c.clientHeight,
      k = state.frame
    if (!w || !h) return
    if (state.view === 'scan') strip(fit(c), w, h, r, k)
    else display(fit(c), w, h, r, k, state)
    $('#clock').textContent =
      frameNo(k) + ' / ' + frameNo(limit(r)) + ' · ' + sourceTime(r, k).toFixed(3) + ' s'
    bar.value = k
    bar.style.setProperty('--fill', (k / limit(r)) * 100 + '%')
    const pin = $('[data-act=pin]')
    pin.disabled = k < 1 || state.view !== 'side'
    for (const j of [-1, 1]) $('[data-act="step:' + j + '"]').disabled = k + j < 0 || k + j > limit(r)
  }
  function stop() {
    cancelAnimationFrame(raf)
    on = false
    player.innerHTML = icon('Play')
  }
  function jump(val) {
    stop()
    state.frame = clamp(val, 0, limit(r))
    render()
  }
  function play() {
    if (on) {
      stop()
      return
    }
    const start = performance.now()
    const startAt = state.frame >= first(r) - 1 || state.frame === 0 ? 0 : sourceTime(r, state.frame)
    on = true
    player.innerHTML = icon('Pause')
    function loop(now) {
      if (!on) return
      const t = startAt + ((now - start) / 1000) * speed
      const k = frame(r, t)
      if (k !== state.frame) {
        state.frame = k
        render()
      }
      if (t >= sourceTime(r, limit(r))) {
        jump(first(r) - 1)
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
  }
  listen(player, 'click', play)
  listen(c, 'click', (e) => {
    if (state.view !== 'scan') {
      play()
      return
    }
    const upper = Math.min(limit(r), Math.max(0, state.frame - 5) + 10)
    const firstFrame = Math.max(0, upper - 10)
    jump(Math.min(upper, firstFrame + Math.floor((e.offsetX / c.clientWidth) * (upper - firstFrame + 1))))
  })
  listen(bar, 'input', () => jump(+bar.value))
  for (const i of [-1, 1]) listen($('[data-act="step:' + i + '"]'), 'click', () => jump(state.frame + i))
  listen(c, 'keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      jump(state.frame + (e.key === 'ArrowRight' ? 1 : -1))
    } else if (e.code === 'Space') {
      e.preventDefault()
      play()
    }
  })
  resize(c, render)
  if (state.pinned !== null)
    for (const k of [state.pinned - 1, state.pinned]) {
      const el = $('#proof-' + k)
      resize(el, () =>
        display(fit(el), el.clientWidth, el.clientHeight, r, k, {
          view: 'side',
          mask: true,
          zoom: true,
          proof: true,
        }),
      )
    }
  cleanup(stop)
}
function heat(i) {
  const record = state.book.find((x) => x.race === i)
  state = { ...initial(), book: state.book, race: i, frame: record?.capture ?? first(races[i]) - 1 }
  if (record)
    Object.assign(state, {
      mask: true,
      pick: record.pick,
      vote: record.vote,
      prediction: record.prediction,
      pinned: record.capture,
    })
  feedback = record ? 'ok' : ''
  show('track', true)
}
function action(a, arg) {
  const j = +arg,
    r = race()
  switch (a) {
    case 'races':
      modal(
        tx("kd72ddc170019"),
        `<div class="listmenu">${races.map((r, i) => btn('race:' + i, n(i) + '　' + eventNames()[i] + '  · ' + r.hz + ' FPS', state.book.some((b) => b.race === i) ? 'CircleCheck' : 'Flag')).join('')}</div>`,
      )
      break
    case 'race':
      heat(j)
      break
    case 'next':
      heat((state.race + 1) % races.length)
      break
    case 'isolate':
      state.mask = !state.mask
      show()
      break
    case 'magnify':
      state.zoom = !state.zoom
      show()
      break
    case 'speed':
      speed = speed === 0.33 ? 0.125 : speed === 0.125 ? 1 : 0.33
      show()
      break
    case 'goto':
      state.frame = j
      state.view = 'side'
      state.mask = true
      show()
      break
    case 'predict':
      state.prediction = j
      show()
      break
    case 'vote':
      state.vote = j
      show()
      break
    case 'view':
      state.view = arg
      show()
      break
    case 'pin': {
      if (state.frame === 0 || state.view !== 'side') return
      state.pinned = state.frame
      state.pick = null
      feedback = ''
      show()
      if (innerWidth < 960) $('.verdict').scrollIntoView({ block: 'nearest' })
      break
    }
    case 'unpin':
      state.pinned = null
      state.pick = null
      feedback = ''
      show()
      if (innerWidth < 960) $('#race').scrollIntoView({ block: 'start' })
      break
    case 'pick':
      state.pick = j
      feedback = ''
      show()
      break
    case 'verify': {
      if (state.pick === null || state.pinned === null) return
      feedback = judge(r, state.pinned, state.pick, 'side').reason
      if (feedback === 'ok') {
        const { race, pick, prediction, vote, pinned: capture } = state
        state.book = state.book
          .filter((b) => b.race !== race)
          .concat({ race, pick, prediction, vote, capture })
      }
      show()
      break
    }
    case 'hint':
      modal(
        tx("k49b50a5415d3"),
        `<ol class="hintSteps"><li>${tx("k6666ad97ddf5")}</li><li>${tx("k04afaf989c15")}</li><li>${tx("k97b11ff3dd77")}</li></ol>`,
      )
      break
    case 'clearClip':
      removeClip()
      show()
      break
  }
}
function evidence() {
  if (page() === 'local') return localPoster()
  const r = race(),
    k = state.pinned ?? Math.max(1, state.frame)
  const marked = state.pinned != null && state.pick != null
  const valid = marked && judge(r, k, state.pick, 'side').ok
  return poster({
    heading:
      eventNames()[state.race] +
      '　·　' +
      (valid ? tx("k8912327bcc1d") : tx("k543a2ca1ebce")),
    tag:
      'HEAT ' +
      n(state.race) +
      '    /    ' +
      r.hz +
      ' FPS    /    ' +
      tx("k6bd3a604a6b9"),
    color: '#bb5025',
    height: 571,
    art(c, w, h) {
      for (const i of [0, 1]) {
        c.save()
        c.translate((w * i) / 2, 0)
        const at = k - 1 + i
        display(c, w / 2 - 3, h - 60, r, at, { mask: true, zoom: true, proof: true })
        text(
          c,
          '#' + frameNo(at) + '    ' + sourceTime(r, at).toFixed(3) + ' s',
          w / 4,
          h - 30,
          24,
          '#172338',
          700,
          'center',
          w * 0.45,
          mono,
        )
        c.restore()
      }
    },
    rows: [
      [tx("k8e922807e567"), index(state.prediction) + '　/　' + index(state.vote)],
      [
        tx("k6d0b4e30c494"),
        (valid ? tx("k9726bbb4af14") : tx("k9c7c53f8780b")) + '　' + index(state.pick),
      ],
      [
        tx("k3e84fc834fd3"),
        valid
          ? explanation(r)
          : tx("k7f512e0818fc"),
      ],
    ],
    notes: [
      tx("k15b68ea9f80e"),
    ],
    credit:
      'World Athletics · TR 18.2 · ' +
      tx("k96849eef2d50"),
  })
}
function help() {
  return {
    intro: tx("k78a957710df4"),
    steps: [
      [
        tx("kece8b5a0eb9b"),
        tx("k7c2e49dcd359"),
      ],
      [
        tx("k4c220f7977ff"),
        tx("k66e07e821164"),
      ],
      [
        tx("kbbe00ecb2cdd"),
        tx("k482fb6cc0085"),
      ],
    ],
    limit: tx("k50c6a6133aba"),
    sources: [
      [
        'World Athletics · Technical Rules 18.2',
        'https://worldathletics.org/download/download?filename=e7faf2e8-0385-4686-bbd0-acdb5d958e8f.pdf&urlslug=Competition+and+Technical+Rules+%E2%80%93+2026+Edition#page=122',
      ],
      ['World Athletics · Rules', 'https://worldathletics.org/about-iaaf/documents/book-of-rules'],
    ],
  }
}
run({
  start: 'track',
  icon: 'Flag',
  tabs: () => [
    ['track', tx("k760d3d7ac4d4"), 'Video'],
    ['book', tx("k031f20e1209b"), 'BookCheck'],
    ['local', tx("kb63e32a13bd8"), 'Film'],
  ],
  render: (k) => (k === 'track' ? lanePage() : k === 'book' ? book() : localView()),
  mount: (k) => (k === 'track' ? mount() : k === 'book' ? boardMount() : mountLocal()),
  action,
  help,
  output: evidence,
  save: () => state,
  validate: clean,
  load: (s) => {
    removeClip()
    state = s
    feedback = ''
    return 'track'
  },
  reset: () => {
    state = initial()
    feedback = ''
    removeClip()
  },
})
