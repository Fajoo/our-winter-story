const letters={
 "С":[14,17,16,16,16,17,14], "!":[4,4,4,4,4,0,4],
	"Н":[17,17,17,31,17,17,17], "А":[14,17,17,31,17,17,17],
	"Ш":[21,21,21,21,21,21,31], "М":[17,27,21,21,17,17,17],
	"Л":[15,9,9,9,9,9,17], "Е":[31,16,16,30,16,16,31],
	"Ь":[16,16,16,30,17,17,30], "К":[17,18,20,24,20,18,17],
	"И":[17,17,19,21,25,17,17], "Й":[10,4,17,19,21,25,17],
	"О":[14,17,17,17,17,17,14], "В":[30,17,17,30,17,17,30],
	"Ы":[17,17,17,25,21,21,25], "Г":[31,16,16,16,16,16,16],
	"Д":[14,10,10,10,10,31,17], " ":[0,0,0,0,0,0,0]
}
Object.assign(letters,[
 [14,17,17,17,17,17,14],[4,12,4,4,4,4,14],[14,17,1,2,4,8,31],[30,1,1,14,1,1,30],
 [2,6,10,18,31,2,2],[31,16,16,30,1,1,30],[14,16,16,30,17,17,14],[31,1,2,4,8,8,8],
 [14,17,17,14,17,17,14],[14,17,17,15,1,1,14]
])
function bitmap(node,text,title=false){
 if(node.getAttribute('aria-label')===text)return
 node.setAttribute('aria-label',text)
 const canvas=document.createElement('canvas'),dot=paint(canvas,text.length*6-1,7)
 ;[...text.toUpperCase()].forEach((ch,i)=>letters[ch].forEach((row,y)=>{
  for(let x=0;x<5;x++)if(row&(16>>x))dot(i*6+x,y,1,1,title?(y<3?'#ffe09b':'#ffc670'):(y<4?'#fff5d6':'#ffe0ab'))
 }))
 node.replaceChildren(canvas)
 if(!reduce&&!title)gsap.from(canvas,{y:-5,opacity:.6,duration:.32,ease:'back.out'})
}
bitmap($('h1 span'),'До Нового Года',true)
const units=[['день','дня','дней'],['час','часа','часов'],['минута','минуты','минут'],['секунда','секунды','секунд']]
const slots=[...document.querySelectorAll('b')]
slots.forEach(b=>b.parentNode.lastChild.replaceWith(document.createElement('small')))
const deadline=Date.parse('2027-01-01T00:00:00+03:00')
const statusBtn=$('#status'),mail=$('#mail'),card=$('article'),music=$('#music')
let flight=false
const song=new Audio('winter_waltz.ogg'),chime=new Audio('gift.wav')
song.loop=true;song.volume=.35;chime.volume=.4
let soundEnabled=true
function showAudioState(){
 const playing=!song.paused
 music.setAttribute('aria-pressed',String(playing))
 music.title=playing?'Выключить музыку':'Включить музыку'
 $('#waves').setAttribute('d',playing?'M15 8q4 4 0 8M18 5q7 7 0 14':'m16 9 6 6m0-6-6 6')
}
function playSong(){
 song.play().catch(showAudioState)
}
function unlockAudio(e){
 if(soundEnabled&&song.paused&&!music.contains(e.target))playSong()
}
for(const name of ['click','keydown','pointerup'])document.addEventListener(name,unlockAudio,true)
song.addEventListener('playing',showAudioState)
song.addEventListener('pause',showAudioState)
music.onclick=()=>{
 soundEnabled=song.paused
 if(soundEnabled)playSong()
 else song.pause()
 showAudioState()
}
playSong()
function burst(x,y,count=48){
 if(reduce)return
 for(let i=0;i<count;i++){
  const p=document.createElement('div'),a=Math.random()*6.28,r=35+Math.random()*240
  document.body.append(p)
  gsap.set(p,{position:'fixed',left:x,top:y,width:4+i%5,height:4+i%5,background:['#ffda79','#fff8ca','#ff5164'][i%3],pointerEvents:'none',zIndex:8})
  gsap.to(p,{x:r*Math.cos(a),y:r*Math.sin(a)-40,rotation:180,opacity:0,duration:.6+Math.random(),ease:'power2.out',onComplete:()=>p.remove()})
 }
}
$('a').onclick=e=>{
 if(flight){e.preventDefault();return}
 if(reduce)return
 e.preventDefault()
 const url=e.currentTarget.href
 const icon=$('#present'),r=icon.getBoundingClientRect(),g=$('#gift')
 flight=true;g.hidden=false
 const x=r.left+r.width/2,y=r.top+r.height/2
 letterMagic.reset()
 burst(x,y,20)
 gsap.set(icon,{opacity:0})
 gsap.set(g,{left:x,top:y,scale:r.width/54,rotation:0})
 const target=innerWidth-Math.min(75,innerWidth*.09)
 const tl=gsap.timeline({
  onUpdate:()=>{
   const box=g.getBoundingClientRect()
   letterMagic.trail(box.left+box.width/2,box.top+box.height/2,.84)
  },
  onComplete:()=>{
   flight=false;g.hidden=true;burst(target,0,20)
   gsap.to(icon,{opacity:1,duration:.2})
   location.assign(url)
  }
 })
 tl.to(g,{left:x-30,top:y-84,rotation:-17,scale:1.27,duration:.31,ease:'back.out(1.7)'})
 .to(g,{left:target,duration:.72,ease:'power2.inOut'},.31)
 .to(g,{top:-32,scale:.22,rotation:360,duration:.72,ease:'power2.in'},.31)
}


