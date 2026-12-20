const $=s=>document.querySelector(s)
const voice=new Audio(),effects=[0,1,2,3].map(k=>new Audio('audio/'+k+'.wav'))
const objects=[[30,84,0],[50,84,1],[70,84,2]]
const spots=[[[76,61,3]],[[80,23,3]],[[54,53,3]],[[56,63,3]],[[53,71,3]],[[20,74,0],[50,74,1],[80,78,2]],[[72,20,0]],[[65,35,3]],objects,[[24,83,0],[48,83,1],[75,87,2]],[[39,74,3]],[[48,21,3]]]
const tips=['摸摸弯弯的月牙兜','找找招牌上的小蜗牛','点一下鼓鼓的口袋','湿线头在哪儿？','听听蓝杯子里的水','点铁盆、花盆和叶子，听听有什么不同','接住最后一滴雨','点亮窗台上的蓝杯子','试着敲一段自己的小雨','跟着弯弯，奏一场大雨吧','猜一猜，哪里还藏着雨？','点点鼻尖，送给妹妹最后一滴雨']
const fx={1:{2:0,4:0},2:{2:0},5:{1:0,2:1,3:2},6:{4:0},9:{0:0,1:1,2:2,5:0},11:{1:0}}
const play=$('#play'),toc=$('#toc'),seek=$('#seek'),auto=$('#auto'),box=$('#notes')
let page=0,current=-1,continuous=true,version=0
function chime(index){
 const [x,y,k]=spots[page][index],s=effects[k]
 s.currentTime=0;s.volume=.52;s.play().catch(()=>{})
 if(window.paperView)window.paperView.pulse(k)
 const note=document.createElement('b')
 note.style.left=x+'%';note.style.top=y+'%';note.textContent=['叮！','咚！','沙啦啦','噗嗒'][k]
 box.append(note)
 note.animate([{translate:'0 0',opacity:1},{translate:'0 -40px',opacity:0}],950).onfinish=()=>note.remove()
}
function sync(){
 const p=pages[page]
 seek.value=voice.duration?voice.currentTime*1000/voice.duration:0
 const i=p.times.findLastIndex(t=>t<=voice.currentTime)
 if(current===i)return
 current=i
 document.querySelectorAll('p').forEach((el,j)=>el.classList.toggle('active',j===i))
 const hit=fx[page]?.[i]
 if(hit!==undefined&&!voice.paused)chime(hit)
}
async function listen(){
 const id=version
 try{await voice.play()}catch(e){
  if(id!==version||e.name==='AbortError')return
  play.textContent='▶ 开始听故事';document.body.classList.add('blocked')
  $('aside').textContent=e.name==='NotAllowedError'?'点「开始听故事」，就能从这页听下去。':'音频未加载，请检查 audio 文件夹'
 }
}
function show(n,start=!document.body.classList.contains('manual')){
 version++;voice.pause();effects.forEach(s=>s.pause())
 page=n;current=-1;seek.value=0
 const p=pages[n]
 toc.value=n
 $('#picture').src='art/'+(n+1)+'.webp'
 $('#picture').alt=p.name+'。'+p.lines.join('')
 $('#folio').textContent=String(n+1).padStart(2,'0')+'   /   12'
 $('h1').textContent=p.name
 $('#lines').replaceChildren(...p.lines.map(l=>{const t=document.createElement('p');t.textContent=l;return t}))
 $('aside').textContent=tips[n]
 $('#back').disabled=!n
 $('#forward').textContent=n===11?'↺':'›'
 $('#forward').ariaLabel=n===11?'回到第一页':'下一页'
 $('#drops').innerHTML=[1,2,5].includes(n)?Array.from({length:30},(_,j)=>'<i style="left:'+j*3.7+'%;animation-delay:-'+Math.random()+'s;animation-duration:'+(Math.random()*.6+.6)+'s"></i>').join(''):''
 box.replaceChildren()
 spots[n].forEach(([x,y,k],j)=>{
  const b=document.createElement('button')
  b.style.left=x+'%';b.style.top=y+'%';b.ariaLabel=spots[n].length>1?['铁盆','花盆','大叶子'][k]:tips[n]
  b.onclick=()=>chime(j);box.append(b)
 })
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  $('article').animate([{transform:'rotateY(-65deg)',opacity:.4},{transform:'rotateY(0)',opacity:1}],460)
 voice.src='audio/p'+(n+1)+'.mp3'
 play.textContent='▶ 听故事'
 if(window.paperView)window.paperView.show(n)
 if(start)listen()
}
pages.forEach((p,i)=>toc.add(new Option((i+1)+' · '+p.name,i)))
voice.ontimeupdate=sync
voice.onplaying=()=>{document.body.classList.remove("manual");document.body.classList.remove('blocked');play.textContent='Ⅱ 暂停';$('aside').textContent=tips[page]}
voice.onpause=()=>{if(voice.paused)play.textContent='▶ 继续听'}
voice.onended=()=>{
 if(continuous&&page<11)show(page+1,true)
 else play.textContent=page===11?'↺ 再听一遍':'↺ 重听本页'
}
play.onclick=()=>{if(voice.ended)show(page===11?0:page);else if(voice.paused)listen();else voice.pause()}
auto.onclick=()=>{continuous=!continuous;auto.textContent=continuous?'连播开':'连播关';auto.setAttribute('aria-pressed',continuous)}
seek.oninput=()=>{if(voice.duration)voice.currentTime=voice.duration*seek.value/1000}
toc.onchange=()=>show(+toc.value)
$('#forward').onclick=()=>show((page+1)%12)
$('#back').onclick=()=>show(Math.max(0,page-1))
document.onkeydown=e=>{
 if(cover.open||e.target===toc||e.target===seek)return
 if(e.key==='ArrowLeft')$('#back').click()
 if(e.key==='ArrowRight')$('#forward').click()
}

const cover=$('#cover')
let initial=pages[+location.hash.slice(1)-1]?+location.hash.slice(1)-1:0
show(initial,false)
cover.showModal()
cover.oncancel=e=>e.preventDefault()
function enter(listenNow){
 cover.close()
 document.body.classList.toggle('manual',!listenNow)
 if(continuous!==listenNow)auto.click()
 show(initial,listenNow)
 initial=0
}
$('#begin').onclick=()=>enter(true)
$('#quiet').onclick=()=>enter(false)
$('#home').onclick=()=>{voice.pause();effects.forEach(e=>e.pause());cover.showModal()}


