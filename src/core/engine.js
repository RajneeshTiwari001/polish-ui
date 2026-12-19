
function analyze(body){
  const one=sel=>body.querySelector(sel);
  const hero=one('[data-polish-hero],.hero,#hero,main > section:first-child:has(h1)');
  const dashboard=one('.dashboard,[data-polish-dashboard]');
  const work=one('#projects,.projects,.project-card,#work,.portfolio-grid');
  const skills=one('#about,#skills,.skills,.coding-profiles');
  const type=dashboard && dashboard.querySelector('.summary-cards,.sidebar,.stat-card,[data-polish-stat]')?'dashboard':
    hero && work && skills?'portfolio':hero && hero.querySelector('h1') && one('.features,#features,.pricing,#pricing,.feature-card')?'landing':null;
  return {hero,dashboard,type};
}
function boot(){
  if(window.PolishUI || window.__POLISH_UI__)return;
  const body=document.body;
  if(!body || body.matches('[data-polish="off"],[data-polish="false"]'))return;
  const analysis=analyze(body);
  const type=category;
  if(analysis.hero && !analysis.hero.querySelector('h1'))analysis.hero=null;
  if(type==='dashboard'?!analysis.dashboard:!analysis.hero && !(profile.selector && body.querySelector(profile.selector)))return;
  let panel,current=null,enabled=settings.motion!=='off';
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  function mount(){
    if(current)return;
    const controller=new AbortController(), clean=[];
    const on=(el,event,callback,extra={})=>el.addEventListener(event,callback,{...extra,signal:controller.signal});
    function attr(el,key,value){
      const old=el.getAttribute(key);
      clean.push(()=>old===null?el.removeAttribute(key):el.setAttribute(key,old));
      el.setAttribute(key,value);
    }
    function add(parent,tag,role,first=false){
      const el=document.createElement(tag);
      el.setAttribute('data-p3',role);
      first?parent.prepend(el):parent.append(el);
      clean.push(()=>el.remove());
      return el;
    }
    const life=current={on,clean,add,attr,stopped:!enabled||reduced.matches};
    clean.push(()=>controller.abort());
    attr(body,'data-polish-v3',type);
    attr(body,'data-look',mode()?'orbit':config.preset);
    attr(body,'data-backdrop',config.background);
    attr(body,'data-power',config.intensity);
    for(const name of ['navbar','hero','cards','buttons','footer'])attr(body,'data-p5-'+name,config[name]);
    life.level=quality();
    life.notify=()=>panel?.sync();
    const style=add(document.head,'style','sheet');
    if(source?.nonce)style.nonce=source.nonce;
    const rgb=accent().slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    const ink=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722>.179?'#000':'#fff';
    style.textContent=css+'body[data-polish-v3][data-look]{--p3-mint:'+accent()+';--ink:'+ink+'}';
    const pause=add(body,'button','pause');
    pause.type='button';
    function motion(){
      life.stopped=!enabled||reduced.matches;
      body.toggleAttribute('data-p3-paused',life.stopped);
      pause.textContent='';
      pause.disabled=reduced.matches;
      pause.title=reduced.matches?'Motion disabled by system preference':life.stopped?'Play animations':'Pause animations';
      pause.setAttribute('aria-label',pause.title);
      life.resume?.();
    }
    life.motion=motion;
    on(pause,'click',()=>{enabled=!enabled;motion();});
    on(reduced,'change',motion);
    clean.push(()=>body.removeAttribute('data-p3-paused'));
    motion();
    try {
      render(analysis,life);
      if(mode()) experience(analysis,life,mode());
      effects(body,life);
    } catch(e){unmount();console.warn('Polish UI did not mount',e);}
  }
  function unmount(){
    if(!current)return;
    const old=current;current=null;
    old.clean.reverse().forEach(fn=>fn());
  }
  const past=[],future=[];
  function apply(next){
    unmount();Object.assign(config,next);mount();panel?.sync();
  }
  function travel(a,b){if(a.length){b.push({...config});apply(a.pop());}}
  const api=window.PolishUI={
    version:'6.0.0-preview',type,
    get active(){return !!current;},
    get level(){return current?.level;},
    get canUndo(){return !!past.length;},get canRedo(){return !!future.length;},
    getState:()=>({...config}),
    configure(patch){
      const next={...config};
      for(const [key,v] of Object.entries(patch))if(valid(key,v))next[key]=v;
      if(JSON.stringify(next)!==JSON.stringify(config)){
        past.push({...config});if(past.length>30)past.shift();future.length=0;
      }
      apply(next);
    },
    undo:()=>travel(past,future),redo:()=>travel(future,past),
    reset:()=>api.configure(defaults),
    setPreset:preset=>api.configure({preset}),
    getTag(){
      const tag=document.createElement('script');tag.setAttribute('src',source?.getAttribute('src')||category+'.js');
      Object.assign(tag.dataset,config,{type,panel:'off',motion:enabled?'on':'off'});
      return tag.outerHTML;
    },
    compare(original=true){original?unmount():mount();panel?.sync();},
    setMotion(value){enabled=!!value;current?.motion();},
    destroy(){unmount();panel?.remove();delete window.PolishUI;}
  };
  mount();
  if(settings.panel!=='off')panel=studio(api);
}
function effects(body,life){
  const cards='.service-card,.testimonial,.post-card,.product-card,[data-polish-product],[data-polish-service],.project-card,.skill-card,.feature-card,.pricing-card,.summary-cards .card,[data-polish-card]';
  const originals=new Map();
  function reset(el){
    const list=originals.get(el);
    if(!list)return;
    for(const [k,v] of list)v?el.style.setProperty(k,v):el.style.removeProperty(k);
    originals.delete(el);
  }
  let active=null;
  const keys=['--p3-x','--p3-y','--p3-tx','--p3-ty'];
  function clear(){if(active)reset(active);active=null;}
  life.on(body,'pointermove',e=>{
    if(life.stopped || e.pointerType==='touch'){clear();return;}
    const card=e.target.closest?.(cards+',.hero-buttons a,.hero-buttons button');
    if(card!==active)clear();
    if(!card)return;
    active=card;
    if(!originals.has(card)) originals.set(card,keys.map(k=>[k,card.style.getPropertyValue(k)]));
    const strength={low:.35,medium:1,high:1.6}[config.intensity];
    const r=card.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    [x*100+'%',y*100+'%',(.5-y)*10*strength+'deg',(x-.5)*11*strength+'deg'].forEach((v,i)=>card.style.setProperty(keys[i],v));
  },{passive:true});
  life.on(body,'pointerleave',clear);life.clean.push(clear);
  const animations=new Set();
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){
      observer.unobserve(e.target);
      if(life.stopped||!e.target.animate)continue;
      const anim=e.target.animate([{opacity:.35,translate:'0 26px'},{opacity:1,translate:'0 0'}],
        {duration:540,easing:'cubic-bezier(.2,.7,.2,1)'});
      animations.add(anim);anim.onfinish=()=>animations.delete(anim);
    }
  });
  body.querySelectorAll(cards+',[data-p3-index]').forEach(el=>observer.observe(el));
  const resume=life.resume;
  life.resume=()=>{if(life.stopped){clear();animations.forEach(a=>a.cancel());animations.clear();}resume?.();};
  life.clean.push(()=>{observer.disconnect();animations.forEach(a=>a.cancel());});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});
else boot();
