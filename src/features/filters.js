features.filters=({wrap,targets,label,button,make,jump,on,clean})=>{
 const input=make(wrap,'input','');
 input.type='search';input.placeholder=category==='blog'?'Find an article':'Search products';
 input.setAttribute('aria-label',input.placeholder);
 const summary=make(wrap,'output','');
 const results=make(wrap,'div','p6-results');
 function refresh(){
   const items=targets.filter(t=>t.textContent.toLowerCase().includes(input.value.trim().toLowerCase()));
   results.replaceChildren();
   summary.textContent=items.length+' matches';
   for(const item of items)button(results,'p6-entry',label(item)+'  ↗',()=>jump(item));
 }
 refresh();on(input,'input',refresh);
};
