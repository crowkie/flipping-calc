(async()=>{
 const wait=t=>new Promise(r=>setTimeout(r,t))
 const assert=(v,msg)=>{if(!v)throw Error(msg)}
 try{
  assert($('pad').children.length===36,'keys')
  setMode(6);for(let k in S.weights)S.weights[k]=0
  expr.value='x^2=4';submit()
  for(let n=0;n<80&&busy;n++)await wait(60)
  assert($('result').textContent.includes('2'),'solve: '+$('speech').textContent)
  expr.value='plot(sin(x))';submit()
  for(let n=0;n<80&&busy;n++)await wait(60)
  assert($('content').querySelector('canvas'),'graph')
  hide();settings();hide();extras();mini();hide()
  for(let k of [...barriers,'form','boss','seven','print','queue','lift','load']){
   setMode(5);S.volume=0;chain([k],()=>{});emergency()
   assert(busy&&paused&&!timers.size,'escape '+k)
  }
  send('report','OK')
 }catch(e){send('report',e.message+' '+e.stack)}
})()
