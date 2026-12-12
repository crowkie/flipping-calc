// Miso's eight-bar night shift. MIDI note numbers, -1 means rest.
const melody=[69,72,76,-1,79,76,72,67, 65,-1,69,72,76,-1,72,69,
 64,67,72,74,76,-1,79,-1, 71,74,79,83,81,79,74,-1,
 81,79,76,-1,72,76,69,72, 77,-1,76,72,69,65,69,-1,
 74,77,81,-1,79,77,74,69, 68,71,76,80,83,-1,76,-1]
const bass=[45,41,48,43,45,41,38,40]
const pitch=n=>440*2**((n-69)/12)
let beat=0,deadline=0,dead=false,warning=0,pausedAt=null
function mix(){
 if(master)master.gain.value=.066*Math.min(100,Math.max(0,S.volume))/100
}
function unlock(){
 if(paused||!S?.mode||!S.volume||dead)return
 try{
  if(!audio){
   audio=new AudioContext()
   master=audio.createGain()
   const limiter=audio.createDynamicsCompressor()
   limiter.threshold.value=-7;limiter.ratio.value=16;limiter.attack.value=.002
   limiter.connect(master);master.connect(audio.destination);mix()
   audio.bus=limiter
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{audio=null;master=null}
}
for(const type of ['pointerdown','keydown'])document.addEventListener(type,unlock,true)
function note(hz,end,len,level,wave='triangle'){
 if(!S.mode||!S.volume||document.hidden)return
 unlock()
 if(!audio||audio.state!=='running')return
 const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain()
 o.type=wave;o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.015)
 g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g);g.connect(audio.bus);o.start();o.stop(t+len)
}
function musicTick(){
 const n=melody[beat],root=bass[beat>>3],v=S.music/100
 if(v&&S.volume&&!document.hidden){
  if(n>0)note(pitch(n),pitch(n),.38,.21*v,'square')
  if(beat%2===0){
   const f=pitch(root+(beat%8===4?7:0))
   note(f,f,.49,.48*v)
  }
  if(beat%4===0)note(135,45,.14,.4*v,'sine')
  if(beat%4===2)note(1750,790,.07,.07*v)
 }
 beat=(beat+1)%melody.length
 later(190,musicTick)
}
function siren(){
 const kind=S.stats.alarms%3
 for(let i=0;i<8;i++)later(i*290,()=>{
  const lo=[410,540,315][kind],hi=[940,770,1230][kind]
  note(i%2?hi:lo,i%2?lo:hi,.285,.86,kind===1?'square':'triangle')
  note(lo/2,lo,.2,.44,'sine')
 })
}
function replenish(){
 deadline=performance.now()+10000;warning=0
}
function hungerTick(){
 if(paused||dead||!S.mode||!S.hunger||pausedAt!==null)return
 const left=deadline-performance.now(),sec=Math.ceil(left/1000)
 if(left<=0){
  request++;job=null;busy=true
  resetChaos();dead=true
  S.stats.deaths++;save()
  const c=modal('MISO.EXE • FEL 0xDEAD',true)
  el('p','× ᴥ ×',c,'ghost')
  el('p','Miso dog av potatisbrist. Kalkylatorn kan inte fortsätta utan sin enda kompetenta medarbetare.',c)
  el('p','Stänger om 2,5 s … Tryck Esc för att återuppliva Miso.',c)
  later(2500,()=>send('shutdown'))
  return
 }
 const b=$('hunger')
 b.hidden=false;b.classList.toggle('urgent',sec<=3)
 b.textContent='🥔 Mata Miso · '+sec+' s  [F8]'
 b.style.setProperty('--food',Math.min(100,left/100)+'%')
 if(sec<=3&&sec!==warning){
  warning=sec
  note(970-120*sec,1260,.29,.74,'square')
  if(sec===1)say('EN SEKUND. POTATIS. NU.')
 }
}
function beginShift(){
 beat=0;pausedAt=document.hidden?performance.now():null
 replenish();musicTick()
 function tick(){
  hungerTick()
  if(!dead)later(75,tick)
 }
 if(S.hunger)tick()
}
function feedNow(){
 if(paused||dead||!S.mode||!S.hunger)return
 hungerTick()
 if(!dead){care(true);hungerTick()}
}
document.getElementById('hunger').onclick=feedNow
document.addEventListener('keydown',e=>{
 if(e.key==='F8'&&S?.mode&&S.hunger){e.preventDefault();if(!e.repeat)feedNow()}
},true)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)pausedAt=performance.now()
 else if(pausedAt!==null){deadline+=performance.now()-pausedAt;pausedAt=null}
})
