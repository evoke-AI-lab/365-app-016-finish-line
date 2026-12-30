import { expect, test } from 'vitest'
// @ts-expect-error Editable JS lesson module
import { clipHistory, stillStatus, clipSnapshot } from './clip-history.js'

const state = () => ({
  head: 0, lineX: 0.57, markers: [[0.25, 0.35]], fps: 30, limitation: '',
  marks: [{ time: 0, img: { width: 960 } }], src: 'local-only', fileName: 'private',
})
test('ephemeral snapshots own their point arrays but never copy the clip or name', () => {
  const s = state()
  const before = clipSnapshot(s)
  s.markers[0][0] = 0.9
  s.marks.push({time:1, img:{width:400}})
  expect(before.markers).toEqual([[0.25,0.35]])
  expect(before.marks).toHaveLength(1)
  expect(before.marks[0].img).toBe(s.marks[0].img)
  expect(Object.keys(before).sort()).toEqual(['fps','head','limitation','lineX','markers','marks'])
})
test('point, time and still edits undo and redo together, branching discards redo', () => {
  const h = clipHistory()
  const old = state()
  const current = {...old, markers:[], head:1, marks:[], lineX:0.2, fps:60, limitation:'blur'}
  h.remember(old)
  const rewound = h.undo(current)
  expect(rewound).toEqual(clipSnapshot(old))
  expect(h.redo(rewound)).toEqual(clipSnapshot(current))
  h.undo(current)
  h.remember(old)
  expect(h.canRedo()).toBe(false)
  expect(h.redo(current)).toBeNull()
  h.clear()
  expect(h.canUndo()).toBe(false)
  expect(h.undo(current)).toBeNull()
})
test('clip edit history is bounded even when repeatedly replacing images', () => {
  const h = clipHistory(3)
  for (let i = 0; i < 10; i++) h.remember({...state(), head:i})
  expect([h.undo(state()).head,h.undo(state()).head,h.undo(state()).head]).toEqual([9,8,7])
  expect(h.canUndo()).toBe(false)
})
test('two stills require distinct displayed times, and a third does not replace either', () => {
  const marks = [{time:0.5}]
  expect(stillStatus(marks, 0.5002)).toBe('duplicate')
  expect(stillStatus(marks, 0.5+1/240)).toBe('ok')
  expect(stillStatus([...marks, {time:1}], 1.2)).toBe('full')
})
test('a corrected dot or line can replace the same still without discarding the other moment', () => {
  const two = [{time:0, markers:[[.25,.45]], lineX:.5}, {time:.2, markers:[], lineX:.5}]
  expect(stillStatus(two,0,{markers:[[.25,.45]],lineX:.5})).toBe('duplicate')
  expect(stillStatus(two,0,{markers:[[.25,.44]],lineX:.5})).toBe('update')
  expect(stillStatus(two,.2,{markers:[],lineX:.4})).toBe('update')
  expect(stillStatus(two,0,{markers:[],lineX:.5})).toBe('update')
  expect(stillStatus(two,.4,{markers:[],lineX:.5})).toBe('full')
})
