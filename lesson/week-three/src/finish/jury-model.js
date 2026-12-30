// Four anonymous lanes share a world clock. Ordinary and finish cameras sample
// that clock independently. Neither the votes nor the view can move a runner.
export const rounds = [
  { hz: 25, cross: [.763,.714,.735,.749], speed: [830,851,795,804], phase: [.93,.27,.65,.04], lean: [.31,.54,.39,.35] },
  { hz: 12, cross: [.732,.766,.740,.713], speed: [854,810,827,782], phase: [.07,.48,.65,.22], lean: [.52,.33,.24,.48] },
  { hz: 50, cross: [.725,.764,.743,.781], speed: [782,855,827,820], phase: [.78,.41,.05,.32], lean: [.32,.47,.53,.3] },
  { hz: 20, cross: [.742,.733,.708,.767], speed: [805,781,825,850], phase: [.43,.14,.83,.09], lean: [.34,.48,.55,.21] },
  { hz: 60, cross: [.743,.731,.751,.709], speed: [810,830,847,794], phase: [.15,.61,.28,.81], lean: [.39,.52,.33,.43] },
  { hz: 12, cross: [.731,.723,.743,.746], speed: [805,835,817,831], phase: [.05,.42,.77,.27], lean: [.33,.54,.29,.48] },
]
export const clipBounds = (r, hz = r.hz) => [Math.floor(.37 * hz), Math.ceil(1.035 * hz)]
export function signal(r) {
  const k = Math.ceil(Math.min(...r.cross) * r.hz - 1e-8)
  const at = r.cross.flatMap((t, i) => (t <= k / r.hz ? [i] : []))
  return { hz: r.hz, k, at, winner: at.length === 1 ? at[0] : null }
}
export const photo = r => signal({ ...r, hz: 250 })
export const reviewLength = 7600
export function reviewAt(r, ms) {
  const end = photo(r)
  // Two passes of the very same ordinary-camera interval, then a simultaneous freeze.
  if (ms < 4550) {
    const cam = ms < 1660 ? 'before' : ms < 3320 ? 'after' : 'compare'
    const time = cam === 'compare' ? .72 : .49 + ms % 1660 * .00025
    return { cam, hz: r.hz, k: Math.round(time * r.hz), done: false }
  }
  // This cut is a different recording, never an interpolation of the slow camera.
  const k = ms < 6700 ? end.k - 44 + Math.floor((ms - 4550) * 43 / 2150) :
    ms < 7230 ? end.k - 1 : end.k
  return { cam: 'side', hz: end.hz, k, done: ms >= reviewLength }
}
// Pinhole projection. x runs along the track, y is negative above the track,
// z spans lanes. Yaw reverses between cameras, pitch keeps all four chests in
// shot. Every point of the vertical finish plane has one x on the aligned camera.
export function projectTrack(w, h, cam) {
  const yaw = cam === 'before' ? .49 : cam === 'after' ? -.49 : 0
  const u = Math.cos(yaw), v = Math.sin(yaw)
  const tilt = .724, a = Math.cos(tilt), b = Math.sin(tilt)
  // Allow for the trailing foot at full stride. A tall crop needs more
  // room at the near edge of the track, which flips with the camera yaw.
  const focal = 2000
  const scale = Math.min(h / 680, w / (yaw>0 ? 680 : yaw<0 ? 728 : 610))
  const tight = Math.min(1,Math.max(0,(1.40-w/h)*3.6))
  const anchorX = w * .545 + scale * tight * (yaw>0 ? -6 : yaw<0 ? 49 : 29)
  const anchor = [anchorX, h * .561]
  function point(x, y, lane) {
    const z = (1.5 - lane) * 182
    const d = x * v + z * u
    const f = scale * focal / (focal + a * d + b * y)
    return [anchor[0] + (x * u - z * v) * f, anchor[1] + (a * y - b * d) * f]
  }
  return { point, scale, anchorX }
}
export function voteSummary(votes) {
  const total = votes.reduce((a, b) => a + b, 0)
  const most = Math.max(...votes)
  return { total, top: total ? votes.flatMap((v, i) => v === most ? [i] : []) : [] }
}
const emptyCounts=()=>[0,0,0,0,0]
const total=counts=>voteSummary(counts).total
export const firstPoll=()=>({phase:'watch1', votes:emptyCounts(), other:emptyCounts(), shown:false})
export const freshJury=()=>({current:0, rows:rounds.map(firstPoll)})
const countsOk=counts=>Array.isArray(counts) && counts.length===5 &&
  [0,1,2,3,4].every(i=>Number.isInteger(counts[i]) && counts[i]>=0 && counts[i]<=999)
function validRow(row) {
  if(!row || typeof row.shown!=='boolean' || !countsOk(row.votes))return false
  const a=total(row.votes)
  // Only the previous release has the original two-field shape. It recorded
  // neither the camera nor a second poll, so neither can be inferred.
  if(Object.keys(row).length===2)return !row.shown || a>0
  if(Object.keys(row).length!==4 || !countsOk(row.other) || (row.shown && row.phase!=='compare'))return false
  const b=total(row.other)
  switch(row.phase){
    case 'watch1':return a+b===0
    case 'vote1':return b===0
    case 'watch2':return a>0 && b===0
    case 'vote2':case 'edit2':return a>0
    case 'edit1':return b>0
    case 'compare':return a>0 && b>0
    default:return false
  }
}
export function validJury(jury) {
  return !!jury && Object.keys(jury).length===2 && Number.isInteger(jury.current) &&
    jury.current>=0 && jury.current<rounds.length && Array.isArray(jury.rows) &&
    jury.rows.length===rounds.length && rounds.every((_,i)=>validRow(jury.rows[i]))
}
export function phaseOf(row) {
  if(!row.phase) return row.shown ? 'legacyResult' : total(row.votes) ? 'legacy' : 'watch1'
  return row.shown?'result':row.phase
}
export function comparePolls(row) {
  if(!row.other)return null
  const one=voteSummary(row.votes), two=voteSummary(row.other)
  return {one,two,same:one.total===two.total,scale:Math.max(1,...row.votes,...row.other),
    delta:row.other.map((n,i)=>n-row.votes[i])}
}
// A watched feed, a sealed count and a completed review are separate events.
// Saving an unfinished review can only reopen the comparison, not its answer.
export function advancePoll(row,event) {
  const stage=phaseOf(row)
  if(event==='watched' && (stage==='watch1' || stage==='watch2')) {
    if(!row.phase)Object.assign(row,firstPoll())
    row.phase=stage==='watch1'?'vote1':'vote2'
  } else if(event==='lock' && stage==='vote1' && total(row.votes)) {
    row.phase='watch2'
  } else if(event==='lock' && ['vote2','edit1','edit2'].includes(stage) && total(row.votes) && total(row.other)) {
    row.phase='compare'
  } else if((event==='edit1'||event==='edit2') && (stage==='compare'||stage==='result')) {
    row.shown=false
    row.phase=event
  } else if(event==='edit1' && stage==='watch2') {
    row.phase='vote1'
  } else if(event==='edit1' && stage==='legacyResult') {
    row.shown=false
  } else if(event==='finish' && (stage==='compare'||stage==='legacy') && total(row.votes)) {
    row.shown=true
  } else return false
  return true
}
// The imaginary broadcast has three ordinary feeds, all at the same rate.
// Returning from the independent finish camera selects the nearest real sample.
export function ordinaryShot(r, shot, cam) {
  const k = Math.round((shot.k / shot.hz) * r.hz)
  const [start,end] = [-8*r.hz,Math.ceil(1.4*r.hz)]
  return { cam, hz:r.hz, k:Math.min(end,Math.max(start,k)) }
}
// The aligned feed can settle some races at their original sampling rate.
// Keep it out of the comparison until the teacher starts the review.
export function canSwitchTo(row,cam,reviewing=false) {
  if(!['compare','result','legacy','legacyResult'].includes(phaseOf(row)))return false
  if(cam==='side')return reviewing || row.shown
  return ['before','after','compare'].includes(cam)
}
