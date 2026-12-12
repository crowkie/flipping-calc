const levels=['Mild','Annoying','Unbearable','Psychological Warfare','Final Boss','Anpassat']
const events={
 alarm:'Brandövning', gravity:'Gravitationsfel', flee:'Flyende likhetstecken', rotate:'Rotation',
 mirror:'Spegelvärld', quake:'Jordbävning', shrink:'Inflation', migrate:'Knappmigration',
 load:'Laddningsdrama', captcha:'CAPTCHA', form:'Divisionstillstånd', update:'Uppdatering',
 lag:'Falsk lagg', panic:'Stora tal', sleep:'Törnrosa', vote:'Kommittén', pet:'Hungrig Miso',
 fish:'Knappfiske', lift:'Sifferhiss', weather:'Inomhusväder', boss:'Slutboss', print:'Kvittoskrivare',
 queue:'Kundtjänst', lunch:'Lunchrast', credits:'Eftertexter', seven:'Sjuan Plus', tint:'Färgbyte', glitch:'Signalstörning'
}
const ambience=['quake','mirror','rotate','weather','tint','glitch','migrate']
const barriers=['alarm','gravity','captcha','update','vote','pet','fish','lunch','sleep','lag']
const probabilities=[0,.035,.16,.4,.8,1]
let seed,epoch=0,timers=new Set(),audio,master,shrinks={},lastMove=0
function random(){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0
 return seed/4294967296
}
const pick=a=>a[Math.floor(random()*a.length)]
function chance(id,factor=1){
 return random()<(S.mode===6?S.weights[id]/100:Math.min(1,probabilities[S.mode]*factor))
}
function later(ms,fn){
 const t=setTimeout(()=>{timers.delete(t);fn()},ms)
 timers.add(t)
 return t
}
function tone(hz=480,length=.14){
 note(hz,hz*.65,length,.75)
}
function resetChaos(){
 epoch++;dead=false;$('hunger').hidden=true
 timers.forEach(clearTimeout);timers.clear()
 if(audio){master.gain.value=0;audio.close();audio=null;master=null}
 document.getAnimations().forEach(a=>a.cancel())
 shrinks={};lastMove=0
 $('machine').style.cssText='';$('machine').className='';$('pad').className=''
 $('weather').replaceChildren();$('weather').className=''
 $('credits').replaceChildren();$('result').classList.remove('glitch')
 document.body.style.cssText=''
 drawPet();buildPad()
}
function survive(){S.stats.survived++;save()}
function ambient(id){
 const m=$('machine'),w=$('weather')
 say(pick(lines[id]||[events[id]+' har inträffat. Beklagligt.']))
 if(id==='migrate'){
  const digits=[...$('pad').children].filter(b=>/^\d$/.test(b.textContent))
  const slots=digits.map(b=>b.style.order)
  digits.forEach(b=>b.style.order=slots.splice(Math.floor(random()*slots.length),1)[0])
  survive();return
 }
 let finish=()=>{}
 if(id==='rotate'||id==='mirror'){
  m.style.transition='transform .55s'
  m.style.transform=id==='mirror'?pick(['scaleX(-1)','scaleY(-1)']):pick(['rotate(180deg)','rotate(90deg) scale(.74)'])
  finish=()=>m.style.transform=''
 }else if(id==='quake'||id==='panic'){
  $('pad').classList.add('quake')
  for(let b of $('pad').children)b.style.translate=(random()*10-5)+'px '+(random()*12-6)+'px'
  finish=()=>{$('pad').className='';for(let b of $('pad').children)b.style.translate=''}
 }else if(id==='tint'){
  document.body.style.filter='hue-rotate('+Math.floor(60+random()*240)+'deg)'
  finish=()=>document.body.style.filter=''
 }else if(id==='glitch'){
  $('result').classList.add('glitch');finish=()=>$('result').classList.remove('glitch')
 }else if(id==='weather'){
  w.replaceChildren()
  const kind=pick(['❄','│','dimma'])
  if(kind==='dimma')w.className='fog'
  else for(let j=0;j<65;j++){
   let f=el('span',kind,w)
   f.style.cssText='left:'+random()*100+'%;animation-duration:'+((kind==='❄'?3:.65)+random())+'s;animation-delay:'+random()*2+'s'
  }
  finish=()=>{w.replaceChildren();w.className=''}
 }
 later(id==='weather'?8500:3200,()=>{finish();survive()})
}
function schedule(){
 if(!S.mode)return
 let delay=S.mode===6?S.interval:[0,65,29,17,11,8][S.mode]
 later(delay*(700+random()*750),()=>{
  if(!busy&&$('veil').hidden&&!document.hidden){
   let id=pick(['alarm','alarm','pet','update','gravity',...ambience])
   if(chance(id,5)){
    if(ambience.includes(id))ambient(id)
    else chain([id],()=>{})
   }
  }
  schedule()
 })
}
function disturbances(){
 if(!S.mode)return []
 for(let j=0;j<(S.mode>=3&&S.mode<=5?2:1);j++){
  const id=pick(ambience)
  if(chance(id,.8))ambient(id)
 }
 let id=pick(barriers)
 return chance(id,.65)?[id]:[]
}
function chain(list,done){
 busy=true
 const token=epoch
 function next(){
  if(token!==epoch)return
  if(!list.length){busy=false;done();return}
  let id=list.shift(),used=false
  gate(id,()=>{
   if(used||token!==epoch)return
   used=true;hide();survive();next()
  })
 }
 next()
}
function gate(id,done){
 const c=modal(events[id],true)
 const p=t=>el('p',t,c),btn=(t,f)=>button(t,f,c,'primary')
 const field=t=>{let i=el('input','',c);i.placeholder=t;i.maxLength=50;i.focus();return i}
 function progress(ms,fn=()=>{}){
  let bar=el('div','',el('div','',c,'bar')),start=performance.now()
  function tick(){
   let f=Math.min(1,(performance.now()-start)/ms)
   bar.style.width=f*100+'%';fn(f)
   if(f<1)later(45,tick);else done()
  }
  tick()
 }
 tone(330)
 if(id==='captcha'){
  const a=2+Math.floor(random()*10),b=3+Math.floor(random()*9)
  p('Bevisa att du inte är en kalkylator. Vad är '+a+' × '+b+'?')
  const i=field('Huvudräkning, tack.'),notice=p('')
  const submit=()=>Number(i.value)===a*b?done():notice.textContent='Misstänkt maskinellt. Försök igen.'
  i.onkeydown=e=>{if(e.key==='Enter')submit()}
  btn('Jag är förmodligen människa',submit)
 }else if(id==='form'){
  p('Blankett D-01 • Ange ett fiktivt skäl till att dela upp ett fullt fungerande tal.')
  const i=field('Syfte med divisionen'),label=el('label',' Jag lovar att lämna tillbaka resten.',c)
  const cb=document.createElement('input');cb.type='checkbox';label.prepend(cb)
  const note=p('')
  btn('Skicka till nämnden',()=>{
   if(!cb.checked||!i.value.trim()){note.textContent='Bilaga saknas. Läs det finstilta.';return}
   S.stats.forms++;say('Din ansökan om division har mottagits.');done()
  })
 }else if(id==='sleep'){
  hide()
  const b=pick([...$('pad').children].filter(k=>/^[0-9]$/.test(k.textContent)))
  const original=b.textContent,click=b.onclick
  let n=3
  say('Siffran '+original+' sover. Klicka tre gånger på den för att väcka den.')
  b.textContent=original+' 💤';b.classList.add('active')
  b.onclick=()=>{
   tone(235+n*35)
   if(--n){b.textContent=original+' '+ 'z'.repeat(n);return}
   b.textContent=original;b.classList.remove('active');b.onclick=click;done()
  }
 }else if(id==='pet'||id==='boss'){
  let n=id==='boss'?7:3
  const label=id==='boss'?'👾  ÖVERDIREKTÖREN':'Miso kräver kompensation.'
  const health=p(label+'  •  '+n)
  let b=btn(id==='boss'?'Överklaga!':'Klappa Miso',()=>{
   tone(300+80*n);health.textContent=label+'  •  '+(--n)
   if(!n){if(id==='pet')care(false);done();return}
   if(id==='boss'){b.style.alignSelf=pick(['flex-start','center','flex-end']);b.textContent=pick(['Begär revision','Visa kvitto','Åberopa § 42','Kalla in Miso'])}
  })
 }else if(id==='gravity'){
  hide()
  const keys=[...$('pad').children]
  let left=keys.length
  say('Gravitationen vann. Klicka på de fallna tangenterna.')
  keys.forEach((b,j)=>{
   const y=$('pad').clientHeight-b.offsetTop-b.offsetHeight
   b.style.zIndex=1+j;b.onpointerenter=null
   const anim=b.animate([0,.12,.49,1,.78,1,.96,1].map(f=>({transform:'translateY('+y*f+'px)'})),{duration:850+random()*450,fill:'forwards'})
   b.onclick=()=>{
    if(b.disabled)return
    b.disabled=true;anim.cancel();b.style.opacity='.32';b.style.zIndex=0;b.style.pointerEvents='none'
    say('Återstår att plocka upp: '+(--left))
    if(!left){buildPad();done()}
   }
  })
 }else if(id==='fish'){
  const key=pick([...$('pad').children].filter(b=>/^[863π]$/.test(b.textContent)))
  const target=key.textContent
  key.style.visibility='hidden'
  p('Tangenten '+target+' föll i sjön. Dra upp den när fisken är i mitten.')
  let track=el('div','',c,'track')
  track.style.background='linear-gradient(90deg,#374369 30%,#477968 30% 70%,#374369 70%)'
  let fish=el('div','🐟 '+target,track),note=p('')
  btn('Dra upp',()=>{
   const r=track.getBoundingClientRect(),pos=(fish.getBoundingClientRect().left+20-r.left)/r.width
   if(pos>.3&&pos<.7){key.style.visibility='';done()}
   else{note.textContent='Napp på en blöt parentes. Igen!';miss(target)}
  })
 }else if(id==='seven'){
  p('Sjuan Plus • 0 kr för evigt. Inga konton, pengar eller villkor. Bara sju.')
  btn('Aktivera gratis i denna session',()=>{seven=true;done()})
 }else if(id==='print'){
  let paper=el('div','',c,'receipt'),v=$('result').textContent
  progress(2400,f=>paper.textContent='MISO AB　№ '+S.stats.count+'\n'+v.slice(0,Math.ceil(f*v.length)))
 }else if(id==='lift'){
  p('Hissen stannar inte på irrationella våningar.')
  let box=el('div',expr.value,c,'track');box.style.marginTop='100px'
  box.animate([{transform:'translateY(0)'},{transform:'translateY(-100px)'}],{duration:1800,easing:'ease-in-out',fill:'forwards'})
  progress(1800)
 }else{
  const messages={alarm:'⚠  FEL 0xBEEP • Övning pågår. Håll dig lugn.',update:'Installerar version 1.2.0 igen. Inga förbättringar hittades.',lag:'Muspekaren väntar på bättre tider.',lunch:'Bengt gick på lunch precis före avrundningen.',load:'Beräknar '+expr.value+'. Detta kan ta flera arbetsdagar.',vote:'Beslutsmöte bakom stängda parenteser.',queue:'Din beräkning är viktig för oss.'}
  p(messages[id]);let note=p('')
  if(id==='alarm'){S.stats.alarms++;siren()}
  progress(id==='lag'?800:2600,f=>{
   note.textContent=id==='queue'?'Din köplats: '+Math.ceil(847*(1-f)):id==='vote'?'Godkända röster: '+Math.floor(5*f)+' / 5':Math.floor(100*f)+' %'
  })
 }
}
