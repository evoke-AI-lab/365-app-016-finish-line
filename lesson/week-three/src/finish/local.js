import { $, btn, ib, tx, esc, listen, cleanup, resize, toast, icon, show, clamp } from '../shared/ui.js'
import { fit, surface, text, line, dot, poster, picture } from '../shared/art.js'
// The local clip, its file name and the two stills never enter a project file.
let src = '',
  head = 0,
  markers = [],
  lineX = 0.57,
  marks = [],
  fps = 30,
  current = null
export function removeClip() {
  if (src) URL.revokeObjectURL(src)
  for (const f of marks) f.img.width = 1
  marks = []
  src = ''
  head = 0
  markers = []
  lineX = 0.57
}
export function localView() {
  return `<div class="titleRow"><h2>${tx("ka3204b56e92a")}</h2>${src ? btn('clearClip', tx("k0ca3fece9c69"), 'Trash2') : ''}</div>
 <div class="split">
 <section class="panel stack pad localClip">
 <input type="file" id="clipFile" accept="video/*" hidden>
 ${
   src
     ? `<video id="localVideo" playsinline muted hidden preload="auto"></video><canvas id="filmCanvas" aria-label="${tx("kd309291d5487")}"></canvas>
 <div class="row">${ib('prevClip', tx("k13f0da45c27a"), 'ChevronLeft')}${ib('playClip', tx("k06ef902f069c"), 'Play', 'solid')}${ib('nextClip', tx("k4f0dd4327b6d"), 'ChevronRight')}
 <output class="num" id="localTime">0.000 s</output></div><input type="range" id="seekClip" aria-label="${tx("k4cf4a4daebb4")}" min="0" max="1" step=".001" value="0">
 <p class="note">${tx("k5b7b76e3d0be")}</p>`
     : `<button class="dropMovie" type="button" data-act="loadClip">${icon('Film', 46)}<b>${tx("k1ecbcaf79ece")}</b><span>${tx("keca4a9e55b62")}</span></button>`
 }
 </section>
 <aside class="panel stack pad">
 <h3>${tx("k5ff684bb2184")}</h3>
 <p>${tx("k4c19b1ba6367")}</p>
 ${
   src
     ? `<label>${tx("ke521c85fbf07")}<input type="range" min="0" max="1000" id="edge" value="${lineX * 1000}"></label>
 <label>${tx("kc61e691b15ea")}<select id="fps">${[12, 24, 25, 30, 50, 60, 120, 240].map((v) => `<option ${v === fps ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
 <div class="actions">${btn('markClip', tx("kda34664dc7d2"), 'Pin', 'solid')}${btn('undoClip', tx("k52ae8d8e7d94"), 'Undo2')}</div><div id="thumbnails" class="pair"></div>`
     : ''
 }
 <p class="warning">${tx("kb6165cd24230")}</p></aside></div>`
}
export function mountLocal() {
  const pick = $('#clipFile')
  listen(pick, 'change', () => {
    const f = pick.files[0]
    if (!f) return
    if (!f.type.startsWith('video/') || f.size > 300_000_000) {
      toast(tx("k26ee7eaaf38e"))
      return
    }
    removeClip()
    src = URL.createObjectURL(f)
    show()
  })
  if (!src) {
    listen($('[data-act=loadClip]'), 'click', () => pick.click())
    return
  }
  const v = $('#localVideo'),
    canvas = $('#filmCanvas'),
    slider = $('#seekClip')
  let raf = 0,
    loaded = false
  function draw(c, w, h) {
    if (!v.videoWidth || v.readyState < 2) return
    c.drawImage(v, 0, 0, w, h)
    line(
      c,
      [
        [lineX * w, 0],
        [lineX * w, h],
      ],
      '#f4fc66',
      Math.max(2, w / 410),
    )
    for (const [x, y] of markers)
      dot(c, w * x, h * y, Math.max(6, w * 0.016), '#ff7f3e22', '#fff', Math.max(2, w / 320))
  }
  function update() {
    if (!loaded || !v.videoWidth || !v.isConnected) return
    head = v.currentTime
    $('#localTime').textContent = head.toFixed(3) + ' s'
    slider.value = head
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    draw(fit(canvas), w, h)
  }
  function animate() {
    cancelAnimationFrame(raf)
    update()
    if (!v.paused && !v.ended) raf = requestAnimationFrame(animate)
    $('[data-act=playClip]').innerHTML = icon(v.paused ? 'Play' : 'Pause')
  }
  function seek(t) {
    if (!loaded) return
    v.pause()
    markers = []
    v.currentTime = clamp(t, 0, v.duration)
    animate()
  }
  function thumbs() {
    const grid = $('#thumbnails')
    grid.replaceChildren()
    for (const f of marks) {
      const el = document.createElement('figure')
      const cap = document.createElement('figcaption')
      cap.textContent = f.time.toFixed(3) + ' s'
      el.append(f.img, cap)
      grid.append(el)
    }
  }
  thumbs()
  listen(v, 'error', () => {
    removeClip()
    show('local')
    toast(tx("k12269bfd1595"))
  })
  listen(v, 'loadedmetadata', () => {
    if (
      !Number.isFinite(v.duration) ||
      !v.videoWidth ||
      v.videoWidth > 10000 ||
      v.videoHeight > 10000 ||
      v.videoWidth / v.videoHeight > 8 ||
      v.videoHeight / v.videoWidth > 8
    ) {
      removeClip()
      show('local')
      return
    }
    loaded = true
    slider.max = v.duration
    canvas.style.aspectRatio = v.videoWidth + '/' + v.videoHeight
    canvas.style.width = 'min(100%, ' + (57 * v.videoWidth) / v.videoHeight + 'vh)'
    if (head) v.currentTime = head
    update()
  })
  for (const name of ['seeked', 'loadeddata', 'pause', 'ended']) listen(v, name, animate)
  listen(slider, 'input', () => seek(+slider.value))
  listen($('#edge'), 'input', (e) => {
    lineX = +e.target.value / 1000
    update()
  })
  listen($('#fps'), 'change', (e) => (fps = +e.target.value))
  listen(canvas, 'click', (e) => {
    v.pause()
    const r = canvas.getBoundingClientRect()
    if (markers.length === 2) markers = []
    markers.push([(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height])
    update()
  })
  const on = (k, f) => listen($('[data-act=' + k + ']'), 'click', f)
  on('playClip', async () => {
    if (!loaded) return
    markers = []
    if (v.paused) {
      try {
        await v.play()
      } catch {
        toast(tx("k6e5acba9e504"))
      }
    } else v.pause()
    if (v.isConnected) animate()
  })
  on('prevClip', () => seek(v.currentTime - 1 / fps))
  on('nextClip', () => seek(v.currentTime + 1 / fps))
  on('undoClip', () => {
    markers = []
    update()
  })
  on('markClip', () => {
    if (v.readyState < 2 || v.seeking) return
    v.pause()
    const img = surface(940, (940 * v.videoHeight) / v.videoWidth)
    draw(img.getContext('2d'), img.width, img.height)
    if (marks.length === 2) marks.shift()
    marks.push({ img, time: v.currentTime })
    thumbs()
  })
  resize(canvas, update)
  v.src = src
  cleanup(() => {
    cancelAnimationFrame(raf)
    v.pause()
    v.removeAttribute('src')
    v.load()
  })
}
export function localPoster() {
  if (marks.length !== 2 || Math.abs(marks[0].time - marks[1].time) < 0.0001) {
    toast(tx("kfa4821c569ff"))
    return
  }
  return poster({
    heading: tx("k5529c5f1d78a"),
    tag: tx("k345360fbe68f"),
    height: 610,
    art(c, w, h) {
      for (const [i, f] of marks
        .slice()
        .sort((a, b) => a.time - b.time)
        .entries()) {
        picture(c, f.img, (i * w) / 2, 0, w / 2, h - 65, 0, false, '#13243b')
        text(c, f.time.toFixed(3) + ' s', w * (0.25 + i * 0.5), h - 30, 28, '#172d41', 700, 'center')
      }
    },
    rows: [
      [
        tx("k7b86fcc2abdf"),
        tx("kc4b446f7ad24"),
      ],
      [
        tx("k2341af72c8ad"),
        tx("kc964c8adf39e"),
      ],
    ],
    credit: 'World Athletics · TR 18.2 · ' + tx("k34075f3c15b7"),
  })
}
