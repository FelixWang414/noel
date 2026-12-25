const treasures=[
 ['丝绒礼盒','Velvet gift','送你一张「今天不用赶时间」券。找个舒服的角落，把最喜欢的歌听完吧。','A little pass to slow down today. Find a cozy spot and play your favorite song all the way through.'],
 ['雪人阿团','Snowball','我攒了一整冬天的雪花。伸出手，接住一朵吧！','I saved up a whole winter of snowflakes. Hold out your hand and catch one!'],
 ['焦糖小熊','Toffee Bear','给你一个隔着屏幕的熊抱。今天也辛苦啦。','A big bear hug through the screen. You’ve done enough for today.'],
 ['姜饼小人','Gingerbread','烤箱叮了一声，今天的好运刚刚出炉。第一块留给你！','Ding! A fresh batch of good luck just came out of the oven. The first cookie is yours.'],
 ['红鼻子小鹿','Pip the reindeer','我替你照亮下一小段路。剩下的，等走到那儿再说。','I’ll light the next few steps for you. We can figure out the rest when we get there.'],
 ['星光企鹅','Starry Penguin','我从南极给你带来了一小片星空。抬头看！','I brought you a little piece of the Antarctic sky. Look up!']
]
const found=new Set();let targets=[],snowUntil=0,activeToy=-1
function tapToy(x,y){
 const hit=targets.filter(p=>Math.hypot(x-p.x,y-p.y)<p.r).sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))[0]
 if(!hit)return false
 if(hit.k==='star'){openStar();return true}
 return visitToy(hit.k)
}
function visitToy(k){
 const hit={k};activeToy=hit.k;found.add(hit.k);velocity=0
 const item=treasures[hit.k]
 displayToy(hit.k)
 $('overlay').hidden=false;$('send').hidden=true
 $('subject').textContent=item[+en]
 $('letter').textContent=(stage===2?nameText+tr('，',', '):'')+item[2+Number(en)]
 if(k===host){
  $('subject').textContent=tr('守护玩具 · ','Guardian · ')+item[+en]
  $('letter').textContent=tr('写给 ','Dear ')+nameText+'\n'+guardLetter()
 }
 document.querySelector('article').scrollTop=0
 $('count').textContent=tr('已找到 ','Found ')+found.size+' / 6'+(found.size===6?tr('  ·  点亮极光','  ·  Aurora unlocked'):'')
 $('count').hidden=false
 return true
}
let northern=-20
function leaveToy(){
 if(activeToy===-1)return
 let k=activeToy;activeToy=-1
 if(k===1)snowUntil=performance.now()/1000+6
 if(found.size===6)northern=performance.now()/1000
 burst(X,H*.35)
 if(k===0||k===5)for(let i of [-1,1])burst(X+i*L*.32,H*.48)
}
function aurora(t){
 if(t-northern<7){
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(let i=0;i<85;i++){
   let x=W*i/85,y=H*(.36+.11*sin(i*.07+t)+.045*cos(i*.17+t))
   glow(ctx,x,y,L*.28,i%3?'22ffad':'7567ff',.045*sin(pi*(t-northern)/7))
  }ctx.restore()
 }
 if(t<snowUntil)for(let i=0;i<180;i++){
  ctx.fillStyle='#fff9';ctx.beginPath();ctx.arc((i*73+W+sin(i+t)*25)%W,(i*139+t*(64+i%54))%H,1+i%3,0,TAU);ctx.fill()
 }
}
