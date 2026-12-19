const source=document.currentScript;
const settings=source?.dataset||{};
const choices={
 preset:[...modes.map(m=>m.key),'orbit','liquid','bento','luxury'],
 object:['auto','knot','wave','ring','bloom'],
 navbar:['auto','dock','glass','rail','minimal','island'],
 hero:['auto','split','reverse','poster','terminal','gallery'],
 cards:['auto','glass','outline','stack','spotlight','paper'],
 buttons:['auto','pill','outline','block','lift','glow'],
 footer:['auto','waves','stripe','center','frame','ink'],
 background:['auto','aurora','grid','plain','stars','sunset'],
 intensity:['low','medium','high'],
 quality:['auto','lite','balanced','ultra']
};
const defaults={navbar:'auto',hero:'auto',cards:'auto',buttons:'auto',footer:'auto',preset:modes[0].key,object:'auto',background:'auto',accent:'auto',intensity:'medium',quality:'auto'};
const palette={orbit:'#79f5df',liquid:'#ffc9eb',bento:'#c1fb62',luxury:'#eac480'};
function valid(key,v){return key==='accent'?v==='auto'||typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v):Object.hasOwn(choices,key)&&choices[key].includes(v);}
function configure(data){
 const state={...defaults};
 for(const key of Object.keys(state))if(valid(key,data[key]))state[key]=data[key];
 return state;
}
const config=configure(settings);
function mode(){return modes.find(m=>m.key===config.preset);}
function accent(){return config.accent==='auto'?(mode()?.highlight||palette[config.preset]):config.accent;}
function shape(){return config.object==='auto'?mode()?.feature||({orbit:'knot',liquid:'wave',bento:'bloom',luxury:'ring'})[config.preset]:config.object;}
function quality(){
 if(config.quality!=='auto')return config.quality;
 return navigator.connection?.saveData||navigator.hardwareConcurrency<=2?'lite':innerWidth<900||navigator.hardwareConcurrency<=6?'balanced':'ultra';
}
function studio(api){
 const host=document.createElement('div');
 document.body.append(host);
 const ui=host.attachShadow({mode:'open'});
 const el=id=>ui.getElementById(id);
 const styles=document.createElement('style');
 if(source?.nonce)styles.nonce=source.nonce;
 styles.textContent=`
 :host{all:initial;position:fixed;bottom:16px;left:16px;z-index:2147483600;color:#f5f6ff;font:14px system-ui,sans-serif;text-align:left;color-scheme:dark}
 *{box-sizing:border-box}[hidden]{display:none!important}
 section,#launch{background:#131522;border:1px solid #363949;border-radius:20px;box-shadow:0 14px 50px #0005}
 section{width:min(338px,100vw - 32px);padding:18px;max-height:calc(100dvh - 35px);overflow:auto;overscroll-behavior:contain}
 button,select,input{font:inherit;color:inherit;background:#202434;border:1px solid #3a3e51;border-radius:10px;padding:9px;cursor:pointer}
 #launch{font-weight:650;padding:12px 17px;color:#a8fff2}
 .row,label,header,footer{display:flex;align-items:center;justify-content:space-between;gap:7px}
 header{font-size:17px;font-weight:650}header button{font-size:14px}
 label{font-size:13px;color:#c5cbdd;margin:6px 0}label:has(:disabled){opacity:.48}select{padding:6px}label[data-deck]{font-size:0}label[data-deck] select{font-size:13px}label[data-deck]::before{content:'Overview';font-size:13px}
 select{width:59%;text-transform:capitalize;color:white}
 input{padding:2px;width:72px;height:32px}
 #grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0}
 #grid button{font-size:12px;overflow-wrap:anywhere;text-align:left;font-weight:600}
 i{display:block;height:44px;margin-bottom:6px;border-radius:6px;background:repeating-radial-gradient(ellipse at 70% 80%,#a78aff,#241c55 6px,#75eaff 8px)}
 [data-look=liquid] i{background:radial-gradient(circle at 70% 30%,#ffd1ff,transparent 32%),linear-gradient(25deg,#2937ab,#b556df,#58dbe1)}
 [data-look=bento] i{background:linear-gradient(90deg,#beee62 34%,transparent 34% 38%,#747e98 38% 64%,transparent 64% 68%,#92b3fb 68%)}
 [data-look=luxury] i{background:radial-gradient(ellipse at center,#15120e 34%,#d5b475 36%,#503929 40%,#15120e 47%)}
 button:hover{background:#363a51}button[aria-pressed=true]{border-color:#89fae2;color:#89fae2;background:#163139}
 footer{margin-top:12px}footer button{flex:1;font-size:12px}button:disabled{opacity:.45;cursor:default}
 #copy{width:100%;background:#99f1e0;color:#081e20;font-weight:700;margin-top:10px}
 output{display:block;color:#b7bdd7;font-size:12px;margin-top:10px}
 @media(max-width:600px){:host{bottom:10px;left:8px}#launch{padding:10px;font-size:12px}}
 `;
 ui.innerHTML=`<button id="launch">✦ Studio</button><section hidden id="panel" aria-label="Polish Studio">
 <header>Polish Studio <button id="close" aria-label="Close">×</button></header>
 <div id="grid"></div><div id="list"></div>
 <label>Accent<input type="color" id="accent"><button id="auto">Default</button></label>
 <footer><button id="undo">Undo</button><button id="redo">Redo</button><button id="reset">Reset</button></footer>
 <footer><button id="before">Original</button><button id="after">Polished</button></footer>
 <button id="copy">Copy installation tag</button><output id="info" aria-live="polite"></output></section>`;
 ui.append(styles);
 for(const {key,title,bg,fg,highlight,layout} of modes){
   const b=document.createElement('button');b.dataset.look=key;
   const thumb=document.createElement('i');
   const art={play:'✳',cinema:'◒',record:'◉',desktop:'❐',poster:'Aa',print:'▥',split:'◫',mirror:'∿',terminal:'>_',story:'01',news:'¶'};
   thumb.textContent=art[layout]||'▦';
   thumb.style.cssText='display:grid;place-items:center;font:700 27px Georgia;color:'+fg+';background:linear-gradient(125deg,'+bg+' 62%,'+highlight+' 63%)';
   b.append(thumb,title);b.onclick=()=>api.configure({...defaults,preset:key,quality:config.quality});el('grid').append(b);
 }
 for(const key of ['navbar','hero','cards','buttons','footer','background','object','quality','intensity']){
   const label=document.createElement('label'),select=document.createElement('select');
   select.id=key;
   for(const v of choices[key])select.add(new Option(v,v));
   select.onchange=()=>api.configure({[key]:select.value});
   if(category==='dashboard' && key==='hero')label.dataset.deck='true';
   label.append(key[0].toUpperCase()+key.slice(1),select);el('list').append(label);
 }
 function sync(){
   for(const b of ui.querySelectorAll('[data-look]'))b.setAttribute('aria-pressed',config.preset===b.dataset.look);
   for(const input of ui.querySelectorAll('select'))input.value=config[input.id];
   const available={
    navbar:'.sidebar, header nav, nav.navbar, body > nav',
    hero:category==='dashboard'?'.summary-cards,.stats,[data-polish-stats]':'.hero,#hero,[data-polish-hero],main > section:first-child:has(h1)',
    footer:'footer,.footer',
    cards:'.card,.project-card,.skill-card,.service-card,.feature-card,.pricing-card,.testimonial,.product-card,.post-card,[data-polish-card],[data-polish-service],[data-polish-product],main article',
    buttons:'.btn,.hero-buttons a,main button,.cta-group a,[data-polish-button]'
   };
   for(const [key,sel] of Object.entries(available)){
     el(key).disabled=!document.querySelector(sel);
     el(key).title=el(key).disabled?'No matching component on this page':'';
   }
   el('object').disabled=!el('hero').disabled && ['poster','terminal'].includes(config.hero) && category!=='dashboard' || el('hero').disabled;
   el('accent').value=accent();
   el('undo').disabled=!api.canUndo;el('redo').disabled=!api.canRedo;
   el('after').setAttribute('aria-pressed',api.active);el('before').setAttribute('aria-pressed',!api.active);
   el('info').textContent=api.type+' · '+(api.active?api.level+' · '+(mode()?.title||shape()):'original');
 }
 function open(show){el('launch').hidden=show;el('panel').hidden=!show;sync();el(show?'close':'launch').focus({preventScroll:true});}
 el('launch').onclick=()=>open(true);el('close').onclick=()=>open(false);
 ui.addEventListener('keydown',e=>{if(e.key==='Escape')open(false);});
 el('accent').onchange=e=>api.configure({accent:e.target.value});
 el('auto').onclick=()=>api.configure({accent:'auto'});
 for(const k of ['undo','redo','reset'])el(k).onclick=()=>api[k]();
 el('before').onclick=()=>api.compare(true);el('after').onclick=()=>api.compare(false);
 el('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(api.getTag());el('info').textContent='Copied with Studio hidden';}
  catch{prompt('Copy this installation tag',api.getTag());}
 };
 sync();
 return {sync,remove:()=>host.remove()};
}
