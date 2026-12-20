// [景片, [纸偶,横向位置,前后位置,高度] ...]。书脊为 x=0，越靠近读者 z 越大。
const layouts=[
 [0,['a0',-2,.45,3.5],['a7',2,-.3,3],['cup',3.8,1.45,.78]],
 [1,['a0',-1,.45,3.45],['snail',2.75,1.4,.9],['drop',1,-.1,.68,2.5]],
 [2,['a1',-.65,.8,3.85],['drop',1.72,.6,.62,2.4],['snail',3,1.6,.67]],
 [1,['a2',-1.15,.5,3.6],['drop',.6,1.45,.34],['drop',1.65,1,.38],['drop',2.7,.45,.42]],
 [0,['a3',-1.95,.2,3.55],['a6',1.6,.3,2.6],['cup',0,1.75,1.15]],
 [2,['a0',-1,-.65,3.25],['bowl',-2.45,1.6,.94],['pot',0,1.55,1.22],['leaf',2.5,1.65,1],['snail',3.2,1.92,.5]],
 [2,['a4',-1,.4,3.7],['drop',.42,.6,.83,3.03],['bowl',2.55,1.45,1.07]],
 [1,['a4',-2,.5,3.4],['a6',2,-.25,2.6],['cup',1.75,1.56,1.07]],
 [0,['a5',-1.65,-.62,3.3],['a7',2,-.63,2.85],['bowl',-2.48,1.65,.94],['pot',0,1.65,1.16],['leaf',2.45,1.65,.94]],
 [3,['a5',-1.35,-.48,3.55],['a7',2.1,-.72,3],['bowl',-2.48,1.65,.94],['pot',0,1.65,1.16],['leaf',2.45,1.65,.94]],
 [3,['a2',-1.68,.3,3.52],['a6',1.72,.24,2.7],['leaf',2.98,1.78,.89]],
 [3,['a8',-1.73,.36,3.75],['a7',1.86,-.15,3.07],['snail',3.48,1.7,.66]]
]
const prompts=['点弯弯，跟妹妹挥挥手','找找藏在花丛旁的蜗牛','点三次雨滴，给口袋装满雨','沿着地上的水滴找回家的路','点蓝杯子，听听它还会唱歌吗','点铁盆、花盆、大叶子，听听哪里不一样','点最后一滴雨，帮弯弯接住它','点蓝杯子，告诉哥哥雨还在','试试这三件雨声乐器','按顺序敲一敲　叮 → 咚 → 沙啦啦','还少一个声音，点点弯弯的湿口袋','点弯弯，让最后一滴雨落下来']
function createBook(){
 const T=THREE,stage=$('#theatre'),canvas=$('#world'),scene=new T.Scene()
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const camera=new T.PerspectiveCamera(31,1,.1,70)
 const sun=new T.DirectionalLight(0xffefd7,1.95)
 sun.position.set(-4,9,6);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:1,far:24})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004;sun.shadow.normalBias=.015
 scene.add(sun,new T.HemisphereLight(0xfffaff,0xffedcf,1.85))
 const cube=new T.BoxGeometry(),quad=new T.PlaneGeometry().translate(0,.5,0)
 function add(parent,geom,mat,x,y,z){
  const o=new T.Mesh(geom,mat);o.position.set(x,y,z);parent.add(o);return o
 }
 const materials={}
 function block(x,y,z,w,h,d,color){
  const m=materials[color]??=new T.MeshStandardMaterial({color})
  const b=add(scene,cube,m,x,y,z);b.scale.set(w,h,d);b.receiveShadow=true;return b
 }
 const paper=canvasArt(768,700,c=>{
 c.fillStyle='#fff2d3';c.fillRect(0,0,768,700)
 for(let i=0;i<70000;i++){c.fillStyle=Math.random()<.5?'#704e2411':'#ffffff77';c.fillRect(Math.random()*768,Math.random()*700,2,1)}
 c.strokeStyle='#bd9358';c.lineWidth=2;c.setLineDash([9,7]);c.strokeRect(21,21,726,658)
 })
 function tex(c){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 const sheetMat=new T.MeshStandardMaterial({map:tex(paper),side:T.DoubleSide,roughness:1})
 block(0,-.46,0,11.46,.18,6.36,0xa54c2c)
 block(0,-.32,0,.25,.51,6.34,0x70361c)
 for(const side of [-1,1]){
  for(let l=0;l<7;l++)block(side*2.78,-.36+l*.05,0,5.52-l*.018,.047,6.09-l*.021,l%2?0xf2dbaf:0xffedca)
  const base=add(scene,new T.PlaneGeometry(5.48,6),sheetMat,side*2.755,0,0)
  base.rotation.x=-Math.PI/2;base.receiveShadow=true
 }
 const leaf=add(scene,new T.PlaneGeometry(1,1,48,1),sheetMat,0,.022,0)
 leaf.castShadow=true;leaf.frustumCulled=false;leaf.visible=false
 function bend(f,sign){
  const pos=leaf.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
   const u=(i%49)/48,angle=Math.PI*f+.43*(1-u)*Math.sin(Math.PI*f)
   pos.setXYZ(i,sign*5.47*u*Math.cos(angle),5.47*u*Math.sin(angle),i<49?-3:3)
  }
  pos.needsUpdate=true;leaf.geometry.computeVertexNormals()
 }
 const cards={},sources={}
 function material(k){
  if(cards[k])return cards[k]
  const src=paperAssets[k],bg=k.startsWith('set')
  const ctx=src.getContext('2d'),w=src.width,h=src.height,pixels=ctx.getImageData(0,0,w,h).data
  let left=w,right=0,top=h,bottom=0
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]>150){
   const id=(i-3)/4,x=id%w,y=Math.floor(id/w)
   left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
  }
  const pad=bg?8:5
  const cut=canvasArt(right-left+1+2*pad,bottom-top+1+2*pad,c=>{
   if(bg){c.fillStyle='#fff3da';c.fillRect(0,0,c.canvas.width,c.canvas.height)}
   else{
    for(let i=0;i<12;i++)c.drawImage(src,pad-left+4*Math.sin(i*.524),pad-top+4*Math.cos(i*.524))
    c.globalCompositeOperation='source-in';c.fillStyle='#fff8e5';c.fillRect(0,0,c.canvas.width,c.canvas.height);c.globalCompositeOperation='source-over'
   }
   c.drawImage(src,pad-left,pad-top)
  })
  sources[k]=cut
  return cards[k]=new T.MeshBasicMaterial({map:tex(cut),alphaTest:.48,side:T.DoubleSide})
 }
 const root=new T.Group();scene.add(root)
 let actors=[],index=-1,start=0,direction=1,turning=false,pending=0,level=0,angle=0,elevation=.37,zoom=1
 const rainGeo=new T.BufferGeometry(),rainPos=new T.BufferAttribute(new Float32Array(65*6),3)
 rainGeo.setAttribute('position',rainPos)
 const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xdaefff,transparent:true,opacity:.77}))
 rain.frustumCulled=false;scene.add(rain)
 function card([k,x,z,h,y=0]){
  const m=material(k),c=sources[k],w=k.startsWith('set')?10.18:h*c.width/c.height
  const o=add(root,quad,m,x,.025+y,z)
  o.castShadow=!k.startsWith('set');o.scale.set(w,h,1)
  o.userData={k,x,z,h,y,w,hit:-10000};actors.push(o)
 }
 function build(n){
  index=n;actors=[];root.clear();level=0
  const [bg,...parts]=layouts[n]
  card(['set'+bg,0,-2.55,3.42])
  if(bg===1||bg===2){card(['bush',-4.22,-.1,1.42]);card(['bush',4.3,.5,1.2])}
  parts.forEach(card)
 }
 function show3(n){
  $('#cue').textContent=prompts[n];pending=n;direction=n<index?-1:1
  start=performance.now();turning=index>=0&&index!==n
  if(!turning)build(n)
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
 }
 new ResizeObserver(resize).observe(canvas)
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
 function focus(){
  const d=Math.max(13.1,23.7/camera.aspect)/zoom
  camera.position.set(d*Math.sin(angle)*Math.cos(elevation),1.32+d*Math.sin(elevation),d*Math.cos(angle)*Math.cos(elevation))
  camera.lookAt(0,1.32,0)
 }
 function reset(){angle=0;elevation=.37;zoom=1}
 $('#center').onclick=reset
 $('#closer').onclick=()=>zoom=clamp(zoom+.12,.8,1.55)
 $('#farther').onclick=()=>zoom=clamp(zoom-.12,.8,1.55)
 const ray=new T.Raycaster()
 function pick(e){
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera)
  return ray.intersectObjects(actors,false).find(({object:o,uv})=>{
   const k=o.userData.k,c=sources[k]
   return !k.startsWith('set')&&k!=='bush'&&c.getContext('2d').getImageData(uv.x*c.width,(1-uv.y)*c.height,1,1).data[3]>110
  })?.object
 }
 let pointer,drag=0
 const mist=[]
 function splash(o){
  for(let j=0;j<7;j++){
   const dot=add(scene,quad,material('drop'),o.position.x,o.position.y+o.userData.h*.7,o.position.z+.1)
   dot.scale.set(.105,.15,1)
   mist.push({dot,start:performance.now(),x:dot.position.x,y:dot.position.y,v:(j-3)*.4})
  }
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY,angle,elevation]
  const edge=e.offsetX/canvas.clientWidth
  drag=!turning&&e.offsetY>canvas.clientHeight*.48?(edge>.82?1:edge<.18&&page>0?-1:0):0}
 canvas.onpointermove=e=>{
  if(!pointer){canvas.style.cursor=pick(e)?'pointer':'grab';return}
  if(drag){
   $('#cue').textContent=drag===1?'向左划，翻到下一页':'向右划，翻回上一页'
   return
  }
  angle=clamp(pointer[2]-(e.clientX-pointer[0])*.005,-.86,.86)
  elevation=clamp(pointer[3]+(e.clientY-pointer[1])*.004,.17,.82)
 }
 canvas.onpointercancel=()=>pointer=null
 canvas.onpointerup=e=>{
  if(pointer&&drag&&drag*(pointer[0]-e.clientX)>38){
   show((page+drag+12)%12);pointer=null;drag=0;return
  }
  if(drag)$('#cue').textContent=prompts[page]
  if(pointer&&Math.hypot(e.clientX-pointer[0],e.clientY-pointer[1])<7&&!turning){
   const o=pick(e);if(o)interact(o)
  }
  pointer=null
 }
 function interact(o){
  const k=o.userData.k
  let id=['bowl','pot','leaf'].indexOf(k),message=''
  if(id>=0){message=['叮！小铁盆','咚！空花盆','沙啦啦！大叶子'][id]
   if(index===9){level=id===level?level+1:id===0?1:0;message+='　'+level+' / 3';if(level===3){message='听，一场小雨下起来啦！';level=0;shower=performance.now()}}
  }else id=3
  if(index===2){level++;message=['一滴！','两滴！','三滴！口袋装满啦！'][(level-1)%3];if(level%3===0)shower=performance.now()}
  if(index===3&&k==='drop'){o.userData.found=true;message='找到水滴啦　'+actors.filter(a=>a.userData.found).length+' / 3'}
  if(index===4&&k==='cup'){id=-1;message='嘘……杯子里静悄悄的。'}
  if(index===6&&k==='drop'){id=0;message='叮！接住啦！'}
  if(index===7&&k==='cup')message='还在呀！'
  if(index===10&&k==='a2')message='原来在湿口袋里！'
  if(k==='snail')message='小蜗牛，找到你啦！'
  if(index===11&&k==='a8')message='噗嗒！这一滴，我最喜欢。'
  if(id>=0){const s=effects[id];s.currentTime=0;s.volume=.6;s.play().catch(()=>{})}
  if(k!=='snail'&&!(index===4&&k==='cup'))splash(o)
  o.userData.hit=performance.now()
  $('#cue').textContent=message||prompts[index]
 }
 let shower=-10000
 function pulse(id){
  const o=actors.find(a=>a.userData.k===['bowl','pot','leaf','drop'][id])
  if(o){o.userData.hit=performance.now();splash(o)}
 }
 let last=0
 function tick(now){
  requestAnimationFrame(tick)
  if(cover.open||!stage.offsetWidth||document.hidden||now-last<24)return
  last=now
  let t=now-start
  if(turning&&t>550&&index!==pending)build(pending)
  leaf.visible=turning&&t>270&&t<870
  if(leaf.visible)bend((t-270)/600,direction)
  let factor=turning?(t<300?1-t/300:clamp((t-840)/500)):clamp(t/540)
  if(t>1360)turning=false
  const open=factor*factor*(3-2*factor)
  root.visible=open>.01;root.position.z=-.22*(1-open)
  for(const o of actors){
   const {k,x,y,z,w,h,hit,found}=o.userData
   const dt=clamp((now-hit)/850),jump=Math.sin(dt*Math.PI),alive=k[0]==='a'
   o.rotation.x=(1-open)*Math.PI/2*(z>0?-1:1)
   o.rotation.z=jump*.13+(alive?.018*Math.sin(now*.002+x):0)
   o.position.y=.026+y*open+jump*.33
   if(k==='drop'&&index===6)o.position.y-=jump*1.85
   o.scale.set(w*(1+jump*.05),h*(1+jump*.07)*(found?.48:1),1)
  }
  rain.visible=open>.8&&([1,2,5].includes(index)||now-shower<2700)
  if(rain.visible){
   for(let i=0;i<65;i++){
    const y=4-(now*.004+i*.736)%4,x=(i*3.722)%10-5,z=(i*1.72)%4-2
    rainPos.setXYZ(i*2,x,y,z);rainPos.setXYZ(i*2+1,x-.032,y-.17,z)
   }
   rainPos.needsUpdate=true
  }
  for(let j=mist.length-1;j>=0;j--){
   const b=mist[j],dt=(now-b.start)/720
   if(dt>=1||turning){scene.remove(b.dot);mist.splice(j,1);continue}
   b.dot.position.x=b.x+b.v*dt
   b.dot.position.y=b.y+3*dt-4*dt*dt
   b.dot.scale.set(.11*(1-dt),.16*(1-dt),1)
  }
  focus();renderer.render(scene,camera)
 }
 resize();show3(page);requestAnimationFrame(tick)
 return {show:show3,pulse,reset,get ready(){return !turning},get current(){return index}}
}

