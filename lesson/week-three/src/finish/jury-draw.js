import { box, dot, line, shape, text, mono, surface, rand } from '../shared/art.js'
import { tx } from '../shared/ui.js'
import { palette, runner } from './draw.js'
import { trackLength, cameraRail, sprintPose, packCentre, worldTick } from './sprint.js'
import { projectTrack } from './jury-model.js'

const lanes = [0, 1, 2, 3]
const ink = '#101e32'
const scenes = new Map()
export function clearStadium() { scenes.clear() }

// Cache only repeatable textures and the invariant lane geometry. The stands
// glide by at backdrop depth, while the rail and rubber follow world positions.
function stadium(w, h, cam) {
  const key = [w,h,cam].join('/')
  if (scenes.has(key)) return scenes.get(key)
  if (scenes.size >= 4) scenes.clear()
  const {point: p} = projectTrack(w, h, cam)
  const width = w, height = h
  const ratio = Math.min(2, 2180 / width)
  const image = surface(width * ratio, height * ratio), c = image.getContext('2d')
  c.scale(ratio, ratio)
  const rng = rand(156)
  const terrace=surface(896,Math.ceil(height)), fans=terrace.getContext('2d')
  fans.fillStyle='#15233c'
  fans.fillRect(0,0,896,height)
  for(let y=0;y<height;y+=11) {
    line(fans,[[0,y+5],[896,y+5]],'#40526b',1.8)
    for(let x=1;x<889;x+=rng()*7+6) {
      if(x%224<16)continue
      const color=['#547596','#ffc980','#87b7ca','#e47e62','#cad5eb','#43678f','#ff9962'][Math.floor(rng()*7)]
      box(fans,x,y+rng()*2,7,7,2,color)
      dot(fans,x+3.3,y-1,2.4,'#c5957e')
    }
  }
  const rubber=surface(340,155), grit=rubber.getContext('2d')
  for(let i=0;i<1500;i++) {
    grit.fillStyle=rng()>.5?'#fff5c81c':'#150a241f'
    grit.fillRect(rng()*340,rng()*155,rng()*2.8+1,1.6)
  }
  for(let i=0;i<22;i++){
    const x=rng()*283,y=rng()*155
    line(grit,[[x,y],[x+10+rng()*44,y]],'#ffe6cf17',1.8)
  }
  const field = (lo,hi,fill,x=-1640,y=1640) =>
    shape(c,[p(x,0,lo),p(y,0,lo),p(y,0,hi),p(x,0,hi)],fill)
  field(-1.18,5,'#228985')
  field(-1.11,-.72,'#112340')
  field(-.75,-.72,'#cce5e8')
  field(-.59,3.87,'#983538')
  for (const i of lanes) {
    field(i-.5,i+.5, ['#c55044','#cc5546','#c04b44','#cf5749'][i])
    field(i-.5,i-.47,'#fff6e9')
    field(i-.47,i-.46,'#883536')
  }
  field(3.47,3.5,'#fff6e9')
  const cache={image,width,height,terrace,rubber}
  scenes.set(key,cache)
  return cache
}
// World-attached paint, blocks and distance boards move past the travelling
// camera. The geometry is clipped far outside the field of view. In particular,
// the white finish stripe has no early substitute in the moving background.
function coursePaint(c,w,h,p,scale,origin,track,rubber) {
  const unit=scale, extent=Math.min(1720,Math.max(700,w/scale*.87))
  const lo=Math.floor((origin-extent)/100), hi=Math.ceil((origin+extent)/100)
  for(let i=Math.floor((origin-extent)/340);i*340<origin+extent;i++){
    const x=i*340
    for(const lane of lanes){
      const a=p(x,0,lane-.43),b=p(x+340,0,lane-.43),d=p(x,0,lane+.43)
      c.save()
      c.transform((b[0]-a[0])/340,(b[1]-a[1])/340,(d[0]-a[0])/155,(d[1]-a[1])/155,...a)
      c.drawImage(rubber,0,0)
      c.restore()
    }
  }
  for(let u=Math.floor((origin-extent)/245)*245;u<origin+extent;u+=245) {
    const j = u % 2 === 0 ? '#6ce9e7' : '#fcb86a'
    const a=p(u,0,-.93), b=p(u+245,0,-.93)
    c.save()
    c.translate(...a)
    c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
    const unit=Math.hypot(b[0]-a[0],b[1]-a[1]) / 245
    c.scale(unit,unit)
    for (const x of [0,12,24]) shape(c,[[x+10,-9],[x+19,-9],[x+9,9],[x,9]],j)
    text(c,'DD365   /   016',49,1,16,'#f6f7f8',850,'left',175,mono)
    c.restore()
  }
  function strip(x,l,r,color,width=2) {
    shape(c,[p(x,0,l),p(x+width,0,l),p(x+width,0,r),p(x,0,r)],color)
  }
  function groundText(x,lane,label,size,alpha=1) {
    const a=p(x,0,lane), b=p(x+30,0,lane)
    c.save()
    c.globalAlpha=alpha
    c.translate(...a)
    c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]))
    c.transform(1,0,-.16,.8,0,0)
    text(c,label,0,0,size*unit,'#fffbec',900,'center',180*unit,mono)
    c.restore()
  }
  for(let m=lo;m<=hi;m++) {
    const x=m*100
    if(x < -trackLength-800 || x > 1100)continue
    const metres=(x+trackLength)/100, major=metres>=0 && metres<=60 && metres%10===0
    for(let i=-.49;i<=3.51;i++) {
      strip(x,i-.012,i+.028,'#ffb25b',10)
      if(m%5===0)strip(x,i-.08,i+.08,'#fff6dc',4)
    }
    if(!major)continue
    const gate=metres===0||metres===60
    strip(x,-.60,3.56,gate?'#fffbee':'#ffeba76e',gate?6:2.6)
    if(gate){
      for (const [n,i] of track.entries())groundText(x+(metres===0?-195:310),i,String(n+1),68,.60)
    }else{
      for(const i of track)groundText(x+62,i+.17,String(metres),48,.30)
    }
    // A fixed marker on the outside rail is readable even on a phone.
    const [bx,by]=p(x,0,-.64)
    const scale=Math.max(.74,Math.min(1.3,unit*1.55))
    c.save()
    c.translate(bx,by)
    c.scale(scale,scale)
    line(c,[[0,-3],[0,-25]],'#d2e2eb',2)
    const caption=metres+' m'
    box(c,-24,-33,48,22,5,gate?'#fff5d7':'#122940',gate?'#193249':'#74cabb',1.2)
    text(c,caption,0,-21,13,gate?'#142537':'#fff',900,'center',44,mono)
    c.restore()
  }
  if (Math.abs(origin+trackLength)<extent) for(const i of track) {
    // The two footholds sit on separate sides of the starting rail.
    const center=-trackLength-6
    line(c,[p(center-113,0,i),p(center-17,0,i)],'#314152',Math.max(2,unit*6))
    line(c,[p(center-113,0,i),p(center-17,0,i)],'#dce8f2',Math.max(1,unit*2))
    for(const [dx,side] of [[-85,-.046],[-44,.046]]) {
      const px=center+dx,l=i+side
      shape(c,[p(px-7,-4,l),p(px+12,-3,l),p(px-3,-23,l)],'#ffb83c',ink,1.1)
      line(c,[p(px+10,-4,l),p(px-3,-22,l)],'#29364b',Math.max(1,unit*4))
    }
  }
  if(Math.abs(origin)<extent)for(let i=0;i<2;i++)for(let j=0;j<4;j++) {
    const v=-.59+j*.022
    strip(i*4,v,v+.022,(i+j)%2 ? ink:'#fff',4)
  }
}

function banner(c,str,x,y,size,color,edge='left') {
  c.font='800 '+size+'px '+mono
  const w=c.measureText(str).width+18, h=size+12
  const start=edge==='right'?x-w:x
  box(c,start,y,w,h,6,'#0e1b2fef')
  text(c,str,start+w/2,y+h/2+.5,size,color,850,'center',w-8,mono)
}

// Magnify the actual vest outline, not the enlarged registration dot. Use
// eleven centimetres of the model at both instants. No head, shoe or arm
// enters this crop. A fixed, thin line keeps the two samples comparable.
function photoInset(c,w,h,row,i,anchor) {
  const width = Math.min(w * .315, h * .49, 245)
  const height = width * .85
  const right = w - Math.max(6,w*.018), left=right-width
  const top = Math.min(h*.82-height,Math.max(42,anchor[1]-height*.53))
  const [tip,level]=row.torso.reduce((a,b)=>a[0]>b[0]?a:b)
  const scale = width / 11, bound=left+width*.59
  const y0=top+height*.57
  const outline = row.torso.map(([x,y]) => [bound+x*scale,y0+(y-level)*scale])
  const title = Math.min(15,Math.max(10,width*.088)), band=title+7
  c.save()
  line(c,[[anchor[0]+6,anchor[1]],[left-7,top+height*.5]],'#ffffffdb',1.6,[3,4])
  box(c,left,top,width,height,9,'#0b1929','#dceafa',2)
  c.clip()
  for (let n=-7;n<=5;n++) {
    const loc=bound+scale*n
    line(c,[[loc,top],[loc,top+height]],'#30516a',.8)
  }
  for(let n=-5;n<=5;n++){
    const y=y0+scale*n
    line(c,[[left,y],[right,y]],'#30516a',.8)
  }
  const g=c.createLinearGradient(left,0,right,0)
  g.addColorStop(0,palette[i]+'70')
  g.addColorStop(.65,palette[i])
  shape(c,outline,g,'#fff',1.2)
  line(c,[[bound,top+band],[bound,top+height]],'#0b2530',4)
  line(c,[[bound,top+band],[bound,top+height]],'#62ffe1',1.9)
  dot(c,bound+tip*scale,y0,Math.min(3.7,width*.024),'#fff',ink,1.1)
  c.fillStyle='#0e1f32'
  c.fillRect(left,top,width,band)
  text(c,'ABCD'[i]+'  ·  '+tx('juryDetail'),left+width/2,top+band/2+.5,title,palette[i],850,'center',width-8)
  c.restore()
}

// Draw each articulated figure in the camera's local tangent basis. The projected
// contact point comes from the very same torso polygon as the photo finish.
function scene(c,w,h,r,shot,win=null,tag=true) {
  const {cam,k,hz} = shot
  const capture = hz === 250 && cam === 'side'
  const pack=packCentre(r,k,hz)
  const {origin} = capture ? {origin:0} : cameraRail(pack)
  const {point:local,scale:s,anchorX:x} = projectTrack(w,h,cam)
  const p=(x,y,i)=>local(x-origin,y,i)
  const data = {...r,hz}
  const track=r.cross.length===4 ? lanes : [1,2]
  const rows = track.map((_,i)=>sprintPose(data,k,i,shot.crouch))
  c.save()
  c.beginPath()
  c.rect(0,0,w,h)
  c.clip()
  const bg = stadium(w,h,cam)
  const drift=((origin*s*.43 % 896)+896)%896
  for(let x0=-drift;x0<w;x0+=896)c.drawImage(bg.terrace,x0,0)
  c.drawImage(bg.image,0,0,bg.width,bg.height)
  coursePaint(c,w,h,p,s,origin,track,bg.rubber)
  const grade = c.createLinearGradient(0,0,w,h*.48)
  grade.addColorStop(0,'#1019328c')
  grade.addColorStop(.55,'#00000002')
  grade.addColorStop(1,'#3016263b')
  c.fillStyle = grade
  c.fillRect(0,0,w,h)
  if(capture) {
    c.fillStyle='#101f3593'
    c.fillRect(0,0,w,h)
    c.fillStyle='#2ef8ce14'
    c.fillRect(x,0,w-x,h)
    line(c,[[x,0],[x,h]],'#123045',5)
    line(c,[[x,0],[x,h]],'#61ffe1',2)
  }
  for (const [i,lane] of track.entries()) {
    const row=rows[i]
    const loc=p(row.hip[0],0,lane)
    const far=p(row.hip[0]+80,0,lane)
    c.save()
    c.translate(...loc)
    c.rotate(Math.atan2(far[1]-loc[1],far[0]-loc[0]))
    c.scale(s,s)
    for(let j=0;j<3;j++){
      c.beginPath()
      c.ellipse(-4,0,64-j*12,11-j*2,0,0,Math.PI*2)
      c.fillStyle='#46192336'
      c.fill()
    }
    c.restore()
  }
  for (const [i,lane] of track.entries()) {
    const row=rows[i], px=row.lead, py=-118
    const base=p(px,py,lane), u=p(px+1,py,lane), v=p(px,py+1,lane)
    c.save()
    c.transform(u[0]-base[0],u[1]-base[1],v[0]-base[0],v[1]-base[1],...base)
    c.translate(-px,-py)
    runner(c,data,k,i,capture,row)
    c.restore()
    const pad=Math.max(9,Math.min(22,s*22))
    const [hx,hy]=p(row.hip[0]-34,row.hip[1]-14,lane)
    const bx = Math.max(pad+4, hx - pad * 2.45)
    if(bx<hx-pad) line(c,[[bx,hy],[hx,hy]],'#152133',2.3)
    box(c,bx-pad,hy-pad,pad*2,pad*2,Math.ceil(pad*.53),palette[i],ink,Math.max(1.3,pad*.12))
    text(c,'ABCD'[i],bx,hy+1,pad*1.37,ink,950,'center',pad*1.6,mono)
    if(capture) {
      const tip=row.torso.reduce((a,b)=>a[0]>b[0]?a:b)
      const [tx,ty]=p(...tip,lane)
      line(c,[[tx,ty],[x,ty]],'#ffffffcb',1.1,[3,3])
      const rad=Math.min(5,Math.max(2.1,s*5))
      dot(c,tx,ty,rad+1.7,ink)
      dot(c,tx,ty,rad,palette[i],'#fff',1.1)
      if (i===win) photoInset(c,w,h,row,i,[tx,ty])
    }
  }
  if (shot.compareClue && Math.abs(pack)<125 && (cam==='before' || cam==='after')) {
    const profiles=rows.map((row,i)=>{
      const edge=row.torso.reduce((a,b)=>a[0]>b[0]?a:b)
      return p(...edge,i)
    })
    const rightmost=profiles.reduce((a,b)=>a[0]>b[0]?a:b)
    const i=profiles.indexOf(rightmost), [edge,level]=rightmost
    const size=Math.max(11,Math.min(17,w*.035))
    line(c,[[edge,Math.max(30,level-h*.18)],[edge,Math.min(h-6,level+h*.18)]],'#fff6dd',1.6,[3,4])
    dot(c,edge,level,size*.25,palette[i],ink,1.1)
    const x=edge+size*3.1, y=level
    if(x+size*1.9<w-3) {
      line(c,[[edge+5,level],[x-size*1.55,level]],palette[i],1.5)
      box(c,x-size*1.55,y-size,3.1*size,2*size,6,ink,palette[i],1.2)
      text(c,'ABCD'[i]+'?',x,y+1,size,palette[i],900,'center',size*2,mono)
    }
  }
  if (tag) {
    const frame=worldTick(k,hz)
    const size = Math.max(10,Math.min(16,w*.021))
    const compact = h<210 || w<340
    banner(c,compact ? tx('jury'+cam)+'  #'+frame : tx('juryCam'+cam),8,8,size,'#fff')
    if (!compact) banner(c,hz+' FPS  #'+frame,w-9,9,size,capture?'#66ffe0':'#ffdc9d','right')
  }
  c.restore()
}
export function replayFrame(c,w,h,r,shot,win=null,tag=true) {
  if (shot.cam !== 'compare') return scene(c,w,h,r,shot,win,tag)
  const stacked = w < 527
  const width = stacked ? w : (w-3)/2, height = stacked ? (h-3)/2 : h
  c.save()
  c.fillStyle=ink
  c.fillRect(0,0,w,h)
  scene(c,width,height,r,{...shot,cam:'before'})
  c.translate(stacked?0:width+3,stacked?height+3:0)
  scene(c,width,height,r,{...shot,cam:'after'})
  c.restore()
}
