function showcase(hero,life,type) {
  const {attr,add,clean,on}=life;
  if(hero){
  attr(hero,'data-p3','hero');
  const title=hero.querySelector('h1');
  const node=[...title.childNodes].find(n=>n.nodeType===3 && n.textContent.trim());
  // Restructure a simple greeting only. Keep rich headings and child listeners intact.
  const greeting=node?.textContent.trim().match(/^(hi[,!]?\s+i['’]m|hello[,!]?\s+i am)\s+(.+)$/i);
  if(type==='portfolio' && greeting && node.parentNode===title){
    const intro=document.createElement('span'),name=document.createElement('span');
    intro.dataset.p3='intro';name.dataset.p3='name';
    intro.textContent=greeting[1]+' ';
    const parts=greeting[2].split(/\s+/);
    parts.forEach((word,i)=>{
      if(i)name.append(document.createTextNode(' '));
      const line=document.createElement('span');line.textContent=word;name.append(line);
    });
    node.replaceWith(intro,name);
    clean.push(()=>{intro.replaceWith(node);name.remove();});
  }
  }
  const nav=document.querySelector('header nav,nav.navbar,body > nav');
  if(nav){
    attr(nav,'data-p3','nav');
    if(nav.parentElement.tagName==='HEADER')attr(nav.parentElement,'data-p3','head');
    const links=nav.querySelector('.navlinks,.nav-links,ul');
    if(links){
      attr(links,'data-p3','links');
      const menu=add(nav,'button','menu');menu.type='button';
      function toggle(open){
        nav.toggleAttribute('data-p3-open',open);
        menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close ×':'Menu ☰';
      }
      toggle(false);on(menu,'click',()=>toggle(!nav.hasAttribute('data-p3-open')));
      on(links,'click',()=>toggle(false));
      on(document,'keydown',e=>{if(e.key==='Escape'&&nav.hasAttribute('data-p3-open')){toggle(false);menu.focus();}});
      on(document,'pointerdown',e=>{if(!nav.contains(e.target))toggle(false);});
      clean.push(()=>nav.removeAttribute('data-p3-open'));
      const anchors=[...links.querySelectorAll('a[href^="#"]')];
      const targets=anchors.map(a=>document.getElementById(a.hash.slice(1)));
      const mark=()=>{
        let index=-1;
        targets.forEach((el,i)=>{if(el&&el.getBoundingClientRect().top<innerHeight*.43)index=i;});
        if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)index=anchors.length-1;
        anchors.forEach((a,i)=>{if(a.hasAttribute('data-p3-active')!==(index===i))a.toggleAttribute('data-p3-active',index===i);});
      };
      on(window,'scroll',mark,{passive:true});mark();
      clean.push(()=>anchors.forEach(a=>a.removeAttribute('data-p3-active')));
    }
  }
  const sections=[...document.querySelectorAll('main > section')].filter(s=>s!==hero);
  sections.forEach((s,i)=>{
    attr(s,'data-p3-section',String(i+1).padStart(2,'0'));
    const heading=s.querySelector(':scope > h2');
    if(heading)attr(heading,'data-p3-index',s.dataset.p3Section);
  });
  if(!mode() && hero && !['poster','terminal'].includes(config.hero))scene(hero,life);
}
