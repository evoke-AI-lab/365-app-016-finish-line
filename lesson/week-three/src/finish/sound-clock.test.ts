import { expect, test } from 'vitest'
// @ts-expect-error The classroom bundles its own JavaScript and media.
import { startLength, drumStart, reviewCue, starter } from './sound-clock.js'
// @ts-expect-error Authored classroom modules.
import { rounds, reviewAt, reviewLength } from './jury-model.js'
// @ts-expect-error Authored classroom modules.
import { races } from './model.js'
// @ts-expect-error Authored classroom modules.
import { courseBounds, raceTime, sprintPose } from './sprint.js'

test('the starter holds the race clock at zero and never repeats a cue on resume',()=>{
  const clock=starter()
  expect(clock.cue(0,1)).toBeNull()
  clock.arm()
  expect(clock.cue(0,1)).toMatchObject({label:'juryStarter',ms:0})
  expect(clock.advance(1440)).toBe(0)
  clock.arm()
  expect(clock.cue(0,1)).toMatchObject({label:'juryStarter',ms:1440})
  expect(clock.advance(90)).toBe(0)
  expect(clock.cue(0,1).label).toBe('jurySet')
  expect(clock.advance(startLength-1530+97)).toBe(97)
  expect(clock.onset).toBe(true)
  expect(clock.cue(.097,1)).toMatchObject({clip:'signal',ms:97})
  clock.advance(34)
  expect(clock.onset).toBe(false)
  expect(clock.cue(.131,1)).toMatchObject({clip:'signal',ms:131})
  clock.skip()
  expect(clock.advance(16)).toBe(16)
  expect(clock.cue(.2,1)).toBeNull()
})
test('frame rates and slow motion cannot move the gun or trigger more than one cheer',()=>{
  for(const r of [...rounds,...races])for(const rate of [1,.5,.25,.125])for(const dt of [8,16,33,50,83,125]){
    const clock=starter()
    clock.arm()
    const [first,last]=courseBounds(r)
    const cues:string[]=[]
    let signals=0,elapsed=0,t=0
    while(t<raceTime(last,r.hz)){
      const step=clock.advance(dt)
      t+=step*rate/1000
      elapsed+=dt
      const cue=clock.cue(t,rate,r.cross.length===2)
      if(cue?.clip==='signal' && clock.onset)signals++
      if(cue && cues.at(-1)!==cue.label)cues.push(cue.label)
    }
    expect(raceTime(first,r.hz)).toBe(0)
    expect(t).toBeCloseTo((elapsed-startLength)*rate/1000,7)
    expect(signals).toBe(1)
    expect(cues).toEqual(['juryStarter','jurySet','jurySignal','juryCheer'])
  }
})
test('the pre-start crouch keeps both spikes planted and preserves frame zero and later poses',()=>{
  for(const r of [...rounds,...races]){
    const first=courseBounds(r)[0]
    for(let i=0;i<r.cross.length;i++){
      const ready=sprintPose(r,first,i), crouched=sprintPose(r,first,i,1)
      expect(ready.hip[1]).toBeLessThan(crouched.hip[1]-20)
      expect(ready.shoulder[1]).toBeCloseTo(crouched.shoulder[1])
      for(const j of [0,1])for(const k of [0,1]){
        expect(ready.sides[j].foot[k]).toBeCloseTo(crouched.sides[j].foot[k])
      }
      expect(sprintPose(r,first+1,i,1)).toEqual(sprintPose(r,first+1,i))
    }
  }
})
test('the roll belongs only to the final independent finish-camera segment',()=>{
  for(const r of rounds){
    expect(reviewCue(0)).toBeNull()
    expect(reviewCue(drumStart-1)).toBeNull()
    expect(reviewAt(r,drumStart).hz).toBe(250)
    expect(reviewCue(drumStart)).toEqual({clip:'roll',label:'juryRoll',ms:0})
    expect(reviewCue(reviewLength-1).ms).toBe(3049)
    expect(reviewCue(reviewLength)).toBeNull()
  }
})
test('the call and the visible race phase change together, including a held pose on frame zero',()=>{
  const clock=starter()
  clock.arm()
  const labels=new Set()
  for(let ms=0;ms<3550;ms++) {
    const cue=clock.cue(Math.max(0,ms-startLength)/1000,1)
    if(cue)labels.add(cue.label)
    if(clock.call!==(cue?.label??''))throw Error('Phase does not match caption at '+ms)
    if(ms===1460){expect(clock.crouch).toBe(1);expect(clock.call).toBe('jurySet')}
    if(ms===startLength){expect(clock.crouch).toBe(0);expect(clock.call).toBe('jurySignal')}
    clock.advance(1)
  }
  expect([...labels]).toEqual(['juryStarter','jurySet','jurySignal'])
})
