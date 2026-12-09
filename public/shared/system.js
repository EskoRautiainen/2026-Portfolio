/* Ink & Paper: interaction layer. No dependencies; works from file:// too.
   Each page should run this inline in <head> before paint:
   <script>(function(h){h.classList.add('js');try{var m=localStorage.getItem(h.dataset.store||'ip-mode');if(m)h.dataset.mode=m}catch(e){}})(document.documentElement)</script>
*/
(function(){
  'use strict';
  var html=document.documentElement;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $=function(s,r){return (r||document).querySelector(s)};
  var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

  /* ---- Split text: [data-split="lines"] children become masked lines; [data-split="words"] becomes masked words ---- */
  $$('[data-split="lines"]').forEach(function(el){
    var parts=el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML=parts.map(function(p,i){return '<span class="line"><span style="--i:'+i+'">'+p.trim()+'</span></span>'}).join('');
  });
  var w=0;
  $$('[data-split="words"]').forEach(function(el){
    var walk=function(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(n){
        if(n.nodeType===3){
          var frag=document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function(t){
            if(!t)return;
            if(/^\s+$/.test(t)){frag.appendChild(document.createTextNode(' '));return}
            var o=document.createElement('span');o.className='word';
            var i=document.createElement('span');i.style.setProperty('--i',w++);i.textContent=t;
            o.appendChild(i);frag.appendChild(o);
          });
          n.parentNode.replaceChild(frag,n);
        }else if(n.nodeType===1&&!n.classList.contains('word')){walk(n)}
      });
    };
    walk(el);
  });
  requestAnimationFrame(function(){requestAnimationFrame(function(){html.classList.add('is-ready')})});

  /* ---- Sticky bar: 2px ink border once the page moves ---- */
  var bar=$('.bar');
  var onScroll=function(){
    var y=window.scrollY;
    if(bar)bar.dataset.stuck=y>8?'1':'0';
    document.body.dataset.far=y>window.innerHeight*1.5?'1':'0';
    if(heroInner&&!reduce){
      var h=hero.offsetHeight,p=Math.min(Math.max(y/h,0),1);
      heroInner.style.opacity=String(1-p*.75);
      heroInner.style.transform='translateY('+(-p*12)+'%)';
    }
  };
  var hero=$('.hero'),heroInner=hero&&hero.dataset.fade!=='off'?$('.hero__inner',hero):null;
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* ---- Theme toggle ---- */
  $$('.themepick').forEach(function(b){
    b.addEventListener('click',function(){
      var next=html.dataset.mode==='dark'?'light':'dark';
      html.dataset.mode=next;
      try{localStorage.setItem(html.dataset.store||'ip-mode',next)}catch(e){}
      b.setAttribute('aria-pressed',next==='dark');
    });
  });

  /* ---- Mobile drawer ---- */
  var burger=$('.burger'),scrim=$('.drawer__scrim');
  var setDrawer=function(open){
    if(open)html.setAttribute('data-drawer','');else html.removeAttribute('data-drawer');
    if(burger)burger.setAttribute('aria-expanded',open);
  };
  if(burger){
    burger.addEventListener('click',function(){setDrawer(!html.hasAttribute('data-drawer'))});
    if(scrim)scrim.addEventListener('click',function(){setDrawer(false)});
    $$('.drawer a').forEach(function(a){a.addEventListener('click',function(){setDrawer(false)})});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')setDrawer(false)});
  }

  /* ---- Reveal on scroll ---- */
  $$('[data-stagger]').forEach(function(g){Array.prototype.forEach.call(g.children,function(c,i){c.classList.add('reveal');c.style.setProperty('--i',i)})});
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
    $$('.reveal').forEach(function(el){io.observe(el)});
  }else{$$('.reveal').forEach(function(el){el.classList.add('is-in')})}

  /* ---- Count-up numbers: <b data-count="15000" data-suffix="+">0</b> ---- */
  var fmt=function(n,dec){return n.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec})};
  $$('[data-count]').forEach(function(el){
    var end=parseFloat(el.dataset.count),dec=(el.dataset.count.split('.')[1]||'').length,suf=el.dataset.suffix||'',pre=el.dataset.prefix||'';
    var done=function(){el.textContent=pre+fmt(end,dec)+suf};
    if(reduce||!('IntersectionObserver' in window)){done();return}
    el.textContent=pre+fmt(0,dec)+suf;
    var o=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;o.disconnect();
      var t0=performance.now(),D=1200;
      (function tick(t){var p=Math.min((t-t0)/D,1),e=1-Math.pow(1-p,4);el.textContent=pre+fmt(end*e,dec)+suf;if(p<1)requestAnimationFrame(tick)})(t0);
    },{threshold:.6});o.observe(el);
  });

  /* ---- Scroll-spy: <nav class="spy"><a href="#id"> ---- */
  $$('.spy').forEach(function(spy){
    var links=$$('a[href^="#"]',spy),targets=links.map(function(a){return $(a.getAttribute('href'))}).filter(Boolean);
    if(!targets.length||!('IntersectionObserver' in window))return;
    var set=function(id){links.forEach(function(a){a.dataset.on=a.getAttribute('href')==='#'+id?'1':'0'})};
    set(targets[0].id);
    var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)set(e.target.id)})},{rootMargin:'-40% 0px -55% 0px'});
    targets.forEach(function(t){o.observe(t)});
  });

  /* ---- Nav current-section highlight ---- */
  var navLinks=$$('.bar nav a[href^="#"]');
  if(navLinks.length&&'IntersectionObserver' in window){
    var o2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){navLinks.forEach(function(a){a.setAttribute('aria-current',a.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-45% 0px -50% 0px'});
    navLinks.forEach(function(a){var t=$(a.getAttribute('href'));if(t)o2.observe(t)});
  }

  /* ---- Filters: <div data-filter="group"><button data-f="all">  +  items with data-cat="a b" ---- */
  $$('[data-filter]').forEach(function(bar){
    var group=bar.dataset.filter,items=$$('[data-group="'+group+'"] [data-cat]');
    $$('button[data-f]',bar).forEach(function(b){
      b.addEventListener('click',function(){
        $$('button[data-f]',bar).forEach(function(x){x.setAttribute('aria-pressed',x===b)});
        var f=b.dataset.f;
        items.forEach(function(it){it.hidden=!(f==='all'||it.dataset.cat.split(' ').indexOf(f)>-1)});
      });
    });
  });

  /* ---- Tabs: [role=tablist] buttons with aria-controls ---- */
  $$('[role="tablist"]').forEach(function(list){
    var tabs=$$('[role="tab"]',list);
    tabs.forEach(function(t){t.addEventListener('click',function(){
      tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);var p=document.getElementById(x.getAttribute('aria-controls'));if(p)p.hidden=!on});
    })});
  });

  /* ---- Copy to clipboard: <button data-copy="text"> ---- */
  $$('[data-copy]').forEach(function(b){
    b.addEventListener('click',function(){
      var txt=b.dataset.copy,lbl=b.querySelector('[data-copy-label]')||b,old=lbl.textContent;
      var ok=function(){lbl.textContent='Copied ✓';setTimeout(function(){lbl.textContent=old},1400)};
      if(navigator.clipboard)navigator.clipboard.writeText(txt).then(ok,ok);else ok();
    });
  });

  /* ---- Footer year ---- */
  $$('[data-year]').forEach(function(el){el.textContent=new Date().getFullYear()});

  /* ---- Hero: spotlight + grid parallax ---- */
  if(hero&&fine&&!reduce){
    var light=$('.hero__light',hero),lines=$('.hero__lines',hero),raf=0,mx=0,my=0;
    hero.addEventListener('pointermove',function(e){
      var r=hero.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;
      if(raf)return;raf=requestAnimationFrame(function(){raf=0;
        if(light){light.style.setProperty('--sx',mx+'px');light.style.setProperty('--sy',my+'px');light.dataset.on='1'}
        if(lines){var dx=(mx/r.width-.5)*-10,dy=(my/r.height-.5)*-10;lines.style.transform='translate3d('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px,0)'}
      });
    });
    hero.addEventListener('pointerleave',function(){if(light)light.dataset.on='0'});
  }

})();
