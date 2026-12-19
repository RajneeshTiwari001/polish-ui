features.reader=({wrap,targets,make,button,jump,clean})=>{
 const text=targets.map(x=>x.textContent).join(' ');
 make(wrap,'span','',Math.max(1,Math.ceil(text.split(/\s+/).length/220))+' min read');
 let size=20;
 const saved=targets.map(el=>el.style.fontSize);
 function set(n){size=Math.max(16,Math.min(32,size+n));targets.forEach(t=>t.style.fontSize=size+'px');}
 button(wrap,'','A−',()=>set(-2));
 button(wrap,'','A+',()=>set(2));
 button(wrap,'','Read ↓',()=>jump(targets[0]));
 clean.push(()=>targets.forEach((t,i)=>t.style.fontSize=saved[i]));
};
