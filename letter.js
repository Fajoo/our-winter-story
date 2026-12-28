const paper=$('#paper'), hinge=$('#hinge'), seal=$('#seal'), peek=$('#peek')
const hint=$('#hint'), overlay=$('#overlay'), section=$('section')
const main=$('main'), scene=document.body, float=$('#float')
const magic=window.letterMagic
const clamp=gsap.utils.clamp(0,1)
const ease=t=>t*t*(3-2*t)
const between=(value,min,max)=>ease(clamp((value-min)/(max-min)))
let previous,ready=false
let opening=null,closing=false,pointer=null
const pull={p:0,dx:0}
const threshold=.53
const homeHint='Потяни за сердечко вверх'
bitmap($('#year span'),'2027',true)

function updateMidnight(){
 gsap.killTweensOf(statusBtn)
 gsap.set(statusBtn,{clearProps:'color'})
 scene.classList.toggle('ready',ready)
 bitmap($('h1 span'),ready?'С Новым Годом!':'До Нового Года',true)
 $('#clock').setAttribute('aria-hidden',String(ready))
 $('#year').setAttribute('aria-hidden',String(!ready))
 mail.setAttribute('aria-describedby',ready?'hint':'status')
 const duration=reduce||opening?0:.44
 gsap.to('#clock div',{autoAlpha:ready?0:1,rotationX:ready?85:0,yPercent:ready?-40:0,
  stagger:duration*.10,duration:duration*.8,overwrite:true,ease:'power2.inOut'})
 gsap.to('#year',{autoAlpha:ready?1:0,scale:ready?1:.7,yPercent:ready?0:30,
  delay:ready?duration*.55:0,duration,overwrite:true,ease:'back.out(1.45)'})
 if(duration){
  gsap.fromTo('h1',{scale:.87,opacity:.2},{scale:1,opacity:1,duration:.64,ease:'back.out(1.5)',overwrite:true})
  gsap.fromTo('#instructions',{scale:.88,opacity:.1},{scale:1,opacity:1,duration:.5,overwrite:true})
  if(ready)gsap.fromTo('#seal',{scale:1},{scale:1.18,duration:.26,repeat:1,yoyo:true,ease:'sine.inOut',overwrite:true})
 }
}
function tick(){
 const t=Math.max(0,Math.ceil((deadline-Date.now())/1000))
 if(t===previous)return
 previous=t
 ;[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60].forEach((n,i)=>{
  bitmap(slots[i],String(n).padStart(2,'0'))
  slots[i].nextElementSibling.textContent=units[i][n%100>=11&&n%100<=14?2:n%10===1?0:n%10>=2&&n%10<=4?1:2]
 })
 if(ready!==(t===0)){
  ready=t===0
  updateMidnight()
 }
}

for(const [x,y,s] of [[-11,28,1],[4,-9,.55],[108,55,.75],[95,-21,1],[-6,85,.48],[111,12,.45],[82,108,.5]]){
 const el=document.createElement('em');mail.append(el)
 gsap.set(el,{left:x+'%',top:y+'%',scale:s})
 if(!reduce)gsap.to(el,{scale:s*.3,opacity:.3,repeat:-1,yoyo:true,duration:1+s,delay:Math.random()})
}
const bob=reduce?null:gsap.to(float,{y:-9,repeat:-1,yoyo:true,duration:2,ease:'sine.inOut'})
if(!reduce)gsap.from('section,#stage',{opacity:0,y:18,duration:.78,stagger:.13})
const tiltX=gsap.quickTo(float,'rotationX',{duration:.43,ease:'power3.out'})
const tiltY=gsap.quickTo(float,'rotationY',{duration:.43,ease:'power3.out'})
const light=gsap.quickTo('#halo','opacity',{duration:.24,ease:'sine.out'})
function stopTilt(){
 tiltX(0);tiltY(0);light(0)
}
function hover(e){
 if(opening||reduce||e.pointerType!=='mouse'||pull.p)return
 const r=mail.getBoundingClientRect()
 const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5
 tiltX(-y*24);tiltY(x*25)
 light(Math.max(0,.98-2*Math.hypot(x,y)))
}
mail.addEventListener('pointerleave',stopTilt)
mail.addEventListener('contextmenu',e=>e.preventDefault())

// One continuous mechanical pose drives both the hand-controlled and automatic sequence.
// The reverse of the flap passes behind the photograph as it crosses the hinge.
function pose(trail=false){
 const p=clamp(pull.p),dx=pull.dx
 const focus=between(p,0,.49)
 const angle=Math.acos(1-2*clamp((p-.025)/.79))*180/Math.PI
 hinge.style.zIndex=angle<90?'4':'1'
 hinge.style.transform='rotateX('+angle+'deg)'
 const spread=between(p,.38,1)
 peek.style.visibility=p>.02?'visible':'hidden'
 // Keep the heart on the upper edge of the print. Only the automatic
 // follow-through after release can take it completely out of the pocket.
 const rise=Math.max(0,1.09*pull.p-.55)
 peek.style.transform='translateY('+(-123*rise)+'%)'
 const opacity=between(p,.03,.47)
 peek.style.opacity=opacity
 const lift=109*pull.p
 gsap.set(paper,{x:dx*.16,yPercent:6*spread,rotation:-5+5*focus+dx*.034})
 gsap.set(seal,{x:dx*.64,yPercent:-lift,rotation:dx*.11,scale:1+.16*Math.sin(p*4.4)-.24*p})
 gsap.set('#flash',{opacity:.18*Math.sin(Math.PI*p)**2})
 gsap.set(section,{opacity:1-focus,yPercent:-17*focus,scale:1-.09*focus})
 gsap.set('#dusk',{opacity:focus*.74})
 if(!reduce){
  gsap.set('#sky',{scale:1+.034*focus})
  winterWind.lift=p
 }
 if(trail&&p>.02){
  const box=seal.getBoundingClientRect()
  magic.trail(box.left+box.width/2,box.top+box.height*.56,p)
 }
}
function announce(p){
 const enough=p>=threshold
 const text=enough?'Отпусти сердечко':p>.09?'Ещё немного…':homeHint
 if(hint.textContent!==text)hint.textContent=text
 if(scene.classList.contains('enough')!==enough){
  scene.classList.toggle('enough',enough)
  if(enough&&!reduce)gsap.fromTo(hint,{scale:.89},{scale:1,duration:.34,ease:'back.out(2)',overwrite:true})
 }
}
function prepare(){
 gsap.killTweensOf([section,$('#stage'),seal,pull,paper,mail])
 gsap.set([section,$('#stage')],{y:0,opacity:1})
 gsap.set(mail,{x:0,y:0})
 gsap.set(paper,{y:0})
 stopTilt()
 bob?.pause()
}
function restore(){
 pull.p=pull.dx=0
 pose()
 bob?.resume()
 gsap.set('#sky',{clearProps:'transform'})
}
function returnSeal(){
 gsap.killTweensOf(pull)
 if(reduce){restore();return}
 gsap.to(pull,{p:0,dx:0,duration:.45,ease:'power3.out',onUpdate:()=>pose(),onComplete:restore})
 gsap.fromTo(mail,{y:0},{y:4,duration:.16,repeat:1,yoyo:true})
}
function locked(){
 if(!reduce){
  gsap.fromTo(mail,{x:-5},{x:0,duration:.53,ease:'elastic.out(2,.18)',overwrite:true})
  gsap.to(paper,{x:0,y:0,rotation:-5,duration:.54,ease:'elastic.out(1,.52)',overwrite:true})
  gsap.fromTo('#status svg',{rotation:-18,scale:1.3},{rotation:0,scale:1,duration:.6,ease:'elastic.out(1,.4)',overwrite:true})
 }
 gsap.fromTo(statusBtn,{color:'#ffbb55'},{color:'#fff0cd',duration:1,overwrite:true,clearProps:'color'})
}

function move(e){
 if(!pointer){hover(e);return}
 if(pointer.id!==e.pointerId)return
 const g=pointer,dy=g.y-e.clientY,dx=e.clientX-g.x
 if(!g.moved&&Math.hypot(dx,dy)<6)return
 g.moved=true
 if(!g.unlocked){
  if(!reduce)gsap.set(paper,{y:-15*Math.tanh(dy/80),x:12*Math.tanh(dx/90),rotation:-5+5*Math.tanh(dx/90)})
  return
 }
 scene.classList.add('dragging')
 pull.p=clamp(dy/(g.h*1.08))
 pull.dx=reduce?0:g.h*.3*Math.tanh(dx/(g.h*.30))
 announce(pull.p)
 if(!reduce)pose(true)
}
mail.addEventListener('pointerdown',e=>{
 if(opening||pointer||!e.isPrimary||e.button!==0)return
 tick()
 prepare()
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,h:mail.getBoundingClientRect().height,unlocked:ready,moved:false}
 mail.setPointerCapture(e.pointerId)
})
mail.addEventListener('pointermove',move)
function finish(e,cancel=false){
 if(!pointer||e&&pointer.id!==e.pointerId)return
 const g=pointer
 pointer=null
 if(mail.hasPointerCapture(g.id))mail.releasePointerCapture(g.id)
 scene.classList.remove('dragging','enough')
 hint.textContent=homeHint
 if(!g.unlocked){
  if(g.moved)locked()
  bob?.resume()
 }else if(!cancel&&g.moved&&pull.p>=threshold)openMail()
 else if(g.moved||cancel)returnSeal()
 else bob?.resume()
}
mail.addEventListener('pointerup',e=>finish(e))
for(const type of ['pointercancel','lostpointercapture'])mail.addEventListener(type,e=>finish(e,true))
window.addEventListener('blur',()=>finish(null,true))
window.addEventListener('resize',()=>finish(null,true))
mail.addEventListener('click',e=>{
 // Keyboard and assistive activation have no pointer click count.
 if(e.detail===0||!ready)openMail()
 else if(!reduce&&!opening)gsap.fromTo('#lift',{y:4},{y:-6,duration:.23,repeat:1,yoyo:true,overwrite:true})
})
tick();setInterval(tick,250)
document.addEventListener('visibilitychange',tick)
window.addEventListener('pageshow',tick)
window.addEventListener('focus',tick)

// Match the small print inside the pocket to the full photograph on the postcard.
// Measuring both images also covers the landscape layout where the note is on the right.
function unfold(){
 const print=$('#peek img').getBoundingClientRect()
 const photo=$('figure img').getBoundingClientRect()
 const sheet=card.getBoundingClientRect()
 const scale=print.width/photo.width
 const x=print.left+print.width/2-innerWidth/2-scale*(photo.left+photo.width/2-innerWidth/2)
 const y=print.top+print.height/2-innerHeight/2-scale*(photo.top+photo.height/2-innerHeight/2)
 const right=Math.max(0,sheet.right-photo.right-9)
 const bottom=Math.max(0,sheet.bottom-photo.bottom-9)
 const cut='inset(0px '+right+'px '+bottom+'px 0px)'
 gsap.set(card,{scale,x,y,autoAlpha:1,clipPath:cut})
 gsap.set(peek,{visibility:'hidden'})
 if(!reduce)magic.reveal(print.left+print.width/2,print.top+print.height/2)
}
function openMail(){
 if(opening||pointer)return
 tick()
 if(!ready){locked();return}
 prepare()
 if(soundEnabled){
  chime.currentTime=0
  chime.play().catch(()=>{})
 }
 scene.classList.add('opened')
 main.inert=true
 overlay.hidden=false
 card.inert=true
 gsap.set(card,{autoAlpha:0,x:0,y:0,scale:1,rotation:0,clipPath:'none'})
 gsap.set('#close,.note,#greeting,p,article a',{clearProps:'transform,opacity,visibility'})
 gsap.set('#close',{autoAlpha:0})
 const turn=.26+.55*(1-pull.p)
 const tl=opening=gsap.timeline()
 tl.to('.brand',{autoAlpha:0,duration:.28},0)
 .to(pull,{p:1.28,dx:0,duration:turn,ease:'sine.inOut',onUpdate:()=>pose(true)},0)
 .to('#seal',{opacity:0,duration:.18},turn-.18)
 .call(unfold,[],turn)
 .to(winterWind,{lift:0,duration:1.8,ease:'power2.inOut'},turn+.03)
 .to('#dusk',{opacity:1,duration:.38},turn)
 .to('#stage',{yPercent:85,rotation:8,scale:.82,autoAlpha:0,duration:.59,ease:'power2.in'},turn)
 .to(card,{x:0,y:0,scale:1,rotation:0,duration:.96,ease:'back.out(1.13)'},turn)
 .to(card,{clipPath:'inset(0px 0px 0px 0px)',duration:.6,ease:'power2.inOut'},turn+.03)
 .fromTo('.note',{transformPerspective:900,rotationX:84},{rotationX:0,duration:.64,ease:'back.out(1.12)',immediateRender:false},turn+.15)
 .fromTo('#greeting,p,article a',{opacity:0,y:15},{opacity:1,y:0,stagger:.09,duration:.38,ease:'power2.out'},turn+.41)
 .to('#close',{autoAlpha:1,duration:.2},turn+.76)
 .call(()=>{
  // The card is interactive as soon as it lands, even as the sky fades.
  gsap.set(card,{clearProps:'clipPath,transform'})
  card.inert=false
  $('#close').focus({preventScroll:true})
 },[],turn+.98)
 if(reduce)tl.progress(1)
}
function closeCard(){
 if(!opening||closing)return
 closing=true
 opening.kill()
 magic.reset()
 card.inert=true
 const finishClose=()=>{
  overlay.hidden=true
  scene.classList.remove('opened')
  main.inert=false
  closing=false
  opening=null
  gsap.set('#stage,.brand,#seal,section,#dusk',{clearProps:'transform,visibility,opacity'})
  restore()
  mail.focus({preventScroll:true})
  if(!reduce)gsap.fromTo('#stage,section',{opacity:0,y:12},{opacity:1,y:0,duration:.28,stagger:.04})
 }
 if(reduce){finishClose();return}
 gsap.to(card,{autoAlpha:0,scale:.48,y:mail.offsetHeight*.52,rotation:-5,duration:.36,ease:'power2.in',onComplete:finishClose})
}
$('#close').onclick=closeCard
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  finish(null,true)
  closeCard()
 }
})
