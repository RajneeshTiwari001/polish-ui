features.meter=({wrap,make,targets,clean})=>{
 const meter=make(wrap,'strong','p6-meter');
 const total=document.getElementById('total-tasks'),done=document.getElementById('completed-tasks');
 const refresh=()=>{
   if(!total||!done){meter.textContent=targets.length+' KPIs';return;}
   const percent=Number(total.textContent)>0?Math.round(100*Number(done.textContent)/Number(total.textContent)):0;
   meter.style.setProperty('--progress',percent+'%');meter.textContent=percent+'%';
 };
 const observer=new MutationObserver(refresh);
 for(const el of [total,done])if(el)observer.observe(el,{childList:true,subtree:true,characterData:true});
 refresh();clean.push(()=>observer.disconnect());
};
