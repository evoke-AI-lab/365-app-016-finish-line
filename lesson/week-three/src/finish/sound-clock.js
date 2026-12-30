import { reviewLength } from './jury-model.js'

// The starter and the review use milliseconds of active playback. There are no background
// timers. A paused countdown keeps its place, a scrub discards the start.
export const startLength=2850
export const drumStart=4550
export function reviewCue(elapsed) {
  return elapsed>=drumStart && elapsed<reviewLength
    ? {clip:'roll',ms:elapsed-drumStart,label:'juryRoll'} : null
}
export function starter() {
  let elapsed=null, onset=false
  return {
    arm() { if(elapsed===null)elapsed=0 },
    skip() { elapsed=null;onset=false },
    // Only the tick that crosses the signal can start the transient at
    // sample zero. A resume, unmute or seek must take the current offset.
    get onset() { return onset },
    get beforeSignal() { return elapsed!==null && elapsed<startLength },
    get call() {
      if(elapsed===null || elapsed>=startLength+680)return ''
      return elapsed<1460?'juryStarter':elapsed<startLength?'jurySet':'jurySignal'
    },
    // On your marks, lower the hips while the hands and spikes stay
    // planted. Rise into the recorded frame-zero position on Get set.
    get crouch() {
      if(elapsed===null||elapsed>=2110)return 0
      const x=Math.max(0,Math.min(1,elapsed/450,(2110-elapsed)/530))
      return Math.round(100*x*x*(3-2*x))/100
    },
    // A drive can begin part-way through a video tick. Return just the
    // fraction after the gun, without shifting the start or finish frames.
    advance(dt) {
      onset=false
      if(elapsed===null)return dt
      const held=Math.max(0,startLength-elapsed)
      onset=elapsed===0 || (held>0 && dt>=held)
      elapsed+=dt
      return Math.max(0,dt-held)
    },
    cue(raceSeconds,rate,pair=false) {
      if(elapsed!==null && elapsed<startLength) {
        return {clip:'start',ms:elapsed,label:this.call}
      }
      if(elapsed!==null && elapsed<startLength+680) {
        return {clip:'signal',ms:elapsed-startLength,label:this.call}
      }
      // Keep the crowd at its natural pitch for slow replays. The stands
      // respond to the course, never to a specific runner or a vote.
      const ms=2900+1000*(raceSeconds-(pair?8.44:8.72))/rate
      return ms>=0 && ms<3600 ? {clip:'cheer',ms,label:'juryCheer'} : null
    },
  }
}

// The four voice takes for a language are aligned to the same instant.
// No lane information is in the captions or in the length of the review.
export const announcementTime=english=>english?2050:1500
export const reviewEnd=english=>reviewLength+announcementTime(english)
export const celebrationEnd=english=>reviewEnd(english)+3140
export function announcement(elapsed,english,winner) {
  if(elapsed<reviewLength || elapsed>=celebrationEnd(english))return null
  const after=elapsed-reviewEnd(english), ms=elapsed-reviewLength
  const name=String.fromCharCode(65+winner)
  const spoken=after<(english?790:1080)
  return {
    clip:'win'+(english?'En':'Zh')+winner,ms,
    label:after<0?'juryAnnouncer':spoken?'juryAnnounced':'juryOvation',
    id:after>=0&&spoken?name:'',
    ovation:after>=0?after:null,
  }
}
// The opening VAR angles replay the same 415 ms of the stride clock at ¼ speed.
// The comparison still and the locked finish camera are quiet for the roll.
export function reviewRun(ms) {
  if(ms>=3320)return null
  return {time:8.49+ms%1660*.00025,rate:.25,cam:ms<1660?'before':'after',limit:8.905}
}
