import { $, btn, ib, tx, listen, cleanup, resize, toast, icon, show, clamp } from '../shared/ui.js'
import { fit, surface, text, line, dot, poster, picture } from '../shared/art.js'
import { clipHistory, clipSnapshot, stillStatus } from './clip-history.js'

// The clip, object URL, file name, stills and annotation history stay out of .dd365.
let src = '', head = 0, markers = [], lineX = 0.57, marks = [], fps = 30, limitation = '', rate = 1
const edits = clipHistory()
const snapshot = () => clipSnapshot({ head, markers, lineX, marks, fps, limitation })
const limits = ['chooseLimit', 'gap', 'parallax', 'blur']
const speedLabel = () => rate === 1 ? '1×' : rate === .5 ? '½×' : rate === .25 ? '¼×' : '⅛×'
const timeLabel = t => t.toFixed(3) + ' s'
const spanLabel = () => tx('clipGap') + ' · ' + timeLabel(marks[1].time - marks[0].time)
const control = key => $('[data-act="' + key + '"]')
function protectClip(e) {
  if (src && (edits.canUndo() || marks.length || markers.length)) {
    e.preventDefault()
    e.returnValue = true
  }
}
export const hasClip = () => Boolean(src)
export function removeClip() {
  window.removeEventListener('beforeunload', protectClip)
  if (src) URL.revokeObjectURL(src)
  for (const f of marks) f.img.width = 1
  edits.clear()
  src = limitation = ''
  rate = 1
  fps = 30
  marks = []
  head = 0
  markers = []
  lineX = 0.57
}
function movie() {
  return `<video id="localVideo" playsinline muted hidden preload="auto"></video>
    <div class="filmStage"><canvas id="filmCanvas" tabindex="0" aria-busy="true" aria-label="${tx('kd309291d5487')}"
      aria-describedby="clipKeyboard"></canvas>
    <p class="note" id="clipStatus" role="status">${tx('clipWait')}</p></div>
    <div class="row clipControls">
      ${ib('prevClip', tx('k13f0da45c27a'), 'ChevronLeft', '', 'disabled')}
      ${ib('playClip', tx('k06ef902f069c'), 'Play', 'solid', 'disabled')}
      ${ib('nextClip', tx('k4f0dd4327b6d'), 'ChevronRight', '', 'disabled')}
      <output class="num" aria-live="off" id="localTime">${timeLabel(head)}</output>
      <button type="button" class="speed" data-act="clipSpeed" title="${tx('clipMovieRate')}" disabled>${speedLabel()}</button>
    </div>
    <input type="range" id="seekClip" aria-label="${tx('k4cf4a4daebb4')}" min="0" max="1" step=".001" value="0" disabled>
    <p class="note">${tx('k5b7b76e3d0be')}</p>
    <div class="clipCalibration">
      <label>${tx('ke521c85fbf07')}<input type="range" min="0" max="1000" id="edge" value="${lineX * 1000}"></label>
      <label>${tx('kc61e691b15ea')}<select id="fps">${[12, 24, 25, 30, 50, 60, 120, 240].map(v =>
        `<option ${v === fps ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    </div>
    <div class="actions clipActions">${btn('markClip', tx('kda34664dc7d2'), 'Pin', 'solid grow', 'disabled')}
      ${btn('undoClip', tx('k3dbc27e1f923'), 'Undo2', '', 'disabled')}</div>
    <p class="note" id="clipKeyboard">${tx('clipKeyboard')}</p>`
}
export function localView() {
  return `<div class="titleRow"><h2>${tx('ka3204b56e92a')}</h2>${src ? btn('clearClip', tx('k0ca3fece9c69'), 'Trash2') : ''}</div>
    <div class="split">
    <section class="panel stack pad localClip">
      <input type="file" id="clipFile" accept="video/*" hidden>
      ${src ? movie() : `<button class="dropMovie" type="button" data-act="loadClip">
        ${icon('Film', 46)}<b>${tx('k1ecbcaf79ece')}</b><span>${tx('keca4a9e55b62')}</span></button>`}
    </section>
    <aside class="panel stack pad localNotes">
      <h3>${tx('k5ff684bb2184')}</h3>
      <p>${tx('k4c19b1ba6367')}</p>
      ${src ? `<div class="between"><strong id="clipCount" role="status"></strong>
        <span id="clipGap" class="note"></span></div>
        <div id="thumbnails" class="pair"></div>
        <p class="note">${tx('clipDirections')}</p>
        <div class="actions">${btn('localBack', tx('clipUndo'), 'Undo2', 'grow', 'disabled')}
          ${btn('localForward', tx('clipRedo'), 'Redo2', 'grow', 'disabled')}</div>
        <p class="note">${tx('clipEditHint')}</p>
        <label>${tx('clipLimit')}<select id="clipLimit">${limits.map(k =>
          `<option value="${k}" ${k === limitation ? 'selected' : ''}>${tx(k)}</option>`).join('')}</select></label>` :
        `<div id="localSteps" class="coach">${tx('localSteps')}</div>`}
      <p id="clipNotice" class="warning">${tx('kb6165cd24230')}</p>
    </aside></div>`
}
export function mountLocal() {
  const pick = $('#clipFile')
  listen(pick, 'change', () => {
    const f = pick.files[0]
    pick.value = ''
    if (!f) return
    if (!f.type.startsWith('video/') || !f.size || f.size > 300_000_000) {
      toast(tx('k26ee7eaaf38e'))
      return
    }
    removeClip()
    src = URL.createObjectURL(f)
    window.addEventListener('beforeunload', protectClip)
    show()
  })
  if (!src) {
    listen(control('loadClip'), 'click', () => pick.click())
    return
  }
  const v = $('#localVideo'), canvas = $('#filmCanvas'), slider = $('#seekClip')
  const play = control('playClip'), clear = control('undoClip'), pin = control('markClip')
  const back = control('localBack'), forward = control('localForward')
  const undo = control('_undo'), redo = control('_redo')
  const status = $('#clipStatus'), edge = $('#edge')
  let raf = 0, loaded = false, beforeDrag = null, cursor = null
  const available = () => loaded && !v.seeking && v.readyState >= 2
  const on = (k, f) => listen(control(k), 'click', f)
  // Replacing an SVG between pointerdown and pointerup can cancel a mouse
  // click on the icon. Update the glyph only when playback actually changes.
  function syncPlayer() {
    const playing = !v.paused && !v.ended
    if (play.dataset.playing === String(playing)) return
    play.dataset.playing = String(playing)
    play.innerHTML = icon(playing ? 'Pause' : 'Play')
    play.title = playing ? tx('k9019de5d4611') : tx('k5f3bc03224f1')
    play.setAttribute('aria-label', play.title)
  }
  for (const event of ['play', 'pause', 'ended']) listen(v, event, syncPlayer)
  syncPlayer()
  function draw(c, w, h, interactive = false) {
    if (!available() || !v.videoWidth) return
    c.drawImage(v, 0, 0, w, h)
    const path = [[lineX * w, 0], [lineX * w, h]]
    const width = Math.max(2, w / 410)
    line(c, path, '#172338c9', width + 2.5)
    line(c, path, '#f4fc66', width)
    for (const [x, y] of markers) {
      const radius = Math.max(7, w * .016)
      dot(c, w*x, h*y, radius, '#ff7f3e33', '#122237', 5)
      dot(c, w*x, h*y, radius, null, '#fff', 2)
      dot(c, w*x, h*y, 2, '#ffac54', '#122237', 1)
    }
    if (interactive && cursor) {
      const x = cursor[0] * w, y = cursor[1] * h
      for (const [color, size] of [['#13243b', 4], ['#fff', 2]]) {
        line(c, [[x - 12, y], [x + 12, y]], color, size)
        line(c, [[x, y - 12], [x, y + 12]], color, size)
      }
    }
  }
  function syncEdits() {
    if (!v.isConnected) return
    const previous = available() && edits.canUndo(), next = available() && edits.canRedo()
    // The shared toolbar invokes the subject's two native buttons. Scope them
    // to this editor while it is mounted, leaving the project history untouched.
    for (const el of [back, undo]) if (el.disabled === previous) el.disabled = !previous
    for (const el of [forward, redo]) if (el.disabled === next) el.disabled = !next
  }
  function update() {
    if (!v.isConnected) return
    const ready = available()
    const busy = !ready
    const message = ready ? '' : tx(loaded && v.seeking ? 'clipSeeking' : 'clipWait')
    if (status.textContent !== message) status.textContent = message
    if (canvas.getAttribute('aria-busy') !== String(busy)) canvas.setAttribute('aria-busy', String(busy))
    for (const el of [pin, play, control('prevClip'), control('nextClip'), control('clipSpeed')])
      if (el.disabled !== busy) el.disabled = busy
    if (slider.disabled === loaded) slider.disabled = !loaded
    if (clear.disabled !== (busy || !markers.length)) clear.disabled = busy || !markers.length
    syncEdits()
    if (!loaded || !v.videoWidth) return
    head = v.currentTime
    $('#localTime').textContent = timeLabel(head)
    slider.value = head
    const replace = stillStatus(marks, head, { lineX, markers }) === 'update'
    if (pin.dataset.replace !== String(replace)) {
      pin.dataset.replace = String(replace)
      $('span', pin).textContent = tx(replace ? 'clipUpdate' : 'kda34664dc7d2')
    }
    if (ready) draw(fit(canvas), canvas.clientWidth, canvas.clientHeight, true)
  }
  function animate() {
    cancelAnimationFrame(raf)
    update()
    if (v.isConnected && !v.paused && !v.ended) raf = requestAnimationFrame(animate)
  }
  function remember(previous = snapshot()) {
    edits.remember(previous)
    syncEdits()
  }
  function clearMovingPoints() {
    cursor = null
    if (!markers.length) return
    remember()
    markers = []
  }
  function seek(t) {
    if (!loaded) return
    v.pause()
    const target = clamp(t, 0, v.duration)
    if (Math.abs(target - v.currentTime) < .0001) return
    clearMovingPoints()
    v.currentTime = target
    animate()
  }
  function restore(kind) {
    if (!available()) return
    v.pause()
    const edit = edits[kind](snapshot())
    if (!edit) return
    cursor = null
    ;({ head, markers, lineX, marks, fps, limitation } = edit)
    edge.value = lineX * 1000
    $('#fps').value = fps
    $('#clipLimit').value = limitation || limits[0]
    if (Math.abs(v.currentTime - head) > .0001) v.currentTime = head
    thumbs()
    update()
  }
  for (const [button, kind] of [[back, 'undo'], [undo, 'undo'], [forward, 'redo'], [redo, 'redo']]) {
    listen(button, 'click', e => {
      e.stopPropagation()
      restore(kind)
    })
  }
  listen(document, 'keydown', e => {
    if (e.defaultPrevented || e.isComposing || e.altKey || !(e.ctrlKey || e.metaKey) ||
      $('dialog[open],dd365-desk[open]') || e.target.closest('input,select,textarea,[contenteditable]')) return
    const key = e.key.toLowerCase()
    if (key !== 'z' && key !== 'y') return
    e.preventDefault()
    restore(key === 'y' || e.shiftKey ? 'redo' : 'undo')
  }, {capture:true})
  listen($('#clipLimit'), 'change', e => {
    remember()
    limitation = e.target.value
  })
  function thumbs() {
    const grid = $('#thumbnails')
    grid.replaceChildren()
    grid.hidden = !marks.length
    $('#clipCount').textContent = tx('clipCount').replace('{n}', marks.length)
    $('#clipGap').textContent = marks.length === 2 ? spanLabel() : ''
    for (const f of marks) {
      const el = document.createElement('figure')
      const cap = document.createElement('figcaption')
      cap.textContent = timeLabel(f.time)
      const revisit = document.createElement('button')
      revisit.type = 'button'
      revisit.className = 'revisit'
      revisit.setAttribute('aria-label', tx('clipRevisit') + ' ' + cap.textContent)
      revisit.append(f.img)
      revisit.onclick = () => {
        if (!available()) return
        v.pause()
        remember()
        cursor = null
        markers = f.markers.map(point => [...point])
        lineX = f.lineX
        edge.value = lineX * 1000
        v.currentTime = f.time
        update()
        if (innerWidth <= 960) canvas.scrollIntoView({ block: 'start' })
      }
      const remove = document.createElement('button')
      remove.type = 'button'
      remove.className = 'removeStill'
      remove.textContent = tx('dropStill')
      remove.setAttribute('aria-label', tx('dropStill') + ' ' + cap.textContent)
      remove.onclick = () => {
        remember()
        marks = marks.filter(item => item !== f)
        thumbs()
        update()
      }
      el.append(revisit, cap, remove)
      grid.append(el)
    }
  }
  thumbs()
  function rejectClip() {
    removeClip()
    show('local')
    toast(tx('k12269bfd1595'))
  }
  listen(v, 'error', rejectClip)
  listen(v, 'loadedmetadata', () => {
    if (!Number.isFinite(v.duration) || v.duration <= 0 || !v.videoWidth || !v.videoHeight ||
      v.videoWidth > 10000 || v.videoHeight > 10000 || v.videoWidth / v.videoHeight > 8 ||
      v.videoHeight / v.videoWidth > 8) return rejectClip()
    loaded = true
    slider.max = v.duration
    canvas.style.aspectRatio = v.videoWidth + '/' + v.videoHeight
    canvas.style.width = 'min(100%, ' + (52 * v.videoWidth) / v.videoHeight + 'svh)'
    if (head) v.currentTime = head
    v.playbackRate = rate
    update()
  })
  for (const name of ['seeking', 'seeked', 'loadeddata', 'canplay', 'pause', 'ended']) listen(v, name, animate)
  listen(slider, 'input', () => seek(+slider.value))
  listen(edge, 'input', e => {
    beforeDrag ??= snapshot()
    lineX = +e.target.value / 1000
    update()
  })
  listen(edge, 'change', () => {
    if (beforeDrag && beforeDrag.lineX !== lineX) remember(beforeDrag)
    beforeDrag = null
  })
  listen($('#fps'), 'change', e => { remember(); fps = +e.target.value })
  function place(x, y) {
    if (!available()) return
    v.pause()
    if (markers.length === 2) return toast(tx('clipMax'))
    remember()
    markers.push([clamp(x, 0, 1), clamp(y, 0, 1)])
    update()
  }
  listen(canvas, 'click', e => {
    cursor = null
    const rect = canvas.getBoundingClientRect()
    place((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height)
  })
  listen(canvas, 'keydown', e => {
    if (!available() || !(e.key.startsWith('Arrow') || e.key === 'Enter' || e.code === 'Space')) return
    e.preventDefault()
    v.pause()
    cursor ??= [lineX, .5]
    const move = e.shiftKey ? 10 : 1
    const axis = ['ArrowUp','ArrowDown'].includes(e.key) ? 1 : 0
    if (e.key.startsWith('Arrow')) {
      const sign = ['ArrowLeft','ArrowUp'].includes(e.key) ? -1 : 1
      const pixels = axis ? canvas.clientHeight : canvas.clientWidth
      cursor[axis] = clamp(cursor[axis] + move * sign / pixels, 0, 1)
      update()
    } else if (!e.repeat) place(...cursor)
  })
  listen(canvas, 'blur', () => { cursor = null; update() })
  on('playClip', async () => {
    if (!available()) return
    if (v.paused) {
      clearMovingPoints()
      try { await v.play() }
      catch { if (v.isConnected) toast(tx('k6e5acba9e504')) }
    } else v.pause()
    if (v.isConnected) animate()
  })
  on('clipSpeed', () => {
    const next = rate === .125 ? 1 : rate / 2
    try {
      v.playbackRate = next
      rate = next
      control('clipSpeed').textContent = speedLabel()
    } catch { toast(tx('k6e5acba9e504')) }
  })
  on('prevClip', () => seek(v.currentTime - 1 / fps))
  on('nextClip', () => seek(v.currentTime + 1 / fps))
  on('undoClip', () => { remember(); markers = []; update() })
  on('markClip', () => {
    if (!available()) return
    v.pause()
    head = v.currentTime
    const result = stillStatus(marks, head, { lineX, markers })
    if (result === 'duplicate' || result === 'full') return toast(tx(result === 'duplicate' ? 'clipSame' : 'twoOnly'))
    remember()
    const scale = 960 / Math.max(v.videoWidth, v.videoHeight)
    const img = surface(v.videoWidth * scale, v.videoHeight * scale)
    draw(img.getContext('2d'), img.width, img.height)
    // A replaced still may still be referenced by Undo. Keep its canvas and
    // marks intact and store the correction as a separate snapshot.
    if (result === 'update') marks = marks.filter(item => timeLabel(item.time) !== timeLabel(head))
    marks.push({ img, time: head, lineX, markers: markers.map(point => [...point]) })
    marks.sort((a, b) => a.time - b.time)
    thumbs()
    update()
    if (result === 'update') toast(tx('clipCorrected'))
  })
  resize(canvas, update)
  v.src = src
  queueMicrotask(syncEdits)
  cleanup(() => {
    cancelAnimationFrame(raf)
    v.pause()
    v.removeAttribute('src')
    v.load()
  })
}
export function localPoster() {
  if (marks.length !== 2) return toast(tx('kfa4821c569ff'))
  return poster({
    heading: tx('k5529c5f1d78a'),
    tag: tx('k345360fbe68f'),
    height: marks[0].img.width > marks[0].img.height ? 425 : 760,
    art(c, w, h) {
      for (const [i, f] of marks.entries()) {
        picture(c, f.img, i * w / 2 + 2, 0, w / 2 - 4, h - 65, 0, false, '#13243b')
        text(c, timeLabel(f.time), w * (.25 + i * .5), h - 30, 28, '#172d41', 700, 'center')
      }
    },
    rows: [
      [tx('clipEstimate'), fps + ' FPS    ·    ' + spanLabel()],
      [tx('k7b86fcc2abdf'), tx('kc4b446f7ad24')],
      [tx('k2341af72c8ad'), tx(limitation && limitation !== limits[0] ? limitation : 'clipMissing')],
    ],
    credit: 'World Athletics · TR 18.2 · ' + tx('k34075f3c15b7'),
  })
}
export function localReading() {
  if (marks.length !== 2) return ''
  return tx('clipMeasure') + ' · ' + marks.map(f => timeLabel(f.time)).join(' → ') +
    (limitation && limitation !== limits[0] ? ' · ' + tx(limitation) : '')
}
