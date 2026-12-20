const paperAssets={}
function canvasArt(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'))
 return c
}
function propArt(key,w,h,draw){
 paperAssets[key]=canvasArt(w,h,c=>{
 c.lineWidth=3;c.lineJoin='round';c.lineCap='round';c.strokeStyle='#543c31'
 const path=(s,col)=>{let a=new Path2D(s);if(col){c.fillStyle=col;c.fill(a)}c.stroke(a)}
 const oval=(x,y,a,b,col)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=col;c.fill();c.stroke()}
 const paint=(...colors)=>{const g=c.createLinearGradient(0,0,w,0);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 draw(c,path,oval,paint)
 c.globalCompositeOperation='source-atop'
 for(let i=0;i<w*h/6;i++){c.fillStyle=i%2?'#fff7cd26':'#67361112';c.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}
 })
}
propArt('bowl',300,164,(c,p,o,g)=>{
 p('M9 138 Q28 91 69 25L230 25 Q276 83 291 138 Q151 175 9 138',g('#414c62','#afbdbe','#fff9de','#718292','#dce1dc','#3d515d'))
 o(150,26,81,20,'#d4ded9');o(150,26,60,12,'#84959a')
 p('M6 136 Q150 168 294 136L293 145Q153 179 6 145Z','#fff2cf')
})
propArt('pot',220,190,(c,p,o,g)=>{
 p('M21 39L199 39L170 173Q110 198 50 173Z',g('#8a3920','#f79b52','#c85a2b','#873e27'))
 p('M9 30L211 30L204 65Q100 94 16 65Z','#d87842')
 o(110,30,101,24,'#ffc789');o(110,30,84,16,'#753421')
})
propArt('leaf',300,156,(c,p,o,g)=>{
 p('M7 128Q70 -70 257 58L294 41L294 50L258 68Q195 206 7 128',g('#496829','#92b537','#295e35'))
 c.strokeStyle='#e5dd89';p('M14 127Q110 112 257 62')
 for(let i=0;i<5;i++)p('M'+(65+35*i)+' '+(111-9*i)+'l16 -48m-16 48l48 27')
})
propArt('cup',230,190,(c,p,o,g)=>{
 p('M156 48C249 14 249 151 156 145L160 126C215 132 222 48 162 70Z','#adcfd3')
 p('M9 30H175L161 164Q91 201 21 164Z',g('#39728d','#a6dcec','#659db1','#36637b'))
 o(92,30,83,24,'#f8dfaa');o(92,31,72,17,'#78b9d2')
})
propArt('drop',100,144,(c,p,o)=>{
 c.strokeStyle='#f8ffff';p('M50 4Q8 72 8 95C8 155 92 155 92 95Q92 69 50 4','#59b6de');o(34,87,6,13,'white')
})
propArt('snail',180,120,(c,p,o)=>{
 p('M8 104Q46 88 119 84L139 45Q188 42 157 99Q104 119 8 104','#fed398')
 o(75,56,44,43,'#c67c3d');c.strokeStyle='#623720'
 p('M73 61C89 50 64 39 61 60C61 83 104 81 100 51C98 17 40 19 41 61M140 52L133 24M156 50L168 22')
 o(133,24,5,5,'#47281c');o(168,22,5,5,'#47281c')
})
propArt('bush',340,180,(c,p,o,g)=>{
 for(let i=0;i<10;i++){
 c.save();c.translate(45+25*i,165);c.rotate(-.85+i*.19);let l=100+48*Math.sin(i*3)**2
 p('M0 0Q-75 -60 0 -'+l+'Q59 -53 0 0',i%2?'#568250':'#306d5e');c.strokeStyle='#acc277';p('M0 0V-'+(l-22));c.restore()
 }
 for(let i=0;i<13;i++)o(95+Math.cos(i*2)*35,108+Math.sin(i*4)*32,16,15,i%2?'#abbfea':'#e0b6d3')
})
