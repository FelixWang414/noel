let en=false,person,nameText='',seed=0,audio,playing=false,timer,beat=0
const tr=(zh,english)=>en?english:zh
function label(){
 document.documentElement.lang=en?'en':'zh-CN'
 $('guardian').textContent=tr('守护玩具 · ','Guardian · ')+treasures[host][+en]; $('lang').textContent=tr('EN','中文')
 $('sub').textContent=stage===2?tr(theme[0],theme[1]):stage===1?tr('正在点亮你的圣诞树','Lighting your tree'):tr('圣诞快乐','A tree just for you')
 $('invite').textContent=tr('今晚，有一份礼物在等你','A little gift awaits you tonight')
 $('who').placeholder=tr('输入你的名字','Your name')
 $('go').textContent=tr('点亮圣诞树','Light my tree')
 $('skip').textContent=tr('跳过动画','Skip intro')
 $('hint').textContent=tr('点亮圣诞星 · 点小卡读信 · 找齐 6 个玩具','Tap the star or card · Find 6 toys')
 ;['gift','wish','fire'].forEach((k,i)=>$(k).querySelector('span').textContent=tr(['拆礼物','许愿','烟花秀'][i],['Gift','Wish','Fireworks'][i]))
 $('back').ariaLabel=tr('重新输入','Start again')
 $('music').ariaLabel=tr('钢琴音乐','Piano music')
}
$('lang').onclick=()=>{en=!en;label()}
const normalize=s=>s.normalize('NFKC').trim().toLowerCase()
function choose(s){

 if(!person){
  // Draw the bilingual pairs once, so reopening a card or switching language keeps the same message.
  const pick=items=>items[Math.floor(Math.random()*items.length)]
  const [zh,en]=pick(lines),[starZh,starEn]=pick(starLines),[guardZh,guardEn]=pick(guardLines)
  person={zh,en,starZh,starEn,guardZh,guardEn}
  seed=Math.floor(Math.random()*4294967296)
  return pick(Object.keys(themes))
 }
 seed=person.seed
 let match=(v='')=>[[/活泼|开朗|热情|开心果/,'holly'],[/温柔|浪漫|细腻/,'rose'],[/安静|理性|沉稳/,'frost'],[/好奇|创意|自由|神秘/,'iris'],[/自信|果断|同事|前辈/,'gold'],[/可靠|治愈|老友|同学|朋友/,'aurora']].find(([re])=>re.test(v))?.[1]
 return (person&&Object.prototype.hasOwnProperty.call(themes,person.style)?person.style:null)||match(person?.personality)||match(person?.role)||Object.keys(themes)[seed%6]
}
function begin(){
 found.clear();snowUntil=0;northern=-20;showEnd=-100;sparks=[];targets=[]
 $('hero').classList.add('away')
 let key=choose(nameText)
 plant(seed,key);selectGuide();backdrop();skyMap.needsUpdate=true;stage=1;born=performance.now()/1000;zoom=1;angle=0;velocity=0
 $('entry').hidden=true;$('skip').hidden=false;$('back').hidden=false
 $('tag').querySelector('span').textContent=nameText;label()
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish(true)
}
function finish(quiet=false){
 $('chapter').style.opacity=0;
 $('hero').classList.remove('away');stage=2;angle=0;velocity=0;$('skip').hidden=true;$('tools').hidden=false;$('tag').hidden=false;label();if(quiet!==true)fireworks()
}
$('start').onsubmit=async e=>{
 e.preventDefault();nameText=$('who').value.trim()
 if(!nameText){$('who').value='';$('who').focus();return}
 if($('go').disabled)return
 $('who').blur();if(!audio)music()
 $('go').disabled=$('who').disabled=true
 try{person=await lookup(nameText)}catch(e){person=null}
 $('go').disabled=$('who').disabled=false
 begin()
}
$('skip').onclick=finish
$('back').onclick=()=>{
 $('hero').classList.remove('away');found.clear();snowUntil=0;northern=-20;$('chapter').style.opacity=0;stage=0;orbs.forEach((b,i)=>b.friend.geometry=figurines[hosts[i]].geometry);zoom=1;angle=0;wishAt=-100;showEnd=-100;sparks=[];plant(327,'aurora');backdrop();skyMap.needsUpdate=true
 for(let id of ['tag','skip','back','tools'])$(id).hidden=true
 $('entry').hidden=false;$('who').value='';label()
}
function fireworks(){gala()}
$('fire').onclick=fireworks
const starLines=[
 ['愿这颗圣诞星照亮你脚下的路，也照亮你心里那个小小的愿望。','May this Christmas star light your way and shine on that little wish you hold dear.'],
 ['愿你像树顶的星星一样，安安静静地发着自己的光。','May you shine in your own quiet way, just like the star on top of the tree.'],
 ['愿今晚许下的愿望，在明年的某一天，悄悄变成日常。','May a wish you make tonight quietly become part of your everyday life next year.'],
 ['愿你抬头有星可看，回家有灯可盼。','May there be stars above you and a warm light waiting for you at home.'],
 ['愿你走得再远，也总能找到那颗为你指路的星。','However far you go, may you always find your guiding star.'],
 ['把今晚最亮的星送给你，愿新年多些意想不到的欢喜。','The brightest star tonight is yours. May the new year be full of happy surprises.']
]
const guardLines=[
 ['送你一张圣诞休息券，今天可以心安理得地偷个懒。','Here’s a Christmas pass for a guilt-free lazy day.'],
 ['口袋里藏了一点好运，留给你下次需要的时候。','Here’s a little luck to tuck into your pocket for the next time you need it.'],
 ['愿你每次说“快到了”，都刚好赶上绿灯。','May every light turn green just when you say, “Almost there!”'],
 ['今日份的快乐已送达，拆开就算签收啦！','A little joy has arrived for you. Opening it counts as signing for it!'],
 ['愿你冬天钻进被窝的时候，脚丫子永远是暖的。','May your toes always be warm when you climb into bed this winter.'],
 ['送你一个小小的圣诞魔法，烦恼减半，假期加倍！','A tiny Christmas spell for you. Half the worries, twice the holidays!']
]
const lines=[
 ['愿你在新的一年里，忙时有收获，闲时有趣事，累了能睡个好觉。','May your work be rewarding, your free time full of fun, and your sleep restful in the year ahead.'],
 ['愿你有很多个自然醒的早晨，也有很多个舍不得说晚安的夜晚。','May you have plenty of mornings without alarms and evenings so lovely you hate to say goodnight.'],
 ['愿新的一年，有老朋友的久别重逢，也有新朋友的一见如故。','May the new year bring reunions with old friends and new friends who feel like old ones.'],
 ['愿你想去的地方慢慢变成走过的路，想做的事一件件有了着落。','May the places on your list become paths you’ve walked, and your plans take shape one by one.'],
 ['愿这个冬天有热腾腾的饭菜，有聊不完的天，也有属于自己的清静时光。','Wishing you warm meals, long conversations and quiet moments of your own this winter.'],
 ['愿你平安健康，日子过得舒心，偶尔还有惊喜敲门。','Wishing you good health, peaceful days and the occasional surprise at your door.'],
 ['愿明年的今天，回想起这一年，有很多值得笑着讲给别人听的故事。','May you have plenty of stories to tell with a smile by this time next year.'],
 ['愿你总能遇见愿意陪你绕远路看灯的人。','May someone always take the long way home with you to see the lights.'],
 ['愿那些悄悄努力的日子，在新的一年里开花。','May your quiet work bloom in the year ahead.'],
 ['愿你有说走就走的勇气，也有随时可以回去的家。','May you have the courage to wander and a warm place to come home to.'],
 ['愿你总有时间做喜欢的事，也有朋友听你讲那些小小的快乐。','May you find time for what you love and friends to share the little joys with.'],
 ['愿下一场雪落下时，你正好有热茶，也正好有空看雪。','When the next snow falls, may you have hot tea and time to watch.']
]
function openStar(){
 velocity=0
 $('overlay').hidden=false
 $('send').hidden=$('count').hidden=true
 $('seal').innerHTML='<span class="starSeal" aria-hidden="true">★</span>'
 $('subject').textContent=tr('圣诞星','Christmas Star')
 $('letter').textContent=nameText+tr('，\n',',\n')+(person?.[en?'starEn':'starZh']||person?.starZh||person?.starEn||tr(
  '你像树顶的圣诞星一样耀眼。\n有时候你自己没发现，\n可你一出现，身边就亮了起来。',
  'You shine as brightly as the Christmas star.\nYou might not notice it, but the whole room lights up when you walk in.'))
 document.querySelector('article').scrollTop=0
 $('close').focus({preventScroll:true})
}
function openCard(wish){
 $('seal').textContent='✧';$('count').hidden=true
 $('overlay').hidden=false;$('send').hidden=!wish
 $('subject').textContent=wish?tr('许一个愿望','Make a wish'):tr('写给 '+nameText,'Dear '+nameText)
 $('letter').textContent=wish?tr('写下心愿，让它化作一颗星。\n心愿不会被保存。','Send your wish into the sky.\nIt won’t be stored.'):
 (person?.[en?'en':'zh']||person?.zh||person?.en||tr('为你点亮了这棵「'+theme[0]+'」。','I lit this '+theme[1]+' tree for you.')+'\n'+lines[(seed>>>7)%lines.length][+en])+(person?.completeLetter?'':'\n\n'+tr('圣诞快乐！','Merry Christmas!'))
 $('send').querySelector('input').placeholder=tr('我的愿望…','I wish…')
 $('send').querySelector('button').textContent=tr('放飞','Send')
}
$('wish').onclick=()=>openCard(true)
$('guardian').onclick=()=>visitToy(host);$('gift').onclick=$('tag').onclick=()=>openCard(false)
$('close').onclick=()=>{
 const star=$('seal').querySelector('.starSeal')&&targets.find(p=>p.k==='star')
 leaveToy();$('overlay').hidden=true
 if(star)burst(star.x,star.y)
}
$('overlay').onclick=e=>{if(e.target===$('overlay'))$('close').click()}
document.onkeydown=e=>{if(e.key==='Escape')$('close').click()}
$('send').onsubmit=e=>{
 e.preventDefault();let input=$('send').querySelector('input');if(!input.value.trim()){input.value='';return}
 input.value='';$('close').click();wishAt=performance.now()/1000
 burst(X+sin(8)*L*.18,H*.16,5,1,2.9,2)
}
let fingers=new Map(),distance=0,moved=false
function span(){let [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{
 if(stage===1)return;canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});drag=true;velocity=0;moved=fingers.size>1
 if(moved)distance=span()
}
canvas.onpointermove=e=>{
 let a=fingers.get(e.pointerId);if(!a)return
 let dx=e.clientX-a.x,dy=e.clientY-a.y
 if(!moved&&Math.abs(dx)+Math.abs(dy)<4)return
 moved=true;a.x=e.clientX;a.y=e.clientY
 if(fingers.size>1&&stage===2){let d=span();if(distance)zoom=Math.min(1.65,Math.max(.6,zoom*d/distance));distance=d}
 else {angle+=dx*.011;velocity=Math.max(-3,Math.min(3,dx*.16))}
}
canvas.onpointerup=canvas.onpointercancel=e=>{
 if(stage===2&&!moved&&e.type==='pointerup'&&!tapToy(e.clientX,e.clientY))burst(e.clientX,e.clientY)
 fingers.delete(e.pointerId);drag=!!fingers.size
}
canvas.onwheel=e=>{if(stage!==2)return;zoom=Math.min(1.65,Math.max(.6,zoom-e.deltaY*.001))}
function music(){
 try{
 if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)()
 if(playing){audio.suspend();clearInterval(timer)}
 else{
 audio.resume()
 const tune=[76,79,81,0,79,76,74,72,71,74,79,0,76,74,72,0,69,72,76,79,81,0,79,76,74,71,67,71,72,0,0,0]
 function note(m,v){
 let at=audio.currentTime
 ;[1,2.001,3.004,4.012,5.023].forEach((f,i)=>{
 let osc=audio.createOscillator(),gain=audio.createGain()
 osc.frequency.value=440*2**((m-69)/12)*f
 gain.gain.setValueAtTime(.00001,at);gain.gain.exponentialRampToValueAtTime(v*[1,.31,.13,.048,.025][i],at+.009);gain.gain.exponentialRampToValueAtTime(.00001,at+3.6/(1+i*.62))
 osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(at+3.7)
 })
 }
 function tick(){let i=beat++%32;if(tune[i])note(tune[i],.072);if(i%2===0)note([48,55,52,55,43,50,55,59,41,48,53,57,43,50,48,55][i/2],.054)}
 tick();timer=setInterval(tick,425)
 }
 playing=!playing;$('mute').style.display=playing?'none':'';$('music').setAttribute('aria-pressed',playing)
 }catch{$('music').hidden=true}
}
$('music').onclick=music;label()
if(location.hash==='#preview'){
 const picker=document.createElement('select')
 picker.style.cssText='position:fixed;top:max(7vh,50px);left:50%;transform:translate(-50%,-50%);padding:7px 10px;background:#071228ee;color:#fff0cf;border:1px solid #ebd3a866;border-radius:22px'
 picker.ariaLabel='主题预览'
 for(let k in themes)picker.add(new Option(themes[k][0],k))
  const play=document.createElement("button"),bar=document.createElement("div")
 bar.style.cssText="position:fixed;display:flex;gap:5px;top:7.8%;left:50%;transform:translateX(-50%);white-space:nowrap"
 picker.style.cssText="border:1px solid #fff5;background:#071228dd;color:white;border-radius:20px;padding:3px 9px;font-size:12px"
 play.style.cssText="font-size:12px;height:30px;padding:0 12px"
 play.textContent="▷ 开场"
 bar.append(picker,play);document.body.appendChild(bar)
 play.onclick=()=>{
  demo();if(!audio)music();stage=1;born=performance.now()/1000;$('hero').classList.add('away')
  $('tools').hidden=true;$('tag').hidden=true;$('skip').hidden=false;label()
 }
 function demo(){
  let k=picker.value;$('skip').hidden=true
  person=null;nameText='小满';seed=327;plant(seed,k);selectGuide();backdrop();skyMap.needsUpdate=true
  stage=2;angle=0;velocity=0;zoom=1;found.clear();sparks=[];showEnd=-100;northern=-20;snowUntil=0;wishAt=-100
  $('chapter').style.opacity=0;$('entry').hidden=true;$('tools').hidden=false;$('tag').hidden=false;$('tag').querySelector('span').textContent=nameText
  $('hero').classList.remove('away');label()
 }
 picker.onchange=demo;demo()
}

