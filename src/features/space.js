// Perspective star field, a parametrically shaded planet and layered mountain silhouettes.
features.space=({wrap,make,on,life,clean,targets,label,button,jump,host})=>{
 const canvas=make(wrap,'canvas','');canvas.setAttribute('aria-hidden','true');
 const ctx=canvas.getContext('2d');
 let seed=105;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const stars=Array.from({length:940},()=>[rand()*2-1,rand()*2-1,rand()+.45]);
 const planet=document.createElement('canvas');planet.width=planet.height=860;
 const c=planet.getContext('2d');
 c.translate(430,430);c.rotate(-.42);
 const ring=front=>{
   for(let i=320;i<425;i+=.8){
     c.beginPath();c.ellipse(0,0,i,i*.205,0,front?0:Math.PI,front?Math.PI:2*Math.PI);
     c.strokeStyle='rgba(254,195,150,'+(i>376&&i<386?.03:rand()*.7)+')';c.stroke();
   }
 };
 ring(false);
 c.save();c.beginPath();c.arc(0,0,225,0,Math.PI*2);c.clip();
 c.fillStyle='#bf6b49';c.fillRect(-225,-225,450,450);
 for(let i=-260;i<245;i+=.65){
   c.beginPath();c.moveTo(-226,i);c.quadraticCurveTo(0,i+80*Math.sqrt(Math.max(0,1-i*i/70000)),226,i);
   c.strokeStyle='hsla('+(16+rand()*20)+',72%,'+(18+rand()*65)+'%,'+(.2+rand()*.6)+')';
   c.lineWidth=rand()*5;c.stroke();
 }
 const shade=c.createLinearGradient(-210,-110,120,90);
 ['#ffe4c899','#ff824022','#3c132cbc','#100d21fc'].forEach((v,i)=>shade.addColorStop(i/3,v));
 c.fillStyle=shade;c.fillRect(-225,-225,450,450);
 const rim=c.createRadialGradient(0,0,196,0,0,226);rim.addColorStop(0,'#ffffff00');rim.addColorStop(1,'#ffd4afaa');
 c.fillStyle=rim;c.fillRect(-225,-225,450,450);c.restore();ring(true);
 const ridges=Array.from({length:5},()=>Array.from({length:260},(_,i)=>Math.sin(i*.07)*.04+Math.sin(i*.19)*.018+rand()*.018));
 let frame=0;
 function draw(){
   frame=0;
   const w=canvas.width,h=canvas.height;
   const depth=life.stopped?0:Math.min(1,Math.max(0,-host.getBoundingClientRect().top/host.clientHeight));
   const sky=ctx.createLinearGradient(0,0,0,h);
   ['#050718','#111833','#4d384f','#f19670','#231e31'].forEach((v,i)=>sky.addColorStop([0,.45,.7,.84,1][i],v));
   ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
   for(const [x,y,z] of stars){
     const d=z-depth*.32;
     ctx.fillStyle='rgba(255,245,220,'+Math.min(.95,.48/d)+')';ctx.fillRect(w*(.5+x/d),h*(.5+y/d),1.2/d,1.2/d);
   }
   const mobile=w<h;
   const size=(mobile?w*1.13:Math.min(w*.75,h*1.31))*(1+depth*.42);
   ctx.drawImage(planet,w*(mobile?.7:.81)-size/2,h*(mobile?.69:.39)-size/2-depth*h*.13,size,size);
   const light=ctx.createRadialGradient(.43*w,.84*h,0,.43*w,.84*h,w*.31);
   ['#fffed8','#ffac69bb','#fd8d6700'].forEach((v,i)=>light.addColorStop([0,.15,1][i],v));
   ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
   ridges.forEach((points,j)=>{
     ctx.fillStyle=['#69404c','#4e3348','#34283d','#1a1b32','#090c1d'][j];
     ctx.beginPath();ctx.moveTo(0,h);
     points.forEach((n,i)=>{
       const x=i/259;
       ctx.lineTo(x*w,h*(.85+j*.042+n-Math.abs(x-.44)*(.44-j*.035)-depth*j*.027));
     });
     ctx.lineTo(w,h);ctx.fill();
   });
 }
 function request(){if(!frame)frame=requestAnimationFrame(draw);}
 const observer=new ResizeObserver(()=>{
   const dpr=Math.min(devicePixelRatio,life.level==='lite'?1:1.7);
   canvas.width=wrap.clientWidth*dpr;canvas.height=wrap.clientHeight*dpr;request();
 });
 observer.observe(wrap);on(window,'scroll',request,{passive:true});life.resume=request;
 clean.push(()=>{observer.disconnect();cancelAnimationFrame(frame);});
 if(targets[0])button(wrap,'p6-waypoint','◉  '+label(targets[0]),()=>jump(targets[0]));
};
