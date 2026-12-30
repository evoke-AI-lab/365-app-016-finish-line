import { expect, test } from 'vitest'
// @ts-expect-error Authored classroom modules
import { trackLength, worldTick, raceTime, courseBounds, startMotion, sprintPose, packCentre, cameraRail } from './sprint.js'
// @ts-expect-error Authored classroom modules
import { pose, races, clean, initial } from './model.js'
// @ts-expect-error Authored classroom modules
import { rounds, freshJury, validJury, firstPoll, comparePolls, phaseOf, advancePoll, signal, photo, canSwitchTo, projectTrack } from './jury-model.js'

test('all 60 m courses start behind the paint, accelerate and reach the original recorded finish', () => {
  for (const r of [...rounds,...races]) {
    expect(trackLength).toBe(6000)
    const [start,end]=courseBounds(r)
    expect(worldTick(start,r.hz)).toBe(0)
    expect(raceTime(end,r.hz)).toBeGreaterThan(9)
    for (let i=0;i<r.cross.length;i++){
      const set=sprintPose(r,start,i)
      expect(set.lead).toBeLessThan(-trackLength)
      expect(set.lean).toBeGreaterThan(1.4)
      expect(set.sides[0].wrist[1]).toBeGreaterThan(-15)
      const first=startMotion(r,1,i).lead-startMotion(r,0,i).lead
      const fly=startMotion(r,5,i).lead-startMotion(r,4,i).lead
      expect(fly).toBeGreaterThan(2*first)
      let prev=set.lead, minChange=Infinity, maxChange=0, jointError=0
      for(let k=start;k<=end;k++){
        const row=sprintPose(r,k,i)
        minChange=Math.min(minChange,row.lead-prev)
        maxChange=Math.max(maxChange,row.lead-prev)
        for(const side of row.sides) for(const point of [row.hip,side.foot]){
          const length=Math.hypot(point[0]-side.knee[0],point[1]-side.knee[1])
          jointError=Math.max(jointError,Math.abs(length-46))
        }
        prev=row.lead
      }
      expect(minChange).toBeGreaterThanOrEqual(-1e-5)
      expect(maxChange).toBeLessThan(1150/r.hz)
      expect(jointError).toBeLessThan(1e-5)
      expect(prev).toBeGreaterThan(300)
      for(const shot of [signal(r),photo(r)]) for(const k of [shot.k-1,shot.k]){
        const stream={...r,hz:shot.hz}
        expect(sprintPose(stream,k,i)).toEqual(pose(stream,k,i))
        expect(raceTime(k,shot.hz)).toBeCloseTo(8+k/shot.hz)
      }
    }
  }
})
test('each full field changes its leader before the finish and joins without a positional jump',()=>{
  for(const r of rounds){
    const leaders=new Set()
    for(let s=1;s<8.7;s+=.08){
      const xs=[0,1,2,3].map(i=>startMotion(r,s,i).lead)
      leaders.add(xs.indexOf(Math.max(...xs)))
      expect(Math.max(...xs)-Math.min(...xs)).toBeLessThan(195)
    }
    expect(leaders.size).toBeGreaterThanOrEqual(2)
    for(const i of [0,1,2,3]){
      const v=(startMotion(r,8.10001,i).lead-startMotion(r,8.09999,i).lead)/.00002
      expect(v).toBeCloseTo(r.speed[i],1)
    }
  }
})
test('the teacher locks two independent observations before a comparison and a manual review',()=>{
  const row=firstPoll()
  expect(phaseOf(row)).toBe('watch1')
  expect(advancePoll(row,'lock')).toBe(false)
  expect(advancePoll(row,'watched')).toBe(true)
  expect(advancePoll(row,'lock')).toBe(false)
  row.votes[0]=19
  expect(advancePoll(row,'lock')).toBe(true)
  expect(phaseOf(row)).toBe('watch2')
  expect(advancePoll(row,'finish')).toBe(false)
  expect(advancePoll(row,'watched')).toBe(true)
  expect(row.other).toEqual([0,0,0,0,0])
  row.other[2]=16
  expect(advancePoll(row,'lock')).toBe(true)
  expect(row.shown).toBe(false)
  expect(phaseOf(row)).toBe('compare')
  const comparison=comparePolls(row)
  expect(comparison.delta).toEqual([-19,0,16,0,0])
  expect(comparison.same).toBe(false)
  expect(comparison.scale).toBe(19)
  expect(advancePoll(row,'edit1')).toBe(true)
  row.votes[0]=16
  expect(advancePoll(row,'lock')).toBe(true)
  expect(comparePolls(row).same).toBe(true)
  expect(advancePoll(row,'finish')).toBe(true)
  expect(phaseOf(row)).toBe('result')
})
test('files validate new independent counts and still contain exactly one poll for a previous jury',()=>{
  const j=freshJury()
  const legacy={votes:[0,4,8,0,0],shown:true}
  j.rows[0]=legacy
  expect(validJury(j)).toBe(true)
  expect(clean({...initial(),jury:j}).jury.rows[0]).toEqual(legacy)
  expect(phaseOf(legacy)).toBe('legacyResult')
  expect(comparePolls(legacy)).toBeNull()
  expect(phaseOf({...legacy,shown:false})).toBe('legacy')
  const row=j.rows[1]
  for(const change of [{phase:'compare'},{shown:true},{other:[1,0,0,0,0]},{phase:'watch2'},{phase:'bogus'},{names:['x']}]){
    const variant=structuredClone(j)
    variant.rows[1]={...row,...change}
    expect(clean({...initial(),jury:variant})).toBeNull()
  }
})
test('the teacher opens the third, aligned feed only with the review',()=>{
  const row=firstPoll()
  for(const angle of ['side','before','after','compare'])expect(canSwitchTo(row,angle)).toBe(false)
  advancePoll(row,'watched')
  row.votes[0]=18
  advancePoll(row,'lock')
  expect(canSwitchTo(row,'before')).toBe(false)
  advancePoll(row,'watched')
  row.other[3]=18
  advancePoll(row,'lock')
  for(const angle of ['before','after','compare'])expect(canSwitchTo(row,angle)).toBe(true)
  expect(canSwitchTo(row,'side')).toBe(false)
  expect(canSwitchTo(row,'side',true)).toBe(true)
  expect(canSwitchTo({votes:[2,5,0,0,0],shown:false},'side')).toBe(false)
  advancePoll(row,'finish')
  expect(canSwitchTo(row,'side')).toBe(true)
})
test('the tightest crops retain heads, torsos and extended limbs across every sprint',()=>{
  for(const r of rounds) {
    const [start,end]=courseBounds(r)
    let margin=Infinity
    for(let k=start;k<=end;k++){
      const {origin}=cameraRail(packCentre(r,k))
      const rows=[0,1,2,3].map(i=>sprintPose(r,k,i))
      for(const cam of ['before','after','side']){
        const {point}=projectTrack(603,661,cam)
        for(const [lane,row] of rows.entries()){
          // The same camera tangent basis used to draw the articulated figure.
          const px=row.lead-origin, [x,y]=point(px,-118,lane)
          const [a,b]=point(px+1,-118,lane), [c,d]=point(px,-117,lane)
          const check=([u,v]:number[],radius:number)=>{
            const X=x+(a-x)*(u-row.lead)+(c-x)*(v+118)
            const Y=y+(b-y)*(u-row.lead)+(d-y)*(v+118)
            margin=Math.min(margin,Math.min(X,603-X,Y,661-Y)-radius)
          }
          check(row.head,15)
          for(const pt of row.torso)check(pt,0)
          for(const side of row.sides){
            check(side.foot,14)
            check(side.wrist,12)
          }
        }
      }
    }
    expect(margin).toBeGreaterThan(5)
  }
})
test('the finish dolly cannot overtake the field, reverse or drift during evidence frames',()=>{
  for(const r of [...rounds,...races]){
    const [start,end]=courseBounds(r)
    let lastX=-Infinity, lastPack=-Infinity, lastOrigin=-Infinity
    let worst=0
    for(let k=start;k<=end;k++) {
      const centre=packCentre(r,k)
      const {origin}=cameraRail(centre)
      const local=centre-origin
      worst=Math.min(worst,origin-lastOrigin,local-lastPack)
      const {point}=projectTrack(812,434,'before')
      const [x]=point(local,0,1.5)
      worst=Math.min(worst,x-lastX)
      lastX=x
      lastPack=local
      lastOrigin=origin
    }
    expect(worst).toBeGreaterThan(-1e-8)
    for(const feed of [signal(r),photo(r)])for(const k of [feed.k-1,feed.k]){
      expect(cameraRail(packCentre(r,k,feed.hz)).origin).toBe(0)
    }
  }
})
