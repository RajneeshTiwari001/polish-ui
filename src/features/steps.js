features.steps=({wrap,targets,label,button,jump,on,life,host})=>{
 const items=targets.map((target,i)=>button(wrap,'p6-step',(i+1)+'   '+label(target),()=>jump(target)));
 function update(){
   const p=Math.max(0,-host.getBoundingClientRect().top/Math.max(1,host.offsetHeight));
   items.forEach((el,i)=>el.classList.toggle('current',i===Math.min(items.length-1,Math.floor(p*items.length))));
 }
 update();on(window,'scroll',update,{passive:true});
};
