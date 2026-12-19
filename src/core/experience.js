const features = Object.create(null);
function experience(page,life,m){
  const body=document.body;
  const {attr,on,clean}=life;
  attr(body,'data-p6',m.layout);
  attr(body,'data-skin',m.key);
  const face={heavy:'Impact,"Arial Black",Arial,sans-serif',serif:'Georgia,"Times New Roman",serif',sans:'system-ui,sans-serif',mono:'ui-monospace,monospace'};
  const theme=life.add(document.head,'style','theme');
  if(source?.nonce)theme.nonce=source.nonce;
  theme.textContent='body[data-p6]{--base:'+m.bg+';--fg:'+m.fg+';--face:'+face[m.font]+';--weight:'+({serif:400,heavy:900}[m.font]||700)+'}';
  const isDash=category==='dashboard';
  const host=isDash?page.dashboard.querySelector('[data-p3=deck]'):page.hero;
  const selector={portfolio:'.project-card,#projects article',landing:'.feature-card,.pricing-card',blog:'main article,.post-card,.post-content,[data-polish-article]',business:'.service-card,.testimonial,[data-polish-service]',ecommerce:'.product-card,[data-polish-product]',dashboard:'.summary-cards .card'}[category];
  const query=s=>Array.from(document.querySelectorAll(s));
  const sections=query('main > section').filter(e=>e!==page.hero);
  const cards=query(selector).filter(e=>!e.parentElement.closest(selector));
  const targets=cards.length?cards:sections;
  const label=el=>(el?.querySelector('h1,h2,h3,h4,[data-title]')?.textContent||el?.getAttribute('aria-label')||el?.textContent||'').trim().replace(/\s+/g,' ').slice(0,72);
  const jump=el=>{
    if(!el)return;
    el.scrollIntoView({behavior:life.stopped?'instant':'smooth',block:'center'});
    const focus=el.querySelector('a,button,input,select');
    if(focus)focus.focus({preventScroll:true});
    if(!life.stopped)el.animate([{outline:'3px solid currentColor'},{outline:'3px solid transparent'}],{duration:1450});
  };
  if(!host)return;
  if(!targets.length && ["reader","index","filters","steps","gallery","display","vinyl","physics"].includes(m.feature)){scene(host,life);return;}
  if(!isDash&&['poster','terminal'].includes(config.hero))return;
  if(config.object!=='auto'||['ring','knot','bloom','wave'].includes(m.feature)){
    scene(host,life);return;
  }
  const wrap=life.add(host,'div','experience');
  wrap.className='p6-art p6-'+m.feature;
  function make(parent,tag,cls,text){
    const el=document.createElement(tag);
    el.className=cls;
    if(text!==undefined)el.textContent=text;
    parent.append(el);
    return el;
  }
  function button(parent,cls,title,click){
    const b=make(parent,'button',cls,title);
    b.type='button';on(b,'click',click);
    return b;
  }
  function loop(draw){
    let visible=false,id,last=0;
    const tick=t=>{
      if(!visible||life.stopped||document.hidden)return;
      if(t-last>=({lite:60,balanced:32,ultra:15}[life.level])){draw(Math.min(45,t-last)/1000);last=t;}
      id=requestAnimationFrame(tick);
    };
    const wake=()=>{cancelAnimationFrame(id);if(visible&&!life.stopped&&!document.hidden)id=requestAnimationFrame(tick);};
    const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake();});
    observer.observe(wrap);life.resume=wake;
    on(document,'visibilitychange',wake);
    clean.push(()=>{observer.disconnect();cancelAnimationFrame(id);});
  }
  features[m.feature]({host,life,wrap,make,button,on,clean,loop,sections,targets,label,jump,query});
}

function carousel({wrap,targets,sections,label,make,button,jump,on,life},kind){
 const list=targets.length?targets:sections;
 if(!list.length)return;
 let i=0;
 const art=button(wrap,'p6-cover','',()=>jump(list[i]));
 const controls=make(wrap,'div','p6-controls');
 button(controls,'','←',()=>change(-1)).setAttribute('aria-label','Previous item');
 const open=button(controls,'p6-open','',()=>jump(list[i]));
 open.setAttribute('aria-live','polite');
 button(controls,'','→',()=>change(1)).setAttribute('aria-label','Next item');
 const image=make(art,'span','p6-image');
 const title=make(art,'strong','');
 function change(step){
   i=(i+step+list.length)%list.length;
   const item=list[i],img=item.querySelector('img');
   image.replaceChildren();
   if(img){
     const copy=make(image,'img','');copy.alt=img.alt||'';
     copy.src=img.currentSrc||img.src;
   }
   art.style.setProperty('--tone',i*74+'deg');
   title.textContent=label(item);
   open.textContent=(i+1)+' / '+list.length+'   Open ↗';
   if(!life.stopped && step)art.animate([{opacity:.55,translate:step*25+'px 0'},{opacity:1,translate:'0 0'}],{duration:320});
 }
 change(0);
 on(wrap,'keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();change(e.key==='ArrowRight'?1:-1);}});
 if(kind==='display'){
   on(art,'pointermove',e=>{
     if(life.stopped)return;
     const r=art.getBoundingClientRect();
     art.style.transform='perspective(700px) rotateY('+((e.clientX-r.left)/r.width-.5)*49+'deg) rotateX('+(0.5-(e.clientY-r.top)/r.height)*26+'deg)';
   });
   on(art,'pointerleave',()=>art.style.transform='');
 }
}
