import { startMotion, raceTime, courseBounds, cameraRail } from './sprint.js'

const tables=new WeakMap()
// A half turn of the same stride used by pose() plants alternating spikes.
// Find contact in race time, independently of camera sampling and RAF timing.
export function footfalls(r) {
  if(tables.has(r))return tables.get(r)
  const end=raceTime(courseBounds(r)[1],r.hz)
  const events=[]
  for(let lane=0;lane<r.cross.length;lane++){
    const stride=t=>startMotion(r,t,lane).stride*2
    const last=stride(end)
    for(let n=Math.floor(stride(0))+1;n<=last;n++){
      let a=0,b=end
      for(let j=0;j<29;j++){
        const m=(a+b)/2
        if(stride(m)<n)a=m
        else b=m
      }
      const foot=n%2===0 ? 1 : 0
      const runner=startMotion(r,b,lane)
      if(!runner.feet[foot])continue
      const centre=r.cross.reduce((v,_,i)=>v+startMotion(r,b,i).lead,0)/r.cross.length
      const x=runner.lead-cameraRail(centre).origin
      const sample=(lane*2+foot+2*Math.abs(Math.floor(n/2)))%8
      events.push({time:b,lane,foot,sample,x,near:lane/(r.cross.length-1)})
    }
  }
  events.sort((a,b)=>a.time-b.time)
  tables.set(r,events)
  return events
}

// Both cameras hear the same strikes. Perspective changes the left/right
// position, while lane and distance to the moving microphone set the level.
export function footMix(step,cam) {
  const side=cam==='before'?1:cam==='after'?-1:0
  const depth=step.near-.5
  const pan=Math.max(-.7,Math.min(.7,step.x/420+depth*side*.65+(step.foot ? .025 : -.025)))
  const proximity=1/(1+Math.abs(step.x)/610)
  const drive=Math.min(1,.63+.37*step.time/1.46)
  const duck=step.time>8 ? Math.max(.54,1-(step.time-8)*.54) : 1
  const gain=(.37+.51*step.near)*proximity*drive*duck*(step.foot ? .91 : 1)
  return {gain,pan}
}

// A small look-ahead lets Web Audio play near-simultaneous landings at
// their actual times, even when a low-frame-rate replay holds one picture.
// Reset on every transport discontinuity. No footsteps are tied to a timer.
export function stepWindow(r) {
  const events=footfalls(r)
  let last,until,view,speed,index
  return {
    clear(){last=null},
    read(t,rate,cam,limit=Infinity) {
      const reset=last==null||cam!==view||rate!==speed||t<last||t-last>.14*rate
      if(reset){
        index=0
        while(index<events.length && events[index].time<t)index++
      }
      last=t
      view=cam
      speed=rate
      until=Math.min(limit,t+.125*rate)
      const due=[]
      while(index<events.length && events[index].time<=until){
        const e=events[index++]
        due.push({sample:e.sample,...footMix(e,cam),delay:Math.max(0,(e.time-t)/rate)})
      }
      return {reset,due}
    },
    first:events[0].time,
  }
}
