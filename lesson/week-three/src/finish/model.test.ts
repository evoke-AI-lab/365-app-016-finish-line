import { test, expect } from 'vitest'
// @ts-expect-error Editable JS lesson module
import * as model from './model.js'
const { races, frame, limit, decide, judge, first, initial, clean, pose, contact, sourceTime } = model
for (const [i, r] of races.entries()) {
  test('commit evidence from recorded frames only ' + i, () => {
    const t = first(r),
      ans = decide(r)
    expect(contact(r, t - 1)).toEqual([false, false])
    expect(contact(r, t).some(Boolean)).toBe(true)
    expect(judge(r, t, ans, 'side').ok).toBe(true)
    expect(judge(r, t, ans, 'angle').ok).toBe(false)
    expect(judge(r, t - 1, ans, 'side').ok).toBe(false)
    expect(judge(r, t, (ans + 1) % 3, 'side').ok).toBe(false)
    expect(frame(r, sourceTime(r, t))).toEqual(t)
    for (const lane of [0, 1])
      for (let k = 0; k <= limit(r); k++) {
        const p = pose(r, k, lane)
        expect(p.torso.every((v: number[]) => v.every(Number.isFinite))).toBe(true)
        expect(Math.max(...p.torso.map((v: number[]) => v[0]))).toBeCloseTo(p.lead, 6)
        expect(p.lead >= 0).toBe(contact(r, k)[lane])
      }
  })
}
test('low sample frequency can conceal a real difference', () => {
  const r = races.find((v: (typeof races)[0]) => v.hz === 12)
  expect(r.cross[0]).not.toBe(r.cross[1])
  expect(decide(r)).toBe(2)
  expect([0, 1, 2].every((answer) => races.some((v: typeof r) => decide(v) === answer))).toBe(true)
})
test('an unreviewed or impossible mark cannot be reimported as correct', () => {
  const s = initial()
  expect(clean(s)).toEqual(s)
  expect(clean({ ...s, race: 60 })).toBeNull()
  expect(clean({ ...s, frame: -1 })).toBeNull()
  expect(clean({ ...s, book: [{ pick: 1, capture: -1 }] })).toBeNull()
})

test('the opening shoe lead does not determine the torso call', () => {
  const r = races[0]
  const toes = (lane: number, k: number) => Math.max(...pose(r, k, lane).sides.map(
    (s: { foot: number[], tilt: number }) => s.foot[0] + Math.cos(s.tilt) * 21 - Math.sin(s.tilt) * 6,
  ))
  expect(toes(1, 19)).toBeGreaterThan(0)
  expect(toes(0, 19)).toBeLessThan(0)
  expect(contact(r, 20)).toEqual([false, false])
  expect(contact(r, 21)).toEqual([true, false])
  expect(contact(r, 22)).toEqual([true, true])
})
test('a half-rate replay uses only original frames and cannot manufacture a tie', () => {
  expect(model.samplePair(races[0], 1)).toEqual({ stages: [20, 21], hz: 50, answer: 0 })
  expect(model.samplePair(races[0], 2)).toEqual({ stages: [20, 22], hz: 25, answer: 2 })
  expect(model.samplePair(races[0], 0)).toBeNull()
  expect(model.samplePair(races[0], 1.5)).toBeNull()
  expect(model.samplePair(races[0], 1000)).toBeNull()
})
test('unplayed heats have one early preview and no exposed frame pair', () => {
  for (const r of races) {
    const preview = model.albumFrames(r, undefined)
    expect(preview).toHaveLength(1)
    expect(preview[0]).toBeLessThan(first(r) - 1)
    expect(contact(r, preview[0])).toEqual([false, false])
    expect(model.albumFrames(r, {capture: first(r)})).toEqual([first(r)-1, first(r)])
  }
})
test('the first vote and unchecked picks cannot become a report or a verified answer', () => {
  const state = {...initial(), prediction:1, pinned:21, pick:0}
  expect(model.ballotStage(state)).toBe('second')
  expect(model.verdictSaved(state)).toBe(false)
  const entry = { race:0, capture:21, pick:0, prediction:1, vote:0 }
  const done = { ...state, vote:0, book:[entry] }
  expect(model.ballotStage(done)).toBe('closed')
  expect(model.verdictSaved(done)).toBe(true)
  expect(model.verdictSaved({ ...done, pick:2 })).toBe(false)
  expect(model.verdictSaved({ ...done, pinned:22 })).toBe(false)
  expect(model.verdictSaved({ ...done, vote:2 })).toBe(false)
})
test('old projects with one partner or no votes can still be reviewed safely', () => {
  const legacy = { ...initial(), pinned:21, pick:0, vote:1,
    book:[{race:0,capture:21,pick:0,prediction:null,vote:1}] }
  expect(clean(legacy)).toEqual(legacy)
  expect(model.verdictSaved(legacy)).toBe(true)
  expect(model.ballotStage(legacy)).toBe('closed')
  expect(model.ballotStage({...initial(),vote:0})).toBe('first')
  const invalid = { ...legacy, book: [...legacy.book, ...legacy.book] }
  expect(clean(invalid)).toBeNull()
  expect(clean({...legacy,pinned:undefined})).toBeNull()
})
test('the strip columns stay centred on available recordings at both edges', () => {
  for (const r of races) for (const width of [290, 780]) {
    for (let k=0; k<=limit(r); k++) {
      const samples:number[] = model.stripFrames(r,k,width)
      expect(samples.includes(k)).toBe(true)
      expect(samples[0]).toBeGreaterThanOrEqual(0)
      expect(samples.at(-1)).toBeLessThanOrEqual(limit(r))
      expect(samples.every((j,ix) => j===samples[0]+ix)).toBe(true)
    }
  }
})
test('an identical half-rate camera shifted one source frame can preserve a different decisive sample', () => {
  const r = races[0]
  expect(model.samplePair(r, 2, 0)).toEqual({ stages:[20,22], hz:25, answer:2 })
  expect(model.samplePair(r, 2, 1)).toEqual({ stages:[19,21], hz:25, answer:0 })
  for (const offset of [-1, 0.1, 2, Infinity]) expect(model.samplePair(r,2,offset)).toBeNull()
  expect(model.samplePair(r,100,25)).toBeNull()
})
test('the interval shown is measured between selected source samples at any frame rate', () => {
  expect(model.frameInterval(races[0], 19, 21)).toBe('40 ms')
  expect(model.frameInterval(races[0], 20, 21)).toBe('20 ms')
  expect(model.frameInterval(races[2], 5, 6)).toBe('83.3 ms')
  expect(model.frameInterval(races[2], 0, 3)).toBe('250 ms')
})
