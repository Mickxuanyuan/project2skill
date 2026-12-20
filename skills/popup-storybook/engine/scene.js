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
  const src=paperAssets[k],bg=backgrounds.has(k)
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
  const m=material(k),c=sources[k],w=backgrounds.has(k)?10.18:h*c.width/c.height
  const o=add(root,quad,m,x,.025+y,z)
  o.castShadow=!backgrounds.has(k);o.scale.set(w,h,1)
  o.userData={k,x,z,h,y,w,hit:-10000};actors.push(o)
 }
 function build(n){
  index=n;actors=[];root.clear();level=0
  shower=-10000
  pages[n].layers.forEach(card)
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
   return !backgrounds.has(k)&&c.getContext('2d').getImageData(uv.x*c.width,(1-uv.y)*c.height,1,1).data[3]>110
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
   show((page+drag+pages.length)%pages.length);pointer=null;drag=0;return
  }
  if(drag)$('#cue').textContent=prompts[page]
  if(pointer&&Math.hypot(e.clientX-pointer[0],e.clientY-pointer[1])<7&&!turning){
   const o=pick(e);if(o)interact(o)
  }
  pointer=null
 }
 let shower=-10000
 function interact(o){trigger(o.userData.k)}
 function pulse(id,success=false){
  if(index!==page)return
  const o=actors.find(a=>a.userData.k===id)
  if(o){o.userData.hit=performance.now();if(pages[index].splash)splash(o)}
  if(success&&pages[index].celebrate==='rain')shower=performance.now()
 }
 let last=0
 function tick(now){
  requestAnimationFrame(tick)
  if(!stage.offsetWidth||document.hidden||now-last<24)return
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
   
   o.scale.set(w*(1+jump*.05),h*(1+jump*.07)*(found?.48:1),1)
  }
  rain.visible=open>.8&&(pages[index].rain||now-shower<2700)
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

