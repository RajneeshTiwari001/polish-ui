features.physics=({wrap,button,targets,label,jump,on,life,loop,clean,query})=>{
 const source=[...new Set([...targets,...query('.skill-card')])].slice(0,7);
 if(!source.length)return;
 let W,H,hold;
 const bodies=source.map((item,i)=>{
   const el=button(wrap,'p6-ball',label(item).slice(0,19),e=>{if(!el.moved||!e.detail)jump(item);el.moved=false;});
   el.title=label(item);
   const b={el,x:0,y:0,vx:0,vy:0,r:0};
   on(el,'pointerdown',e=>{
     el.setPointerCapture(e.pointerId);
     hold=b;el.moved=false;b.ox=e.clientX-b.x;b.oy=e.clientY-b.y;
   });
   on(el,'pointermove',e=>{
     if(hold!==b)return;
     const x=e.clientX-b.ox,y=e.clientY-b.oy;
     if(Math.hypot(x-b.x,y-b.y)>2)el.moved=true;
     b.vx=Math.max(-800,Math.min(800,(x-b.x)*30));
     b.vy=Math.max(-800,Math.min(800,(y-b.y)*30));
     b.x=x;b.y=y;paint(b);
   });
   on(el,'lostpointercapture',()=>{hold=null;});
   return b;
 });
 function paint(b){
   b.x=Math.max(b.r,Math.min(W-b.r,b.x));b.y=Math.max(b.r,Math.min(H-b.r,b.y));
   b.el.style.transform='translate('+(b.x-b.r)+'px,'+(b.y-b.r)+'px) rotate('+((b.x/W-.5)*30)+'deg)';
 }
 function reset(){
   W=wrap.clientWidth;H=wrap.clientHeight;if(!W||!H)return;
   const cols=Math.min(W<550?3:6,bodies.length);
   bodies.forEach((b,i)=>{
     b.r=Math.min(W/(cols*2.24),H/(Math.ceil(bodies.length/cols)*2.18),92);
     b.x=(i%cols+.5)*W/cols;b.y=H-b.r-Math.floor(i/cols)*2.1*b.r-indexOffset(i);
     b.el.style.width=b.el.style.height=2*b.r+'px';
     b.el.style.fontSize=Math.max(10,b.r*.29)+'px';
     paint(b);
   });
 }
 function indexOffset(i){return life.stopped?0:(i%3)*24;}
 const resize=new ResizeObserver(reset);resize.observe(wrap);clean.push(()=>resize.disconnect());reset();
 loop(dt=>{
   if(!W||!H)return;
   for(let step=0;step<3;step++){
    const h=dt/3;
    for(const b of bodies)if(b!==hold){
      b.vy+=950*h;b.x+=b.vx*h;b.y+=b.vy*h;
      if(b.y>=H-b.r){b.vy=-Math.abs(b.vy)*.52;b.vx*=.97;}
      if(b.x<=b.r||b.x>=W-b.r)b.vx*=-.7;
      if(b.y<=b.r)b.vy=Math.abs(b.vy);
      paint(b);
    }
    bodies.forEach((a,i)=>bodies.slice(i+1).forEach(b=>{
      const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01;
      if(d>=a.r+b.r)return;
      const x=dx/d,y=dy/d,delta=(a.r+b.r-d)/(hold===a||hold===b?1:2);
      const impulse=Math.max(0,(a.vx-b.vx)*x+(a.vy-b.vy)*y)*.8;
      if(a!==hold){a.x-=delta*x;a.y-=delta*y;a.vx-=impulse*x;a.vy-=impulse*y;}
      if(b!==hold){b.x+=delta*x;b.y+=delta*y;b.vx+=impulse*x;b.vy+=impulse*y;}
    }));
   }
 });
};
