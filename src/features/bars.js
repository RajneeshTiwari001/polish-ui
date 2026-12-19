features.bars=({wrap,make,targets,clean})=>{
 const rows=targets.map(t=>{
   const row=make(wrap,'div','p6-stat');
   const label=make(row,'span','');
   const bar=make(row,'progress','');
   return {label,bar,t};
 });
 function refresh(){
   const values=targets.map(t=>Number(t.querySelector('p')?.textContent)||0);
   const max=Math.max(1,...values);
   rows.forEach(({label,bar,t},i)=>{
     label.textContent=(t.querySelector('h3')?.textContent||'')+' · '+values[i];
     bar.setAttribute('aria-label',label.textContent);bar.max=max;bar.value=values[i];
   });
 }
 const observer=new MutationObserver(refresh);
 for(const t of targets)observer.observe(t,{childList:true,subtree:true,characterData:true});
 refresh();clean.push(()=>observer.disconnect());
};
