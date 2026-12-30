import { expect, test } from 'vitest'
// @ts-expect-error Authored classroom modules.
import { footfalls, footMix, stepWindow } from './footfalls.js'
// @ts-expect-error Authored classroom modules.
import { announcement, celebrationEnd, reviewEnd, reviewRun, reviewCue } from './sound-clock.js'
// @ts-expect-error Authored classroom modules.
import { rounds, reviewLength, photo, advancePoll, firstPoll } from './jury-model.js'
// @ts-expect-error Authored classroom modules.
import { races } from './model.js'
// @ts-expect-error Authored classroom modules.
import { courseBounds, raceTime, sprintPose } from './sprint.js'

test('each impact coincides with a planted spike on the alternating model leg',()=>{
  let total=0,error=0,repeats=0
  for(const race of [...rounds,...races]){
    const list=footfalls(race)
    const sides:Array<number>=[]
    total+=list.length
    expect(list[0].time).toBeGreaterThan(.30)
    for(const {time,lane,foot} of list){
      const k=(time-8)*race.hz
      const y=sprintPose(race,k,lane).sides[foot].foot[1]
      error=Math.max(error,Math.abs(y+10))
      if(foot===sides[lane])repeats++
      sides[lane]=foot
    }
    expect(sides).toHaveLength(race.cross.length)
  }
  expect(error).toBeLessThan(1e-6)
  expect(repeats).toBe(0)
  expect(total).toBe(1510)
})

test('a 125 ms audio window preserves every contact at every speed and view',()=>{
  let total=0,error=0
  for(const r of [...rounds,...races]){
    const expected=footfalls(r)
    const end=raceTime(courseBounds(r)[1],r.hz)
    for(const cam of ['before','after','side'])for(const rate of [1,.5,.25,.125])for(const dt of [8,16,33,50,83,125]){
      const clock=stepWindow(r)
      let index=0
      for(let n=0;n*dt*rate/1000<=end;n++){
        const t=n*dt*rate/1000
        for(const e of clock.read(t,rate,cam,end).due){
          const real=expected[index++]
          error=Math.max(error,Math.abs(e.delay*rate+t-real.time))
          if(e.sample!==real.sample||e.delay<0||e.delay>.12500001)throw Error('Incorrect strike')
        }
      }
      expect(index).toBe(expected.length)
      total+=index
    }
  }
  expect(total).toBe(108720)
  expect(error).toBeLessThan(1e-8)
})
test('changing angle flips lane placement while the nearest runners remain louder',()=>{
  const step={time:5,foot:1,x:0,near:1}
  const a=footMix(step,'before'), b=footMix(step,'after')
  expect(a.pan).toBeGreaterThan(.2)
  expect(b.pan).toBeLessThan(-.2)
  expect(a.gain).toEqual(b.gain)
  expect(a.gain).toBeGreaterThan(footMix({...step,near:0},'before').gain)
  expect(a.gain).toBeGreaterThan(footMix({...step,x:620},'before').gain)
})
test('seeking, pausing and switching replay speed do not replay old landings',()=>{
  for(const race of [...rounds,...races]){
    const clock=stepWindow(race)
    const time=clock.first-.005
    expect(clock.read(time,1,'before').due[0].delay).toBeCloseTo(.005)
    expect(clock.read(time,1,'before').due).toEqual([])
    expect(clock.read(time,.125,'before').due[0].delay).toBeCloseTo(.04)
    clock.clear()
    const resume=clock.read(time+.006,1,'before')
    expect(resume.reset).toBe(true)
    for(const hit of resume.due)expect(hit.delay).toBeGreaterThan(0)
    expect(clock.read(time,.25,'after').due[0].delay).toBeCloseTo(.02)
    expect(clock.read(0,1,'after').due).toEqual([])
    expect(clock.read(time,1,'before',time+.004).due).toEqual([])
  }
})
test('the two VAR excerpts share their contact clock. Freeze frames and drum have no footsteps',()=>{
  const views=[reviewRun(0),reviewRun(1660)]
  expect(views[0].time).toBe(views[1].time)
  expect(views[0].rate).toBe(.25)
  expect(views[1].rate).toBe(.25)
  expect(views[0].cam).not.toBe(views[1].cam)
  expect(reviewRun(3320)).toBeNull()
  expect(reviewRun(reviewLength)).toBeNull()
})
test('only the true winner has a call and the score stays hidden until its letter',()=>{
  for(const english of [true,false])for(const r of rounds){
    const end=reviewEnd(english), winner=photo(r).winner
    const state={...firstPoll(),phase:'compare',votes:[0,0,0,0,19],other:[0,0,0,0,15]}
    expect(state.shown).toBe(false)
    expect(announcement(reviewLength-1,english,winner)).toBeNull()
    expect(reviewCue(reviewLength)).toBeNull()
    const cue=announcement(end-1,english,winner)
    expect(cue.id).toBe('')
    expect(cue.label).toBe('juryAnnouncer')
    expect(cue.ovation).toBeNull()
    const announced=announcement(end,english,winner)
    expect(announced.clip).toBe('win'+(english?'En':'Zh')+winner)
    expect(announced.id).toBe('ABCD'[winner])
    expect(announced.ovation).toBe(0)
    expect(advancePoll(state,'finish')).toBe(true)
    expect(state.shown).toBe(true)
    expect(announcement(end+1200,english,winner).label).toBe('juryOvation')
    expect(announcement(celebrationEnd(english),english,winner)).toBeNull()
  }
})
