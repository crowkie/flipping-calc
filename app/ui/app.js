'use strict'
const $=id=>document.getElementById(id),expr=$('expr')
const send=(...args)=>(window.calcHost||window.webkit.messageHandlers.host).postMessage(JSON.stringify(args))
const save=()=>send('save',S)
const el=(tag,text,parent,cls='')=>{
 let n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n
}
const button=(text,fn,parent,cls)=>{let b=el('button',text,parent,cls);b.onclick=fn;return b}
const lines={
 start:['Jaha. Du och jag igen. Försök att hålla jämna steg.','Jag hade faktiskt planer i dag. Men visst, skriv ett tal.','Du räknar. Jag övervakar. Vi vet båda vem som gör grovjobbet.'],
 win:['Ett oväntat framgångsrikt resultat har inträffat.','Inga fel hittades. Vi undersöker problemet.','Svaret är klart. Applåderna har fastnat i tullen.','Jag tänker förneka att jag hjälpte dig.','Det här kommer att se fantastiskt ut i årsrapporten.','Uträknat, stämplat och motvilligt godkänt.'],
 easy:['Du behövde verkligen en kalkylator för det där?','Hela processorn kallades in för det här.','Jag avbröt min tupplur för detta.','Ska jag hämta kulramen också?'],
 migrate:['Siffrorna har bytt sittplatser. Facket är informerat.','Åttan sitter på fel stol. Igen.'],
 quake:['Tektonisk aktivitet i knappsatsen.','Det där var bara ett mindre decimalfel.'],
 panic:['Så många siffror?! Jag har bara fyra tassar!','Det där talet får inte plats i min lägenhet.'],
 mirror:['Nu får du se saken från andra sidan.','Spegling ingick i grundpaketet.'],
 rotate:['Vrid på problemet. Inte på skärmen.','Tyngdlagen har sagt upp sig.'],
 pat:['En klapp till så kanske jag låter dig dividera.','Jag tolererar det här. Tillfälligt.','Registrerar otillbörlig påverkan på tjänstekatt.'],
 feed:['Potatis mottagen. Stärkelseprocessorn är igång.','En knöl till arkivet.','Tack. Det blir mos av nästa ekvation.'],
 clear:['Raderat. Precis som mina förhoppningar.','En nystart. Igen.','Det där såg dyrt ut att ångra.'],
 flee:['Missade du? Jag stod ju nästan still.','Likhet är en resa, inte ett mål.','Försök med Enter. Om du törs.']
}
let S,busy=false,seven=false,started=0,request=0,job=null,tab='hist',session=Date.now(),lastCalc=false
function say(msg){$('speech').textContent=msg}
function boot(data){
 const defaults={count:0,deaths:0,forms:0,misses:0,alarms:0,survived:0,seconds:0,wasted:0,attempts:0,starts:0,odds:false,missed:{},pats:0,potatoes:0,counter:0}
 S={mode:2,seed:42,volume:22,music:36,hunger:true,interval:20,deg:false,light:false,history:[],nonsense:{},...data,
 stats:{...defaults,...data.stats},weights:Object.fromEntries(Object.keys(events).map(k=>[k,data.weights?.[k]??35]))}
 S.stats.starts++
 setMode(S.mode||2);theme();angle(S.deg);render();save()
 setInterval(()=>{
  const now=Date.now()
  S.stats.seconds+=(now-session)/1000
  if(busy&&!paused)S.stats.wasted+=(now-session)/1000
  session=now
  if(tab==='stats')render()
  if(Math.floor(S.stats.seconds)%5===0)save()
 },1000)
}
let paused=false
function setMode(n){
 if(!Number.isInteger(n)||n<1||n>levels.length)n=2
 paused=false
 request++;job=null;busy=false;S.mode=n;seed=S.seed>>>0
 document.body.classList.toggle('quiet',!n)
 resetChaos();hide();if(n)send('unmute')
 $('level').textContent=levels[n-1]
 $('status').textContent='●  KAOS AKTIVT  /  FRÖ '+S.seed
 $('sound').textContent=S.volume?'♫':'♩×'
 $('xp').textContent=String(1+Math.floor((S.stats.pats+S.stats.potatoes)/5)).padStart(2,'0')
 say(pick(lines.start))
 schedule();if(n)beginShift();save()
}
window.emergency=()=>{
 if(!S||paused)return
 paused=true;busy=true;$('status').textContent='Ⅱ  PAUS';request++;job=null
 send('stop');resetChaos();document.body.classList.toggle('quiet',true)
 const before=performance.now()
 const c=modal('Nödstopp • paus',true)
 el('p','Miso är i säkerhet. Ljudet och alla tidsgränser är pausade.',c)
 button('Fortsätt • '+levels[S.mode-1],()=>{
  if(started)started+=performance.now()-before
  setMode(S.mode)
 },c,'primary').focus()
 button('Stäng Flipping Calc',()=>send('shutdown'),c)
}
function theme(){document.body.classList.toggle('light',S.light);$('theme').textContent=S.light?'☾':'☼'}
function angle(d){if(S.deg!==d){display('0');lastCalc=false}S.deg=d;for(let id of ['rad','deg'])$(id).classList.toggle('active',id===(d?'deg':'rad'));save()}
function care(feed){
 if(feed)replenish()
 S.stats[feed?'potatoes':'pats']++
 $('xp').textContent=String(1+Math.floor((S.stats.pats+S.stats.potatoes)/5)).padStart(2,'0')
 drawPet(true);say(pick(lines[feed?'feed':'pat']));if(S.mode){tone(680);later(1350,()=>drawPet())}
 save()
}
function miss(k){S.stats.misses++;S.stats.missed[k]=(S.stats.missed[k]||0)+1;save()}
function buildPad(){
 const pad=$('pad');pad.replaceChildren()
 const keys=['sin','cos','tan','(',')','⌫','ln','√','AC','x²','!','÷','log','xʸ','7','8','9','×','π','e','4','5','6','−','φ','i','1','2','3','+','x',',','0','.','±','=']
 keys.forEach((k,j)=>{
  let cls=k==='='?'equal':['⌫','AC'].includes(k)?'danger':['÷','×','−','+'].includes(k)?'op':/^\d$|^\.$/.test(k)?'':'func'
  let b=button(k,()=>{
   if(busy){miss(k);return}
   if(k!=='AC'&&chance('shrink',5))b.style.scale=shrinks[k]=Math.max(.51,(shrinks[k]||1)*.955)
   if(k==='=')return submit()
   if(k==='AC'){expr.value='';lastCalc=false;started=0;display('0');if(S.mode)say(pick(lines.clear));expr.focus();return}
   if(k==='⌫'){
    let a=expr.selectionStart,z=expr.selectionEnd
    expr.setRangeText('',a===z?Math.max(0,a-1):a,z,'end');edit();expr.focus();return
   }
   if(k==='±'){if(expr.value.length>509)return;expr.value=expr.value?'-('+expr.value+')':'-';edit();expr.focus();return}
   const text=({'√':'sqrt(','x²':'^2','xʸ':'^','sin':'sin(','cos':'cos(','tan':'tan(','ln':'ln(','log':'log('})[k]||k
   chain(disturbances(),()=>insert(text))
  },pad,cls)
  b.style.order=j
  if(k==='=')b.onpointerenter=()=>{
   if(!busy&&performance.now()-lastMove>500&&chance('flee',1.8)){
    lastMove=performance.now();miss('=');say(pick(lines.flee))
    b.style.translate='-'+(85+random()*140)+'% -'+Math.floor(random()*160)+'%'
    b.style.zIndex=5
    later(1250,()=>{b.style.translate='';b.style.zIndex=''})
   }
  }
 })
}
function insert(t){
 if(lastCalc&&/^[0-9a-zπφ(]/.test(t))expr.value=''
 else if(lastCalc&&/^[+−×÷^!]/.test(t)&&expr.value.length<509)expr.value='('+expr.value+')'
 if(expr.value.length+t.length<=512)expr.setRangeText(t,expr.selectionStart,expr.selectionEnd,'end')
 edit();expr.focus()
}
function edit(){
 lastCalc=false
 if(!started)started=Date.now()
 if(/\d{7,}/.test(expr.value)&&chance('panic',4))ambient('panic')
}
expr.oninput=()=>{
 edit()
 if(!busy&&S.mode)chain(disturbances(),()=>expr.focus())
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){emergency();return}
 if(!$('veil').hidden)return
 if(busy){if(!e.altKey&&!e.ctrlKey)e.preventDefault();return}
 if(e.key==='Enter'){e.preventDefault();submit();return}
 if(e.target!==expr&&!e.ctrlKey&&!e.altKey&&e.key.length===1&&/[\dA-Za-z.,+*/^!=()\[\]-]/.test(e.key)){
  e.preventDefault();insert(e.key)
 }
},true)
function display(t){$('result').textContent=t;$('result').className=t.length>15?'long':''}
function submit(){
 if(busy)return
 S.stats.attempts++;save()
 const s=expr.value.trim()
 if(!s){say('Ett uttryck vore en bra början.');return}
 if(!started)started=Date.now()
 const gates=disturbances()
 if(/[÷/]/.test(s)&&chance('form',6))gates.push('form')
 if(!seven&&s.includes('7')&&chance('seven',2))gates.push('seven')
 if(/[a-z]{2,}\(/i.test(s)&&chance('queue',2))gates.push('queue')
 if(chance('boss',.34)||S.mode===5)gates.push('boss')
 if(chance('lift'))gates.push('lift')
 if(chance('load',2))gates.push('load')
 if(S.mode===5)gates.unshift('captcha','vote')
 chain([...new Set(gates)],()=>compute(s))
}
function compute(s,mini=null){
 busy=true;job={s,mini,deg:S.deg};send('calc',++request,s,S.deg)
}
window.answer=(id,r)=>{
 if(id!==request||!job)return
 const {s,mini,deg}=job;job=null;busy=false
 if(mini){mini.textContent=r.error||r.text;return}
 if(r.error){display('Fel');say(r.error);expr.focus();return}
 const time=(Date.now()-started)/1000
 started=0;lastCalc=true;S.stats.count++
 if(S.mode===5&&s.replaceAll(' ','')==='1+1')S.stats.odds=true
 display(r.text)
 S.history.unshift({s,deg,text:r.text,time});S.history.length=Math.min(120,S.history.length)
 render();save()
 say(S.mode?pick(lines[s.length<=4?'easy':'win']):'Klart på '+time.toFixed(2)+' s.')
 tone(740,.2)
 const end=()=>{
  if(S.mode&&chance('credits',30)){
   $('credits').replaceChildren()
   let roll=el('div','I huvudrollen: '+s.slice(0,22)+'　 ✦　 Regi: Miso　 ✦　 Tack till alla parenteser',$('credits'))
   roll.style.animation='roll 3s linear';later(2950,()=>roll.remove())
  }
  if(r.points)graph(r.points,s)
  else expr.focus()
 }
 chain(chance('print')?['print']:[],end)
}
function graph(points,s){
 let c=modal('Graf • '+s),canvas=el('canvas','',c)
 canvas.width=900;canvas.height=600
 let ctx=canvas.getContext('2d')
 function draw(range){
  ctx.fillStyle='#181725';ctx.fillRect(0,0,900,600)
  ctx.strokeStyle='#37354b';ctx.lineWidth=1
  for(let i=0;i<=20;i++){
   ctx.beginPath();ctx.moveTo(i*45,0);ctx.lineTo(i*45,600);ctx.moveTo(0,i*30);ctx.lineTo(900,i*30);ctx.stroke()
  }
  ctx.strokeStyle='#aea5d3';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(450,0);ctx.lineTo(450,600);ctx.moveTo(0,300);ctx.lineTo(900,300);ctx.stroke()
  ctx.font='22px monospace';ctx.fillStyle='#fff'
  for(let n of [-10,-5,0,5,10])ctx.fillText(n,Math.min(865,454+n*45),328)
  ctx.fillText(range,461,25);ctx.fillText(-range,461,590)
  ctx.strokeStyle='#c9ff80';ctx.lineWidth=4;ctx.beginPath()
  let prev=null
  points.forEach((v,i)=>{
   let y=300-v*300/range
   if(v===null||Math.abs(y)>6000){prev=null;return}
   if(prev===null||Math.abs(prev-y)>550)ctx.moveTo(i*1.125,y)
   else ctx.lineTo(i*1.125,y)
   prev=y
  });ctx.stroke()
 }
 draw(10);let note=el('p','Flytta musen över grafen för att läsa av punkter.',c)
 canvas.onmousemove=e=>{
  let i=Math.round(800*e.offsetX/canvas.clientWidth)
  note.textContent='x = '+((i-400)/40).toFixed(3)+'    y ≈ '+(points[i]?.toPrecision(8)??'—')
 }
 slider(c,'Y-gräns',10,1,200,draw)
}
function render(){
 let c=$('entries');c.replaceChildren()
 for(let id of ['hist','stats'])$(id).classList.toggle('active',tab===id)
 $('clear').hidden=tab!=='hist'
 if(tab==='hist'){
  if(!S.history.length){
   let d=el('div','',c,'empty');el('strong','↶',d);el('span','Här hamnar dina beräkningar.',d)
  }
  S.history.forEach(h=>{
   let b=button('',()=>{if(!busy){expr.value=h.s;angle(h.deg);display(h.text);started=0;lastCalc=false;expr.focus()}},c)
   el('span',h.s,b);el('b',h.text,b);b.title=(h.deg?'DEG':'RAD')+' • '+h.time.toFixed(2)+' s';el('small',b.title,b)
  })
 }else{
  let t=S.stats
  for(let [k,v] of Object.entries({'Beräkningar':t.count,'Senaste tid':(S.history[0]?.time||0).toFixed(2)+' s','Missar':t.misses,'Alarm':t.alarms,'Överlevda händelser':t.survived,'Tid i avbrott':Math.round(t.wasted)+' s','Försök med =':t.attempts,'Tid i appen':Math.floor(t.seconds)+' s','Starter':t.starts,'Blanketter':t.forms,'Potatisar':t.potatoes,'Miso dog':t.deaths})){
   el('b',v,el('div',k,c,'row'))
  }
  for(let [name,yes] of Object.entries({'Mathematical Survivor':t.count>=10,'Employee of the Month':t.forms>=20,'Touch Grass':t.seconds>=1800,'Against All Odds':t.odds,'Stockholm Syndrome':t.starts>=100,'Skill Issue':Math.max(0,...Object.values(t.missed))>=15})){
   el('div',(yes?'🏆 ':'○ ')+name,c,'row')
  }
 }
}
function modal(title,lock=false){
 $('dialog').style.width=''
 $('veil').hidden=false;$('title').textContent=title;$('close').hidden=lock
 $('content').replaceChildren();$('content').scrollTop=0
 $('dialog').scrollTop=0
 $('close').focus()
 return $('content')
}
function hide(){$('veil').hidden=true;$('content').replaceChildren();expr.focus()}
function slider(c,name,value,min,max,fn){
 let row=el('label',name,c,'row'),i=el('input','',row),v=el('span',value,row)
 i.type='range';i.min=min;i.max=max;i.value=value
 i.oninput=()=>{v.textContent=i.value;fn(+i.value)}
}
function settings(){
 let c=modal('Kaoscentralen')
 let select=el('select','',c)
 levels.forEach((l,i)=>el('option',l,select).selected=i+1===S.mode)
 let label=el('label','Slumpfrö',c,'row'),input=el('input','',label)
 input.type='number';input.value=S.seed
 slider(c,'Ljudnivå',S.volume,0,100,v=>{S.volume=v;mix();save()})
 const toggle=button('',()=>{S.hunger=!S.hunger;labelHunger();setMode(S.mode)},c)
 function labelHunger(){toggle.textContent='Mata var 10:e sekund eller stäng appen • '+(S.hunger?'På':'Av')}
 labelHunger()
 button('Använd och starta om kaoset',()=>{S.seed=Number(input.value)>>>0;setMode(select.selectedIndex+1)},c,'primary')
 let custom=el('div','',c)
 select.onchange=()=>custom.hidden=select.selectedIndex!==5
 select.onchange()
 el('p','Chans i procent vid relevant handling eller när händelsen lottas fram. Noll stänger av.',custom)
 slider(custom,'Intervall (s)',S.interval,4,120,v=>S.interval=v)
 for(let [k,v] of Object.entries(events))slider(custom,v,S.weights[k],0,100,n=>S.weights[k]=n)
}
function templates(type){
 let c=modal(type==='matrix'?'Matrisverkstad':'Funktionsbibliotek')
 const items=type==='matrix'?{'Determinant':'det([[1,2],[3,4]])','Invers':'inv([[1,2],[3,4]])','Transponat':'transpose([[1,2],[3,4]])','Produkt':'[[1,2],[3,4]]*[[5],[6]]'}:
 {'Derivata vid x = 2':'diff(x^3,2)','Integral från 0 till π':'integral(sin(x),0,pi)','Polynomekvation':'x^2-5*x+6=0','Graf':'plot(sin(x)*x)','Valfri logaritmbas':'log(81,3)','Rot':'root(-27,3)','Komplexa tal':'(2+3*i)^2','Arcussinus':'asin(0.5)','Arcuscosinus':'acos(0.5)','Arcustangens':'atan(1)','Absolutbelopp':'abs(-8)','Exponentialfunktion':'exp(2)','Tiopotens':'2.4e-5'}
 el('p','Välj ett exempel för att redigera det. Använd * för multiplikation och punkt som decimaltecken.',c)
 for(let [k,v] of Object.entries(items))button(k+'　 '+v,()=>{hide();expr.value=v;edit()},c)
}
function mini(stack=[]){
 const depth=stack.length+1
 const c=modal('Miniräknare / nivå '+depth)
 $('dialog').style.width=Math.max(270,500-depth*30)+'px'
 const i=el('input','',c);i.maxLength=512
 const out=el('p','0',c),grid=el('div','',c,'mini')
 for(let k of '789/456*123-0.=+')button(k,()=>{if(!busy){if(k==='=')compute(i.value,out);else i.value+=k}},grid)
 button('AC',()=>{i.value='';out.textContent='0'},c)
 button('Ännu mindre ↘',()=>{if(!busy){stack.push([i.value,out.textContent]);mini(stack)}},c)
 if(depth>1)button('Upp en nivå',()=>{
  if(!busy){
   const [value,text]=stack.pop()
   const parent=mini(stack)
   parent.i.value=value;parent.out.textContent=text
  }
 },c)
 return {i,out}
}
function extras(){
 let c=modal('MisoOS • Skrivbord')
 button('▣　Rekursiv miniräknare',()=>mini(),c)
 button('⚙　Meningslösa inställningar',()=>{
  let panel=modal('Avancerad meningslöshet')
  for(let key of ['Pappersvikt','Ködisciplin','Vänsterhänt dimma','Byråkratisk friktion','Decimaldoft','Potatisskalets glans','Integritet för talet 4'])slider(panel,key,S.nonsense[key]??50,0,100,v=>{S.nonsense[key]=v;save()})
 },c)
 let b=button('Tryckräknare • '+S.stats.counter,()=>{b.textContent='Tryckräknare • '+(++S.stats.counter);save()},c)
 button('▤　Filhanterare',()=>{
  let d=modal('MisoOS / Hem')
  button('lön.txt',()=>say('0 kr. Sjuan tog allt.'),d)
  button('bevis.txt',()=>el('p','Beviset är trivialt och utelämnas.',d),d)
  button('Papperskorg (1)',()=>el('p','Din arbetsro ligger här.',d),d)
 },c)
 if(S.mode)button('⚡　Provkör en störning',()=>{
  let panel=modal('Välj katastrof')
  for(let k of [...ambience,...barriers,'form','boss','lift','print','seven','queue','load','panic'])
   button(events[k],()=>{hide();if(ambience.includes(k)||k==='panic')ambient(k);else chain([k],()=>{})},panel)
 },c)
}
function wire(id,fn){$(id).onclick=()=>{if(!busy)fn()}}
wire('mode',settings);wire('settings',settings)
wire('sound',()=>{
 const c=modal('Ljud')
 slider(c,'Volym',S.volume,0,100,v=>{
  S.volume=v;mix()
  $('sound').textContent=v?'♫':'♩×';save()
 })
 slider(c,'Bakgrundsmusik',S.music,0,100,v=>{S.music=v;save()})
 if(S.mode)button('Testa siren',siren,c)
 button('Stäng av ljud',()=>{S.volume=0;if(master)master.gain.value=0;$('sound').textContent='♩×';save();hide()},c)
 if(S.mode)button('Testa ljud',()=>tone(500,.35),c)
})
wire('theme',()=>{S.light=!S.light;theme();save()})
wire('rad',()=>angle(false));wire('deg',()=>angle(true))
wire('pat',()=>care(false));$('feed').onclick=()=>{if(S.mode&&S.hunger)feedNow();else if(!busy)care(true)}
wire('more',extras);wire('fx',()=>templates('fx'));wire('matrix',()=>templates('matrix'))
wire('plot',()=>{if(!expr.value.startsWith('plot('))expr.value='plot('+(expr.value||'sin(x)')+')';submit()})
wire('hist',()=>{tab='hist';render()});wire('stats',()=>{tab='stats';render()})
wire('clear',()=>{let c=modal('Rensa hela historiken?');button('Rensa lokalt',()=>{S.history=[];save();render();hide()},c,'primary')})
wire('close',hide);$('esc').onclick=emergency
$('pad').onclick=e=>{
 if(e.target!==$('pad'))return
 let closest,dist=Infinity
 for(const b of $('pad').children){
  const r=b.getBoundingClientRect(),d=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
  if(d<dist){dist=d;closest=b.textContent}
 }
 miss(closest)
}
expr.onbeforeinput=e=>{if(busy)e.preventDefault()}
if(window.webkit?.messageHandlers?.host)send('ready')
else new QWebChannel(qt.webChannelTransport,channel=>{
 window.calcHost=channel.objects.host
 send('ready')
})
