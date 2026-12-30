import { pose } from './model.js'

// Centimetres, seconds. Retain the existing finish-camera sample indices
// internally, with the race clock starting exactly eight whole seconds earlier.
export const trackLength=6000
export const clockOffset=8
export const worldTick=(k,hz)=>k+clockOffset*hz
export const raceTime=(k,hz)=>worldTick(k,hz)/hz
export const courseBounds=(r,hz=r.hz)=>[-clockOffset*hz,Math.ceil(1.4*hz)]
const start=-trackLength-6
const handoff=clockOffset+.10
const unit=n=>Math.max(0,Math.min(1,n))
const ease=x=>{const v=unit(x); return v*v*(3-2*v)}
const wrap=n=>((n%1)+1)%1

// Integrate a rising velocity after the individual reaction interval. Match
// both position and derivative to the existing photo-finish run. Pace variations
// and the initial drive taper out with zero derivative before this join.
export function startMotion(r,time,i) {
  const endSpeed=r.speed[i], shift=r.phase[i]+i*.217
  const lag=.135+.059*wrap(shift*1.3)
  const elapsed=Math.max(time-lag,0)
  const span=handoff-lag, u=unit(elapsed/span)
  const endPosition=(.10-r.cross[i])*endSpeed
  let lead
  if(time>=handoff) lead=(time-clockOffset-r.cross[i])*endSpeed
  else {
    const tau=.144
    const area=x=>x+tau*Math.expm1(-x/tau)
    const len=endPosition-start
    const slope=span*endSpeed-len*(1-Math.exp(-1/tau))/area(1)
    const surge=16*u*u*(1-u)**2*Math.sin(2*Math.PI*(1.24*u+shift)) * 49
    lead=start+len*area(u)/area(1)+slope*(u-1)*u**3+surge
  }
  const base=r.phase[i]+start/(endSpeed*.464)
  const stride=r.phase[i]+lead/(endSpeed*.464)-(3+wrap(base-.12))*(1-u)**4
  const pitch=.95*(1-ease(elapsed/.44))+.408*(1-ease(elapsed/2.2))
  return {lead,stride,pitch,rise:ease(elapsed/.52),hands:ease(elapsed/.20),
    feet:[ease((elapsed-.06)/.24),ease((elapsed-.18)/.22)]}
}
export function sprintPose(r,k,i,crouch=0) {
  const time=raceTime(k,r.hz)
  if(time>=handoff)return pose(r,k,i)
  const motion=startMotion(r,time,i)
  if(time===0 && crouch>0) {
    const lean=.21+motion.pitch
    motion.pitch-=.59*crouch
    motion.lower=46*(Math.cos(.21+motion.pitch)-Math.cos(lean))
  }
  return pose(r,k,i,motion)
}
export function packCentre(r,k,hz=r.hz) {
  const time=raceTime(k,hz)
  return r.cross.reduce((sum,_,i)=>sum+startMotion(r,time,i).lead,0)/r.cross.length
}
// Damp the dolly to a stop at the finish. The previous blend overshot
// the pack twice and then reversed its screen motion. Here d(origin)/dx
// is tanh² outside the lock and zero over the central 1.2 m. Neither
// the camera nor the pack ever travels backwards in either oblique view.
export function cameraRail(centre) {
  const gap=Math.abs(centre)-60
  const origin=gap>0 ? Math.sign(centre)*(gap-32*Math.tanh(gap/32)) : 0
  return {origin}
}
