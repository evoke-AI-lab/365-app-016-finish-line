// Decoded video and the file name are deliberately outside this history. Pinned
// canvases are immutable and can be shared by multiple in-memory snapshots.
export function clipSnapshot({ head, lineX, markers, marks, fps, limitation }) {
  return { head, lineX, markers: markers.map(point => [...point]), marks: [...marks], fps, limitation }
}
export function clipHistory(depth = 12) {
  const past = [], future = []
  function move(from, to, now) {
    if (!from.length) return null
    to.push(clipSnapshot(now))
    return from.pop()
  }
  return {
    remember(before) {
      past.push(clipSnapshot(before))
      if (past.length > depth) past.shift()
      future.length = 0
    },
    undo: now => move(past, future, now),
    redo: now => move(future, past, now),
    canUndo: () => !!past.length,
    canRedo: () => !!future.length,
    clear() {
      past.length = future.length = 0
    },
  }
}
export function stillStatus(marks, time, current) {
  const saved = marks.find(f => f.time.toFixed(3) === time.toFixed(3))
  if (saved) {
    if (current && (current.lineX !== saved.lineX || current.markers.length !== saved.markers.length ||
      current.markers.some(([x, y], i) => x !== saved.markers[i][0] || y !== saved.markers[i][1]))) return 'update'
    return 'duplicate'
  }
  return marks.length >= 2 ? 'full' : 'ok'
}
