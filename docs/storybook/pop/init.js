let theatre
const mode=$('#mode')
function switchMode(on){
 document.body.classList.toggle('paper',on)
 mode.textContent=on?'看插画':'立体书'
 if(on&&theatre)theatre.show(page)
}
mode.onclick=()=>switchMode(!document.body.classList.contains('paper'))
async function boot(){
 await Promise.all(Object.entries(atlas).map(async ([k,url])=>{
  const img=new Image();img.src="pop/"+url;await img.decode()
  paperAssets[k]=canvasArt(img.width,img.height,c=>c.drawImage(img,0,0))
 }))
 switchMode(true)
 window.paperView=theatre=createBook()
 mode.disabled=false
 $('#world').addEventListener('webglcontextlost',()=>{
  switchMode(false);mode.disabled=true;mode.textContent='插画模式'
 })
}
boot().catch(e=>{console.error(e);switchMode(false);mode.textContent='3D 不可用';mode.title=e.message;mode.disabled=true})

