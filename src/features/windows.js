features.windows=({wrap,make,button,on,sections,label,jump,host})=>{
 const dock=make(wrap,'div','p6-dock');
 const panes=new Map();
 let z=1;
 const items=[host,...sections];
 function open(el){
   const pane=panes.get(el);
   pane.hidden=false;pane.style.zIndex=++z;
 }
 items.forEach((el,i)=>{
   const title=i?label(el):'Profile';
   const pane=make(wrap,'div','p6-window');panes.set(el,pane);
   pane.style.left=(i?11+(i%2)*10:2)+'%';pane.style.top=(i?14+(i%2)*6:2)+'%';
   pane.hidden=true;
   const bar=make(pane,'div','p6-bar');
   for(const [action,fn] of [['Close',()=>{pane.hidden=true;pane.classList.remove('max');}],['Minimize',()=>pane.hidden=true],['Maximize',()=>pane.classList.toggle('max')]]){
     const b=button(bar,'p6-dot','',fn);b.setAttribute('aria-label',action+' '+title);b.title=action;
   }
   make(bar,'strong','',title);
   const content=make(pane,'div','p6-content');
   if(!i)make(content,'div','p6-smile','☻');
   make(content,'strong','',i?title:el.querySelector('h1').textContent.trim().split(/\n/)[0]);
   make(content,'p','',(el.querySelector('p')?.textContent||'').trim().slice(0,170));
   const children=el.querySelectorAll('h3');
   if(children.length)children.forEach(c=>button(content,'p6-file',c.textContent,()=>jump(c.parentElement)));
   else if(i)button(content,'p6-file','Open section ↗',()=>jump(el));
   on(pane,'pointerdown',()=>open(el));
   let drag;
   on(bar,'pointerdown',e=>{
     if(e.target.closest('button')||pane.classList.contains('max'))return;
     drag=[e.clientX-pane.offsetLeft,e.clientY-pane.offsetTop];
     bar.setPointerCapture(e.pointerId);
   });
   on(bar,'pointermove',e=>{
     if(!drag)return;
     pane.style.left=Math.max(0,Math.min(wrap.clientWidth-pane.offsetWidth,e.clientX-drag[0]))+'px';
     pane.style.top=Math.max(0,Math.min(wrap.clientHeight-120,e.clientY-drag[1]))+'px';
   });
   on(bar,'lostpointercapture',()=>drag=null);
   const icon=button(dock,'p6-icon',title.slice(0,2),()=>open(el));
   icon.title=title;icon.setAttribute('aria-label','Open '+title);
 });
 open(host);
 if(items.length>1)open(items.find(el=>el.id==='projects')||items[1]);
};
