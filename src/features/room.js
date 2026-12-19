// Isometric projection. Each solid has an independent top and two shaded sides.
features.room=({wrap,button,jump,sections,on,life})=>{
 const project=(x,y,z)=>[350+(x-y)*3.08,319+(x+y)*1.49-z*3.32];
 const faces=[];
 function box(x,y,z,w,d,h,top,left,right){
   const p=(a,b,c)=>project(x+a*w,y+b*d,z+c*h).join(',');
   for(const [color,points] of [[left,[p(0,1,0),p(1,1,0),p(1,1,1),p(0,1,1)]],[right,[p(1,0,0),p(1,1,0),p(1,1,1),p(1,0,1)]],[top,[p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1)]]]){
     faces.push('<polygon points="'+points.join(' ')+'" fill="'+color+'"/>');
   }
 }
 const oak=['#efbd7a','#b47244','#874424'],green=['#548775','#225144','#103e39'],coal=['#445762','#192635','#111d2b'],leaf=['#90c950','#418140','#225939'];
 box(0,0,-5,100,100,5,...green);
 for(let i=0;i<100;i+=5)box(i,0,0,4.92,100,.4,i%10?'#dba66e':'#ebb97c','#bc8040','#a7744c');
 box(-3,0,0,3,100,82,'#cbe5cc','#548373','#93b9a3');
 box(0,-3,0,100,3,82,'#d4e5ce','#619480','#355544');
 box(0,37,30,2,50,42,...oak);
 box(2,38,32,1,48,39,'#fffdee','#fffdee','#fff2c0');
 for(const y of [38,54,70,85])box(3,y,31,1,1,40,...oak);
 box(3,38,53,1,48,1,...oak);
 box(6,3,42,28,1,28,...oak);box(8,4,44,24,1,24,...coal);
 for(let i=0;i<6;i++)box(10+i*3,5,47,2,1,4+i*2,...leaf);
 box(57,3,0,33,12,68,...green);
 for(let k=0;k<4;k++){
   box(57,4,3+k*16,33,12,1,...oak);
   for(let i=0;i<8;i++)box(59+i*3.6,9,4+k*16,3,6,7+(i+k)%6,...[oak,coal,leaf,['#fa8455','#e36641','#aa3920']][(i+k*3)%4]);
 }
 box(24,44,1,52,36,.4,'#297672','#266455','#154338');
 for(const x of [14,65])for(const y of [26,44])box(x,y,1,3,3,25,...coal);
 box(10,22,26,63,27,3,...oak);
 box(26,30,29,4,5,8,...coal);
 box(16,31,35,31,2,19,...coal);
 box(17,33,36,29,.5,17,'#57cee0','#193b58','#046877');
 for(let i=0;i<6;i++)box(19+i%3*2,34,38+i*2,8+(i*7)%14,.4,.7,...(i%2?leaf:oak));
 box(26,40,29,19,6,1,...coal);
 for(let i=0;i<10;i++)box(27+1.7*i,41,30,1,4,.3,...green);
 box(60,29,29,2,2,12,...oak);box(56,26,41,10,8,8,'#fff8ca','#ffe591','#ffae48');
 const orange=['#ffac6b','#d76232','#97331b'];
 box(49,59,1,4,4,16,...coal);box(40,52,17,20,18,4,...orange);box(40,67,21,20,3,19,...orange);
 for(const [x,y] of [[12,76],[82,27]]){
   box(x,y,1,10,10,13,...orange);
   for(let i=0;i<9;i++)box(x+4+6*Math.cos(i*2),y+4+5*Math.sin(i*2),13,3,4,10+i*2,...leaf);
 }
 wrap.innerHTML='<svg viewBox="0 0 700 660" aria-hidden="true">'+faces.join('')+'</svg>';
 const svg=wrap.firstChild;
 for(const [key,x,y] of [['projects',29,37],['skills',80,30],['contact',55,78]]){
   const target=sections.find(s=>s.id.toLowerCase().includes(key));
   if(!target)continue;
   const b=button(wrap,'p6-hot',key,()=>jump(target));
   b.style.left=x+'%';b.style.top=y+'%';
   on(b,'pointerenter',()=>{if(!life.stopped){svg.style.transformOrigin=x+'% '+y+'%';svg.style.scale=1.09;}});
   on(b,'pointerleave',()=>svg.style.scale=1);
 }
};
