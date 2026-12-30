import { test, expect } from 'vitest'
// @ts-expect-error Authored lesson module
import { ordinaryShot, rounds, freshJury, validJury, signal, photo, reviewAt, reviewLength, projectTrack, voteSummary } from './jury-model.js'
// @ts-expect-error Authored lesson module
import { clean, initial, pose } from './model.js'

test('all four lanes can win and the finish camera separates every field', () => {
  const wins = new Set<number>()
  let unresolved = 0
  for (const r of rounds) {
    expect(r.cross).toHaveLength(4)
    const hit = photo(r)
    wins.add(hit.winner)
    expect(hit.hz).toBe(250)
    expect(hit.at).toEqual([hit.winner])
    expect(hit.winner).toBe(r.cross.indexOf(Math.min(...r.cross)))
    const raw = signal(r)
    if (raw.at.length > 1) unresolved++
    for (let i = 0; i < 4; i++) {
      expect(pose({...r,hz:hit.hz},hit.k - 1,i).lead).toBeLessThan(0)
      expect(pose({...r,hz:hit.hz},hit.k,i).lead >= 0).toBe(i === hit.winner)
    }
  }
  expect(wins.size).toBe(4)
  expect(unresolved).toBeGreaterThan(1)
})
test('two oblique cameras give opposite apparent leaders at the same instant, side view aligns the finish', () => {
  const r = rounds[0], at = signal(r)
  const leaders:number[] = []
  for(const cam of ['before','after','side']){
    const screen=projectTrack(800,500,cam)
    const points=[0,1,2,3].map(i=>screen.point(pose(r,at.k,i).lead, -125, i)[0])
    leaders.push(points.indexOf(Math.max(...points)))
    if(cam==='side') for(const lane of [0,1,2,3]) {
      expect(screen.point(0,-120,lane)[0]).toBeCloseTo(screen.point(0,0,0)[0])
    }
  }
  expect(leaders).toEqual([3,0,photo(r).winner])
})
test('the review uses recorded frames, different angles and the high speed pair, revealing only at the end', () => {
  for(const r of rounds){
    const cameras = new Set<string>(), last:number[]=[]
    for(let elapsed=0;elapsed<reviewLength;elapsed+=20){
      const shot=reviewAt(r,elapsed)
      expect(shot.done).toBe(false)
      expect(Number.isInteger(shot.k)).toBe(true)
      cameras.add(shot.cam)
      if(shot.hz===250)last.push(shot.k)
    }
    expect([...cameras]).toEqual(['before','after','compare','side'])
    expect(new Set(last).size).toBeGreaterThan(12)
    expect(last).toContain(photo(r).k-1)
    expect(reviewAt(r,reviewLength)).toMatchObject({done:true,cam:'side',k:photo(r).k,hz:250})
  }
})
test('only anonymous bounded hand counts and teacher decisions enter classroom projects',()=>{
 const old=initial(), jury=freshJury()
 expect(clean(old)).toEqual(old)
 expect(validJury(jury)).toBe(true)
 jury.rows[0]={votes:[10,14,0,0,1],shown:true}
 const project={...old,jury}
 const safe=clean(project)
 expect(safe).toEqual(project)
 jury.rows[0].votes[0]=8
 expect(safe.jury.rows[0].votes[0]).toBe(10)
 for (const bad of [-1,1.5,1000,'4',null]) {
   const altered=structuredClone(project);altered.jury.rows[0].votes[3]=bad
   expect(clean(altered)).toBeNull()
 }
 expect(clean({...old,jury:{...jury,current:rounds.length}})).toBeNull()
 expect(clean({...old,jury:{...jury,name:'private'}})).toBeNull()
 jury.rows[0].votes.fill(0)
 expect(clean(project)).toBeNull()
})
test('a tied poll and an inconclusive observation are independent of the actual winner',()=>{
 expect(voteSummary([6,6,0,0,1])).toEqual({total:13,top:[0,1]})
 expect(voteSummary([0,0,0,0,3])).toEqual({total:3,top:[4]})
 expect(voteSummary([0,0,0,0,0])).toEqual({total:0,top:[]})
})

test('switching away from the high-speed camera uses the nearest recorded broadcast frame',()=>{
  for(const r of rounds) {
    const hit=photo(r)
    for(const cam of ['compare','after','before','side']) {
      const shot=ordinaryShot(r,hit,cam)
      expect(shot.cam).toBe(cam)
      expect(shot.hz).toBe(r.hz)
      expect(Math.abs(shot.k/shot.hz-hit.k/hit.hz)).toBeLessThanOrEqual(.5/r.hz)
      expect(ordinaryShot(r,shot,'before')).toMatchObject({hz:r.hz,k:shot.k})
    }
  }
})

test('the split-screen clue follows the actual leading torso outline in every round', () => {
  for (const r of rounds) {
    const still = reviewAt(r, 3650)
    expect(still.cam).toBe('compare')
    const runners = [0, 1, 2, 3].map(lane => pose(r, still.k, lane))
    for (const [cam, lane] of [['before', 3], ['after', 0]] as const) {
      const screen = projectTrack(390, 308, cam)
      const edges = runners.map((runner, i) => {
        const tip = runner.torso.reduce((a: number[], b: number[]) => a[0] > b[0] ? a : b)
        return screen.point(tip[0], tip[1], i)[0]
      })
      expect(edges.indexOf(Math.max(...edges))).toBe(lane)
    }
  }
})

test('the protected classroom poll never changes either recording', () => {
  const jury = freshJury()
  jury.rows[1] = { votes: [0, 0, 0, 0, 25], shown: true }
  const result = clean({ ...initial(), jury })
  const r = rounds[1]
  expect(result.jury.rows[1].shown).toBe(true)
  expect(signal(r)).toMatchObject({ hz:12, winner:null, at:[0,2,3] })
  expect(photo(r)).toMatchObject({ hz:250, winner:3, at:[3] })
  const foreign = { ...jury, rows: [...jury.rows] }
  foreign.rows[1] = { ...foreign.rows[1], names:['x'] }
  expect(validJury(foreign)).toBe(false)
  expect(validJury({ ...jury, rows:jury.rows.slice(1) })).toBe(false)
  expect(validJury({ ...jury, rows:[...jury.rows, jury.rows[0]] })).toBe(false)
})
