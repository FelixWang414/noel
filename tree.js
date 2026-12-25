const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),sky=document.createElement('canvas'),g=sky.getContext('2d')
const themes={
 aurora:['极光森林','Aurora','55ffdd','138c92','ffe09a','0e5063'],
 frost:['冰川月光','Moonlight','b4faff','457fff','fefaff','184579'],
 rose:['玫瑰星云','Rosette','ffb4da','ae529f','ffedbd','612753'],
 gold:['鎏金午夜','Midnight','ffdf87','c07a36','fff8d7','583726'],
 holly:['冬青炉火','Holly','5ff6ba','14835f','ff5050','104737'],
 iris:['星河幻紫','Iris','d6acff','765aff','7afcff','392b76']
}
const pi=Math.PI,TAU=pi*2,{sin,cos,pow,random}=Math,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
function rng(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
let W,H,D,L,X,Y,theme,points,cardRadius,angle=0,zoom=1,stage=0,born=0,last=0,sparks=[],snow=[],wishAt=-100,drag=false,velocity=0
function glow(ctx,x,y,r,color,a=1){
 let q=ctx.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#'+color);q.addColorStop(1,'#'+color+'00');ctx.globalAlpha=a;ctx.fillStyle=q;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalAlpha=1
}
function star(x,y,s,k='ffe0a0'){
 glow(ctx,x,y,s*2.4,k,.26);glow(ctx,x,y,s,k,.9)
 ctx.fillStyle='#fff9da';ctx.beginPath()
 for(let i=0;i<16;i++){let a=i*pi/8,v=s*(i%2?.12:i%4?.42:1);ctx.lineTo(x+cos(a)*v,y+sin(a)*v*1.23)}ctx.fill()
}
// Shared world-space GPU trails. Phase, drag, velocity and lifetime are per spark.
const swatches=['ffad39','ff2857','349eff','ae66ff','25ffd1','ffdf89','ff643d']
let finale=-100,showEnd=-100,serial=0
function burst(x,y,palette=serial%6,size=1,delay=0,shape=0){
 sparks.push({u:x/W,v:y/H,k:palette,size,shape,start:performance.now()/1000+delay,id:++serial})
 if(sparks.length>48)sparks.shift()
}
function gala(){
 let now=performance.now()/1000
 if(now<showEnd-1.3){burst(X,H*.21,5,1.1,.54,2);return}
 finale=now;showEnd=now+17.7
 const launch=(d,u,v,p,s,m=0)=>burst(W*u,H*v,p,s,d,m)
 launch(.97,.5,.223,5,1.14,2)
 for(let j=0;j<2;j++){
  let mirror=x=>j?1-x:x
  launch(2.22+.19*j,mirror(.2),.285,1+j,.9,3)
  launch(3.64,mirror(.33),.183,4-j,.86,1)
  launch(4.58,mirror(.11),.38,0,.58)
  launch(6.14+j*.23,mirror(.17),.21,6-j,1.12,2)
  launch(7.64,mirror(.32),.29,2+j,.87,3)
  for(let i=0;i<5;i++)launch(8.31+i*.19,mirror(.06+i*.087),.4-.052*i,(i+j*2)%6,.49+i*.061)
  launch(10.44,mirror(.21),.26,5,1,1)
  launch(11.55,mirror(.31),.202,1+3*j,1,3)
  launch(12.29,mirror(.064),.34,3-j,.74)
  launch(13.22,mirror(.21),.21,0,1.15,2)
  launch(14.46,mirror(.07),.32,5,.83,2)
 }
 launch(5.07,.5,.196,3,1.15,3);launch(9.66,.5,.21,4,1.17,2)
 launch(12.75,.5,.26,6,.88);launch(14.12,.5,.222,5,1.37,2)
}
function skySystem(){
 const COUNT=352,TAIL=22,n=COUNT*TAIL,G=new T.BufferGeometry(),r=rng(1234)
 const pos=new Float32Array(n*3),spec=new Float32Array(n*4)
 for(let j=0;j<COUNT;j++){
  let a=j*2.399963,z=1-2*(j+.5)/COUNT,h=Math.sqrt(1-z*z),v=.78+r()*.27,life=1.27+.91*r(),phase=r()
  for(let k=0;k<TAIL;k++){
   let i=j*TAIL+k
   pos.set([cos(a)*h*v,sin(a)*h*v,z*v],i*3)
   spec.set([k/TAIL,life,phase,a],i*4)
  }
 }
 G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('spec',new T.BufferAttribute(spec,4))
 const vertexShader=`
 attribute vec4 spec;uniform float age,size,px,kind,phase;uniform vec3 hue,origin;
 varying vec3 tint;varying float alpha;
 void main(){
 float lag=spec.x,life=spec.y,r=spec.z,a=spec.w+phase;
 float willow=1.-step(.1,abs(kind-2.)),circle=1.-step(.1,abs(kind-1.)),split=step(2.9,kind);
 float dt=age-lag*(.29+.41*willow+.12*r);
 life+=willow*.86;vec3 v=position;
 v.xy=mat2(cos(phase),sin(phase),-sin(phase),cos(phase))*v.xy;
 if(circle>.5&&r>.25)v=vec3(cos(a),sin(a),.1*sin(a))*(.97+.03*r);
 float s=1.-exp(-2.08*max(dt,0.));
 vec3 p=v*s;
 if(split>.5&&dt>.49)p+=vec3(cos(a*31.),sin(a*31.),sin(a*18.))*(1.-exp(-2.9*(dt-.49)))*.186;
 p.y-=dt*dt*(.132+.05*willow);
 p.x+=.028*dt*dt;
 float twinkle=.78+.22*sin(24.*dt+201.*r);
 alpha=(1.-lag)*smoothstep(0.,.51,life-age)*twinkle;
 tint=mix(hue,vec3(1.,.77,.33),step(.78,r));
 if(willow>.5)tint=mix(hue,vec3(1.,.6,.21),lag);
 float head=1.-step(.01,lag);
 float w=(1.1+head*6.8+1.9*r)*(1.-lag*.76);
 if(age<0.){
  float t=clamp(1.+age/.88-lag*.27-r*.068,0.,1.);
  p=vec3(-origin.x*(1.-t)/size*.69,-(origin.y+2.65)/size*(1.-t)*(1.-.62*t),0.);
  p+=.011*v;alpha=.76*(1.-lag);tint=vec3(1.,.58,.21);w=3.4+head*4.;
  if(r>.065)alpha=0.;
 }else if(dt<0.)alpha=0.;
 if(alpha<.012){alpha=0.;}
 gl_Position=projectionMatrix*viewMatrix*vec4(origin+p*size,1.);
 gl_PointSize=max(1.,px*w);
 }`
 const fragmentShader=`
 varying vec3 tint;varying float alpha;
 void main(){
 if(alpha<.01)discard;float d=length(gl_PointCoord-.5)*2.;
 float intensity=exp(-d*d*5.5)+1.1*exp(-d*d*52.);
 gl_FragColor=vec4(tint+vec3(.49)*exp(-65.*d*d),intensity*alpha);
 }`
 const rails=new T.BufferGeometry(),indices=[]
 rails.setAttribute('position',G.attributes.position);rails.setAttribute('spec',G.attributes.spec)
 for(let i=0;i<n;i++)if((i+1)%TAIL)indices.push(i,i+1)
 rails.setIndex(indices)
 const shells=[],lights=[]
 for(let j=0;j<3;j++){let l=new T.PointLight(0xffbc65,0,30,2);world.add(l);lights.push(l)}
 function create(){
  let m=new T.ShaderMaterial({uniforms:{age:{value:0},kind:{value:0},px:{value:1},size:{value:1},phase:{value:0},origin:{value:V()},hue:{value:C(0)}},vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  let pts=new T.Points(G,m);pts.frustumCulled=false;pts.renderOrder=4
  world.add(pts)
  const lm=new T.ShaderMaterial({uniforms:m.uniforms,vertexShader,fragmentShader:'varying vec3 tint;varying float alpha;void main(){gl_FragColor=vec4(tint,.62*alpha);}',transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  let trail=new T.LineSegments(rails,lm);trail.frustumCulled=false;trail.renderOrder=3;pts.add(trail)
  let glow=sprite3(world,1,0xffcc88,0,0,0);glow.renderOrder=3
  return {pts,glow}
 }
 return function tick(t){
  let count=0,flashes=[]
  sparks=sparks.filter(s=>t-s.start<3.21)
  for(let s of sparks){
   const age=t-s.start
   if(age<-.88||age>(s.shape===2?3.18:2.23))continue
   if(!shells[count])shells.push(create())
   let {pts,glow}=shells[count++],u=pts.material.uniforms
   pts.visible=true
   const ray=V(s.u*2-1,1-2*s.v,.5).unproject(camera).sub(camera.position).normalize()
   let origin=u.origin.value.copy(camera.position).addScaledVector(ray,(-3.6-camera.position.z)/ray.z)
   let scale=(camera.position.z+3.6)*.708*Math.min(.231,W/H*.398)*s.size
   u.age.value=age;u.kind.value=s.shape;u.phase.value=s.id*2.43;u.size.value=scale
   u.px.value=D*Math.max(.87,Math.min(1.56,W/470));u.hue.value.set('#'+swatches[s.k]).convertLinearToSRGB()
   glow.visible=age>=0;glow.position.copy(origin);glow.scale.setScalar(scale*(1.65+age*.92))
   glow.material.color.set('#'+swatches[s.k]);glow.material.opacity=.82*Math.exp(-age*4.4)+.14*Math.max(0,1-age)
   if(age>=0)flashes.push({origin,k:s.k,intensity:s.size*(161*Math.exp(-age*5.5)+29*Math.exp(-age*1.48))})
  }
  for(let i=count;i<shells.length;i++){shells[i].pts.visible=false;shells[i].glow.visible=false}
  flashes.sort((a,b)=>b.intensity-a.intensity)
  lights.forEach((l,i)=>{let b=flashes[i];l.intensity=b?b.intensity:0;if(b){l.position.copy(b.origin);l.position.z=1.8;l.color.set('#'+swatches[b.k])}})
 }
}
function effects(dt,t){
 let w=(t-wishAt)/3
 if(w>=0&&w<1)for(let i=0;i<20;i++){let v=w-i*.006;star(X+sin(v*8)*L*.18,H*(.8-v*.7),L*.034*(1-i/20))}
 if(stage!==1)$('hero').classList.toggle('away',stage===2&&t<showEnd)
}

const T=THREE,V=(...p)=>new T.Vector3(...p),C=x=>new T.Color(x)
function pack(parts,mat){
 let pos=[],norm=[],col=[],index=[]
 for(let [geo,tint,matrix] of parts){
  let i0=pos.length/3,nm=new T.Matrix3().getNormalMatrix(matrix),v=V()
  for(let i=0;i<geo.attributes.position.count;i++){
   v.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(matrix);pos.push(v.x,v.y,v.z)
   v.fromBufferAttribute(geo.attributes.normal,i).applyNormalMatrix(nm);norm.push(v.x,v.y,v.z);col.push(tint.r,tint.g,tint.b)
  }
  if(geo.index)for(let i of geo.index.array)index.push(i+i0)
  else for(let i=i0;i<pos.length/3;i++)index.push(i)
 }
 let geo=new T.BufferGeometry()
 for(let [k,a] of Object.entries({position:pos,normal:norm,color:col}))geo.setAttribute(k,new T.Float32BufferAttribute(a,3))
 geo.setIndex(index);return new T.Mesh(geo,mat)
}
function surface(opts){return new T.MeshStandardMaterial({vertexColors:true,...opts})}
function assembly(){
 let parts=[]
 function add(geo,t,x,y,z,w=1,h=1,d=1,rot=0,tilt=0){
 let o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(tilt,0,rot);o.updateMatrix()
 parts.push([geo,C(t),o.matrix])
 }
 return {parts,add}
}
const sphere=new T.SphereGeometry(1,24,16),cube=new T.BoxGeometry(),wire=(pts,r)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),Math.max(16,pts.length*4),r,8,false)
function loadModel(k){
 const geo=new T.BufferGeometry()
 function unpack(i,kind){const s=atob(ornaments[k][i]),data=new Uint8Array(s.length);for(let j=0;j<s.length;j++)data[j]=s.charCodeAt(j);return new kind(data.buffer)}
 const pos=Float32Array.from(unpack(0,Int16Array),n=>n/32000),rgb=Float32Array.from(unpack(2,Uint8Array),n=>Math.pow(n/255,2.2))
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 geo.setAttribute('normal',new T.BufferAttribute(unpack(1,Int8Array),3,true))
 geo.setAttribute('color',new T.BufferAttribute(rgb,3))
 geo.setAttribute('region',new T.BufferAttribute(unpack(3,Uint8Array),1))
 geo.setIndex(new T.BufferAttribute(unpack(4,Uint16Array),1))
 let m=new T.Mesh(geo,tailored);m.makePile=()=>pile(geo,k)
 return m
}
function textile(){
 let mat=surface({roughness:.6,envMapIntensity:1.24,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
 s.vertexShader='attribute float region;varying float id;varying vec3 pLocal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nid=region;pLocal=position;')
 s.fragmentShader=`varying float id;varying vec3 pLocal;
 float hash31(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
 float isMat(float i){return 1.-step(.48,abs(id-i));}
 `+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float gold=isMat(3.), lacquer=isMat(4.),cloth=isMat(2.),biscuit=isMat(5.),icing=isMat(6.),plush=isMat(1.)+isMat(7.);
 vec3 p=pLocal;
 float granule=hash31(floor(p*180.));
 float pore=hash31(floor(p*77.));
 float fine=hash31(floor(p*480.));
 float thread=sin(p.y*432.+3.8*abs(sin(atan(p.x,p.z+.00001)*91.)));
 diffuseColor.rgb*=1.+(fine-.5)*(.21*cloth+.32*plush)+.16*thread*cloth+biscuit*((granule-.5)*.49-.34*step(.85,pore));
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=.8-.59*gold-.67*lacquer-.37*icing+.05*(fine-.5);
 `).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
 metalnessFactor=.83*gold;
 `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 normal=normalize(normal+(granule-.5)*vec3(.21,.32,.02)*biscuit+vec3(.11*thread,.08*sin(p.x*232.),0.)*cloth);
 `).replace('#include <opaque_fragment>',`
 outgoingLight+=sqrt(diffuseColor.rgb)*(.28*cloth+.49*plush)*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
 #include <opaque_fragment>
 `)
 }
 return mat
}
function pile(g,k){
 const r=rng(579+k),p=[],co=[],ns=[],{position:P,color:K,normal:N,region:M}=g.attributes,I=g.index.array
 let a=V(),b=V(),c=V(),n=V(),o=V(),t=V(),bi=V(),tmp=V()
 for(let j=0;j<I.length;j+=3){
  let i=I[j],ii=I[j+1],iii=I[j+2],region=M.getX(i);if(region!==1&&region!==2)continue
  a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,ii).sub(a);c.fromBufferAttribute(P,iii).sub(a)
  let count=Math.floor(tmp.crossVectors(b,c).length()*(region===1?12100:5300)+r())
  for(let q=0;q<count;q++){
   let u=r(),v=r();if(u+v>1){u=1-u;v=1-v}
   o.copy(a).addScaledVector(b,u).addScaledVector(c,v)
   n.fromBufferAttribute(N,i).multiplyScalar(1-u-v).addScaledVector(tmp.fromBufferAttribute(N,ii),u).addScaledVector(tmp.fromBufferAttribute(N,iii),v).normalize()
   let f=(region===2?.004:k===1?.008:.013)*(.64+.8*r()),tone=.77+.33*r()
   t.set(r()-.5,-.65+r()*.53,r()-.5)
   bi.crossVectors(n,t).normalize().multiplyScalar(.0021)
   for(let side of [-1,1,0]){
    tmp.copy(o)
    if(side)tmp.addScaledVector(bi,side)
    else tmp.addScaledVector(n,f).addScaledVector(t,f)
    p.push(tmp.x,tmp.y,tmp.z);ns.push(n.x,n.y,n.z)
    let m=tone*(side?.86:1.3)
    co.push(K.getX(i)*m,K.getY(i)*m,K.getZ(i)*m)
   }
  }
 }
 let shape=new T.BufferGeometry()
 for(let [name,data] of Object.entries({position:p,normal:ns,color:co}))shape.setAttribute(name,new T.Float32BufferAttribute(data,3))
 let mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')}
 return new T.Mesh(shape,mat)
}
const tailored=textile(),figurines=treasures.map((_,i)=>loadModel(i))
let preview,showcase,portrait,model,spin=0,grab=0,tilt=0,grabY=0,still=0
function displayToy(k){
 if(!preview){
 preview=new T.WebGLRenderer({alpha:true,antialias:true});preview.setSize(768,768,false)
 showcase=new T.Scene();portrait=new T.PerspectiveCamera(29,1,.01,10)
 illuminate(showcase);showcase.environment=world.environment
 showcase.children[0].intensity=.85;showcase.children[1].intensity=1.72;showcase.children[2].intensity=4.6;showcase.children[3].intensity=.31
 let el=preview.domElement
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);grab=e.clientX;grabY=e.clientY}
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId)){spin+=(e.clientX-grab)*.018;tilt=Math.min(.92,Math.max(-.92,tilt+(e.clientY-grabY)*.012));grab=e.clientX;grabY=e.clientY;still=performance.now()/1000}}
 }
 if(model)showcase.remove(model)
 let fig=figurines[k];model=fig.clone()
 if(k!==3&&k!==0){if(!fig.pile)fig.pile=fig.makePile();model.add(fig.pile)}
 spin=k===0?-.55:-.19;tilt=0;still=0;showcase.add(model)
 portrait.position.set(0,k===0?.69:.135,k===1||k===5?3.14:2.94);portrait.lookAt(0,k===1||k===5?.088:.036,0)
 $('seal').replaceChildren(preview.domElement)
}
function inspect(t){
 model.rotation.order='YXZ';model.rotation.y=spin+.28*sin(t*.88)*ease((t-still-1.2)/.8);model.rotation.x=tilt;model.rotation.z=.023*sin(t*1.67)
 preview.render(showcase,portrait)
}

const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
const world=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.05,90),tree=new T.Group(),skyMap=new T.CanvasTexture(sky)
skyMap.colorSpace=T.SRGBColorSpace;world.background=skyMap;world.add(tree)
const fx=$('fx'),ctx=fx.getContext('2d')
function illuminate(scene){
 scene.add(new T.HemisphereLight(0xf4faff,0x95839f,1.42))
 for(let [color,p,intensity] of [[0xffecd2,[-4,6,5],2.26],[0xa2dfff,[3,4,-4],3.34],[0xffddac,[4,0,4],.71]]){
 let l=new T.DirectionalLight(color,intensity);l.position.set(...p);scene.add(l)
 }}
illuminate(world)
function environment(){
 let a=document.createElement('canvas');a.width=1024;a.height=512;let b=a.getContext('2d')
 b.fillStyle='#182435';b.fillRect(0,0,1024,512)
 for(let [x,y,w,h,color] of [[0,0,1024,168,'#aaccff'],[0,390,1024,122,'#70819b'],[170,65,160,133,'white'],[650,75,55,231,'white'],[760,89,74,186,'#fff7d1'],[35,173,18,151,'#ffc571']]){
 b.fillStyle=color;b.fillRect(x,y,w,h)}
 let m=new T.CanvasTexture(a);m.mapping=T.EquirectangularReflectionMapping;m.colorSpace=T.SRGBColorSpace;world.environment=m
}
environment()
function radial(){
 let a=document.createElement('canvas');a.width=a.height=128;let b=a.getContext('2d'),q=b.createRadialGradient(64,64,0,64,64,64)
 for(let [v,k] of [[0,1],[.08,1],[.16,.59],[.33,.2],[.66,.042],[1,0]])q.addColorStop(v,'rgba(255,255,255,'+k+')')
 b.fillStyle=q;b.fillRect(0,0,128,128);return new T.CanvasTexture(a)
}
const haze=radial()
function sprite3(parent,size,color,x,y,z){
 let m=new T.Sprite(new T.SpriteMaterial({map:haze,color,blending:T.AdditiveBlending,depthWrite:false}))
 m.position.set(x,y,z);m.scale.setScalar(size);parent.add(m);return m
}
const updateSky=skySystem()
// Each world owns its skyline, horizon, illuminated objects and ground.
const realms={
 aurora:['010d1b','07364c','31ad94','093243','71ffe4','b0fbd2','0a454a'],
 frost:['040f31','164d99','93d4ff','33668d','d7ffff','a4deff','0c356c'],
 rose:['240e35','85275c','ffa495','642a54','ffc0c8','ffe8c7','922648'],
 gold:['050613','201425','eaa053','241b21','ffd085','ffba5a','75461e'],
 holly:['0e1028','41263d','f09654','413345','ffc269','ffb24f','8a3631'],
 iris:['060319','331967','9e55d3','20153d','c3afff','80ecff','4d217f']
}
let realm='aurora'
function backdrop(){
 const [high,mid,low]=realms[realm],r=rng(992),m=Math.min(W,H*.74)
 sky.width=W*D;sky.height=H*D;g.scale(D,D)
 let q=g.createLinearGradient(0,0,0,H*.8)
 for(let [p,k] of [[0,high],[.29,high],[.64,mid],[.84,low],[1,mid]])q.addColorStop(p,'#'+k)
 g.fillStyle=q;g.fillRect(0,0,W,H)
 function dot(x,y,s,c){g.fillStyle=c;g.beginPath();g.arc(x,y,s,0,TAU);g.fill()}
 function moon(x,y,s,color){
 glow(g,x,y,s*3.7,color,.25);glow(g,x,y,s*1.6,color,.52)
 let b=g.createRadialGradient(x-s*.4,y-s*.4,0,x,y,s);b.addColorStop(0,'#fffdf1');b.addColorStop(1,'#'+color)
 dot(x,y,s,b)
 g.save();g.clip()
 for(let i=0;i<130;i++)dot(x+(r()-.5)*s*2,y+(r()-.5)*s*2,s*r()*.15,'#505d940c')
 g.restore()
 }
 g.globalCompositeOperation='lighter'
 for(let i=0;i<Math.min(4400,W*H/260);i++){
  let x=r()*W,y=r()*H*.72,s=r()**9
  dot(x,y,.23+s*1.08,'rgba(210,225,255,'+(.12+r()*.67)+')')
  if(s>.87){glow(g,x,y,6,'8bcfff',.42);g.fillStyle='#ccedff77';g.fillRect(x-3,y,7,.48);g.fillRect(x,y-4,.5,9)}
 }
 if(realm==='aurora'){
  for(let j=0;j<3;j++)for(let x=-.35*H;x<W+.28*H;x+=1.45){
   let u=x/m+j*.35,y=H*(.44+j*.075+.082*sin(u*5)+.03*cos(14*u)+.034*sin(9*u)),h=H*(.27+.105*sin(u*7))
   let b=g.createLinearGradient(0,y,0,y-h),col=['45ffab','37cddd','9f72ff'][j]
   for(let [k,a] of [[0,'00'],[.12,'e9'],[.29,'85'],[1,'00']])b.addColorStop(k,'#'+col+a)
   g.strokeStyle=b;g.lineWidth=1.65;g.globalAlpha=(.27+.14*r()+.07*sin(u*117))*(1-.21*j)
   g.beginPath();g.moveTo(x,y);g.lineTo(x+H*.105,y-h);g.stroke()
  }
  g.globalAlpha=1
 }
 if(realm==='iris'||realm==='rose'){
  for(let i=0;i<360;i++){
   let x=r()*W,y=H*(.62-.38*x/W+.06*sin(11*x/W)+(r()-.5)*.24)
   glow(g,x,y,m*(.02+r()*.22),realm==='iris'?(i%3?'6e56ec':'f349b8'):'ff7888',.026)
  }
 }
 g.globalCompositeOperation='source-over'
 if(realm==='frost')moon(X-.295*m,H*.32,.112*m,'b6e7ff')
 if(realm==='rose')moon(X+.22*m,H*.274,.064*m,'ffca94')
 if(realm==='holly')moon(X+.29*m,H*.31,.045*m,'ffe2a9')
 if(realm==='iris'){
  g.save();g.translate(X+.26*m,H*.345);g.rotate(-.38);g.scale(m,m)
  function rings(start,end){for(let j=0;j<75;j++){
   let a=.173+r()*.105;g.strokeStyle=j%3?'#ffceef55':'#a2deff70';g.lineWidth=.0015
   g.beginPath();g.ellipse(0,0,a,a*.22,0,start,end);g.stroke()
  }}
  glow(g,0,0,.28,'d496ff',.37);rings(pi,TAU)
  let b=g.createRadialGradient(-.09,-.107,.002,0,0,.15)
  ;['#fff9e6','#ffb4d8','#a46ade','#432283','#160e43'].forEach((k,i)=>b.addColorStop([0,.18,.46,.72,1][i],k))
  dot(0,0,.137,b);g.strokeStyle='#efcaff';g.lineWidth=.001;g.stroke();rings(0,pi);g.restore()
  moon(X-.339*m,H*.424,.024*m,'a1daff')
 }
 if(realm==='gold'){
  for(let j=0;j<8;j++){
   g.strokeStyle=j%2?'#ffbc5539':'#ffdc9170';g.lineWidth=j%2?1.3:.65
   g.beginPath();g.arc(X,H*.511,m*(.323+j*.019),0,TAU);g.stroke()
  }
  for(let i=0;i<120;i++){
   g.save();g.translate(X,H*.511);g.rotate(i*pi/60);g.fillStyle='#ffcd8c99';g.fillRect(0,-.438*m,i%5?1:2,m*(i%5?.012:.034));g.restore()
  }
 }
 for(let j=0;j<3;j++)for(let x=0;x<W;x+=2){
  let u=x/m,h=H*(.49+.06*j+.034*sin(8*u+j*3)+.028*sin(19*u+j)+r()*.012)
  if(['holly','rose','frost','aurora'].includes(realm)){
   g.fillStyle='#'+[mid,high,high][j]+['72','95','b5'][j];g.fillRect(x,h,2,H-h)
  }
 }
 snow=Array.from({length:Math.min(490,W*H/1460)},()=>[r()*W,r()*H,.2+r()**4*1.85,r()*7])
}
const stageSet=new T.Group(),fixedLand=new T.Group()
world.add(stageSet,fixedLand)
let lake,shadeMesh,mountains,conifers,lanterns
function setRealm(key){
 realm=key
 const [,mid,,floor,accent,lamp,fog]=realms[key]
 document.documentElement.style.setProperty('--gold','#'+accent)
 lake.material.color.set('#'+floor);world.fog.color.set('#'+fog)
 world.fog.density=key==='iris'?.006:key==='gold'?.028:.018
 lake.visible=key!=='iris'
 mountains.visible=key==='aurora'||key==='frost'
 mountains.scale.y=key==='aurora'?.71:.84
 mountains.position.y=-.74
 mountains.material.color.set(key==='frost'?0x2a578d:0x102f46)
 conifers.visible=key==='aurora'
 world.children.filter(o=>o.isDirectionalLight)[1].color.set('#'+accent)
 for(let o of stageSet.children){o.geometry.dispose();o.material.dispose()}
 stageSet.clear()
 let r=rng(614),{parts,add}=assembly(),lights=assembly(),ico=new T.IcosahedronGeometry(1,0),block=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,4),disc=new T.CylinderGeometry(1,1,1,72)
 const box=(...args)=>add(block,...args),lit=(...args)=>lights.add(block,...args)
 function hut(x,y,z,w,tower){
  let h=tower?w*1.78:w*(.68+.35*r())
  box(r()>.52?0x641f22:0x733820,x,y+h*.5,z,w,h,w)
  let rise=tower?w*.91:w*.62
  add(cone,tower?0x194234:0x721929,x,y+h+rise*.5,z,w*.86,rise,w*.86,0,0)
  add(cone,0xa2a9c3,x,y+h+rise*.54+.048,z,w*.87,rise,w*.87)
  if(tower){
   lights.add(new T.CircleGeometry(w*.173,32),0xffdea2,x,y+h-.26*w,z+w*.518)
   box(0x1c121c,x,y+h-.21*w,z+w*.551,.023,w*.115,.025)
   box(0x1c121c,x+.045*w,y+h-.26*w,z+w*.551,.1*w,.019,.025)
   lit(0xffc254,x,y+h+rise+.18,z,.024,.37,.024)
   lit(0xffc254,x,y+h+rise+.26,z,.18,.025,.024)
  }
  if(!tower)box(0x51272a,x+w*.27,y+h*1.17,z,w*.12,w*.53,w*.14)
  for(let i of [-1,1])for(let j=0;j<(tower?2:1);j++){
   let xx=x+i*w*.234,yy=y+w*.41+j*w*.48
   lit(0xffbe51,xx,yy,z+w*.508,w*.2,w*.28,.024)
   box(0x5b2219,xx,yy,z+w*.527,w*.016,w*.28,.03)
   box(0x5b2219,xx,yy,z+w*.527,w*.2,w*.02,.03)
  }
  for(let i=0;i<12;i++)lights.add(ico,i%3?0xffcc6c:0xff5729,x+w*(i/10-.55),y+h,z+w*.535,.03,.036,.03)
 }
 for(let side of [-1,1]){
  if(key==='frost'){
   for(let j=0;j<52;j++){
    let h=.34+r()**2*3.9,x=side*(2.52+r()*8),z=-1-r()*10,w=.08+r()*.44
    let spire=new T.CylinderGeometry(w*.84,w,h,5)
    let a=-(.03+r()*.46)*side
    add(spire,[0x5dacf3,0x2495c5,0x97dcff][j%3],x,-2.95+h*.43,z,1,1,1,a)
    add(new T.ConeGeometry(w*.84,w*1.49,5),0x82cbf5,x-sin(a)*(h*.5+w*.74),-2.95+h*.43+cos(a)*(h*.5+w*.74),z,1,1,1,a)
   }
  }
  if(key==='holly'){
   for(let j=0;j<17;j++)hut(side*(2.6+j%6*1.83),-2.94+Math.floor(j/6)*.48,-3.6-Math.floor(j/6)*3,1.43,j===(side===1?10:6))
   for(let j=0;j<5;j++){
    let x=side*(2.37+j*.57),z=.35-j*1.47
    box(0x24121a,x,-2.22,z,.069,1.51,.069)
    lit(0xffac3b,x,-1.34,z,.19,.345,.19)
    add(cone,0x3a2022,x,-1.065,z,.237,.225,.237)
    for(let a of [-1,1])box(0x2e1321,x+a*.095,-1.34,z+.1,.022,.37,.02)
   }
  }
  if(key==='rose'){
   for(let j=0;j<3;j++){
    const ox=side*(3.72+j*1.83),oz=-2-j*3.2
    for(let b=0;b<13;b++){
     let x=ox+(r()-.59)*3.4,y=.04+r()*2.8,z=oz+r()
     let path=[[ox,-3,oz],[ox+.31*side,-1.36,oz],[ox-.11*side,-.64,oz],[(ox+x)*.5,y*.44,z],[x,y,z]]
     add(wire(path,.022+r()*.035),0x48122e,0,0,0)
     for(let q=0;q<103;q++){
      let v=r()*.087+.03
      add(ico,[0xf796bc,0xba365f,0xf192b4,0xa13a67][q%4],x+(r()-.5)*1.43,y+(r()-.5)*.68,z+r(),v,v*.8,v)
     }
    }
   }
  }
  if(key==='gold'){
   for(let j=0;j<56;j++){
    let x=side*(1.46+r()*11),z=-5-r()*10,h=1.17+r()*4.7,w=.51+r()*.94
    box(0x110f18,x,h*.5-3,z,w,h,w)
    box(0x493225,x,h-3,z,w*.71,.5,w*.72)
    lit(0xffda8a,x,h-2.73,z,w*.72,.028,w*.73)
    lit(0xffb84d,x,h-2.53,z,.022,.56,.022)
    for(let m=-2;m<=2;m++)for(let y=.3;y<h-.2;y+=.275)if(r()>.43)lit(0xea9632,x+w*m*.155,y-3,z+w*.51,.047,.136,.04)
   }
  }
 }
 if(key==='iris'||key==='gold'){
  add(disc,key==='gold'?0x1e1716:0x2e1454,0,-3.09,0,2.45,.37,2.45)
  for(let i=0;i<4;i++)lights.add(new T.TorusGeometry(2.17+i*.188,.013,6,120),'#'+accent,0,-2.9-i*.086,0,1,1,1,0,pi/2)
 }
 if(key==='gold'){
  for(let i=0;i<6;i++)lights.add(new T.TorusGeometry(3.66+i*.23,.012,6,144),i%2?0xaf7332:0xffce75,0,-.98,-4.1)
 }
 if(key==='iris')for(let i=0;i<144;i++){
  let v=.024+r()**4*.224
  add(ico,i%2?0x764fae:0x4d4497,(r()-.5)*20,-3.6-r()*2.7,-r()*16,v,v*1.72,v)
 }
 if(parts.length)stageSet.add(pack(parts,surface({roughness:key==='frost'?.23:.72,metalness:key==='gold'?.48:.09})))
 if(lights.parts.length)stageSet.add(pack(lights.parts,new T.MeshBasicMaterial({vertexColors:true})))
}


function landscape(){
 let r=rng(45),{add,parts}=assembly(),cone=new T.ConeGeometry(1,1,9),ice=new T.IcosahedronGeometry(1,1)
 let terrain=new T.PlaneGeometry(60,26,190,95),pos=terrain.attributes.position
 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i),z=pos.getY(i)-16
  let v=sin(x*.61+z*.27)*1.78+cos(z*.49-x*.42)*1.62+sin(x*1.92+z*.64)*.48+cos(3*x-z)*.21+r()*.36
  let h=-3+ease((-z-6)/11)*(3.08+Math.abs(x)*.17+v)
  pos.setXYZ(i,x,h,z)
 }
 terrain.computeVertexNormals()
 fixedLand.add(mountains=new T.Mesh(terrain,new T.MeshStandardMaterial({color:0x0c1d36,flatShading:true,side:T.DoubleSide})))
 let branch=new T.ConeGeometry(1,1,5)
 for(let j=0;j<112;j++){
  let x=(r()-.5)*28,z=-3-r()*10,h=.65+r()*3.21
  for(let i=0;i<9;i++){
   let w=h*(.172-i*.014),y=-2.9+h*(.203+i*.092)
   add(cone,0x0e2939,x,y,z,w,h*.26,w)
   for(let m=0;m<5;m++){
    let a=i*1.7+m*TAU/5,t=w*(.59+r()*.4)
    add(branch,r()<.49?0x345169:0x365674,x+t*sin(a),y+r()*.09,z+t*cos(a),w*.52,h*.113,w*.49,.74*sin(a),-.74*cos(a))
   }
  }
 }
 for(let j=0;j<70;j++){
 let a=TAU*r(),d=2.6+r()*7
 add(ice,0x243e59,d*sin(a),-3.08,-Math.abs(d*cos(a)),1.7,.35+r()*.44,1.34)
 }
 fixedLand.add(conifers=pack(parts,new T.MeshLambertMaterial({vertexColors:true})))
 let ground=new T.Mesh(new T.CircleGeometry(36,96),new T.MeshStandardMaterial({color:0x1e3756,roughness:.31}))
 ground.material.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 lake;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlake=position;')
 s.fragmentShader='varying vec3 lake;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`
 #include <normal_fragment_maps>
 float wave=sin(lake.y*65.+sin(lake.x*8.)+2.*sin(lake.y*22.))*sin(lake.y*128.+lake.x*3.);
 normal=normalize(normal+vec3(.015*sin(lake.x*41.+lake.y*19.),.025*wave,.065*wave));`).replace('#include <opaque_fragment>',`
 float band=pow(abs(wave),4.)*smoothstep(0.,6.,-lake.y);
 outgoingLight+=band*exp(-.37*lake.x*lake.x)*vec3(.37,.22,.09);
 #include <opaque_fragment>`)
 }
 ground.rotation.x=-pi/2;ground.position.y=-2.92;lake=ground;world.add(ground)
 let shadow=new T.Mesh(new T.PlaneGeometry(11,9),new T.MeshBasicMaterial({map:haze,color:0x0c2030,transparent:true,depthWrite:false}))
 shadow.rotation.x=-pi/2;shadow.position.y=-2.91;shadeMesh=shadow;world.add(shadow)
 world.fog=new T.FogExp2(0x12213b,.016)
}
landscape()
function foliage(){
 const p=[],co=[],r=rng(231),green=C(0x145644),mint=C(0x489783),frost=C(0xddecff)
 function blade(base,tip,side,col){
 let a=base.clone().sub(side),b=base.clone().add(side)
 p.push(a.x,a.y,a.z,b.x,b.y,b.z,tip.x,tip.y,tip.z)
 for(let v of [.45,.59,1.22])co.push(col.r*v,col.g*v,col.b*v)
 }
 for(let row=0;row<16;row++){
  let u=(row+1)/16,count=10+Math.floor(15*u)
  for(let j=0;j<count;j++){
   let a=(j+r()*.43)*TAU/count+row*2.38,len=(.09+1.84*u**.9)*(.84+r()*.19),y=2.61-u*5.01+r()*.13
   let h=V(sin(a),0,cos(a)),side=V(cos(a),0,-sin(a))
   for(let k=0;k<14;k++){
    let v=k/14,base=h.clone().multiplyScalar(v*len);base.y=y+.36*(1-v)**2+.08*v
    let dir=h.clone().multiplyScalar(len*(1-v)*.46+.089).addScaledVector(side,(k%2?1:-1)*(.065+len*.19*(1-v)))
    dir.y=.036+r()*.14-.22*(1-v)
    let cold=r()<.135,shade=green.clone().lerp(mint,r()*.7).multiplyScalar(.27+v*.85)
    blade(base,base.clone().add(dir),side.clone().multiplyScalar(.09),shade)
    for(let b=0;b<39;b++){
     let l=b/39,o=base.clone().addScaledVector(dir,l),s=b%2?1:-1
     let tip=o.clone().addScaledVector(dir,.21).addScaledVector(side,s*(.035+r()*.095)*(1-l*.52)).addScaledVector(h,.044)
     tip.y+=r()*.129-.042
     let col=cold&&b%4===1?frost:shade.clone().multiplyScalar(.42+r()*.95)
     blade(o,tip,V(.016*sin(a+b),.014*cos(b),.016*cos(a+b)),col)
    }
   }
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(p,3));geom.setAttribute('color',new T.Float32BufferAttribute(co,3))
 tree.add(new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
 let trunk=new T.Mesh(new T.CylinderGeometry(.04,.19,5.83),new T.MeshStandardMaterial({color:0x422315}));trunk.position.y=-.075;tree.add(trunk)
}
foliage()
let toys3=[],bulbs=[],decor=new T.Group(),crown,halo
tree.add(decor)
const bauble=new T.SphereGeometry(1,24,16),cap=new T.CylinderGeometry(.28,.31,.35,10)
function plant(seed,key){
 theme=themes[key];setRealm(key);targets=[];toys3=[];bulbs=[]
 for(let m of decor.children){if(m.isSprite)m.material.dispose();else if(!m.userData.shared){m.geometry.dispose();m.material.dispose()}}
 decor.clear()
 let r=rng(seed),{add,parts}=assembly(),pallet=['#'+realms[key][4],0xf5d694,'#'+theme[2],'#'+theme[4],key==='holly'?0xac0e26:'#'+theme[3]]
 tree.scale.x=tree.scale.z=.96+r()*.089
 function place(u,a,d=1){let rad=(.12+1.84*u**.9)*d;return V(sin(a)*rad,2.65-5.02*u,cos(a)*rad)}
 let layout=[[.744,.38,0],[.398,-.69,1],[.494,.79,2],[.89,-.82,3],[.234,.26,4],[.858,1.23,5]]
 for(let side of [0,1])for(let [u,a,k] of layout){
  let idx=(k+side*3)%6,obj=figurines[idx].clone(),az=a+side*pi
  obj.position.copy(place(u,az,1.14));obj.scale.setScalar(.46+u*.18);obj.rotation.y=az*.54+side*.46*pi;obj.userData.shared=true
  decor.add(obj);toys3.push({obj,k:idx,az})
  add(new T.CylinderGeometry(.009,.009,.28,6),0xfdd575,obj.position.x,obj.position.y+obj.scale.x*.7,obj.position.z)
 }
 for(let i=0;i<112;i++){
  let u=.07+.92*Math.sqrt((i+.3)/112),a=i*2.4+r()*.48,pos=place(u,a,.92+r()*.11),s=.061+r()*.068
  if(toys3.some(({obj})=>obj.position.distanceTo(pos)<.36))continue
  add(bauble,pallet[i%5],...pos.toArray(),s,s,s)
  add(cap,0xffc45e,pos.x,pos.y+s,pos.z,s,s,s)
 }
 let path=[],loops=4.1+r()*.7
 for(let i=0;i<420;i++){
  let u=.032+i/438,a=u*TAU*loops+.48,pos=place(u,a,1.06)
  path.push(pos)
  if(i%3===0){
   let b=sprite3(decor,.41,i%15?'#'+realms[key][5]:0xfff3c7,...pos.toArray());bulbs.push({b,u});b.userData.shared=true
  }else add(bauble,0xffcd65,...pos.toArray(),.019,.019,.019)
 }
 add(wire(path,.009),0xe8ad50,0,0,0)
 let garland=pack(parts,surface({metalness:.73,roughness:.19,envMapIntensity:1.43}));prepareDecor(garland,parts);decor.add(garland)
 let shape=new T.Shape()
 for(let i=0;i<10;i++){let a=i*pi/5,v=i%2?.133:.306;shape[i?'lineTo':'moveTo'](v*sin(a),v*cos(a))}
 shape.closePath()
 crown=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.054,bevelSize:.026,bevelThickness:.043,bevelSegments:4}),new T.MeshStandardMaterial({color:'#'+realms[key][4],metalness:.62,roughness:.19,emissive:'#'+realms[key][5]}))
 crown.position.y=2.864;decor.add(crown)
 halo=sprite3(decor,1.48,'#'+realms[key][5],0,2.88,.13);halo.userData.shared=true
}
const hdr=renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('OES_texture_float_linear')
const buffer=new T.WebGLRenderTarget(1,1,{samples:2}),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)

// Extract light at half resolution, then blur twice at quarter resolution.
function optics(){
 let scene=new T.Scene(),quad=new T.Mesh(new T.PlaneGeometry(2,2));scene.add(quad)
 let a=new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:hdr?T.HalfFloatType:T.UnsignedByteType}),b=a.clone()
 function pass(code){
  return new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{source:{value:null},base:{value:buffer.texture},axis:{value:new T.Vector2()}},
  vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 uv0;uniform sampler2D source,base;uniform vec2 axis;void main(){'+code+'\n}'})
 }
 const bright=pass(`vec3 a=vec3(0.);
 for(int i=0;i<4;i++){vec3 v=texture2D(source,uv0+axis*vec2(float(i/2)-.5,mod(float(i),2.)-.5)).rgb;
 a+=min(v,vec3(1.2))*smoothstep(.53,.98,max(v.r,max(v.g,v.b)));}
 gl_FragColor=vec4(a*.25,1.);`)
 const blur=pass(`vec3 light=vec3(0.);for(int i=-5;i<=5;i++){float j=float(i);light+=texture2D(source,uv0+j*axis).rgb*exp(-.108*j*j);}
 gl_FragColor=vec4(light*.19,1.);`)
 const finish=pass(`vec3 a=texture2D(base,uv0).rgb;
 vec3 halo=texture2D(source,uv0).rgb;
 vec3 col=a+halo*.69;
 col=min(col,vec3(.79))+max(col-.79,vec3(0.))/(1.+max(col-.79,vec3(0.))*4.76);
 col*=1.-.39*dot(uv0-.5,uv0-.5);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 `)
 function apply(mat,input,out,x,y){
  mat.uniforms.axis.value.set(x,y);mat.uniforms.source.value=input.texture;quad.material=mat;renderer.setRenderTarget(out);renderer.render(scene,flat)
 }
 return ()=>{
  let w=Math.ceil(buffer.width/3),h=Math.ceil(buffer.height/3)
  a.setSize(w,h);b.setSize(w,h)
  renderer.setRenderTarget(buffer);renderer.render(world,camera)
  apply(bright,buffer,a,.5/w,.5/h);apply(blur,a,b,1.36/w,0);apply(blur,b,a,0,1.36/h)
  apply(finish,a,null,0,0)
 }
}
const illuminateSky=optics()
// A small, separate orthographic scene keeps all six glass ornaments in a single render.
const worlds=Object.keys(themes),hosts=[4,1,2,0,3,5],hostNames=['gift','snowman','bear','cookie','deer','penguin']
const lobby=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.1,60)
lens.position.z=20
lobby.environment=world.environment;illuminate(lobby)
const orbs=[],orbitSky=document.createElement('canvas'),orbitTexture=new T.CanvasTexture(orbitSky)
orbitTexture.colorSpace=T.SRGBColorSpace;lobby.background=orbitTexture
let orbitZero=0,spinStart=0,host=4,featured=null
const captions={
 aurora:['循着鹿蹄声，去看极光','Follow the hoofprints into the northern lights'],
 frost:['冰封的湖面，藏着一束月光','Moonlight stirs beneath the frozen lake'],
 rose:['一朵玫瑰，为你盛开','A winter rose opens just for you'],
 gold:['午夜钟响，万家灯火','At midnight, the city lights up'],
 holly:['穿过初雪，广场上见','Through the snowfall to the village square'],
 iris:['越过星环，降落在你的星球','Beyond the rings, your own little planet']
}
function paintOrbit(){
 const m=Math.min(W,H*.576),b=orbitSky.getContext('2d'),r=rng(1721)
 orbitSky.width=W*D;orbitSky.height=H*D;b.scale(D,D)
 let q=b.createRadialGradient(X,Y,0,X,Y,Math.max(W,H)*.7)
 q.addColorStop(0,'#112a48');q.addColorStop(.49,'#07142c');q.addColorStop(1,'#020614')
 b.fillStyle=q;b.fillRect(0,0,W,H);b.globalCompositeOperation='lighter'
 for(let j=0;j<95;j++){
  let a=r()*TAU,rad=m*(.31+r()*.16)
  glow(b,X+sin(a)*rad,Y+cos(a)*rad,m*.23,j%3?'3d649b':'904676',.024)
 }
 for(let i=0;i<Math.min(4600,W*H/240);i++){
  let x=r()*W,y=r()*H,s=.38+1.27*r()**7;b.fillStyle=i%3?'#cdeaff':'#ffe0a3'
  b.globalAlpha=.18+r()*.61;b.fillRect(x,y,s,s)
  if(s>1.4)glow(b,x,y,6,'899fff',.45)
 }
 b.translate(X,Y)
 for(let radius of [.153,.162,.245,.328,.35,.438,.446]){
  b.beginPath();b.arc(0,0,radius*m,0,TAU);b.strokeStyle='#ffdfa4';b.globalAlpha=radius===.35?.62:.24;b.lineWidth=.75;b.stroke()
 }
 for(let i=0;i<144;i++){
  b.rotate(TAU/144);b.fillStyle='#ffd28a';b.globalAlpha=i%6?.36:.8;b.fillRect(0,.423*m,1,i%6?.006*m:.018*m)
 }
 orbitTexture.needsUpdate=true
}
function diorama(k){
 const a=document.createElement('canvas');a.width=a.height=512
 const b=a.getContext('2d'),r=rng(842),[hi,mid,lo,,tone]=realms[k]
 let q=b.createLinearGradient(0,0,0,512)
 for(let [v,col] of [[0,hi],[.4,mid],[.68,lo],[.94,hi]])q.addColorStop(v,'#'+col)
 b.fillStyle=q;b.fillRect(0,0,512,512)
 glow(b,245,288,270,tone,.23)
 for(let j=0;j<248;j++){
  let x=r()*512,y=355*r(),w=r()*2.3
  b.fillStyle='#ffffed';b.fillRect(x,y,w,w);if(j%6===0)glow(b,x,y,11,tone,.66)
 }
 function oval(x,y,w,h,col){b.fillStyle=col;b.beginPath();b.ellipse(x,y,w,h,0,0,TAU);b.fill()}
 if(k==='iris'){
  b.save();b.translate(374,147);b.rotate(-.34);glow(b,0,0,102,tone,.71)
  oval(0,0,52,52,'#b47fc1')
  b.strokeStyle='#ffcff3';b.lineWidth=5;b.beginPath();b.ellipse(0,0,95,13,0,0,TAU);b.stroke();b.restore()
 }else if(k==='aurora'){
  for(let x=0;x<512;x+=2){
   let y=221+47*sin(x/60)+13*cos(x/21),q=b.createLinearGradient(x,y,x,y-155)
   q.addColorStop(0,'#00ffda00');q.addColorStop(.24,'#00ffd395');q.addColorStop(1,'#40ffee00')
   b.strokeStyle=q;b.lineWidth=3;b.beginPath();b.moveTo(x,y);b.lineTo(x+26,y-166);b.stroke()
  }
 }else if(k!=='gold'){
  glow(b,372,157,101,tone,.5);oval(372,157,35,35,'#fff9d9')
 }
 if(k==='gold'){
  for(let i=0;i<40;i++){
   let x=r()*512,y=161+r()*163
   b.fillStyle='#201422';b.fillRect(x,y,36,270);b.fillStyle='#ffc971'
   for(let j=0;j<52;j++)if(r()>.4)b.fillRect(x+4+j%4*8,y+8+Math.floor(j/4)*12,3,6)
  }
 }else if(k!=='iris'){
  for(let i=0;i<3;i++){
   b.fillStyle=['#'+mid,'#'+hi,'#040e21'][i];b.beginPath();b.moveTo(0,512)
   for(let x=0;x<=540;x+=29)b.lineTo(x,201+i*62+sin(x/58+i)*36+63*r())
   b.lineTo(512,512);b.fill()
  }
  for(let j=0;j<46;j++){
   let x=r()*512,y=366+r()*88,h=64+r()*97
   if(k==='rose'){
    b.fillStyle='#350d31';b.fillRect(x,y-h,5,h)
    for(let i=0;i<25;i++)oval(x+65*r()-32,y-h+55*r()-29,9,7,i%2?'#ffaab8':'#cd5389')
   }else if(k==='holly'){
    b.fillStyle='#602737';b.fillRect(x,y-h*.43,58,71);b.fillStyle='#ffe6a6';b.fillRect(x+6,y-h*.43+8,11,20)
    b.fillRect(x+29,y-h*.43+8,11,20);b.fillStyle='#d5cae4'
    b.beginPath();b.moveTo(x-5,y-h*.43);b.lineTo(x+26,y-h*.43-33);b.lineTo(x+63,y-h*.43);b.fill()
   }else{
    for(let i=0;i<4;i++){
     b.fillStyle=k==='frost'?'#6496c9':'#0d4244';b.beginPath()
     b.moveTo(x,y-h+i*22);b.lineTo(x-12-i*4,y-h+56+i*21);b.lineTo(x+12+i*4,y-h+56+i*21);b.fill()
    }
   }
  }
 }
 let map=new T.CanvasTexture(a);map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({side:T.BackSide,map,onBeforeCompile(s){
  s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=position.xy*.5+.5;')
 }})
}

const globeMesh=new T.SphereGeometry(1,56,36)
for(let i=0;i<6;i++){
 const k=worlds[i],root=new T.Group(),tone=C('#'+realms[k][4])
 const dome=new T.Mesh(globeMesh,new T.ShaderMaterial({
  uniforms:{tint:{value:tone}},transparent:true,depthWrite:false,
  vertexShader:'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 tint;varying vec3 n;
   void main(){
    vec3 v=normalize(n);float f=pow(1.-max(0.,v.z),2.);
    float a=pow(max(dot(v,normalize(vec3(-.51,.68,.52))),0.),85.);
    float b=pow(max(dot(v,normalize(vec3(.74,-.51,.43))),0.),62.);
    float rim=exp(-abs(v.z-.24)*26.);
    gl_FragColor=vec4(tint*(.42+f)+vec3(.28+a+b),.08+f*.89+.44*rim+a*.95+b*.54);
    #include <colorspace_fragment>
   }`
 }))
 const inside=new T.Mesh(globeMesh,diorama(k))
 inside.scale.setScalar(.995)
 let friend=figurines[hosts[i]].clone();friend.scale.setScalar(1.17);friend.position.y=-.04
 const base=new T.Mesh(new T.SphereGeometry(1,30,18),new T.MeshStandardMaterial({color:tone,roughness:.38}))
 base.scale.set(.68,.13,.61);base.position.y=-.735
 let halo=sprite3(root,4.65,tone,0,0,-1.1);halo.material.opacity=.55
 root.add(inside,friend,base,dome);lobby.add(root);orbs.push({root,friend,dome,k})
}
function narrate(top,bottom,alpha){
 $('chapter').style.opacity=clamp(alpha);$('verse').textContent=top;$('credit').textContent=bottom
}
// Only the travelling figure bends. Keep the hanging and inspection meshes at rest.
const runner=textile(),stride={value:new T.Vector3()},dress=runner.onBeforeCompile
runner.customProgramCacheKey=()=> 'guardian-stride'
runner.onBeforeCompile=shader=>{
 dress(shader)
 shader.uniforms.stride=stride
 shader.vertexShader='uniform vec3 stride;\n'+shader.vertexShader.replace('pLocal=position;',`
 pLocal=position;
 float side=smoothstep(-.07,.07,position.x)*2.-1.;
 float foot=smoothstep(.26,.53,-position.y);
 float arm=smoothstep(.23,.34,abs(position.x))*smoothstep(.0,.13,-position.y)*(1.-foot);
 float swing=stride.x*side;
 transformed.z+=swing*(foot*.135-arm*.116);
 transformed.y+=foot*max(0.,-stride.y*side)*.088+arm*stride.z*.066;
 `)
}
function travel(f){
 const turn=ease((f-2.58)/.83),dip=sin(pi*ease((f-3.21)/.42))
 const go=ease((f-3.43)/.39)*(1-ease((f-9.24)/1.15))
 const phase=(f-3.55)*[4.3,5.4,8.7,9.6,10.1,11.2][host]
 const hop=host<2,flight=sin(phase)**2*go
 stride.value.set(hop?0:go*sin(phase),hop?0:go*cos(phase),flight)
 return {turn,dip,go,lift:flight*(hop?.146:host===5?.038:.071),
 pitch:.13*sin(pi*ease((f-2.12)/.54))+.18*dip+.23*go-.06*flight}
}
function portal(t,f){
 let active=stage===1,m=Math.min(W,H*.576),pick=worlds.indexOf(realm)
 let focus=ease((f-.54)/1.75),zoomIn=ease((f-3.62)/.92)
 let theta=active?spinStart+f*.107+TAU*.61*ease(f/2.35):orbitZero+t*.107+angle
 lens.left=-X;lens.right=X;lens.top=Y;lens.bottom=-Y;lens.far=12*m;lens.position.z=6*m;lens.updateProjectionMatrix()
 for(let [i,{root,friend,k}] of orbs.entries()){
  let a=i*TAU/6+theta,sel=active&&i===pick
  let d=m*.34*(sel?1-focus:1+focus*1.7)
  root.position.set(d*sin(a),d*cos(a),sel?focus*m*1.8:m*.125*sin(a))
  let radius=m*(.117+.011*sin(a))
  if(sel)radius+=(m*.335-radius)*focus
  root.scale.setScalar(radius*(sel?1+4.7*zoomIn:1-focus*.85))
  root.visible=sel||focus<.999
  friend.material=sel?runner:tailored
  if(sel){
   const {turn,dip,go,lift,pitch}=travel(f),dash=ease((f-3.49)/.92)
   const follow=ease((f-3.98)/.52),match=.58*H/(.708*3.06*m*.335)
   const size=((1-follow)*1.06*(1-.47*dash)+follow*match)/(1+4.7*zoomIn)
   friend.scale.set(size,size*(1-.085*dip),size)
   friend.position.set(.072*sin(pi*turn),(-.04-.056*dip+.08*sin(pi*turn)+lift+.21*dash-follow*(.17+.32*match/.58))/(1+4.7*zoomIn),-.29*dash)
   friend.rotation.set(pitch,.15*sin(t*.56+i)*(1-focus)+pi*turn,-.095*sin(pi*turn),'YXZ')
  }else{
   friend.scale.setScalar(1.06)
   friend.position.set(0,-.04+.014*sin(t*1.5+i),0)
   friend.rotation.set(0,.15*sin(t*.56+i),0,'YXZ')
  }
 }
 renderer.setRenderTarget(null);renderer.render(lobby,lens)
 ctx.clearRect(0,0,W,H);ctx.save();ctx.globalCompositeOperation='lighter'
 ctx.translate(X,Y);ctx.rotate(-theta*.7)
 if(focus<.56){
  ctx.globalAlpha=1-focus*1.7
  for(let j=0;j<12;j++){
   ctx.rotate(pi/6);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-m*.012,m*.038);ctx.lineTo(0,m*(j%3?.079:.129));ctx.lineTo(m*.012,m*.038);ctx.closePath()
   ctx.strokeStyle='#f9d393';ctx.lineWidth=.9;ctx.stroke();ctx.fillStyle=j%3?'#cca66932':'#ffd99880';ctx.fill()
  }
  star(0,0,m*.033)
 }
 ctx.restore()
 for(let [x,y,s,a] of snow){
  ctx.fillStyle='#ffedcb';ctx.globalAlpha=.45+.33*sin(t+a);ctx.beginPath();ctx.arc((x+8*cos(a+t)+W)%W,(y+t*10*s)%H,s*.57,0,TAU);ctx.fill()
 }
 ctx.globalAlpha=1
 if(active&&f>2.05&&f<4.5){
  const k=ease((f-2.05)/.75)*(1-ease((f-3.41)/.8))
  ctx.save();ctx.translate(X,Y);ctx.globalAlpha=k*.81;ctx.rotate(.3*t)
  for(let j=0;j<60;j++){
   ctx.rotate(TAU/60);ctx.fillStyle='#ffd589';ctx.fillRect(m*.344,0,m*(j%5?.007:.024),.9)
  }
  ctx.strokeStyle='#ffe8ba';ctx.beginPath();ctx.arc(0,0,m*.373,0,TAU);ctx.stroke()
  ctx.restore()
 }
 if(active){
  narrate(nameText,theme[+en]+'   ·   '+treasures[host][+en],ease((f-1.36)/.57)*(1-ease((f-3.25)/.73)))
  wash(ease((f-4.17)/.33))
 }
}
function wash(amount){
 ctx.save();ctx.globalCompositeOperation='source-over';ctx.fillStyle='#'+realms[realm][4];ctx.globalAlpha=amount;ctx.fillRect(0,0,W,H);ctx.restore()
}
function selectGuide(){
 let k=hostNames.indexOf(person?.guardian)
 host=k<0?hosts[worlds.indexOf(realm)]:k
 featured=toys3.find(a=>a.k===host)
 for(let [i,ball] of orbs.entries()){
  let fig=figurines[realm===ball.k?host:hosts[i]]
  ball.friend.geometry=fig.geometry
 }
 spinStart=orbitZero+performance.now()*.000107+angle
}
function guardLetter(){
 return person?.[en?'guardEn':'guardZh']||person?.guardZh||person?.guardEn||person?.[en?'en':'zh']||person?.zh||person?.en||treasures[host][2+Number(en)]
}

const taleRoot=new T.Group(),episodes={},lightRun={value:0}
world.add(camera);camera.add(taleRoot)
const makeGroup=parent=>{let x=new T.Group();parent.add(x);return x}
function piece(p,geo,color,x=0,y=0,z=0,light=0,metal=.27){
 let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.27,metalness:metal,emissive:color,emissiveIntensity:light,side:T.DoubleSide}))
 m.position.set(x,y,z);p.add(m);return m
}
const unitBox=new T.BoxGeometry(),gem=new T.OctahedronGeometry(1),orbGeo=new T.SphereGeometry(1,32,24)
function block(p,color,x,y,z,w,h,d,lit=0){
 const o=piece(p,unitBox,color,x,y,z,lit);o.scale.set(w,h,d);return o
}
function band(p,r,w,color,lit=.28){
 return piece(p,new T.TorusGeometry(r,w,8,86),color,0,0,0,lit)
}
function createEpisode(k){
 const root=makeGroup(taleRoot),props=[],accent='#'+realms[k][4],gold=0xffc564
 if(k==='rose'){
  // Cup each petal along its spine. Separate pivots let the outer whorl unfold first.
  for(let j=0;j<30;j++){
   let tier=Math.floor(j/6),pivot=makeGroup(root),geo=new T.PlaneGeometry(1,1,16,16),p=geo.attributes.position
   for(let i=0;i<p.count;i++){
    let u=p.getX(i)*2,v=p.getY(i)+.5
    p.setXYZ(i,u*(.059+.37*sin(v*2.2)),v*(.85+tier*.067)-u*u*.12*v,.24*u*u*v+.095*sin(v*pi)-.09*v**7)
   }
   geo.computeVertexNormals()
   let petal=piece(pivot,geo,[0xffc9bf,0xff96af,0xf44c83,0xcb155a,0x9a123e][tier],0,0,.018*tier,.17,.22)
   pivot.rotation.y=j*2.39996;petal.rotation.x=.2
   props.push({petal,tier})
  }
  sprite3(root,.73,0xff8656,0,.72,0)
 }else if(k==='frost'){
  for(let i=0;i<12;i++){
   let group=makeGroup(root);group.rotation.z=i*pi/6
   let c=piece(group,gem,i%2?0x6cbeff:0xc1faff,0,.69,0,.29,.51)
   c.scale.set(.12,i%2?.44:.77,.18)
   for(let s of [-1,1]){
    let l=piece(group,gem,0x9cffff,.174*s,.79,0,.32,.53)
    l.scale.set(.063,.31,.083);l.rotation.z=-s*.66
   }
   props.push(group)
  }
  sprite3(root,2,0x80f4ff,0,0,.15)
 }else if(k==='gold'){
  for(let r of [1.06,1.13,1.29])band(root,r,.012,gold)
  piece(root,new T.CircleGeometry(1.08,80),0x180f21,0,0,-.04)
  for(let i=0;i<60;i++){
   let pivot=makeGroup(root);pivot.rotation.z=i*pi/30
   block(pivot,gold,0,.966,0,i%5?.012:.042,i%5?.06:.159,.033,.63)
  }
  for(let i=0;i<2;i++){
   let pivot=makeGroup(root)
   block(pivot,i?0xffedb7:gold,0,i?.384:.247,.05+i*.035,.039-i*.02,i?.826:.567,.024,.87)
   props.push(pivot)
  }
  piece(root,orbGeo,gold,0,0,.12,.4).scale.setScalar(.074)
  for(let j=0;j<2;j++)for(let s of [-1,1]){
   const cog=makeGroup(root);cog.position.set(s*(1.03+j*.23),-.76+j*1.22,-.18);band(cog,.319,.052,gold)
   for(let i=0;i<16;i++){let v=makeGroup(cog);v.rotation.z=i*pi/8;block(v,gold,0,.389,0,.056,.083,.04,.3)}
   props.push(cog)
  }
 }else if(k==='iris'){
  for(let i=0;i<16;i++){
   let arc=band(root,1.12,.011+i%3*.003,i%2?0xa582ff:0x72faff,.9)
   props.push(arc)
  }
  for(let i=0;i<72;i++){
   let a=TAU*i/72
   let rock=piece(root,gem,i%3?0x58398b:0xe687ff,1.44*sin(a),1.44*cos(a),0,.25)
   rock.scale.setScalar(.017+.032*(i%5)/5);rock.rotation.x=i*7
  }
 }else if(k==='aurora'){
  const {parts,add}=assembly(),r=rng(230)
  for(let s of [-1,1])for(let i=0;i<13;i++){
   let x=s*(1.91+r()*1.1),z=-i*1.04,h=2+r()*4
   add(unitBox,0x342834,x,h*.5-1.96,z,.128,h,.128)
   for(let j=0;j<10;j++){
    let v=(1-j*.078)*h*.177
    add(new T.ConeGeometry(1,1,9),0x0c3a36,x,h*(.23+j*.078)-1.96,z,v*.84,h*.26,v*.84)
    for(let j1=0;j1<7;j1++){
     let u=j1*TAU/7+j,w=.62+r()*.27
     add(new T.ConeGeometry(1,1,5),j1%3?0x467987:0x94c6be,x+v*w*sin(u),h*(.234+j*.078)-1.96,z+v*w*cos(u),v*.24,h*.171,v*.26,sin(u)*.91,-cos(u)*.91)
    }
   }
  }
  root.add(pack(parts,new T.MeshLambertMaterial({vertexColors:true})))
  for(let i=0;i<16;i++){
   let o=sprite3(root,.47,0xffdc77,(i%2?1:-1)*.27+sin(i*.64)*.38,-1.24,-.82*i)
   o.material.depthTest=false;props.push(o)
  }
 }else{
  // An elevated street with opposing rows of chalets, dormers and lanterns.
  let body=assembly(),windows=assembly()
  for(let s of [-1,1])for(let i=0;i<9;i++){
   let z=-i*2.03,x=s*2.72,h=1.57+(i%3)*.37
   body.add(unitBox,i%2?0x8f2925:0x614535,x,h*.5-1.93,z,2,h,1.91)
   for(let dir of [-1,1]){
    body.add(unitBox,0xbddafc,x+dir*.57,h-1.67,z,1.46,.135,2.1,-dir*.57)
    for(let m of [-1,1])windows.add(unitBox,0xffad3b,x-s*1.01,h*.55-1.93+m*.29,z+.44*dir,.036,.38,.31)
   }
   body.add(unitBox,0x5f2927,x+.48,h-1.21,z,.24,.79,.24)
   body.add(unitBox,0x412829,x-s*1.28,-1.17,z,.045,1.58,.045)
   windows.add(unitBox,0xffb433,x-s*1.28,-.32,z,.164,.28,.164)
   for(let l=0;l<15;l++)windows.add(orbGeo,l%3?0xffce6d:0xfe4423,x-s*1.18,h-2.04,z+l*.138-.96,.037,.037,.037)
  }
  root.add(pack(body.parts,surface({roughness:.7})))
  root.add(pack(windows.parts,new T.MeshBasicMaterial({vertexColors:true})))
 }
 root.visible=false
 return {root,props}
}
function episode(f,t){
 const playing=stage===1&&f>=4.45&&f<11.35
 taleRoot.visible=playing
 if(!playing)return
 const {root,props}=episodes[realm]||(episodes[realm]=createEpisode(realm))
 for(let obj of taleRoot.children)obj.visible=obj===root
 let q=clamp((f-4.45)/6.9),v=ease(q),end=ease((q-.70)/.3),aspect=Math.min(1,W/H*1.77)
 let size=(1-end)*aspect*(realm==="iris"?1:.79)
 root.scale.setScalar(Math.max(.0001,size));root.position.set(0,.27,-6);root.rotation.set(0,0,0)
 if(realm==='rose'){
  root.position.y=.14;root.rotation.set(1.02+q*.62,q*2.92,.095)
  for(let {petal,tier} of props){
   let op=ease((q-.024*tier)/.51),lift=ease((q-.52-.023*tier)/.32)
   petal.rotation.x=.14+op*(1.26-.245*tier)+lift*3.9
   petal.position.z=.044*(4-tier)+lift*3.34;petal.position.y=lift*2.55
  }
 }else if(realm==='gold'){
  props[0].rotation.z=.33*(1-ease(q/.54));props[1].rotation.z=3.85*(1-ease(q/.54))
  for(let i=2;i<props.length;i++)props[i].rotation.z=(i%2?1:-1)*q*3
  root.rotation.y=-.42*(1-ease(q/.55));root.position.y=.38
  root.scale.multiplyScalar(1+.24*sin(pi*ease((q-.54)/.18)))
 }else if(realm==='frost'){
  root.rotation.set(.22*sin(6*q),1.51*(1-ease(q/.53)),q*1.9)
  for(let j=0;j<props.length;j++){
   let a=j*pi/6,p=ease((q-.43-j%3*.035)/.36)
   props[j].position.set(-sin(a)*p*3.5,cos(a)*p*3.5,p*3.72)
   props[j].rotation.x=p*5
  }
 }else if(realm==='iris'){
  root.rotation.z=2*q
  for(let [i,o] of props.entries()){
   let d=(q*3.4+i/16)%1;o.position.set(.28*sin(7*d),.32*cos(7*d),d*6-1)
   o.scale.setScalar(.61+.85*d);o.rotation.x=.52*cos(d*3+q);o.rotation.y=.37*sin(6*d+q)
   o.material.opacity=.63*Math.min(1,d*9,(1-d)*7);o.material.transparent=true
  }
 }else{
  root.scale.setScalar(.84+.24*aspect)
  root.position.set(.19*sin(q*7),realm==='holly'?-1.18+1.48*ease(q/.6):-.23+.18*sin(q*6),-3+(realm==='holly'?22:16)*v)
  root.rotation.y=.075*sin(q*6)
  for(let [j,o] of props.entries())o.material.opacity=clamp((q*24-j)*2)
 }
}
function prepareDecor(mesh,parts){
 let positions=[],offsets=[]
 for(let [geo,,mat] of parts){
  const v=V().setFromMatrixPosition(mat)
  for(let j=0;j<geo.attributes.position.count;j++){positions.push(v.x,v.y,v.z);offsets.push(geo.type==='TubeGeometry'?1:0)}
 }
 mesh.geometry.setAttribute('anchor',new T.Float32BufferAttribute(positions,3))
 mesh.geometry.setAttribute('linePart',new T.Float32BufferAttribute(offsets,1))
 mesh.material.onBeforeCompile=s=>{
  s.uniforms.run=lightRun
  s.vertexShader='uniform float run;attribute vec3 anchor;attribute float linePart;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float height=clamp((anchor.y+2.54)/5.32,0.,1.);
   float p=smoothstep(10.65+height*2.42,12.45+height*2.42,run);
   float a=(1.-p)*3.65;
   vec2 rotated=mat2(cos(a),-sin(a),sin(a),cos(a))*anchor.xz;
   vec3 dest=vec3(rotated.x,anchor.y,rotated.y);
   dest.xz*=1.+1.28*(1.-p);
   dest.y+=.66*sin(3.14*p+anchor.x)*(1.-p);
   transformed=dest+(position-anchor)*smoothstep(.0,.35,p);
   if(linePart>.5)transformed=position*smoothstep(10.9,12.85,run);
  `)
 }
}
function directScene(f,t,distance){
 const run=stage===1?f:18
 episode(run,t)
 lightRun.value=run
 tree.visible=run>8.15
 const rise=ease((run-8.15)/2.94);shadeMesh.visible=run>9.22
 tree.scale.y=Math.max(.001,rise);tree.position.y=-2.89*(1-rise)
 if(stage===1){
  let q=ease((f-4.5)/6.6),end=ease((f-11)/5.2)
  let route={aurora:[1,.93],frost:[-.6,.47],rose:[.69,.83],gold:[-.7,.44],holly:[1,.71],iris:[-.91,1.08]}[realm]
  angle=route[0]*TAU*(1-end)*sin(q*pi*.61)
  camera.position.set(route[1]*sin(2*pi*q)*2.5,1.46+route[0]*sin(q*pi)*3.2,distance*(1+.46*(1-q)-.135*sin(pi*end)))
  camera.lookAt(0,.09+sin(q*pi*2)*.37,0)
  camera.updateMatrixWorld()
  tree.rotation.y=angle
 }
 if(realm==='gold'&&stageSet.children[1]){
  stageSet.children[1].material.color.setScalar(.05+.95*ease((run-8.05)/.61))
 }
 if(realm==='holly'&&stageSet.children[1])stageSet.children[1].material.color.setScalar(.18+.82*ease((run-7.42)/2.13))
 for(let [i,p] of toys3.entries()){
  let {obj,k,az}=p
  if(!p.home){p.home=obj.position.clone();p.size=obj.scale.x;p.face=obj.rotation.y}
  let q=ease((run-10.98-(i%6)*.37)/2.12)
  if(k===host)q=ease((run-12.73)/2.8)
  let a=az+(1-q)*2.77,r=Math.hypot(p.home.x,p.home.z)+(1-q)*2.02
  obj.position.set(sin(a)*r,p.home.y+(1-q)*sin(t*1.73+k),cos(a)*r)
  obj.scale.setScalar(p.size*(k===host?(q===1?1:0):ease(q/.21)))
  obj.rotation.y=p.face+(1-q)*TAU
 }
 for(let {b,u} of bulbs)b.visible=run>11.45+(1-u)*2.7
 crown.visible=halo.visible=run>15.98
 crown.scale.setScalar(ease((run-15.98)/.54))
 if(run<15.53&&run>4.44){
  if(!escort||escort.userData.key!==host){
   if(escort)world.remove(escort)
   escort=figurines[host].clone();escort.userData.key=host;world.add(escort)
  }
  escort.material=runner
  const p=ease((run-12.73)/2.8),{go,lift,pitch}=travel(run)
  // The camera trails the first leap, closes the gap, then brakes at the tree.
  const leap=ease((run-4.5)/1.46),catchUp=ease((run-5.98)/2.19)
  const arrive=ease((run-8.24)/2.15),look=ease((run-10.18)/1.3)
  const depth=3.06+1.73*leap-1.23*catchUp+1.06*arrive-.88*look
  const bend=ease((run-5.13)/4.81),side=routeSide[realm]
  const x=side*.42*sin(pi*bend)*Math.min(1,W/H*1.8)
  const y=-.32-.38*leap+.13*catchUp+.16*arrive+lift-.13*sin(pi*look)
  const from=V(x,y,-depth).applyMatrix4(camera.matrixWorld)
  tree.updateMatrixWorld(true);let target=featured.home.clone().applyMatrix4(tree.matrixWorld)
  escort.visible=true;escort.position.copy(from).lerp(target,p);escort.position.y+=sin(p*pi)*.86
  escort.scale.setScalar(.58*(1-p)+p*featured.size)
  const heading=pi-.37*side*sin(TAU*bend)+pi*look
  escort.rotation.set(pitch-.13*sin(pi*look),heading,-.085*side*sin(TAU*bend),'YXZ')
  escort.quaternion.premultiply(camera.quaternion)
  escort.quaternion.slerp(landing.setFromEuler(featured.obj.rotation).premultiply(tree.quaternion),p)
 }else if(escort)escort.visible=false
 if(run<17){
  let name=treasures[host][+en]
  if(run<11)narrate(theme[+en],captions[realm][+en],ease((run-4.9)/.7)*(1-ease((run-9.67)/.77)))
  else narrate(nameText,tr('你的守护玩具 · ','Your guardian · ')+name,ease((run-11)/.85)*(1-ease((run-15.68)/1.1)))
 }else $('chapter').style.opacity=0
}
const landing=new T.Quaternion(),routeSide={aurora:1,frost:-1,rose:1,gold:-1,holly:1,iris:-1}
let escort=null



let renderLimit=2.5,slowFrames=0;function resize(){
 W=canvas.clientWidth;H=canvas.clientHeight;D=Math.min(renderLimit,devicePixelRatio,Math.sqrt(3200000/(W*H)));L=Math.min(H*.47,W*1.08);X=W/2;Y=H/2
 renderer.setPixelRatio(D);renderer.setSize(W,H,false);camera.aspect=W/H;camera.updateProjectionMatrix()
 fx.width=Math.round(W*D);fx.height=Math.round(H*D);ctx.setTransform(D,0,0,D,0,0)
 paintOrbit();buffer.setSize(fx.width,fx.height);backdrop();skyMap.needsUpdate=true
}
function project(v){
 let p=v.clone().project(camera);return [X*(1+p.x),Y*(1-p.y)]
}
function render(now){
 requestAnimationFrame(render)
 if(now-last<16)return
 if(canvas.clientWidth!==W||canvas.clientHeight!==H)resize();let dt=Math.min(.06,(now-last)*.001),t=now*.001;last=now
 if(!$('overlay').hidden){if(activeToy>=0)inspect(t);return}
 slowFrames=dt>.045?slowFrames+1:Math.max(0,slowFrames-1)
 if(slowFrames>48&&D>1.2){renderLimit=Math.max(1.2,D*.79);slowFrames=0;resize()}
 let f=stage===1?t-born:stage===2?18:0
 if(stage===1&&f>=17){finish();f=18}
 if(stage===0||f<4.5){
  if(stage===0&&!drag){angle+=velocity*dt;velocity*=Math.exp(-5*dt)}
  portal(t,f);return
 }
 const push=1,dist=6.14/(.708*Math.min(.51,W/H*1.05))/zoom
 if(stage===2&&!drag){angle+=dt*(.094+velocity);velocity*=Math.exp(-5*dt)}
 tree.rotation.y=angle;camera.position.set(0,dist*.094,dist);camera.lookAt(0,.09,0);camera.updateMatrixWorld()
 directScene(f,t,dist)
 targets=[]
 if(stage===2){
  const [x,y]=project(crown.getWorldPosition(V()))
  targets.push({x,y,k:'star',r:Math.max(26,.39*H/(dist*.708))})
 }
 for(let {obj,k,az} of toys3){
  obj.visible=stage===1||cos(az+angle)>-.26;obj.rotation.z=.057*sin(t*1.9+k)
  if(stage===2&&cos(az+angle)>.05){
   let [x,y]=project(obj.getWorldPosition(V()));targets.push({x,y,k,r:Math.max(19,.26*H/(dist*.708))})
  }
 }
 for(let {b,u} of bulbs)b.material.opacity=(.74+.26*sin(t*2+u*68))*(1-ease(f/2)+ease((f-4.4-(1-u)*2.44)/.56))
 let lit=1-ease(f/2)+ease((f-6.94)/.78)
 crown.material.emissiveIntensity=lit;halo.material.opacity=lit*(.86+.14*sin(t*2))
 if(stage===2||f>=15.08){
  $('tag').hidden=false;let drop=ease((f-15.08)/1.13);
  let a=angle-.42,z=1.36*cos(a),[x,y]=project(V(1.36*sin(a),-.23,z))
  Object.assign($('tag').style,{left:x+'px',top:(y-(1-drop)*.44*H)+'px',opacity:drop,pointerEvents:stage===2?'auto':'none',visibility:z>.08?'visible':'hidden',transform:'translate(-50%,0) scale('+Math.min(1.55,L/395*zoom)+') scaleX('+Math.max(.04,cos(a))+') rotate(-6deg)'})
 }
 updateSky(t)
 illuminateSky()
 ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation="source-over";let shade=ctx.createLinearGradient(0,H*.68,0,H);shade.addColorStop(0,"#02091500");shade.addColorStop(1,"#020915ef");ctx.fillStyle=shade;ctx.fillRect(0,H*.68,W,H*.32);ctx.globalCompositeOperation='lighter'
 for(let [x,y,s,a] of snow){
  let z=(a+t*.051+push*.79)%1,q=.91/(1.16-z)
  let xx=((x+12*sin(t*.63+a)+W)%W-X)*q,yy=((y+t*s*12)%H-Y)*q
  ctx.globalAlpha=.45+.3*sin(a+t);ctx.fillStyle='#'+realms[realm][4];ctx.beginPath()
  if(realm==='rose')ctx.ellipse(X+xx,Y+yy,s*q*1.71,s*q*.7,t+a,0,TAU)
  else ctx.arc(X+xx,Y+yy,s*q*.74,0,TAU)
  ctx.fill()
 }
 ctx.globalAlpha=1
 if(stage===1){
  wash(1-ease((f-4.5)/.36))
  if(realm==='aurora'&&f<10.91){
   for(let j=0;j<60;j++)glow(ctx,j*W/60,H*(.36+.071*sin(j*.118+f*1.42)),L*.19,'39ffc8',.068*sin(pi*(f-4.5)/6.41))
  }
  if(realm==='gold'||realm==='frost')glow(ctx,X,Y,L*.91,realms[realm][4],.54*Math.exp(-((f-(realm==='gold'?8.18:7.91))**2)/.068))
  if(f>15.9){let p=project(V(0,2.86,0));star(p[0],p[1],L*.13*sin(pi*clamp((f-15.9)/1.1)))}
 }else{
  let hit=targets.find(p=>p.k===host)
  if(hit){star(hit.x+hit.r*.57,hit.y-hit.r*.55,6+2*sin(t*3));}
 }
 aurora(t)
 effects(dt,t)
}
plant(327,'aurora');resize();addEventListener('resize',resize);requestAnimationFrame(render)





