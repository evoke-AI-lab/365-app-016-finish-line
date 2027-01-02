import { hasClip } from './local.js'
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
  touchWork,
  clamp,
  page,
} from '../shared/ui.js'
import { fit, poster, text, mono } from '../shared/art.js'
import {
  first, limit, frame, sourceTime, decide, contact, races, initial, clean, judge,
  approach, albumFrames, ballotStage, verdictSaved, samplePair, stripFrames, frameInterval,
} from './model.js'
import { display, strip } from './draw.js'
import { juryView, mountJury, juryReading, juryPoster, pairSprint } from './jury.js'
import { localView, mountLocal, localPoster, removeClip, localReading } from './local.js'
let state = initial(),
  feedback = '',
  speed = 1 / 3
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
  return tx('k891b76819420').replace('{frame}', frameNo(first(r))).replace('{runner}', votes()[verdict])
}
const ready = () => ballotStage(state) === 'closed'
const interval = r => frameInterval(r, 0, 1)
const timeAt = (r, k) => sourceTime(r, k).toFixed(3) + ' s'
const pairGap = (r, k) => tx('interval') + ' · ' + frameInterval(r, k - 1, k)
const pairNo = k => '#' + frameNo(k - 1) + ' → #' + frameNo(k)
const heatName = i => tx('heatLabel').replace('{n}', n(i))
const frameName = k => tx('frameLabel').replace('{k}', frameNo(k))
const rateText = () => speed === 1 ? '1×' : speed === 1 / 3 ? '⅓×' : '⅛×'
const findRecord = i => state.book.find(b => b.race === i)
const hasDraft = () => !verdictSaved(state) &&
  (state.prediction !== null || state.vote !== null || state.pinned !== null)
const labelFrame = (r, k) => frameName(k) + ' · ' + timeAt(r, k) + ' · ' +
  contact(r, k).map((yes, lane) => votes()[lane] + ' ' + tx(yes ? 'k832848281683' : 'k2ff5a13f5b26')).join(' · ')

function votesUI(key, selected) {
  return `<div class="voteRow">${votes()
    .map((v, j) => btn(key + ':' + j, v, '', 'vote v' + j, chosen(j === selected)))
    .join('')}</div>`
}
function voteSummary(record, id = '') {
  return `<div id="${id}" class="reveal">
    <span>${tx('k3b725e32e461')} <strong>${index(record.prediction)}</strong></span>
    <span>${tx('k764738e5230b')} <strong>${index(record.vote)}</strong></span></div>`
}
function ballot() {
  if (ready()) return voteSummary(state, 'ballot')
  const second = ballotStage(state) === 'second'
  return `<div class="ballot stack" id="ballot">
    <p class="note" id="passNote" tabindex="-1" role="status">${tx(second ? 'pass' : 'firstLook')}</p>
    <div class="call"><b>${tx(second ? 'k764738e5230b' : 'k3b725e32e461')} · ${second ? 2 : 1} / 2</b>
    ${votesUI(second ? 'vote' : 'predict', null)}</div>
    <div class="coach"><b>${icon('Film')}${tx('slow')}</b>${tx('look')}</div>
    <p class="note">${tx('unlocks')}</p></div>`
}
function instruction(v) {
  if (v === 'angle') return tx('k7600ef393ddc')
  if (v === 'scan') return tx('kc6f1b33288f0')
  if (ready() && state.mask && state.zoom) return tx('lensHelp')
  if (ready() && state.pinned !== null) return tx(verdictSaved(state) ? 'verifiedHint' : 'held')
  return ready() ? tx('bracket') : tx('kdbe8459a6c41')
}
function proofFrames(r, k) {
  return `<div class="pair proofFrames">${[k - 1, k].map(j => `<button data-act="goto:${j}"
    type="button" aria-label="${esc(labelFrame(r, j))}" aria-pressed="${state.frame === j && state.view === 'side'}">
    <canvas aria-hidden="true" id="proof-${j}"></canvas><span>#${frameNo(j)} · ${timeAt(r, j)}</span></button>`).join('')}</div>`
}
function decision(r) {
  if (!ready()) return ''
  const k = state.pinned
  if (k === null) return `<div class="coach"><b>${icon('Target')}${tx('k7b3ed5276e19')}</b>${tx('k174e356236fc')}</div>
    <p class="note">${tx('compare')}</p>
    ${state.view === 'side' ? btn('hint', tx('kc4e907d59ba3'), 'CircleHelp', 'ghost') :
      btn('view:side', tx('k9e8b1077f43e'), 'Focus', 'solid')}
    ${btn('revote', tx('revote'), 'UsersRound', 'ghost')}`
  const saved = verdictSaved(state)
  const pair = proofFrames(r, k)
  if (!saved) return `${pair}
    <p class="note">${pairGap(r, k)}　${tx('k8831cf3bf4ae')}</p>${votesUI('pick', state.pick)}
    ${feedback ? `<div class="coach" role="status">${reason(feedback)}</div>` : ''}
    <div class="actions">${btn('unpin', tx('k55f5dc13e350'), 'Undo2', 'ghost')}
    ${btn('verify', tx('kb1c320ff712c'), 'Check', 'solid grow', state.pick === null ? 'disabled' : '')}</div>`
  return `${pair}
    <div class="coach result" role="status"><b>${icon('CircleCheck')}${tx('k9726bbb4af14')} · ${index(state.pick)} · ${pairGap(r, k)}</b>
    ${explanation(r)}</div>
    <div class="actions">${btn('revote', tx('revote'), 'Undo2', 'ghost')}
    ${state.book.length === races.length ? btn('_tab:book', tx('seeBook'), 'BookCheck', 'solid grow') :
      btn('next', tx('ka5a51f77de03'), 'ArrowRight', 'solid grow')}</div>
    ${state.race === 0 ? btn('sampling:2', tx('sampleStart'), 'Film') : ''}
    ${state.race !== 2 && !findRecord(2) ? btn('race:2', tx('tryLow'), 'Timer') : ''}
    <span class="stamped">${icon('BookCheck')}${tx('kcdbd3ec7a5dc')}</span>`
}
function lanePage() {
  const r = race(), v = state.view, scan = v === 'scan'
  const chosenPair = ready() && state.pinned !== null
  return `<div class="titleRow"><div class="row raceTitle"><button data-act="races" type="button" aria-haspopup="dialog">
    <span class="over">${heatName(state.race)}</span>${esc(eventNames()[state.race])}${icon('ChevronDown')}</button>
    <span class="fps num" title="${tx('interval')}">${r.hz} FPS · ${interval(r)}</span></div>
    ${segments('view', [
      ['side', tx('kf948895fea73'), 'Focus'],
      ['angle', tx('k6c556e4114c3'), 'Video'],
      ['scan', tx('kcc45221985b6'), 'ScanLine'],
    ], v)}</div>
    <div class="split arena ${ready() ? 'reviewing' : 'voting'}">
    <section class="panel arenaScreen">
    <div class="pitch"><canvas id="race" tabindex="0" aria-label="${tx('kbf90eb245a3f')}"></canvas></div>
    <div class="transport stack">
    <div class="between controls"><div class="row">${ib('play', tx('k6ce3fbd80415'), 'Play', 'solid')}${ib('step:-1', tx('ke12e79ff4277'), 'StepBack')}${ib('step:1', tx('k7432985194a0'), 'StepForward')}</div>
    <div class="row"><output id="clock" class="num" aria-live="off"></output>
    <button class="speed" title="${tx('rate')}" type="button" data-act="speed">${rateText()}</button></div></div>
    <div class="timeline"><div class="ticks" style="--step:${100 / limit(r)}%"></div>
    <input type="range" min="0" max="${limit(r)}" step="1" value="${state.frame}" aria-label="${tx('k85f6fd4aed5b')}" id="frame"></div>
    <div class="between toggles">
    ${btn('isolate', state.mask && ready() ? tx('kbe6d50fa6926') : tx('k5378c2b52a5d'), 'PersonStanding', '', chosen(ready() && state.mask) + (scan || !ready() ? ' disabled' : ''))}
    ${ib('magnify', tx('kaa1d3a28f5f6'), state.zoom ? 'ZoomOut' : 'ZoomIn', '', chosen(state.zoom) + (scan ? ' disabled' : ''))}
    <div class="grow"></div>${btn('pin', tx('k616f1b071fde'), 'Pin', 'solid', v === 'side' && ready() && !chosenPair ? '' : 'disabled')}</div>
    <div class="between pairSource">
      <span id="frameHint" class="note">${instruction(v)}</span>
      ${btn('pairFull',tx('juryPairFull'),'Film','glass','aria-haspopup="dialog"')}
    </div></div></section>
    <aside class="panel stack pad verdict">
    <div class="between score"><span class="over">${tx('k1de9b8c15d53')}</span>
    <span class="note">${state.book.length} / ${races.length} ${tx('k9a488ec687d7')}</span></div>
    <h2>${tx(ready() ? 'k3c972114f1a1' : 'shoe')}</h2>${ballot()}${decision(r)}
    <p class="note boundary">${tx('boundary')}</p></aside></div>`
}
function book() {
  const firstReviewed = state.book[0]?.race ?? 0
  return `<div class="titleRow"><h2>${tx('k5074e35ed9f7')}</h2>${btn('_tab:track', tx('kf3360ad9dfb9'), 'Flag')}</div>
    <p class="bookIntro">${tx(state.book.length ? 'bookIntro' : 'bookEmpty')}</p>
    <div class="raceBook">${races.map((r, i) => {
      const rec = findRecord(i), draft = i === state.race && hasDraft()
      const frames = albumFrames(r, rec)
      const label = rec ? 'k24f34bccba12' : draft ? 'continueHeat' : 'k2780c89048ac'
      const complete = rec && rec.prediction !== null && rec.vote !== null
      const changed = complete && (rec.prediction !== rec.pick || rec.vote !== rec.pick)
      return `<article id="card${i}" class="stack pad panel ${rec ? 'earned' : 'upcoming'}">
        <div class="between"><strong>${n(i)}　${eventNames()[i]}</strong>
        <span class="note num">${r.hz} FPS · ${interval(r)}</span></div>
        <div class="${rec ? 'pair heatPair' : 'previewFrame'}" ${rec && i === firstReviewed ? 'id="bookFirst"' : ''}>
        ${frames.map((k, j) => `<figure><canvas id="heat${i}${j ? 'b' : ''}" role="img"
          aria-label="${esc(rec ? labelFrame(r, k) : tx('preview'))}"></canvas>
          ${rec ? `<figcaption class="num">#${frameNo(k)} · ${timeAt(r, k)}</figcaption>` : ''}</figure>`).join('')}</div>
        <div class="bookVerdict" ${i === firstReviewed ? 'id="bookVotes"' : ''}>
        ${rec ? `${voteSummary(rec, 'bookVote' + i)}
          <span class="callLine">${tx('k6d0b4e30c494')} · <strong>${index(rec.pick)}</strong>
          ${complete ? `<small>${tx(changed ? 'changedCall' : 'keptCall')}</small>` : ''}</span>
          <p class="note">${explanation(r)}</p>` :
          `<p class="note">${tx('bookNotReady')}</p>`}</div>
        <div class="stack bookActions" ${!state.book.length && i === 0 ? 'id="bookFirst"' : ''}>${rec && !i ? btn('sampling:2', tx('sampleStart'), 'Film') : ''}
        ${btn('race:' + i, tx(label), rec ? 'BookCheck' : 'Play', rec || draft ? 'solid' : '')}</div>
        </article>`
    }).join('')}</div>`
}
function boardMount() {
  for (const [i, r] of races.entries()) {
    const rec = findRecord(i)
    albumFrames(r, rec).forEach((k, j) => {
      const el = $('#heat' + i + (j ? 'b' : ''))
      resize(el, () => display(fit(el), el.clientWidth, el.clientHeight, r, k,
        { proof: true, mask: !!rec, zoom: !!rec }))
    })
  }
}

function mount() {
  const r = race(), c = $('#race'), bar = $('#frame')
  const player = $('[data-act=play]'), rate = $('[data-act=speed]')
  const pin = $('[data-act=pin]'), clock = $('#clock')
  const hasVotes = ready(), held = hasVotes && state.pinned !== null
  // The desk resolves these anchors after every subject render. A pupil who
  // skips ahead still has a live control to use, even before the second vote.
  const voteRow = $('.verdict .voteRow')
  const side = $('[data-act="view:side"]')
  const examine = !hasVotes ? voteRow : state.view !== 'side' ? side :
    !state.mask ? $('[data-act=isolate]') : bar
  const conclude = !hasVotes ? voteRow : held ? (
    verdictSaved(state) ? $('.verdict .result') :
    feedback === 'early' || feedback === 'late' ? $('[data-act=unpin]') :
    state.pick === null || feedback === 'order' ? voteRow : $('[data-act=verify]')
  ) : state.view !== 'side' ? side : !state.frame ? bar : pin
  examine.classList.add('inspectHere')
  conclude.classList.add('decideHere')
  let raf = 0, playing = false, paused = false
  function render() {
    const w = c.clientWidth, h = c.clientHeight, k = state.frame
    if (!w || !h) return
    if (state.view === 'scan') strip(fit(c), w, h, r, k)
    else display(fit(c), w, h, r, k, { ...state, mask: hasVotes && state.mask })
    const caption = frameNo(k) + ' / ' + frameNo(limit(r)) + ' · ' + sourceTime(r, k).toFixed(3) + ' s'
    clock.textContent = caption
    bar.value = k
    bar.setAttribute('aria-valuetext', hasVotes && state.mask && state.view === 'side' ? labelFrame(r, k) : caption)
    bar.style.setProperty('--fill', (k / limit(r)) * 100 + '%')
    pin.disabled = !hasVotes || k < 1 || state.view !== 'side' || held
    pin.querySelector('span').textContent = held ? tx('pinned') + ' ' + pairNo(state.pinned) :
      hasVotes && k ? tx('pin') + ' ' + pairNo(k) : tx('k616f1b071fde')
    const hint = $('#frameHint')
    const tip = hasVotes && !held && !k && state.view === 'side' ? tx('frameOne') : instruction(state.view)
    if (hint.textContent !== tip) hint.textContent = tip
    for (const j of [-1, 1]) $('[data-act="step:' + j + '"]').disabled = k + j < 0 || k + j > limit(r)
    if (held) for (const j of [state.pinned - 1, state.pinned])
      $('[data-act="goto:' + j + '"]').setAttribute('aria-pressed', String(k === j && state.view === 'side'))
  }
  function stop(pause = false) {
    cancelAnimationFrame(raf)
    playing = false
    paused = pause
    player.innerHTML = icon('Play')
    player.setAttribute('aria-label', player.title = tx(pause ? 'k5f3bc03224f1' : 'k6ce3fbd80415'))
  }
  function jump(val) {
    if (playing || paused) stop()
    state.frame = clamp(val, 0, limit(r))
    render()
  }
  function play() {
    if (playing) {
      stop(true)
      touchWork()
      return
    }
    // On a narrow screen the distant approach and departure are off camera.
    // Trim the playback window only. All recorded frames remain on the scrubber.
    const close = c.clientWidth < 510 || state.zoom || state.view === 'scan'
    const start = close ? frame(r, 0.24) : 0
    const end = close ? frame(r, 0.64) : limit(r)
    let previous = performance.now()
    let time = sourceTime(r, paused && state.frame < end ? state.frame : start)
    playing = true
    player.innerHTML = icon('Pause')
    player.setAttribute('aria-label', player.title = tx('k9019de5d4611'))
    function loop(now) {
      if (!playing) return
      if (document.hidden || document.querySelector('dialog[open],dd365-desk[open]')) {
        stop(true)
        touchWork()
        return
      }
      time += Math.max(0, now - previous) / 1000 * speed
      previous = now
      const k = frame(r, time)
      if (k !== state.frame) {
        state.frame = k
        render()
      }
      if (time >= sourceTime(r, end)) {
        jump(approach(r))
        touchWork()
        return
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
  }
  listen($('[data-act=pairFull]'), 'click', () => {
    if (playing) { stop(true); touchWork() }
    pairSprint(r,state.view === 'angle'?'before':'side')
  })
  listen(player, 'click', play)
  listen(rate, 'click', () => {
    speed = speed === 1 / 3 ? 1 / 8 : speed === 1 / 8 ? 1 : 1 / 3
    rate.textContent = rateText()
  })
  listen(c, 'click', e => {
    if (state.view !== 'scan') return play()
    const samples = stripFrames(r, state.frame, c.clientWidth)
    jump(samples[clamp(Math.floor(e.offsetX / c.clientWidth * samples.length), 0, samples.length - 1)])
  })
  listen(bar, 'input', () => jump(+bar.value))
  for (const i of [-1, 1]) listen($('[data-act="step:' + i + '"]'), 'click', () => jump(state.frame + i))
  listen(c, 'keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      jump(state.frame + (e.key === 'ArrowRight' ? 1 : -1))
    } else if (e.code === 'Space' || e.key === 'Enter') {
      e.preventDefault()
      if (!e.repeat) play()
    }
  })
  resize(c, render)
  if (held) for (const k of [state.pinned - 1, state.pinned]) {
    const el = $('#proof-' + k)
    resize(el, () => display(fit(el), el.clientWidth, el.clientHeight, r, k,
      { view: 'side', mask: true, zoom: true, proof: true }))
  }
  cleanup(() => stop())
}

// A short, non-destructive experiment with the same runners, clock and source frames.
let sampleObserver
function sampling(mode) {
  if (!findRecord(0)) return
  sampleObserver?.disconnect()
  const r = races[0], step = mode === 1 ? 1 : 2, offset = mode === 3 ? 1 : 0
  const pair = samplePair(r, step, offset)
  const ticks = Array.from({ length: 6 }, (_, i) => first(r) - 3 + i)
  const samples = ticks.map(k => {
    const cls = pair.stages.includes(k) ? 'selected' : k % step === offset ? 'kept' : 'missing'
    return `<span class="${cls}">${frameNo(k)}</span>`
  }).join('')
  modal(tx('sampleTitle'), `<div class="stack experiment">
    <p>${tx('sampleIntro')}</p>
    ${segments('sampling', [[1, tx('sampleHigh')], [2, tx('sampleLow')], [3, tx('sampleOdd')]], mode)}
    <div class="sampleTicks" aria-hidden="true">${samples}</div>
    <div class="between"><strong>${pair.hz} FPS</strong><span>${tx('interval')} · ${frameInterval(r, ...pair.stages)}</span></div>
    <div class="pair">${pair.stages.map(k => `<figure>
      <canvas id="sample-${k}" role="img" aria-label="${esc(labelFrame(r,k))}"></canvas>
      <figcaption>${frameName(k)} · ${timeAt(r, k)}</figcaption>
      </figure>`).join('')}</div>
    <p>${tx('sampleCheck')}</p>${votesUI('compareCall', null)}
    <div id="sampleResult" class="coach" role="status" hidden></div>
    ${btn('_close', tx('closeCompare'), 'ArrowLeft', 'ghost')}</div>`, true)
  const dialog = $('#sheet')
  const update = () => {
    for (const k of pair.stages) {
      const el = $('#sample-' + k)
      if (el) display(fit(el), el.clientWidth, el.clientHeight, r, k, { mask: true, zoom: true, proof: true })
    }
  }
  sampleObserver = new ResizeObserver(update)
  sampleObserver.observe($('.experiment'))
  dialog.addEventListener('close', releaseSampling, { once: true })
  update()
  const group = $('.experiment .voteRow')
  group.addEventListener('click', e => {
    const button = e.target.closest('button[data-act]')
    if (!button) return
    for (const item of group.children) item.setAttribute('aria-pressed', String(item === button))
    const ok = Number(button.dataset.act.split(':')[1]) === pair.answer
    const note = $('#sampleResult')
    note.hidden = false
    note.textContent = tx(!ok ? 'sampleHint' : mode === 2 ? 'sampleLowAnswer' : mode === 3 ? 'sampleOddAnswer' : 'sampleFullAnswer')
    note.scrollIntoView({ block: 'nearest' })
  })
  $('[data-act="sampling:' + mode + '"]', dialog).focus({ preventScroll: true })
}
function releaseSampling() {
  sampleObserver?.disconnect()
  sampleObserver = null
}
function heat(i) {
  const record = findRecord(i)
  state = { ...initial(), ...(state.jury ? {jury: state.jury} : {}), book: state.book, race: i, frame: record?.capture ?? approach(races[i]) }
  if (record) Object.assign(state, {
    mask: true, pick: record.pick, vote: record.vote, prediction: record.prediction, pinned: record.capture,
  })
  feedback = ''
  show('track', true)
}
function confirmAction(title, copy, act) {
  modal(tx(title), `<p>${tx(copy)}</p><div class="actions">
    ${btn('_close', tx('k1800e4dbf3b7'))}${btn(act, tx(title), 'ArrowRight', 'solid')}</div>`)
}
function inspect() {
  $('#race').focus({ preventScroll: true })
  if (innerWidth <= 960) $('.titleRow').scrollIntoView({ block: 'start' })
}
function action(a, arg, _rest, _button, event) {
  const j = +arg, r = race()
  switch (a) {
    case 'races':
      modal(tx('kd72ddc170019'), `<div class="listmenu">${races.map((r, i) =>
        btn('race:' + i, n(i) + '　' + eventNames()[i] + '  · ' + r.hz + ' FPS', findRecord(i) ? 'CircleCheck' : 'Flag')
      ).join('')}</div>`)
      break
    case 'race':
      if (state.race === j && hasDraft()) show('track', true)
      else if (hasDraft()) confirmAction('switchHeat', 'switchBody', 'change:' + j)
      else heat(j)
      break
    case 'change':
      heat(j)
      break
    case 'next': {
      let next = (state.race + 1) % races.length
      while (state.book.length < races.length && findRecord(next)) next = (next + 1) % races.length
      heat(next)
      break
    }
    case 'revote':
      confirmAction('revote', 'revoteBody', 'fresh')
      break
    case 'fresh':
      state.book = state.book.filter(b => b.race !== state.race)
      heat(state.race)
      break
    case 'sampling':
      sampling(j)
      break
    case 'isolate':
      if (!ready()) return
      state.mask = !state.mask
      show()
      break
    case 'magnify':
      state.zoom = !state.zoom
      show()
      break
    case 'goto':
      state.frame = j
      state.view = 'side'
      state.mask = state.zoom = true
      show()
      if (innerWidth <= 960) $('#race').scrollIntoView({ block: 'start' })
      break
    case 'predict':
      if (ballotStage(state) !== 'first') return
      state.prediction = j
      state.view = 'side'
      state.mask = state.zoom = false
      state.frame = state.race ? approach(r) : initial().frame
      show()
      if (ready()) inspect()
      else {
        $('#passNote').focus({ preventScroll: true })
        if (innerWidth <= 960) $('#race').scrollIntoView({ block: 'start' })
      }
      break
    case 'vote':
      // A double-click from the first voter must not cast the second ballot.
      if (event?.detail > 1 || ballotStage(state) !== 'second') return
      state.vote = j
      state.frame = approach(r)
      show()
      inspect()
      break
    case 'view':
      state.view = arg
      show()
      break
    case 'pin':
      if (!ready() || state.pinned !== null || state.frame === 0 || state.view !== 'side') return
      state.pinned = state.frame
      state.pick = null
      feedback = ''
      show()
      $('.proofFrames button').focus({ preventScroll: true })
      if (innerWidth <= 960) $('.verdict').scrollIntoView({ block: 'start' })
      break
    case 'unpin':
      state.pinned = null
      state.pick = null
      feedback = ''
      show()
      inspect()
      break
    case 'pick':
      state.pick = j
      feedback = ''
      show()
      break
    case 'verify': {
      if (!ready() || state.pick === null || state.pinned === null) return
      feedback = judge(r, state.pinned, state.pick, 'side').reason
      if (feedback === 'ok') {
        const { race, pick, prediction, vote, pinned: capture } = state
        state.book = state.book.filter(b => b.race !== race).concat({ race, pick, prediction, vote, capture })
        feedback = ''
      }
      show()
      $('.verdict .coach')?.scrollIntoView({ block: 'nearest' })
      break
    }
    case 'hint':
      modal(tx('k49b50a5415d3'), `<ol class="hintSteps"><li>${tx('k6666ad97ddf5')}</li><li>${tx('k04afaf989c15')}</li><li>${tx('k97b11ff3dd77')}</li></ol>`)
      break
    case 'clearClip':
      confirmAction('k0ca3fece9c69', 'removeWarn', 'confirmClip')
      break
    case 'confirmClip':
      removeClip()
      show()
      break
  }
}
function reading() {
  if (page() === 'jury') return juryReading(state)
  if (page() === 'local') return localReading()
  const entries = page() === 'book' ? [...state.book].sort((a, b) => a.race - b.race) :
    verdictSaved(state) ? [findRecord(state.race)] : []
  // Only verified samples go into the optional response. Never include an unrevealed vote.
  return entries.map(b => heatName(b.race) + ' ' + pairNo(b.capture) + ' · ' +
    interval(races[b.race]) + ' · ' + index(b.pick)).join('\n')
}
function evidence() {
  if (page() === 'jury') return juryPoster(state)
  if (page() === 'local') return localPoster()
  if (page() === 'book') {
    if (!state.book.length) return toast(tx('emptyBook'))
    return poster({
      heading: tx('k5074e35ed9f7'), tag: tx('bookKey'), color: '#bb5025',
      rows: [...state.book].sort((a,b) => a.race - b.race).map(b => [
        n(b.race) + ' · ' + races[b.race].hz + ' FPS',
        [index(b.prediction), index(b.vote)].join(' / ') + ' → ' + index(b.pick) + '   ' + pairNo(b.capture) + '   ' + interval(races[b.race]) + '\n' + explanation(races[b.race])
      ]),
      notes: [tx('k15b68ea9f80e'), tx('boundary')]
    })
  }
  const r = race(),
    k = state.pinned ?? Math.max(1, state.frame)
  const marked = state.pinned != null && state.pick != null
  const valid = marked && verdictSaved(state)
  return poster({
    heading:
      eventNames()[state.race] +
      '　·　' +
      (valid ? tx("k8912327bcc1d") : tx("k543a2ca1ebce")),
    tag:
      heatName(state.race) +
      '    /    ' +
      r.hz +
      ' FPS · ' + pairGap(r, k) + '    /    ' +
      tx("k6bd3a604a6b9"),
    color: '#bb5025',
    height: 571,
    art(c, w, h) {
      for (const i of [0, 1]) {
        c.save()
        c.translate((w * i) / 2, 0)
        const at = k - 1 + i
        display(c, w / 2 - 3, h - 60, r, at, { mask: ready(), zoom: ready(), proof: true })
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
      [tx("k8e922807e567"), ready() ? index(state.prediction) + '　/　' + index(state.vote) : '—'],
      [
        tx("k6d0b4e30c494"),
        (valid ? tx("k9726bbb4af14") : tx("k9c7c53f8780b")) + '　' + (ready() ? index(state.pick) : '—'),
      ],
      [
        tx("k3e84fc834fd3"),
        valid
          ? explanation(r)
          : tx("k7f512e0818fc"),
      ],
    ],
    notes: [
      tx("k15b68ea9f80e"), tx('margin'),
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
    extra: `<p>${tx('juryHelp')}</p><p>${tx('sampleExplain')}</p><p>${tx('lensHelp')}</p>`,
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
    ['jury', tx('juryTab'), 'UsersRound'],
    ['book', tx("k031f20e1209b"), 'BookCheck'],
    ['local', tx("kb63e32a13bd8"), 'Film'],
  ],
  render: (k) => (k === 'track' ? lanePage() : k === 'jury' ? juryView(state) : k === 'book' ? book() : localView()),
  mount: (k) => (k === 'track' ? mount() : k === 'jury' ? mountJury(state) : k === 'book' ? boardMount() : mountLocal()),
  action,
  help,
  output: evidence,
  reading,
  hasLocalWork: hasClip,
  save: () => state,
  validate: clean,
  load: (s, historyStep = false) => {
    if (!historyStep) removeClip()
    state = s
    feedback = ''
    return s.jury ? 'jury' : 'track'
  },
  reset: () => {
    state = initial()
    speed = 1 / 3
    feedback = ''
    removeClip()
  },
})
