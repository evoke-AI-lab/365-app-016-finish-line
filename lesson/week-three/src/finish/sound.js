import { en, tx } from '../shared/ui.js'
import zh from './sound/start-zh.mp3'
import english from './sound/start-en.mp3'
import signal from './sound/signal.mp3'
import cheer from './sound/cheer.mp3'
import roll from './sound/roll.mp3'

import { stepWindow } from './footfalls.js'
import spikes from './sound/spikes.mp3'
import ovation from './sound/ovation.mp3'
import winZh0 from './sound/win-zh-a.mp3'
import winZh1 from './sound/win-zh-b.mp3'
import winZh2 from './sound/win-zh-c.mp3'
import winZh3 from './sound/win-zh-d.mp3'
import winEn0 from './sound/win-en-a.mp3'
import winEn1 from './sound/win-en-b.mp3'
import winEn2 from './sound/win-en-c.mp3'
import winEn3 from './sound/win-en-d.mp3'

// A single speaker and a session-only mute choice for both sprint viewers.
// The build embeds the local clips, even in a file:// classroom copy.
let speaker=null, enabled=true
const clips={zh,english,signal,cheer,roll,spikes,ovation,
  winZh0,winZh1,winZh2,winZh3,winEn0,winEn1,winEn2,winEn3}
function openSpeaker() {
  if(!enabled)return
  try {
    if(!speaker || speaker.context.state==='closed') {
      const context=new (window.AudioContext||window.webkitAudioContext)()
      const output=context.createGain()
      output.gain.value=.91
      output.connect(context.destination)
      const buffers={}
      speaker={context,output,buffers}
      for(const [name,data] of Object.entries(clips)) {
        const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
        // Completion only fills the cache. A late decode cannot revive a
        // paused, muted or closed viewer or fire a second starting signal.
        context.decodeAudioData(bytes.buffer).then(value=>{
          buffers[name]=value
          if(name==='spikes'){
            // MP3 priming samples differ across decoders. Locate the first
            // attack so the eight impacts stay aligned on both engines.
            const index=value.getChannelData(0).findIndex(x=>Math.abs(x)>.016)
            buffers.attack=Math.max(0,index/value.sampleRate-.0008)
          }
        }).catch(()=>{})
      }
    }
    if(speaker.context.state!=='running')speaker.context.resume().catch(()=>{})
  } catch {
    // Unsupported or blocked audio never blocks the visual starter.
  }
}
const symbol=()=>`<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M3 9h4l5-5v16l-5-5H3z"/>
  <path d="${enabled?'M15.7 8a6 6 0 0 1 0 8M18.8 4.7a10 10 0 0 1 0 14.6':'M16 9l6 6m-6 0 6-6'}"/>
</svg>`
export function soundButton(action) {
  return `<button type="button" class="square sprintSound" data-act="${action}"
    aria-label="${tx('jurySound')}" aria-pressed="${enabled}" title="${tx(enabled?'juryMute':'juryUnmute')}">${symbol()}</button>`
}
export const soundCaption=()=>'<span class="sprintCaption" role="status" aria-atomic="true"></span>'

function release(track) {
  if(!track)return
  const {gain,source,context}=track
  const t=context.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.setValueAtTime(track.origin>t?0:gain.gain.value,t)
  gain.gain.linearRampToValueAtTime(0,t+.012)
  source.stop(t+.015)
}

// The spoken call and the crowd are separate tracks. Only the announcer
// is in front until the winning letter, then the stands swell around it.
function bed(track,name,ms,attack=false) {
  const {context,buffers,output}=speaker
  const t=context.currentTime, offset=attack?0:ms/1000
  if(track && track.name===name && Math.abs(t-track.origin-offset)<.145)return track
  release(track)
  const sound=buffers[name]
  if(!sound || offset>=sound.duration)return null
  const source=context.createBufferSource(), gain=context.createGain()
  source.buffer=sound
  source.connect(gain)
  gain.connect(output)
  const swell=name==='ovation', hold=en() ? .51 : .76
  const level=x=>swell ? .125+.82*Math.max(0,Math.min(1,(x-hold)/.32)):1
  const fade=offset>.05 ? .012 : .002
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(level(offset+fade),t+fade)
  if(swell)for(const x of [hold,hold+.32]){
    if(x>offset+fade)gain.gain.linearRampToValueAtTime(level(x),t+x-offset)
  }
  source.onended=()=>{source.disconnect();gain.disconnect()}
  source.start(t,offset)
  return {name,context,source,gain,origin:t-offset}
}

export function soundtrack(host,race) {
  const button=host.querySelector('.sprintSound')
  const caption=host.querySelector('.sprintCaption')
  const steps=stepWindow(race), active=new Set()
  let voice=null, crowd=null, warmedAt=0
  function cutSteps() {
    for(const track of active)release(track)
    active.clear()
  }
  function quiet() {
    release(voice)
    release(crowd)
    voice=crowd=null
    cutSteps()
    steps.clear()
  }
  function stride(run) {
    const {context,buffers,output}=speaker
    if(!run || !buffers.spikes){
      steps.clear()
      return cutSteps()
    }
    const {reset,due}=steps.read(run.time,run.rate,run.cam,run.limit)
    if(reset)cutSteps()
    const t=context.currentTime
    for(const impact of due){
      const source=context.createBufferSource(),gain=context.createGain()
      const pan=context.createStereoPanner?.()
      source.buffer=buffers.spikes
      source.connect(gain)
      if(pan){
        pan.pan.value=impact.pan
        gain.connect(pan)
        pan.connect(output)
      }else gain.connect(output)
      gain.gain.value=impact.gain
      const origin=t+impact.delay
      const track={gain,source,context,origin}
      active.add(track)
      source.onended=()=>{
        active.delete(track)
        source.disconnect()
        gain.disconnect()
        pan?.disconnect()
      }
      source.start(origin,buffers.attack+.224*impact.sample,.178)
    }
  }
  function sync(cue,attack=false,run=null) {
    const text=cue ? tx(cue.label).replace('{id}',cue.id||'') :
      run && run.time>=steps.first ? tx('jurySteps') : ''
    if(caption.textContent!==text){
      caption.textContent=text
      caption.toggleAttribute('data-medal',cue?.ovation!=null)
    }
    if(!enabled || speaker?.context.state!=='running')return quiet()
    stride(run)
    if(cue){
      const name=cue.clip==='start'?(en()?'english':'zh'):cue.clip
      voice=bed(voice,name,cue.ms,attack)
    }else if(voice){
      release(voice)
      voice=null
    }
    if(cue?.ovation!=null)crowd=bed(crowd,'ovation',cue.ovation)
    else if(crowd){
      release(crowd)
      crowd=null
    }
  }
  return {
    sync,
    prepare(){
      openSpeaker()
      warmedAt=performance.now()
    },
    // A slow or blocked decoder never holds the visual starter indefinitely.
    warming(){
      return enabled && speaker && performance.now()-warmedAt<375 &&
        (speaker.context.state!=='running' || !speaker.buffers[en()?'english':'zh'])
    },
    toggle(){
      enabled=!enabled
      button.innerHTML=symbol()
      button.title=tx(enabled?'juryMute':'juryUnmute')
      button.setAttribute('aria-pressed',String(enabled))
      if(enabled)openSpeaker()
      else quiet()
    },
    stop:()=>sync(null),
  }
}
