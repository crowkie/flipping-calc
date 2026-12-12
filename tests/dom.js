const messages=[],window=globalThis,webkit={messageHandlers:{host:{postMessage:v=>messages.push(JSON.parse(v))}}}
const performance={now:()=>2000},setInterval=()=>0,setTimeout=()=>1,clearTimeout=()=>{}
class Element{
 constructor(){this.style={setProperty(){}};this.children=[];this.value='';this.textContent='';this.classList={toggle(){},add(){},remove(){}}}
 append(n){this.children.push(n)}
 prepend(n){this.children.unshift(n)}
 replaceChildren(){this.children=[]}
 focus(){}
 setRangeText(t){this.value+=t}
 animate(){return {cancel(){}}}
 getContext(){return {fillRect(){},fillText(){},createLinearGradient(){return {addColorStop(){}}},beginPath(){},moveTo(){},lineTo(){},stroke(){}}}
}
const nodes={},document={getElementById:id=>nodes[id]??=new Element(),createElement:()=>new Element(),addEventListener(){},body:new Element(),getAnimations:()=>[]}
window.webkit=webkit
