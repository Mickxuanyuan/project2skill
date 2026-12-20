const $=s=>document.querySelector(s), pages=story.pages
const backgrounds=new Set(pages.map(p=>p.layers[0][0]))
const prompts=pages.map(p=>p.hint||'试着点一下角色')
const voice=new Audio(),toc=$('select'),play=$('#play')
const sounds=new Map(Object.entries(story.sounds||{}).map(([k,v])=>[k,new Audio(v)]))
let page=0,progress=0,continuous=true,view
document.title=$('strong').textContent=story.title
pages.forEach((p,i)=>toc.add(new Option((i+1)+' / '+pages.length+' · '+p.name,i)))
function trigger(key){
 const p=pages[page],seq=p.sequence||[],s=sounds.get(key)
 if(s){s.currentTime=0;s.play().catch(()=>{})}
 progress=key===seq[progress]?progress+1:key===seq[0]?1:0
 const won=seq.length>0&&progress===seq.length
 $('#cue').textContent=won?p.success||'完成啦！':prompts[page]+(seq.length?'　'+progress+' / '+seq.length:'')
 if(won)progress=0
 view?.pulse(key,won)
}
function flat(p){
 $('#flat').replaceChildren(...p.layers.map(([id,x,z,h,y=0],i)=>{
  const img=new Image()
  img.src=paperAssets[id].toDataURL()
  if(i){
   img.style.cssText='height:'+h*18+'%;left:'+(50+x*8)+'%;bottom:'+(20-z*7+y*15)+'%'
   img.onclick=()=>trigger(id)
  }
  return img
 }))
}
function show(n,start=!voice.paused){
 voice.pause();sounds.forEach(a=>a.pause())
 page=n;progress=0;toc.value=n
 const p=pages[n]
 $('#words').textContent=p.lines.join(' ')
 $('#cue').textContent=prompts[n]
 $('#prev').disabled=n===0;$('#next').textContent=n===pages.length-1?'回到开头':'下一页'
 $('#choices').replaceChildren(...Array.from(new Set(p.sequence||[]),key=>{
  const b=document.createElement('button')
  b.textContent=story.labels?.[key]||key;b.onclick=()=>trigger(key)
  return b
 }))
 if(view)view.show(n);else flat(p)
 play.disabled=!p.audio
 if(p.audio)voice.src=p.audio
 else voice.removeAttribute('src')
 label()
 if(start&&p.audio)listen()
}
function label(){
 play.textContent=!pages[page].audio?'共读页':voice.ended?'重听本页':voice.paused?'▶ 听故事':'暂停'
}
function listen(){voice.play().catch(e=>{if(e.name!=='AbortError')$('#cue').textContent='未能播放，请检查音频或再次点击'})}
voice.onplay=voice.onpause=label
voice.ontimeupdate=()=>{
 const p=pages[page]
 if(!p.audio||voice.paused)return
 const i=p.times.findLastIndex(t=>t<=voice.currentTime)
 if(i>=0)$('#words').textContent=p.lines[i]
}
voice.onended=()=>{if(continuous&&page<pages.length-1)show(page+1,true);else label()}
play.onclick=()=>voice.paused?listen():voice.pause()
$('#auto').onclick=e=>{continuous=!continuous;e.target.textContent=continuous?'连播开':'连播关'}
$('#prev').onclick=()=>show(Math.max(0,page-1))
$('#next').onclick=()=>show((page+1)%pages.length)
toc.onchange=()=>show(+toc.value)
async function init(){
 await Promise.all(Object.entries(story.images).map(async ([key,url])=>{
  const img=new Image();img.src=url;await img.decode()
  paperAssets[key]=canvasArt(img.width,img.height,c=>c.drawImage(img,0,0))
 }))
 try{view=createBook();$('#status').textContent='拖动换视角 · 从书角向内划翻页'}
 catch(e){console.warn(e);$('#tools').hidden=$('#theatre').hidden=true;$('#flat').hidden=false;$('#status').textContent='已切到平面共读'}
 show(0,false)
}
init().catch(e=>$('#status').textContent='请检查插图文件：'+e.message)