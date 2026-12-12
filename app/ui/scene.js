// Integer pixels keep Miso crisp at every window size.
function drawPet(happy=false){
 const c=document.getElementById('scene').getContext('2d')
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 const sky=c.createLinearGradient(0,0,0,100)
 ;['#292048','#564288','#aa76c0','#f7a999'].forEach((v,i)=>sky.addColorStop(i/3,v))
 box(0,0,240,100,sky)
 for(let n=1;n<80;n++){
  let x=n*79%239,y=n*n*31%65
  box(x,y,1,1,'#eee4ff')
  if(n%12===0){box(x-2,y,5,1,'#fff');box(x,y-2,1,5,'#fff')}
 }
 for(let y=-13;y<=13;y++){
  let w=Math.round(Math.sqrt(180-y*y))
  box(191-w,33+y,w*2,1,'#ffdea6')
 }
 for(let j=0;j<3;j++)for(let x=0;x<240;x+=2){
  let y=~~(49+14*j+13*Math.sin(x/22+j*4)+7*Math.cos(x/10+j)+3*Math.sin(x/3))
  box(x,y,2,100,['#765397','#4b387b','#322759'][j])
 }
 for(let i=0;i<24;i++){
  let x=i*11%240,h=5+(i*37%18)
  for(let j=0;j<h;j+=2)box(x-~~(j/5),89-h+j,1+2*~~(j/5),2,'#231d42')
 }
 box(0,88,240,12,'#19152e')
 for(let x=0;x<240;x+=4) box(x,88+(x%3),4,2,'#765197')
 const sprite=[
 '  ##           ##      ',
 '  #p#         #p#      ',
 '  #pp#########pp#      ',
 '  ###############      ',
 ' #################     ',
 ' #################     ',
 ' ###ggg#####ggg###     ',
 ' ###ggg#####ggg###     ',
 ' #################  ## ',
 '  ######ppp######   ## ',
 '   ############    ### ',
 '    ###########   ###  ',
 '    ###########  ###   ',
 '   ###############     ',
 '   ###pp###pp###       ']
 sprite.forEach((row,y)=>[...row].forEach((v,x)=>{
  if(v!=' ')box(92+x*3,44+y*3,3,3,v=='#'||(happy&&y==7)?'#151326':v=='p'?'#d7adff':'#caff75')
 }))
 if(happy){c.fillStyle='#ffafc5';c.font='18px sans-serif';c.fillText('♥',148,48)}
 else{box(148,39,13,13,'#fff0c9');box(148,50,3,5,'#fff0c9');box(153,41,2,6,'#231d42');box(153,48,2,2,'#231d42')}
}
