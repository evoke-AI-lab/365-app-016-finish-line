import {
  $, $$, btn, ib, esc, icon, tx, en, chosen, clamp, resize, listen,
  cleanup, toast, show, touchWork, modal, reduced,
} from '../shared/ui.js'
import { fit, poster, text, mono } from '../shared/art.js'
import {
  rounds, ordinaryShot, clipBounds, signal, photo, freshJury, reviewAt, reviewLength,
  voteSummary, advancePoll, phaseOf, comparePolls, firstPoll, canSwitchTo,
} from './jury-model.js'
import { courseBounds, packCentre, worldTick, raceTime, trackLength } from './sprint.js'
import { clearStadium, replayFrame } from './jury-draw.js'
import { palette } from './draw.js'
import { starter, reviewCue, reviewRun, reviewEnd, celebrationEnd, announcement } from './sound-clock.js'
import { soundButton, soundCaption, soundtrack } from './sound.js'

const labels = () => ['A','B','C','D',tx('juryUnsure')]
const cameras = ['before','after','side','compare']
const ids = values => values.map(i=>labels()[i]).join(' / ')
const here = j => j.rows[j.current]
const name = i => tx('juryRound').replace('{n}',i+1)
const fmt = (key,values) => Object.entries(values).reduce((s,[k,v])=>s.replace('{'+k+'}',v),tx('jury'+key))
const totalText = n => n===1 ? tx('juryOne') : fmt('Total',{n})
const answer = r => fmt('Winner',{id:labels()[photo(r).winner]})
const counts = votes => votes.map((n,i)=>labels()[i]+' '+n).join('   ·   ')
const pace = [1,.5,.25,.125]
const rateLabel = ['1×','½×','¼×','⅛×']
const color = i => palette[i] || '#c3cbdc'
const secondView=stage=>['watch2','vote2','edit2'].includes(stage)
const openViews=stage=>['compare','result','legacy','legacyResult'].includes(stage)
const signed=n=>n>0?'+'+n:n<0?'−'+(-n):'0'
const distance=(r,shot)=>clamp((packCentre(r,shot.k,shot.hz)+trackLength)/100,0,60)
const filmTime=shot=>raceTime(shot.k,shot.hz).toFixed(3)+' s'
let reviewing=false, projectNext=false
function ordinary(r) {
  const raw=signal(r)
  return fmt(raw.winner===null?'Low':'Raw', {ids:ids(raw.at),id:ids(raw.at),hz:r.hz})
}
function leaders(votes) {
  const {top}=voteSummary(votes)
  return tx(top.length>1?'juryEqual':'juryCrowd') + '  ' + ids(top)
}
function comparisonNote(data) {
  return data.same ? tx('jurySame') : fmt('Mismatch',{n:Math.abs(data.one.total-data.two.total)})
}
function agreement(r,row) {
  const {winner}=photo(r)
  if(row.other)return labels()[winner]+' · '+tx('juryVoteCount')+'  '+row.votes[winner]+' → '+row.other[winner]
  return fmt('Matching',{n:row.votes[winner],t:voteSummary(row.votes).total,id:labels()[winner]})
}
function welcome(stage) {
  const two=secondView(stage)
  return `<div class="juryIntro">
    <div class="jurySlot"><b>0${two?2:1}</b> ${tx(two?'juryWatch2':'juryWatch1')} <span>${tx('jurySprint')}</span></div>
    <h2>${tx('juryJudge')}</h2>
    <div class="juryColours">${labels().slice(0,4).map((v,i)=>`<b style="--lane:${color(i)}">${v}</b>`).join('')}</div>
    <p>${tx(two?'juryObserve2':'juryObserve')}</p>
    <div class="juryMetres"><span id="juryRacePhase"></span><output id="juryMetres"></output></div>
    <div class="juryCourse"><i id="juryProgress"></i></div>
    ${btn('jgo',tx('juryRun'),'Play','solid juryPrimary','id="juryGo"')}
    <p class="juryPrompt">${tx('juryPrompt')}</p>
    ${two?btn('jedit:1',tx('juryCorrect1'),'ArrowLeft','glass juryRepeat'):''}
  </div>`
}
function tally(row,stage) {
  const two=secondView(stage), edit=stage.startsWith('edit'), old=stage==='legacy'
  const votes=two?row.other:row.votes
  const task=old?'Legacy':edit?'Edited':two?'VoteAdvice2':'VoteAdvice'
  const action=edit?'Apply':two?'Compare':'Lock'
  return `<div class="juryHead"><h2>${tx(old?'juryUnknown':two?'juryB':'juryA')}</h2><output id="juryTotal" aria-live="polite"></output></div>
    <p class="juryNote">${tx('jury'+task)}</p>
    <div class="juryFields">${labels().map((label,i)=>`
    <div class="juryCount" style="--lane:${color(i)}" data-row="${i}">
      <label for="juryN${i}"><b>${label}</b></label>
      ${ib('jminus:'+i,label+' · '+tx('juryMinus'),'Minus')}
      <input inputmode="numeric" pattern="[0-9]*" type="text" autocomplete="off" maxlength="3" value="${votes[i]}" id="juryN${i}" data-vote="${i}" aria-label="${esc(label+' · '+tx('juryTally'))}">
      ${ib('jplus:'+i,label+' · '+tx('juryPlus'),'Plus')}
    </div>`).join('')}</div>
    ${old ? btn('jreveal',tx('juryReveal'),'Video','solid juryPrimary','id="juryReveal" disabled')+restart() :
      btn('jlock',tx('jury'+action),'ArrowRight','solid juryPrimary','id="juryLock" disabled')}`
}
const restart=()=>btn('jrepeat',tx('juryRepeat'),'RefreshCw','glass juryRepeat')
function scoreBug(j) {
  const r=rounds[j.current], row=here(j), {winner}=photo(r)
  const n=row.votes[winner], t=voteSummary(row.votes).total
  return `<div class="juryPlate" style="--lane:${color(winner)}">
    <strong>${icon('Trophy',23)} ${answer(r)}</strong>
    <span>${row.other?tx('juryVoteCount')+'  '+n+' → '+row.other[winner]:fmt('CountPlate',{n,t})}</span>
  </div>`
}
function chart(row) {
  const data=comparePolls(row)
  const column=(info,i)=>`<th scope="col"><b>${tx(i?'jurySecondView':'juryFirstView')}</b>
    <strong>${totalText(info.total)}</strong><small>${tx(info.top.length>1?'juryTied':'juryCrowd')}<br>${ids(info.top)}</small></th>`
  const cell=n=>`<td><span aria-hidden="true"><i style="width:${n*100/data.scale}%"></i></span><b>${n}</b></td>`
  return `<section id="juryCompare">
    <table aria-label="${tx('juryChart')}">
      <thead><tr><th scope="col">${tx('juryVoteCount')}</th>${column(data.one,0)}${column(data.two,1)}<th scope="col">${tx('juryChange')}</th></tr></thead>
      <tbody>${data.delta.map((v,i)=>`<tr style="--lane:${color(i)}">
        <th scope="row">${labels()[i]}</th>${cell(row.votes[i])}${cell(row.other[i])}
        <td class="${v>0?'gain':v<0?'loss':'same'}">${signed(v)}</td>
      </tr>`).join('')}</tbody>
    </table>
    <p class="juryDiff ${data.same?'':'check'}">${comparisonNote(data)}</p>
    <div class="juryActions">${btn('jedit:1',tx('juryCorrect1'),'','glass')}${btn('jedit:2',tx('juryCorrect2'),'','glass')}</div>
  </section>`
}
function comparison(row) {
  return `<div class="juryHead"><h2>${tx('juryCompareTitle')}</h2><small>${tx('juryBarHint')}</small></div>
    ${chart(row)}
    ${btn('jreveal',tx('juryReveal'),'Video','solid juryPrimary','id="juryReveal"')}`
}
function results(j) {
  const r=rounds[j.current], row=here(j)
  const total=voteSummary(row.votes).total
  const votes=row.other?chart(row):`<p>${tx('juryLegacy')}</p>
    <div class="juryBars">${row.votes.map((n,i)=>`<div class="juryBar" style="--lane:${color(i)}"><b>${labels()[i]}</b><span><i style="width:${n*100/total}%"></i></span><strong>${n}</strong></div>`).join('')}</div>
    ${btn('jedit:1',tx('juryCorrection'),'','glass juryRepeat')}`
  return `<div class="juryResult" style="--lane:${color(photo(r).winner)}">
    <div class="juryHead"><h2 id="juryWinner" role="status">${icon('Trophy',26)} ${answer(r)}</h2>
      <strong>${agreement(r,row)}</strong></div>
    <div class="juryExplanation"><b>${tx('juryCamera')} · 250 FPS</b>
      <div>${tx('juryProofHold')}</div><small>${tx('juryGap')}</small>
    </div>
    <p class="juryRaw">${ordinary(r)}</p>
    <div class="juryActions">${btn('jreveal',tx('juryReplay'),'RotateCcw','glass')}${btn('jnext',tx(j.current+1<rounds.length?'juryNew':'juryFirst'),'ArrowRight','solid')}</div>
    ${votes}${restart()}
  </div>`
}
function progress() {
  return `<div id="juryReview">
    <div class="juryBroadcast">VAR <span>${tx('juryReview')}</span></div>
    <ol>${['Cambefore','Camafter','Camcompare','Camera'].map((title,i)=>`<li data-stage="${i}"><em>0${i+1}</em>${tx('jury'+title)}</li>`).join('')}</ol>
    <p>${tx('jurySequence')}</p><small>${tx('juryProtected')}</small>
    ${btn('jexit',tx('juryReviewExit'),'ArrowLeft','glass')}
    </div>`
}

function proofKeys(r) {
  const hit=photo(r)
  return `<div id="juryProof" role="group" aria-label="${tx('juryEvidence')}">
    ${[0,1].map(i=>btn('jproof:'+i,tx(i?'juryContact':'juryEarlier')+' #'+worldTick(hit.k-1+i,hit.hz),'','',chosen(i===1))).join('')}
    ${btn('joriginal',tx('juryOriginal'),'Film','',chosen(false))}
  </div>`
}

function pollPanel(j) {
  const row=here(j), stage=phaseOf(row)
  return row.shown?results(j):stage.startsWith('watch')?welcome(stage):stage==='compare'?comparison(row):tally(row,stage)
}
function cameraButtons(row,wide) {
  const stage=phaseOf(row), two=secondView(stage)
  const angles=openViews(stage)
    ? cameras.map(cam=>btn('jcam:'+cam,tx('jury'+cam),cam==='compare'?'ScanLine':'','',chosen(false)+(canSwitchTo(row,cam)?'':' disabled'))).join('')
    : `<b class="jurySingle">${icon('Camera')} ${tx(two?'juryWatch2':'juryWatch1')} <span>${tx(two?'juryCamafter':'juryCambefore')}</span></b>`
  return angles+ib('jexpand',tx(wide?'juryLeaveProjection':'juryProjection'),wide?'Minimize':'Maximize')
}
function replayButtons(watch) {
  return btn('jstart',tx('juryStart'),'RotateCcw','glass')+
    (watch?'':btn('jclip',tx('juryFinishClip'),'Film','glass'))
}

export function juryView(state) {
  const j=state.jury||freshJury(), row=here(j), stage=phaseOf(row)
  return `<div class="juryRoom${projectNext?' isWide':''}" data-stage="${stage}">
    <div class="juryTop">
      <label class="juryLabel" for="juryRound">${tx('juryRace')}</label>
      <select id="juryRound" aria-label="${esc(tx('juryRace'))}">${rounds.map((r,i)=>`<option value="${i}" ${i===j.current?'selected':''}>${name(i)} · ${r.hz} FPS${j.rows[i].shown?' ✓':''}</option>`).join('')}</select>
      <h1>${tx('juryMain')}</h1>
      <span class="juryModel">${tx('juryModel')}</span>
    </div>
    <div class="juryGrid">
      <section class="juryPlayer">
        <div id="juryCameras" role="group" aria-label="${tx('juryCameras')}">
          ${cameraButtons(row,projectNext)}
        </div>
        <div class="juryScreen">
          <canvas id="juryFrame" role="img" aria-label="${tx('juryMain')}"></canvas>
          <div class="juryLive" hidden><b>VAR</b><span></span></div>
          <div class="juryRunTag" hidden></div>
          ${soundCaption()}
          <div id="juryBanner">${row.shown?scoreBug(j):''}</div>
        </div>
        <div class="juryTransport">
          ${ib('jplay',tx('juryPlay'),'Play','solid')}
          ${ib('jstep:-1',tx('juryPrev'),'StepBack')}
          <label class="juryLabel" for="jurySeek">${tx('juryScrub')}</label>
          <input type="range" id="jurySeek" aria-label="${tx('juryScrub')}">
          ${ib('jstep:1',tx('juryNext'),'StepForward')}
          ${btn('jrate',rateLabel[0],'','juryRate','aria-label="'+tx('juryRate')+'"')}
          ${soundButton('jsound')}
          <output id="juryClock"></output>
        </div>
        <div id="juryProofSlot">${row.shown?proofKeys(rounds[j.current]):''}</div>
        <div class="juryTools">${replayButtons(stage.startsWith('watch'))}</div>
        <div class="juryTips"><span id="juryTip"></span></div>
      </section>
      <aside id="juryPoll" class="juryPanel">${pollPanel(j)}</aside>
    </div>
  </div>`
}
export function mountJury(state) {
  projectNext=false
  const j=state.jury||freshJury(), row=here(j), r=rounds[j.current], hit=photo(r)
  let stage=phaseOf(row), two=secondView(stage), open=openViews(stage)
  let watch=stage.startsWith('watch'), votes=two?row.other:row.votes
  const host=$('.juryRoom'), canvas=$('#juryFrame'), seek=$('#jurySeek'), panel=$('#juryPoll')
  const button=key=>$('[data-act="j'+key+'"]',host)
  const initialCam=()=>two?'after':stage==='compare'?'compare':'before'
  const first=courseBounds(r)[0], freeze=Math.round(.72*r.hz)
  const bounds=()=>shot.hz===hit.hz?clipBounds(r,hit.hz):courseBounds(r)
  const initialShot=()=>row.shown?{cam:'side',k:hit.k,hz:hit.hz}:{cam:initialCam(),hz:r.hz,k:watch?first:freeze}
  let shot=initialShot()
  let playing=false, rate=row.shown?3:0, raf=0, elapsed=0, last=0, position=0
  let override=false, short=false, lastPaint=''
  const marker=$('#juryBanner'), keys=$('#juryProofSlot')
  const sound=soundtrack(host,r), calls=starter()
  const verdictAt=reviewEnd(en()), celebrationUntil=celebrationEnd(en())
  let celebrating=false
  function syncSound(attack=false) {
    if(!playing)return sound.stop()
    if(reviewing||celebrating){
      const cue=elapsed<reviewLength?reviewCue(elapsed):announcement(elapsed,en(),hit.winner)
      return sound.sync(cue,false,reviewRun(elapsed))
    }
    const time=raceTime(position,shot.hz), speed=pace[rate]
    const run={time,rate:speed,cam:shot.cam,limit:raceTime(short?Math.ceil(1.025*r.hz):bounds()[1],shot.hz)}
    sound.sync(shot.hz===r.hz?calls.cue(time,speed):null,attack,calls.beforeSignal?null:run)
  }
  const save=()=>{state.jury=j;touchWork()}
  function updateTally() {
    const {total}=voteSummary(votes)
    $('#juryTotal').textContent=totalText(total)
    const submit=$('#juryLock')||$('#juryReveal')
    submit.disabled=!total
    votes.forEach((n,i)=>{
      button('minus:'+i).disabled=!n
      button('plus:'+i).disabled=n===999
      $('[data-row="'+i+'"]',host).style.setProperty('--share',(total?n/total*100:0)+'%')
    })
  }
  function vote(i,n,fromField=false) {
    votes[i]=clamp(n,0,999)
    if(!fromField)$('#juryN'+i).value=votes[i]
    updateTally()
    state.jury=j
    if(!fromField)touchWork()
  }
  function controls() {
    const play=button('play')
    const title=tx(playing?'juryPause':celebrating?'juryResumeCall':reviewing?'juryResume':'juryPlay')
    play.title=title
    play.setAttribute('aria-label',title)
    play.innerHTML=icon(playing?'Pause':'Play')
    if(watch)button('go').innerHTML=icon(playing?'Pause':'Play')+'<span>'+tx(playing?'juryPause':shot.k===first?'juryRun':'juryContinue')+'</span>'
    host.classList.toggle('inReview',reviewing)
    $('.juryLive',host).hidden=!reviewing
    $('#juryRound').disabled=reviewing
    if(open){
      const side=button('cam:side')
      side.disabled=!canSwitchTo(row,'side',reviewing)
      side.title=tx(side.disabled?'juryLockedSide':'juryCamside')
    }
    button('rate').hidden=reviewing
    button('rate').querySelector('span').textContent=rateLabel[rate]
    for(const n of [-1,1])button('step:'+n).hidden=reviewing
    seek.setAttribute('aria-label',tx(reviewing?'juryReviewSeek':'juryScrub'))
  }
  function raceProgress(d) {
    const label=tx(calls.call || (shot.k===first?'juryStarter':d<15?'juryDrive':d<47?'juryMiddle':d<60?'juryCharge':'juryRunoff'))
    const tag=$('.juryRunTag',host)
    const held=!watch&&!open&&shot.k===freeze
    tag.hidden=reviewing||(!held && d>55)||shot.cam==='compare'
    if(!tag.hidden)tag.textContent=held?tx('juryHold'):Math.floor(d)+' / 60 m'
    if(!watch)return
    $('#juryProgress').style.width=d/60*100+'%'
    $('#juryMetres').textContent=Math.floor(d)+' / 60 m'
    $('#juryRacePhase').textContent=label
  }
  function draw() {
    if(!canvas.isConnected || canvas.clientWidth<8 || canvas.clientHeight<8)return
    const {k,hz,cam}=shot
    const [min,max]=bounds(), frame=worldTick(k,hz)
    const fast=hz===hit.hz && cam==='side'
    const sealed=fast && row.shown && !reviewing
    if(reviewing)seek.value=elapsed
    // Paint at sample rate, even at 12 FPS. The separate VAR timeline is
    // continuous and must not let a slow ordinary camera gain extra samples.
    const stamp=[k,hz,cam,reviewing,override,sealed,calls.crouch,calls.call,canvas.clientWidth,canvas.clientHeight,window.devicePixelRatio].join('/')
    if(lastPaint===stamp)return
    lastPaint=stamp
    const c=fit(canvas)
    canvas.parentNode.dataset.view=cam
    const detail=sealed && (k===hit.k||k===hit.k-1)
    marker.hidden=!detail
    $('.juryLive',host).classList.toggle('pair',cam==='compare')
    replayFrame(c,canvas.clientWidth,canvas.clientHeight,r,{...shot,crouch:calls.crouch,compareClue:reviewing||row.shown},detail?hit.winner:null)
    canvas.setAttribute('aria-label',tx('juryCam'+cam)+' · '+hz+' FPS · #'+frame)
    if(open)for(const key of cameras)button('cam:'+key).setAttribute('aria-pressed',String(key===cam))
    seek.min=reviewing?0:worldTick(min,hz)
    seek.max=reviewing?verdictAt:worldTick(max,hz)
    seek.value=reviewing?elapsed:frame
    seek.setAttribute('aria-valuetext',reviewing?(elapsed/1000).toFixed(1)+' s':'#'+frame+' · '+filmTime(shot))
    button('step:-1').disabled=k<=min
    button('step:1').disabled=k>=max
    $('#juryClock').textContent=filmTime(shot)
    const d=distance(r,shot)
    raceProgress(d)
    const rawK=signal(r).k
    const tip=override?tx('juryAlternate'):
      !open?tx(watch?'juryGoHint':'juryTapClip'):
      d<54?tx('juryNoLead'):
      (reviewing||row.shown) && cam==='compare'?tx('juryParallax'):
      !reviewing && row.shown && cam==='side' && !fast && k===rawK?ordinary(r):
      !reviewing && row.shown && cam==='side' && !fast && k===rawK-1?tx('jurySourceFirst'):
      sealed && k===hit.k?fmt('Torso',{id:labels()[hit.winner]}):
      sealed && k===hit.k-1?tx('juryFirstProof'):tx('juryTip'+(fast?'fast':cam))
    $('#juryTip').textContent=tip
    button('original')?.setAttribute('aria-pressed',String(!fast && cam==='side'))
    for(const i of [0,1])button('proof:'+i)?.setAttribute('aria-pressed',String(sealed&&k===hit.k-1+i))
    if(reviewing){
      const stage=override?-1:['before','after','compare','side'].indexOf(cam)
      $$('#juryReview li').forEach((el,i)=>el.setAttribute('aria-current',String(stage===i)))
      $('.juryLive span',host).textContent=override?tx('jurySource')+' · '+hz+' FPS':fast?tx('juryCamera'):tx('juryCam'+cam)
    }
  }
  function pause() {
    cancelAnimationFrame(raf)
    playing=false
    sound.stop()
    controls()
  }
  function start() {
    playing=true
    sound.prepare()
    last=performance.now()
    if(!reviewing && shot.k===first && shot.hz===r.hz)calls.arm()
    if(Math.floor(position)!==shot.k)position=shot.k
    syncSound()
    controls()
    raf=requestAnimationFrame(tick)
  }
  function framePlayer() {
    const player=$('.juryPlayer')
    const box=canvas.getBoundingClientRect()
    if(box.top>=0 && box.bottom+52<=innerHeight)return
    player.scrollIntoView({block:'start'})
  }
  function refresh(target) {
    projectNext=host.classList.contains('isWide')
    show()
    if(target==='held')return
    if(target==='player')$('.juryPlayer')?.scrollIntoView({block:'start'})
    else if(target==='panel')$('#juryPoll')?.scrollIntoView({block:'nearest'})
    else {
      const room=$('.juryRoom')
      if(room?.getBoundingClientRect().top<0)room.scrollIntoView({block:'start'})
    }
  }
  // On narrow WebKit the browser may clamp scrollY while it replaces a
  // panel under the player. Anchor only the two automatic transitions.
  // A teacher's own scrolling, input focus and camera changes stay free.
  function keepFrame(update) {
    const top=canvas.getBoundingClientRect().top
    const previous=window.scrollY
    update()
    const shift=canvas.getBoundingClientRect().top-top
    if(canvas.isConnected && previous!==window.scrollY && Math.abs(shift)>.5)
      window.scrollBy({top:shift,behavior:'instant'})
  }
  function move(event) {
    if(!advancePoll(row,event))return
    save()
    const target=event==='watched'?'held':event==='lock' && row.phase==='watch2'?'player':'panel'
    if($('.guide-target',host)){
      // The guided tour rebinds its highlighted element on a full render.
      refresh(target)
    }else{
      // Keep the player and header mounted through both polls. A full
      // workspace replacement briefly displaced the camera by a toolbar row.
      const pointing=panel.contains(document.activeElement)
      pause()
      calls.skip()
      short=false
      stage=phaseOf(row)
      host.dataset.stage=stage
      two=secondView(stage)
      open=openViews(stage)
      watch=stage.startsWith('watch')
      votes=two?row.other:row.votes
      shot=initialShot()
      position=shot.k
      lastPaint=''
      rate=0
      marker.replaceChildren()
      keys.replaceChildren()
      panel.innerHTML=pollPanel(j)
      // Retain the active feed at the automatic freeze. Replacing its
      // unchanged controls can move WebKit’s scroll anchor on projectors.
      if(target!=='held')$('#juryCameras',host).innerHTML=cameraButtons(row,host.classList.contains('isWide'))
      $('.juryTools',host).innerHTML=replayButtons(watch)
      if(target!=='held')$('#juryRound').selectedOptions[0].textContent=name(j.current)+' · '+r.hz+' FPS'
      if($('#juryTotal'))updateTally()
      controls()
      draw()
      if(pointing)button('play').focus({preventScroll:true})
      if(target==='player')framePlayer()
      else if(target==='panel' && (panel.getBoundingClientRect().bottom>innerHeight || panel.getBoundingClientRect().top<0))
        panel.scrollIntoView({block:'nearest'})
    }
    // A second tap that completed the comparison cannot also announce a winner.
    if(event==='lock' && row.phase==='compare'){
      const reveal=$('#juryReveal')
      reveal.disabled=true
      const timer=setTimeout(()=>{reveal.disabled=false},650)
      cleanup(()=>clearTimeout(timer))
    }
  }
  // The live camera runs through the line. Dissolve the last broadcast
  // frame over the selected real finish sample without scrolling the page,
  // changing the viewing scale or manufacturing any intermediate frames.
  function holdFinish() {
    const still=canvas.cloneNode(false)
    still.removeAttribute('id')
    still.setAttribute('aria-hidden','true')
    still.className='juryDissolve'
    if(!reduced())still.getContext('2d').drawImage(canvas,0,0)
    if(watch)move('watched')
    else {
      short=false
      shot.k=freeze
      draw()
    }
    if(reduced())return
    const screen=$('.juryScreen')
    screen?.querySelector('.juryDissolve')?.remove()
    screen?.append(still)
    const fade=still.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-in-out',fill:'both'})
    fade.onfinish=fade.oncancel=()=>still.remove()
  }
  function finishReview() {
    reviewing=false
    celebrating=true
    if(!row.shown && advancePoll(row,'finish'))save()
    panel.innerHTML=results(j)
    host.dataset.stage=phaseOf(row)
    marker.innerHTML=scoreBug(j)
    keys.innerHTML=proofKeys(r)
    $('#juryRound').selectedOptions[0].textContent=name(j.current)+' · '+r.hz+' FPS ✓'
    rate=3
    controls()
  }
  function tick(time) {
    if(!playing||!canvas.isConnected)return
    if(document.hidden || $('dialog[open]') || $('dd365-desk')?.shadowRoot?.querySelector('dialog[open]'))return pause()
    const dt=Math.max(0,Math.min(time-last,125))
    // A delayed first RAF can carry a timestamp older than the click.
    // Never move the clock backwards and count the same interval twice.
    last=Math.max(last,time)
    if(calls.beforeSignal && sound.warming()){
      raf=requestAnimationFrame(tick)
      return
    }
    if(reviewing||celebrating){
      // The drum finishes before the call. Until the first sample of the
      // winning letter, the poll remains sealed, including exports and saves.
      elapsed=Math.min(celebrationUntil,elapsed+dt)
      if(reviewing){
        shot=reviewAt(r,Math.min(elapsed,reviewLength))
        if(elapsed>=verdictAt)keepFrame(()=>{finishReview();draw()})
      }else if(elapsed>=celebrationUntil){
        celebrating=false
        return pause()
      }
      syncSound()
      draw()
    }else{
      const end=short?Math.ceil(1.025*r.hz):bounds()[1]
      // A new command needs a fresh label, even when the video is on frame zero.
      const announcing=calls.call
      position=Math.min(end,position+calls.advance(dt)*pace[rate]*shot.hz/1000)
      const next=Math.floor(position+1e-9)
      syncSound(calls.onset)
      if(announcing||shot.k!==next){shot.k=next;draw()}
      if(next===end){
        keepFrame(()=>{
          pause()
          if(watch||short)holdFinish()
        })
        return
      }
    }
    raf=requestAnimationFrame(tick)
  }
  function play() {
    if(playing)return pause()
    if(celebrating)return start()
    $('.juryDissolve',host)?.remove()
    if(!reviewing){
      const [min,max]=bounds()
      if(shot.k===max){calls.skip();shot.k=min}
    }else{
      override=false
      shot=reviewAt(r,elapsed)
    }
    draw()
    start()
    if(watch)framePlayer()
  }
  function reveal() {
    if(!open || !voteSummary(row.votes).total || reviewing)return
    pause()
    save()
    reviewing=true
    calls.skip()
    keys.replaceChildren()
    marker.replaceChildren()
    override=false
    short=false
    elapsed=0
    shot=reviewAt(r,0)
    panel.innerHTML=progress()
    draw()
    start()
    framePlayer()
    button('play').focus({preventScroll:true})
  }
  function round(i) {
    j.current=i
    save()
    refresh()
  }
  listen($('#juryRound'),'change',e=>{if(!reviewing)round(Number(e.target.value))})
  listen(seek,'input',()=>{
    celebrating=false
    calls.skip()
    $('.juryDissolve',host)?.remove()
    pause()
    short=false
    if(reviewing){
      override=false
      elapsed=clamp(Number(seek.value),0,verdictAt-1)
      shot=reviewAt(r,elapsed)
    }else shot.k=Number(seek.value)-worldTick(0,shot.hz)
    draw()
    controls()
  })
  listen(canvas,'click',play)
  listen(panel,'focusin',e=>{if(e.target.matches('[data-vote]'))e.target.select()})
  listen(panel,'input',e=>{
    const el=e.target
    if(!el.matches('[data-vote]'))return
    const i=Number(el.dataset.vote)
    if(!/^[0-9]{0,3}$/.test(el.value))el.value=votes[i]
    vote(i,Number(el.value),true)
  })
  listen(panel,'focusout',e=>{
    const el=e.target
    if(!el.matches('[data-vote]'))return
    el.value=votes[Number(el.dataset.vote)]
    touchWork()
  })
  listen(host,'click',e=>{
    const b=e.target.closest('button[data-act]')
    if(!b||b.disabled)return
    const [act,key]=b.dataset.act.split(':'), i=Number(key)
    if(celebrating && !['jsound','jplay','jexpand'].includes(act)){
      celebrating=false
      pause()
    }
    if(['jstep','jstart','jclip','jproof','joriginal','jcam','jreveal'].includes(act)){
      calls.skip()
      $('.juryDissolve',host)?.remove()
    }
    switch(act){
      case 'jsound':sound.toggle();syncSound();break
      case 'jplay': case 'jgo': play();break
      case 'jstep':
        short=false
        shot.k=clamp(shot.k+i,...bounds())
        pause()
        draw()
        break
      case 'jrate':
        rate=(rate+1)%pace.length
        controls()
        break
      case 'jstart':case 'jclip':
        short=act==='jclip'
        shot={cam:shot.cam,k:short?Math.round(.25*r.hz):first,hz:r.hz}
        rate=short?2:0
        pause()
        draw()
        if(short)start()
        framePlayer()
        break
      case 'jcam':
        if(!canSwitchTo(row,key,reviewing))return
        pause()
        override=reviewing
        if(shot.hz===hit.hz)rate=2
        shot=ordinaryShot(r,shot,key)
        draw()
        controls()
        break
      case 'jproof':
        if(!row.shown||reviewing)return
        short=false
        rate=3
        shot={cam:'side',k:hit.k-1+i,hz:hit.hz}
        pause()
        draw()
        break
      case 'joriginal':
        if(!row.shown||reviewing)return
        short=false
        rate=2
        shot={cam:'side',k:signal(r).k,hz:r.hz}
        pause()
        draw()
        break
      case 'jplus': case 'jminus':
        vote(i,votes[i]+(act==='jplus'?1:-1))
        break
      case 'jlock':move('lock');break
      case 'jreveal':reveal();break
      case 'jexit':refresh('panel');break
      case 'jedit':move('edit'+i);break
      case 'jnext':round((j.current+1)%rounds.length);break
      case 'jrepeat':
        if(confirm(tx('juryAskRepeat'))){
          j.rows[j.current]=firstPoll()
          save()
          refresh()
        }
        break
      case 'jexpand': {
        const wide=host.classList.toggle('isWide')
        b.innerHTML=icon(wide?'Minimize':'Maximize')
        b.title=tx(wide?'juryLeaveProjection':'juryProjection')
        b.setAttribute('aria-label',b.title)
        if(wide)framePlayer()
        break
      }
    }
  })
  listen(document,'visibilitychange',()=>{if(document.hidden)pause()})
  listen(window,'pagehide',pause)
  listen(document,'click',e=>{
    if(!playing)return
    if(e.composedPath().some(el=>el?.dataset?.kit||['_export','_help','_tutorial'].includes(el?.dataset?.act)))pause()
  },{capture:true})
  cleanup(()=>{sound.stop();cancelAnimationFrame(raf);reviewing=false;clearStadium()})
  if($('#juryTotal'))updateTally()
  controls()
  resize(canvas,draw)
}

// No active count or previous majority is copied to a classroom answer.
// A locked comparison can be shared without including the verdict.
function voteRows(row) {
  if(!row.other)return [[tx('juryUnknown'),counts(row.votes)+'\n'+leaders(row.votes)]]
  const data=comparePolls(row)
  return [row.votes,row.other].map((votes,i)=>[
    tx(i?'juryB':'juryA')+' · '+tx(i?'juryafter':'jurybefore'),
    counts(votes)+'\n'+totalText(voteSummary(votes).total)+' · '+leaders(votes),
  ]).concat([[tx('juryChange'),data.delta.map((v,i)=>labels()[i]+' '+signed(v)).join('   ·   ')+'\n'+comparisonNote(data)]])
}
export function juryReading(state) {
  const j=state.jury
  if(!j||reviewing)return ''
  const row=here(j)
  if(!row.shown && phaseOf(row)!=='compare')return ''
  const r=rounds[j.current], hit=photo(r)
  // Response cards allow 240 characters. Keep every count, the comparison
  // and the final evidence compact even if all ten inputs contain 999.
  const items=[name(j.current)+' · '+(row.shown?answer(r):tx('juryNotYet')),labels().join(' / ')]
  const line=(key,values)=>tx('jury'+key)+'  '+values.join(' / ')+' · '+totalText(voteSummary(values).total)
  items.push(line(row.other?'before':'Unknown',row.votes))
  if(row.other)items.push(line('after',row.other),tx('juryChange')+'  '+comparePolls(row).delta.map(signed).join(' / '))
  if(row.shown)items.push('250 FPS · #'+worldTick(hit.k-1,hit.hz)+' → #'+worldTick(hit.k,hit.hz),
    r.hz+' FPS · '+(signal(r).winner===null?tx('juryUnsure'):answer(r)))
  return items.join('\n')
}
export function juryPoster(state) {
  if(!juryReading(state))return toast(tx('juryWait'))
  const j=state.jury, row=here(j), r=rounds[j.current], hit=photo(r)
  if(!row.shown)return poster({
    heading:tx('juryCompareOnly')+' · '+name(j.current),tag:tx('juryNotYet'),
    color:'#146464',rows:voteRows(row),notes:[tx('juryComparePrompt'),tx('boundary')],
    height:426,
    art(c,w,h){
      replayFrame(c,w,h,r,{cam:'compare',k:Math.round(.72*r.hz),hz:r.hz})
    },
  })
  return poster({
    heading:tx('jurySummary')+' · '+name(j.current)+' · '+answer(r),
    tag:tx('juryCamera')+'    /    250 FPS · 4 ms', color:'#ad4324', height:600,
    art(c,w,h) {
      for(const i of [0,1]){
        const k=hit.k-1+i
        c.save()
        c.translate(w*i/2,0)
        replayFrame(c,w/2-3,h-52,r,{cam:'side',k,hz:hit.hz},hit.winner,false)
        text(c,'#'+worldTick(k,hit.hz)+'    '+filmTime({k,hz:hit.hz}),w/4,h-23,24,'#1a293e',750,'center',w*.43,mono)
        c.restore()
      }
    },
    rows:[...voteRows(row),
      [tx('juryEvidence'), fmt('Torso',{id:labels()[hit.winner]})+' '+tx('juryGap')],
      [r.hz+' FPS', ordinary(r)],
    ],
    notes:[tx('juryParallax'),tx('boundary')],
  })
}

// Optional context for the two-runner investigation. This viewer never
// changes the source-frame index, the saved pair or the private ballots.
export function pairSprint(r,cam) {
  const [begin,end]=courseBounds(r)
  const shot={cam,hz:r.hz,k:begin}
  modal(tx('jurySprint'),`<div class="pairFilm">
    <div class="pairScreen" data-view="${cam}">
      <canvas id="pairFrame" role="img" aria-label="${tx('jurySprint')}"></canvas>
      ${soundCaption()}
    </div>
    <div class="pairControls">
      ${ib('pairPlay',tx('juryPause'),'Pause','solid')}
      ${ib('pairStart',tx('juryStart'),'RotateCcw')}
      <input type="range" min="0" max="${worldTick(end,r.hz)}" value="0" aria-label="${tx('juryScrub')}" id="pairSeek">
      ${btn('pairRate',rateLabel[0],'','juryRate','aria-label="'+tx('juryRate')+'"')}
      ${soundButton('pairSound')}
      <output id="pairClock"></output>
    </div>
    <p>${tx('juryPairHint')}</p>
  </div>`,true)
  const dialog=$('#sheet'), frame=$('#pairFrame'), seek=$('#pairSeek'), clock=$('#pairClock')
  const ctrl=key=>$('[data-act="pair'+key+'"]',dialog)
  const play=ctrl('Play')
  const sound=soundtrack(dialog,r), calls=starter()
  function syncSound(attack=false) {
    if(!playing)return sound.stop()
    const time=raceTime(position,r.hz), speed=pace[rate]
    const run={time,rate:speed,cam,limit:raceTime(end,r.hz)}
    sound.sync(calls.cue(time,speed,true),attack,calls.beforeSignal?null:run)
  }
  let raf=0, rate=0, position=begin, last=performance.now(), playing=true
  function draw(){
    if(!frame.clientWidth||!frame.clientHeight)return
    replayFrame(fit(frame),frame.clientWidth,frame.clientHeight,r,{...shot,crouch:calls.crouch})
    seek.value=worldTick(shot.k,r.hz)
    clock.textContent=filmTime(shot)
    frame.setAttribute('aria-label',tx('juryCam'+cam)+' · '+clock.textContent)
  }
  function toggle(on){
    cancelAnimationFrame(raf)
    playing=on
    play.innerHTML=icon(on?'Pause':'Play')
    play.setAttribute('aria-label',play.title=tx(on?'juryPause':'juryPlay'))
    if(on){
      if(shot.k===end){calls.skip();shot.k=begin}
      if(shot.k===begin)calls.arm()
      sound.prepare()
      last=performance.now()
      if(Math.floor(position)!==shot.k)position=shot.k
      syncSound()
      draw()
      raf=requestAnimationFrame(tick)
    }else sound.stop()
  }
  function tick(now){
    if(!dialog.open||!frame.isConnected||!playing)return sound.stop()
    if(document.hidden)return toggle(false)
    if(calls.beforeSignal && sound.warming()){
      last=Math.max(last,now)
      raf=requestAnimationFrame(tick)
      return
    }
    const leading=calls.beforeSignal
    position=Math.min(end,position+calls.advance(clamp(now-last,0,125))*r.hz*pace[rate]/1000)
    last=Math.max(last,now)
    syncSound(calls.onset)
    if(leading||shot.k!==Math.floor(position)){
      shot.k=Math.floor(position)
      draw()
    }
    if(shot.k===end)return toggle(false)
    raf=requestAnimationFrame(tick)
  }
  const observer=new ResizeObserver(draw)
  observer.observe(frame)
  const events=new AbortController()
  const on=(el,event,handler)=>el.addEventListener(event,handler,{signal:events.signal})
  on(play,'click',()=>toggle(!playing))
  on(frame,'click',()=>toggle(!playing))
  on(ctrl('Start'),'click',()=>{calls.skip();toggle(false);shot.k=begin;draw()})
  on(ctrl('Sound'),'click',()=>{sound.toggle();syncSound()})
  on(ctrl('Rate'),'click',()=>{
    rate=(rate+1)%pace.length
    ctrl('Rate').querySelector('span').textContent=rateLabel[rate]
  })
  on(seek,'input',()=>{calls.skip();toggle(false);shot.k=Number(seek.value)+begin;draw()})
  on(document,'visibilitychange',()=>{if(document.hidden)toggle(false)})
  on(window,'pagehide',()=>toggle(false))
  on(dialog,'close',()=>{
    sound.stop()
    events.abort()
    cancelAnimationFrame(raf)
    observer.disconnect()
    clearStadium()
  })
  toggle(true)
}
