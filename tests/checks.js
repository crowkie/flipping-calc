function assert(v,msg){if(!v)throw Error(msg)}
boot({mode:0})
assert(S.mode===2,'migrate old mode')
assert($('pad').children.length===36,'key count')
emergency()
assert(paused&&busy&&levels.length===6,'paused')
feedNow();assert(!timers.size&&S.stats.potatoes===0,'F8 while paused')
$('content').children[1].onclick()
assert(!paused&&!busy,'resumed')
setMode(6);for(let k in S.weights)S.weights[k]=0
function press(k){$('pad').children.find(b=>b.textContent===k).onclick()}
press('1');press('+');press('1');press('=')
assert(messages.at(-1)[2]==='1+1','dispatch')
answer(request,{text:'2'})
assert(S.history[0].text==='2'&&!busy,'result')
settings();extras();mini();templates('fx');templates('matrix');graph([0,1,2],'x');hide()
for(let k of [...barriers,'form','boss','lift','print','seven','queue','load']){
 setMode(5);S.volume=0;chain([k],()=>{})
 assert(busy,'gate '+k);emergency()
 assert(busy&&paused&&!timers.size&&S.mode===5,'escape '+k)
}
for(let k of [...ambience,'panic']){setMode(3);ambient(k);emergency()}
setMode(2);let nums=Array.from({length:25},random)
setMode(2);assert(nums.every(v=>v===random()),'seed')
setMode(6);for(let k in S.weights)S.weights[k]=0
assert(disturbances().length===0,'disabled')
chain(['gravity'],()=>{})
for(let b of [...$('pad').children])b.onclick()
assert(!busy,'gravity')
chain(['captcha'],()=>{})
let parts=$('content').children
parts[1].value=parts[0].textContent.match(/\d+/g).reduce((a,b)=>a*b,1)
parts.at(-1).onclick()
assert(!busy,'captcha')
setMode(5);submit();const old=request;emergency();answer(old,{text:'wrong'})
assert($('result').textContent==='2','stale result')
setMode(5);S.volume=0
chain(['sleep'],()=>{})
const sleeper=[...$('pad').children].find(b=>b.textContent.includes('💤'))
for(let i=0;i<3;i++)sleeper.onclick()
assert(!busy,'wakeup')
chain(['boss'],()=>{})
for(let i=0;i<7;i++)$('content').children.at(-1).onclick()
assert(!busy,'boss')
chain(['form'],()=>{})
parts=$('content').children
parts[1].value='Bråk';parts[2].children[0].checked=true;parts.at(-1).onclick()
assert(!busy&&S.stats.forms===1,'division')
setMode(2)
performance.now=()=>11999
hungerTick()
assert(!dead&&warning===1,'last second')
feedNow()
assert(deadline===21999&&S.stats.potatoes>0,'reset hunger')
performance.now=()=>21999
hungerTick()
assert(dead&&S.stats.deaths===1&&busy,'death')
emergency()
assert(!dead&&!timers.size&&$('hunger').hidden,'rescue')
S.hunger=false;setMode(2)
assert($('hunger').hidden,'disable feeding')
let voices=0
globalThis.AudioContext=class {
 constructor(){this.state='running';this.currentTime=0}
 createGain(){return {connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}}}
 createDynamicsCompressor(){return {threshold:{},ratio:{},attack:{},connect(){}}}
 createOscillator(){return {connect(){},frequency:{exponentialRampToValueAtTime(){}},start(){voices++},stop(){}}}
 close(){this.state='closed'}
}
S.volume=25;S.music=40
setMode(2)
assert(voices>0&&master.gain.value===.0165,'music gain')
const oldAudio=audio
emergency()
assert(oldAudio.state==='closed'&&!audio,'audio shutdown')
