features.index=({wrap,targets,label,button,jump})=>{
 targets.forEach((target,i)=>button(wrap,'p6-entry',String(i+1).padStart(2,'0')+'   '+label(target)+'  ↗',()=>jump(target)));
};
