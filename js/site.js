/* MADA — Noir Luxury · site.js  (vanilla, no dependencies) */
(function(){
'use strict';
var D=window.MADA||{}, I18N=D.I18N||{}, PRODUCTS=D.PRODUCTS||[];
var doc=document, html=doc.documentElement, body=doc.body;
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=window.matchMedia('(hover:hover) and (pointer:fine)').matches;
var $=function(s,r){return (r||doc).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||doc).querySelectorAll(s))};
var WA='963947817276';
var lerp=function(a,b,t){return a+(b-a)*t}, clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
var mouse={x:innerWidth/2,y:innerHeight/2};
var lang=html.lang||'ar';
var isI18n=body.hasAttribute('data-i18n-page');

/* ------------------------------------------------ language */
function T(k){var d=I18N[lang]||{};return d[k]!=null?d[k]:k}
function applyLang(l, first){
  lang=l; html.lang=l; html.dir=l==='ar'?'rtl':'ltr';
  var d=I18N[l]||{};
  $$('[data-i]').forEach(function(el){var k=el.getAttribute('data-i'); if(d[k]!=null) el.textContent=d[k]});
  $$('[data-ih]').forEach(function(el){var k=el.getAttribute('data-ih'); if(d[k]!=null) el.innerHTML=d[k]});
  $$('[data-ip]').forEach(function(el){var k=el.getAttribute('data-ip'); if(d[k]!=null) el.setAttribute('placeholder',d[k])});
  var tk=body.getAttribute('data-tk')||'pageTitle', dk=body.getAttribute('data-dk')||'pageDesc';
  if(d[tk]) doc.title=d[tk];
  var md=$('meta[name=description]'); if(md&&d[dk]) md.setAttribute('content',d[dk]);
  $$('[data-blog]').forEach(function(a){a.setAttribute('href',l==='ar'?'blog.html':'blog-en.html')});
  var fc=$('#fcopy'); if(fc&&d.footerCopy) fc.textContent='© '+new Date().getFullYear()+' '+d.footerCopy;
  var lt=$('#lang'); if(lt) lt.textContent=l==='ar'?'EN':'عربي';
  try{localStorage.setItem('mada-lang',l)}catch(e){}
  buildSplits(); buildStory();
  if(window.__onLang) window.__onLang(l);
  if(!first){ requestAnimationFrame(function(){ $$('.split').forEach(function(s){s.classList.remove('in');void s.offsetWidth;s.classList.add('in')}) }) }
}
if(isI18n){
  var saved=null; try{saved=localStorage.getItem('mada-lang')}catch(e){}
  var tgl=$('#lang'); if(tgl) tgl.addEventListener('click',function(){applyLang(lang==='ar'?'en':'ar')});
  window.__initialLang=saved||'ar';
}

/* ------------------------------------------------ split text */
function buildSplits(){
  $$('[data-split]').forEach(function(el){
    var src=el.getAttribute('data-ih')?(I18N[lang]||{})[el.getAttribute('data-ih')]:null;
    var h=src!=null?src:el.innerHTML;
    var lines=h.split(/<br\s*\/?>/i);
    var idx=0;
    el.classList.add('split');
    el.innerHTML=lines.map(function(ln,li){
      var words=ln.trim().split(/\s+/).map(function(w){
        var s='<span class="w"><span style="transition-delay:'+(idx++*70)+'ms">'+w+'</span></span>';
        return s;
      }).join(' ');
      if(lines.length>1){ var cls=(li===lines.length-1&&el.hasAttribute('data-red'))?'red':''; return '<span class="l"><span class="'+cls+'" style="display:inline-block">'+words+'</span></span>'; }
      return words;
    }).join('');
    if(el.__io) el.__io.disconnect();
  });
  observeSplits();
}
function observeSplits(){
  $$('.split').forEach(function(el){
    if(el.__obs) return; el.__obs=1;
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var start=e.target.hasAttribute('data-hero')?(window.__heroGo?0:-1):0; if(start===-1){e.target.__wait=true;return}e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.2});
    io.observe(el); el.__io=io;
  });
}
function releaseHero(){window.__heroGo=true;$$('.split[data-hero]').forEach(function(e){e.classList.add('in')})}

/* ------------------------------------------------ story word-reveal */
var storyWords=[];
function buildStory(){
  var el=$('#story'); if(!el) return;
  var d=I18N[lang]||{}; var t=d[el.getAttribute('data-i')]; if(t==null) t=el.textContent;
  el.innerHTML=t.trim().split(/\s+/).map(function(w){return '<span class="wd">'+w+'</span>'}).join(' ');
  storyWords=$$('.wd',el);
}
function storyTick(){
  var el=$('#story'); if(!el||!storyWords.length) return;
  var r=el.getBoundingClientRect(), vh=innerHeight;
  var p=clamp((vh*.82-r.top)/(r.height+vh*.28),0,1);
  var n=Math.round(p*storyWords.length*1.08);
  for(var i=0;i<storyWords.length;i++){ var on=i<n; if(storyWords[i].__on!==on){storyWords[i].__on=on;storyWords[i].classList.toggle('lit',on)} }
}

/* ------------------------------------------------ reveal on scroll */
function initReveal(){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var d=e.target.getAttribute('data-d');if(d)e.target.style.transitionDelay=d+'ms';e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  $$('[data-r]').forEach(function(el){io.observe(el)});
}

/* ------------------------------------------------ preloader / wipe */
var pre=$('#pre'), wipe=$('#wipe');
function runPre(done){
  var seen=false; try{seen=sessionStorage.getItem('mada-pre')}catch(e){}
  if(!pre||reduce||seen){ if(pre) pre.remove(); done(); return }
  body.classList.add('lock');
  var p=pre.querySelector('.p'), n=pre.querySelector('.num b'); var C=565, t0=performance.now(), val=0, loaded=false, fonts=false;
  window.addEventListener('load',function(){loaded=true});
  if(doc.fonts&&doc.fonts.ready) doc.fonts.ready.then(function(){fonts=true}); else fonts=true;
  (function step(now){
    var el=now-t0; var target=Math.min(el/1900,1); if(!(loaded&&fonts)) target=Math.min(target,.9);
    val=lerp(val,target,.12); if(val>.997&&target>=1) val=1;
    p.style.strokeDashoffset=C*(1-val); n.textContent=String(Math.round(val*100)).padStart(3,'0');
    if(val<1) requestAnimationFrame(step); else {
      setTimeout(function(){ pre.classList.add('done'); try{sessionStorage.setItem('mada-pre','1')}catch(e){}
        setTimeout(function(){ body.classList.remove('lock'); done(); },420);
        setTimeout(function(){ pre.classList.add('gone'); pre.remove() },1300); },260);
    }
  })(t0);
}
function pageIn(){
  if(!wipe||!html.classList.contains('wp')) return;
  wipe.classList.add('out'); html.classList.remove('wp');
  setTimeout(function(){wipe.style.transition='none';wipe.classList.remove('out');void wipe.offsetWidth;wipe.style.transition=''},900);
}
function bindWipe(){
  if(!wipe||reduce) return;
  doc.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]'); if(!a) return;
    var h=a.getAttribute('href'); if(!h||a.target==='_blank'||/^(mailto:|tel:|https?:|#|javascript:)/i.test(h)||e.metaKey||e.ctrlKey||e.shiftKey) return;
    if(h.indexOf('#')===0) return;
    var u=new URL(a.href,location.href); if(u.pathname===location.pathname&&u.hash) return;
    e.preventDefault(); wipe.classList.add('in'); setTimeout(function(){location.href=a.href},650);
  });
  window.addEventListener('pageshow',function(ev){ if(ev.persisted){ wipe.classList.remove('in'); } });
}

/* ------------------------------------------------ cursor */
function initCursor(){
  if(!fine||reduce) return;
  var dot=$('.cur'), ring=$('.cur-ring'); if(!dot||!ring) return;
  body.classList.add('hasCur');
  var x=mouse.x,y=mouse.y,rx=x,ry=y, lbl=ring.querySelector('span');
  addEventListener('mousemove',function(e){mouse.x=e.clientX;mouse.y=e.clientY});
  (function loop(){ x=lerp(x,mouse.x,.5);y=lerp(y,mouse.y,.5);rx=lerp(rx,mouse.x,.16);ry=lerp(ry,mouse.y,.16);
    dot.style.transform='translate('+x+'px,'+y+'px)'; ring.style.transform='translate('+rx+'px,'+ry+'px)'; requestAnimationFrame(loop)})();
  doc.addEventListener('mouseover',function(e){
    var t=e.target.closest&&e.target.closest('[data-cursor],a,button,input,.chip,.pc');
    ring.classList.remove('hov','lbl');
    if(!t) return;
    var c=t.getAttribute&&t.getAttribute('data-cursor');
    if(c){lbl.textContent=T(c)===c?c:T(c);ring.classList.add('lbl')} else ring.classList.add('hov');
  });
}

/* ------------------------------------------------ nav */
function initNav(){
  var nav=$('.nav'); if(!nav) return;
  var last=scrollY;
  var burger=$('.burger'), menu=$('.menu');
  if(burger&&menu){ burger.addEventListener('click',function(){var on=burger.classList.toggle('on');menu.classList.toggle('on',on);body.classList.toggle('lock',on)});
    $$('a',menu).forEach(function(a){a.addEventListener('click',function(){burger.classList.remove('on');menu.classList.remove('on');body.classList.remove('lock')})}) }
  window.__navTick=function(y){ nav.classList.toggle('solid',y>40); if(y>last+6&&y>240&&!(menu&&menu.classList.contains('on'))) nav.classList.add('hide'); else if(y<last-6||y<240) nav.classList.remove('hide'); last=y };
}

/* ------------------------------------------------ magnet / spotlight / tilt */
function initInteract(root){
  root=root||doc;
  if(!fine||reduce) return;
  $$('[data-mag]',root).forEach(function(el){
    if(el.__mag) return; el.__mag=1;
    el.addEventListener('mousemove',function(e){var r=el.getBoundingClientRect();var x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);el.style.transform='translate('+x*.28+'px,'+y*.4+'px)'});
    el.addEventListener('mouseleave',function(){el.style.transform=''; });
  });
  $$('.card,.bc,.panel',root).forEach(function(el){
    if(el.__sp) return; el.__sp=1;
    el.addEventListener('mousemove',function(e){var r=el.getBoundingClientRect();el.style.setProperty('--x',(e.clientX-r.left)+'px');el.style.setProperty('--y',(e.clientY-r.top)+'px')});
  });
  $$('.pc',root).forEach(function(el){
    if(el.__tl) return; el.__tl=1;
    el.addEventListener('mousemove',function(e){ if(el.closest('.rail.drag')) return; var r=el.getBoundingClientRect();var px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
      el.style.transform='perspective(900px) rotateY('+px*9+'deg) rotateX('+(-py*9)+'deg) translateY(-6px)'; el.style.transition='transform .12s'});
    el.addEventListener('mouseleave',function(){el.style.transform='';el.style.transition=''});
  });
}

/* ------------------------------------------------ counters */
function initCounters(){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){ if(!e.isIntersecting) return; io.unobserve(e.target);
    var el=e.target, to=+el.getAttribute('data-count'), suf=el.getAttribute('data-suf')||'', t0=performance.now(), dur=2200;
    var num=el.querySelector('b'); (function f(now){var p=clamp((now-t0)/dur,0,1);var v=Math.round(to*(1-Math.pow(1-p,4)));num.textContent=v; if(p<1) requestAnimationFrame(f)})(t0);
  })},{threshold:.6});
  $$('[data-count]').forEach(function(el){ if(reduce){el.querySelector('b').textContent=el.getAttribute('data-count');return} io.observe(el)});
}

/* ------------------------------------------------ marquee */
function initMarquee(){
  var m=$('.marq-track'); if(!m) return;
  var x=0, base=.7, dir=-1, vel=0, w=0, lastY=scrollY;
  function measure(){var it=m.children[0]; w=it?it.getBoundingClientRect().width:0}
  measure(); addEventListener('resize',measure);
  (function loop(){
    var dy=scrollY-lastY; lastY=scrollY; vel=lerp(vel,dy,.08);
    if(Math.abs(dy)>.5) dir=dy>0?-1:1;
    x+=dir*(base+Math.abs(vel)*.5); if(w){ if(x<=-w) x+=w; if(x>0) x-=w }
    m.style.transform='translate3d('+x+'px,0,0) skewX('+clamp(vel*-.35,-9,9)+'deg)';
    requestAnimationFrame(loop)})();
}

/* ------------------------------------------------ hero */
function initHero(){
  var hero=$('.hero'); if(!hero) return;
  var spot=$('.spot',hero), tilt=$('.hero-vis .tilt');
  hero.addEventListener('mousemove',function(e){var r=hero.getBoundingClientRect();hero.style.setProperty('--mx',(e.clientX-r.left)+'px');hero.style.setProperty('--my',(e.clientY-r.top)+'px');
    if(tilt&&!reduce){var px=e.clientX/innerWidth-.5,py=e.clientY/innerHeight-.5;tilt.style.transform='rotateY('+px*18+'deg) rotateX('+(-py*14)+'deg)'}});
  hero.addEventListener('mouseleave',function(){if(tilt)tilt.style.transform=''});
  /* embers */
  var cv=$('canvas',hero); if(!cv||reduce) return; var c=cv.getContext('2d'); var W,H,dpr=Math.min(devicePixelRatio||1,2),ps=[],vis=true;
  function size(){W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;c.setTransform(dpr,0,0,dpr,0,0)}
  size(); addEventListener('resize',size);
  var N=innerWidth<700?28:64;
  function mk(init){return{x:Math.random()*W,y:init?Math.random()*H:H+20,r:Math.random()*2.2+.4,v:Math.random()*.45+.15,s:Math.random()*Math.PI*2,a:Math.random()*.6+.2,red:Math.random()<.62,z:Math.random()*.9+.1}}
  for(var i=0;i<N;i++) ps.push(mk(true));
  new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(hero);
  (function loop(t){
    if(vis){ c.clearRect(0,0,W,H);
      var mx=(mouse.x/innerWidth-.5), my=(mouse.y/innerHeight-.5);
      ps.forEach(function(p,i){ p.y-=p.v*p.z*1.4; p.x+=Math.sin(t/1500+p.s)*.25+mx*.35*p.z; if(p.y<-20){ps[i]=mk(false);return}
        var tw=.55+.45*Math.sin(t/420+p.s); c.beginPath(); c.fillStyle=p.red?'rgba(240,50,58,'+(p.a*tw)+')':'rgba(255,255,255,'+(p.a*tw*.7)+')';
        c.shadowColor=p.red?'rgba(215,25,33,.9)':'rgba(255,255,255,.6)'; c.shadowBlur=p.r*7; c.arc(p.x,p.y+my*14*p.z,p.r*p.z+.3,0,6.283); c.fill() });
    }
    requestAnimationFrame(loop)})(0);
}

/* ------------------------------------------------ parallax photos */
function parTick(){
  $$('.ph').forEach(function(ph){var r=ph.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return; var p=(r.top+r.height/2)/innerHeight-.5; var im=ph.firstElementChild; if(im) im.style.translate='0 '+(-p*60)+'px'});
}

/* ------------------------------------------------ gallery */
function initGallery(){
  var st=$('#stage'); if(!st) return;
  var sl=$$('.sl',st), bars=$('#gbars'), cnt=$('#gcount'), cur=-1, timer, dur=6500, t0=0, raf;
  sl.forEach(function(){var i=doc.createElement('i');i.innerHTML='<b></b>';bars.appendChild(i)});
  var bi=$$('i',bars);
  bi.forEach(function(b,i){b.addEventListener('click',function(){go(i,true)})});
  function go(n,manual){
    n=(n+sl.length)%sl.length; if(n===cur) return;
    sl.forEach(function(s,i){s.classList.remove('prev'); if(i===cur){s.classList.remove('act');s.classList.add('prev')}});
    sl[n].classList.add('act'); sl[n].classList.remove('prev');
    bi.forEach(function(b,i){b.classList.toggle('done',i<n); b.firstChild.style.transform=i<n?'scaleX(1)':'scaleX(0)'});
    cnt.innerHTML='0'+(n+1)+'<span>/ 0'+sl.length+'</span>'; cur=n; t0=performance.now();
  }
  function tick(now){ var p=clamp((now-t0)/dur,0,1); if(bi[cur]) bi[cur].firstChild.style.transform='scaleX('+p+')'; if(p>=1) go(cur+1); raf=requestAnimationFrame(tick) }
  $('#gprev').addEventListener('click',function(){go(cur-1,true)}); $('#gnext').addEventListener('click',function(){go(cur+1,true)});
  go(0); raf=requestAnimationFrame(tick);
  var sx=null; st.addEventListener('pointerdown',function(e){sx=e.clientX}); st.addEventListener('pointerup',function(e){if(sx==null)return;var d=e.clientX-sx;sx=null;if(Math.abs(d)>50){var rtl=html.dir==='rtl';go(cur+((d<0)!==rtl?1:-1))}});
  new IntersectionObserver(function(es){ if(es[0].isIntersecting){ if(!raf) raf=requestAnimationFrame(tick) } else { cancelAnimationFrame(raf); raf=0; } },{threshold:.1}).observe(st);
}

/* ------------------------------------------------ rail (drag) */
function initRail(){
  var rail=$('#rail'); if(!rail) return;
  var bar=$('#railbar i');
  var down=false,sx=0,sl=0,moved=0,v=0,last=0,lt=0,inertia;
  rail.addEventListener('pointerdown',function(e){ if(e.pointerType==='touch') return; down=true;moved=0;sx=e.clientX;sl=rail.scrollLeft;last=e.clientX;lt=performance.now();cancelAnimationFrame(inertia);rail.classList.add('drag') });
  addEventListener('pointermove',function(e){ if(!down) return; var dx=e.clientX-sx; moved=Math.max(moved,Math.abs(dx)); rail.scrollLeft=sl-dx; var now=performance.now(); v=(last-e.clientX)/Math.max(now-lt,1); last=e.clientX; lt=now });
  addEventListener('pointerup',function(){ if(!down) return; down=false; rail.classList.remove('drag'); (function f(){ if(Math.abs(v)<.02) return; rail.scrollLeft+=v*16; v*=.94; inertia=requestAnimationFrame(f) })() });
  rail.addEventListener('click',function(e){ if(moved>6){e.preventDefault();e.stopPropagation()} },true);
  function prog(){ var max=rail.scrollWidth-rail.clientWidth; var p=max>0?Math.abs(rail.scrollLeft)/max:0; var w=clamp(rail.clientWidth/rail.scrollWidth,.1,1); bar.style.width=(w*100)+'%'; bar.style.transform='translateX('+(p*(1/w-1)*100)*(html.dir==='rtl'?-1:1)+'%)' }
  rail.addEventListener('scroll',prog); prog(); addEventListener('resize',prog); window.__railProg=prog;
}

/* ------------------------------------------------ giant footer letters (variable font proximity) */
function initGiant(){
  var g=$('.giant'); if(!g) return;
  var L=$$('span',g); if(!L.length) return;
  var active=false,t=0,mx=-9999,vis=false;
  g.addEventListener('mousemove',function(e){mx=e.clientX;active=true}); g.addEventListener('mouseleave',function(){active=false});
  new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(g);
  (function loop(now){ if(vis){ t=now/1000;
    L.forEach(function(s,i){ var r=s.getBoundingClientRect(); var cx=r.left+r.width/2; var w;
      if(active){ var d=Math.abs(mx-cx); w=100+800*Math.exp(-Math.pow(d/(r.width*.9),2)) } else { w=300+260*(.5+.5*Math.sin(t*1.3+i*.9)) }
      s.__w=lerp(s.__w||300,w,.14); s.style.fontVariationSettings="'wght' "+s.__w.toFixed(0) });
  } requestAnimationFrame(loop)})(0);
}

/* ------------------------------------------------ products (home rail + page) */
function pname(p){return p[lang]||p.en}
function brandCls(b){return b==='MANLEOU'?'m':''}
function cardHTML(p,i,href){
  var n=pname(p);
  return '<a class="pc" href="'+href+'" data-code="'+p.code+'" data-cursor="'+(href==='#'?'view':'view')+'"><div class="st"><span class="br '+brandCls(p.brand)+'">'+p.brand+'</span><img loading="lazy" src="products/'+p.code+'.webp" alt="'+n.title+' — '+p.code+'"></div>'+
    '<div class="inf"><div class="code">'+p.code+'</div><h3>'+n.title+'</h3><p>'+n.desc+'</p><div class="more"><span>'+T('details')+'</span><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></div></div></a>';
}
function renderRail(){
  var rail=$('#rail'); if(!rail) return;
  var pick=['26320-2F000','T370W','L324','28113-4F000','26310-27200','466987-5','BY100032X','31922-2E900B','28130-45000','115-94-108'];
  var list=pick.map(function(c){return PRODUCTS.filter(function(p){return p.code===c})[0]}).filter(Boolean);
  rail.innerHTML=list.map(function(p,i){return cardHTML(p,i,'products.html?q='+encodeURIComponent(p.code))}).join('');
  initInteract(rail); if(window.__railProg) window.__railProg();
}
function initProductsPage(){
  var grid=$('#pgrid'); if(!grid) return;
  var state={type:'all',brand:'all',q:''};
  var TL=D.TYPE_LABELS,BL=D.BRAND_LABELS;
  function chips(id,map,key){var el=$(id);el.innerHTML=Object.keys(map).map(function(k){return '<button class="chip'+(state[key]===k?' on':'')+'" data-k="'+k+'">'+(map[k][lang])+'</button>'}).join('');
    $$('.chip',el).forEach(function(b){b.addEventListener('click',function(){state[key]=b.getAttribute('data-k');render()})})}
  function norm(s){return (s||'').toString().toLowerCase().replace(/[\u064B-\u0652]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')}
  function render(){
    chips('#ftype',TL,'type'); chips('#fbrand',BL,'brand');
    var q=norm(state.q).trim();
    var list=PRODUCTS.filter(function(p){
      if(state.type!=='all'&&p.type!==state.type) return false;
      if(state.brand!=='all'&&p.brand!==state.brand) return false;
      if(q){var hay=norm(p.code+' '+p.en.title+' '+p.ar.title+' '+p.en.desc+' '+p.ar.desc); if(hay.indexOf(q)<0) return false}
      return true});
    grid.innerHTML=list.map(function(p,i){return cardHTML(p,i,'#'+p.code).replace('class="pc"','class="pc" style="animation-delay:'+Math.min(i*45,600)+'ms"')}).join('');
    $('#cnt b').textContent=list.length;
    $('#none').style.display=list.length?'none':'block';
    $$('.pc',grid).forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();openModal(a.getAttribute('data-code'))})});
    initInteract(grid);
  }
  window.__onLang=function(){render(); if(modalCode) fillModal(modalCode)};
  var inp=$('#q'); inp.addEventListener('input',function(){state.q=inp.value;render()});
  var qs=new URLSearchParams(location.search).get('q'); if(qs){inp.value=qs;state.q=qs}
  render();
  /* modal */
  var modal=$('#modal'), modalCode=null;
  function fillModal(code){var p=PRODUCTS.filter(function(x){return x.code===code})[0]; if(!p) return; var n=pname(p);
    $('#mimg').src='products/'+p.code+'.webp'; $('#mimg').alt=n.title; $('#mcode').textContent=p.code; $('#mtitle').textContent=n.title; $('#mdesc').textContent=n.desc;
    $('#mmeta').innerHTML='<span>'+p.brand+'</span><span>'+(TL[p.type]?TL[p.type][lang]:p.type)+'</span>';
    var msg=(lang==='ar'?'مرحبًا، أستفسر عن المنتج: ':'Hello, I would like to inquire about: ')+n.title+' ('+p.code+')';
    $('#mwa').setAttribute('href','https://wa.me/'+WA+'?text='+encodeURIComponent(msg)); }
  function openModal(code){modalCode=code;fillModal(code);modal.classList.add('on');body.classList.add('lock');history.replaceState(null,'','#'+code)}
  function closeModal(){modal.classList.remove('on');body.classList.remove('lock');modalCode=null;history.replaceState(null,'',location.pathname+location.search)}
  $('#mclose').addEventListener('click',closeModal); modal.addEventListener('click',function(e){if(e.target===modal)closeModal()}); addEventListener('keydown',function(e){if(e.key==='Escape')closeModal()});
  if(location.hash.length>1){ var c=decodeURIComponent(location.hash.slice(1)); if(PRODUCTS.some(function(p){return p.code===c})) setTimeout(function(){openModal(c)},900) }
  else if(qs){ var exact=PRODUCTS.filter(function(p){return p.code===qs})[0]; if(exact) setTimeout(function(){openModal(qs)},1000) }
}

/* ------------------------------------------------ article progress */
function initArticle(){ /* handled in tick via .prose */ }

/* ------------------------------------------------ master scroll tick */
var prog=$('.progress i');
function tick(){
  var y=scrollY, h=html.scrollHeight-innerHeight;
  if(prog) prog.style.transform='scaleX('+(h>0?y/h:0)+')';
  if(window.__navTick) window.__navTick(y);
  storyTick(); parTick();
}
var ticking=false; addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(function(){tick();ticking=false})}},{passive:true});
addEventListener('resize',tick);

/* ------------------------------------------------ boot */
function boot(){
  if(isI18n) applyLang(window.__initialLang||'ar',true); else { buildSplits(); buildStory(); }
  initReveal(); initNav(); initCursor(); initInteract(); initCounters(); initMarquee(); initHero(); initGallery(); initRail(); initGiant(); initProductsPage();
  if($('#rail')) renderRail();
  if(window.__onLang && isI18n && !$('#pgrid')) {}
  bindWipe(); tick();
  var hasPre=!!pre;
  runPre(function(){ pageIn(); releaseHero(); tick();
    $$('.split').forEach(function(s){ if(!s.hasAttribute('data-hero')){ /* observed */ } }); });
  if(!hasPre){ pageIn(); releaseHero(); }
  /* language also re-renders rail */
  var prev=window.__onLang; window.__onLang=function(l){ if(prev) prev(l); if($('#rail')) renderRail() };
}
if(doc.readyState==='loading') doc.addEventListener('DOMContentLoaded',boot); else boot();
})();
