function dashboard(root,life){
  life.attr(root,'data-p3','dashboard');
  const side=root.querySelector('.sidebar');
  if(side){
    const toggle=life.add(side,'button','collapse',true);toggle.type='button';
    function expand(show){
      side.toggleAttribute('data-folded',!show);
      toggle.textContent=show?'Collapse':'Menu';
      toggle.setAttribute('aria-expanded',String(show));
    }
    life.on(toggle,'click',()=>expand(side.hasAttribute('data-folded')));
    life.clean.push(()=>side.removeAttribute('data-folded'));
    expand(innerWidth>680);
  }
  const stats=root.querySelector('.summary-cards,.stats,[data-polish-stats]');
  if(stats){
    const deck=life.add(stats,'div','deck',true);
    if(!mode())scene(deck,life);
    deck.append(document.querySelector('button[data-p3=pause]'));
    const total=root.querySelector('#total-tasks'),done=root.querySelector('#completed-tasks');
    if(total && done){
      const badge=life.add(deck,'div','rate');
      const refresh=()=>{
        const n=Number(total.textContent),d=Number(done.textContent);
        const percent=n?Math.round(d/n*100):0;
        badge.style.setProperty('--done',percent+'%');
        badge.textContent=percent+'% complete';
      };
      const observer=new MutationObserver(refresh);
      for(const el of [total,done])observer.observe(el,{childList:true,characterData:true,subtree:true});
      life.clean.push(()=>observer.disconnect());refresh();
    }
  }
}
