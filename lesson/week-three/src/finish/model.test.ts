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
