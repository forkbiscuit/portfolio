/* Moves between pages without a hard load: fetch the next page, swap it in and animate across.
   Every link is still a normal link, so if anything here fails the browser just follows it. */
(()=>{
const ROOT=new URL(document.querySelector('#feed')?'./':'../',location.href).href,$=(s,r=document)=>r.querySelector(s),MINE='.r,.skip-link,main,body>footer';
const isHome=u=>/^(index\.html)?$/.test(u.href.slice(ROOT.length).split(/[?#]/)[0]),bare=u=>isHome(u)&&u.href.startsWith(ROOT)?ROOT+'index.html':u.href.split('#')[0];
const ours=u=>u.href.startsWith(ROOT)&&(isHome(u)||/^(work\/[\w-]+|about|contact)\.html$/.test(u.href.slice(ROOT.length).split(/[?#]/)[0]));
document.head.insertAdjacentHTML('beforeend',`<style>
::view-transition{background:#1a000b}
::view-transition-group(*){animation-duration:.95s;animation-timing-function:cubic-bezier(.7,0,.2,1)}
::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}
::view-transition-new(root),::view-transition-group(wipe){clip-path:inset(0 100% 0 0)}
::view-transition-group(wipe){animation:none;transform:none!important;width:100vw!important;height:100vh!important;background:var(--band)}::view-transition-image-pair(wipe){display:none}
::view-transition-old(hero),::view-transition-new(hero){mix-blend-mode:normal;width:100%;height:100%;object-fit:cover}
::view-transition-old(hero){animation:none}::view-transition-new(hero){animation:vt-in .45s .12s ease both}
::view-transition-image-pair(hero){overflow:clip}
::view-transition-new(hero):only-child{animation:vt-up .7s .45s cubic-bezier(.22,.8,.2,1) both}::view-transition-old(hero):only-child{animation:vt-out .3s ease both}
::view-transition-group(nm){animation-duration:.74s;animation-timing-function:cubic-bezier(.6,0,.1,1)}::view-transition-old(nm),::view-transition-new(nm){animation-duration:.4s}
::view-transition-old(gone),::view-transition-old(gone2){animation:vt-out .2s ease both}
::view-transition-new(words){animation:vt-up .55s .68s cubic-bezier(.22,.8,.2,1) both}::view-transition-new(sub){animation:vt-up .55s .75s cubic-bezier(.22,.8,.2,1) both}
::view-transition-group(wipe){z-index:1}::view-transition-group(hero){z-index:2}::view-transition-group(words),::view-transition-group(sub),::view-transition-group(nm){z-index:3}::view-transition-group(bar){z-index:4}
@keyframes vt-in{from{opacity:0}}@keyframes vt-out{to{opacity:0}}@keyframes vt-up{from{opacity:0;transform:translateY(48px)}}
.wipe{position:fixed;left:0;top:0;width:1px;height:1px;pointer-events:none;view-transition-name:wipe}</style>`);

// Pages are fetched ahead of time, with their lead picture decoded, so the move starts straight away.
const store=new Map(),get=u=>{const k=bare(u);if(!store.has(k)){const p=fetch(k).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(async t=>{const d=new DOMParser().parseFromString(t,'text/html');if(!$(MINE,d))throw 'empty';const h=$('.hi img',d);if(h){const i=new Image();i.src=new URL(h.getAttribute('src'),k).href;d.keep=i;await Promise.race([i.decode().catch(()=>{}),new Promise(r=>setTimeout(r,1500))])}return d});p.catch(()=>store.delete(k));store.set(k,p)}return store.get(k)};
const css={},sheet=kind=>css[kind]||(css[kind]=fetch(ROOT+(kind==='feed'?'feed.css':'work/project.css')).then(r=>{if(!r.ok)throw r.status;return r.text()}).then(t=>css[kind].text=t),css[kind].catch(()=>delete css[kind]),css[kind]);
const seen=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.width>0};
let named=[];const name=(e,n)=>{if(e){e.style.viewTransitionName=n;named.push(e)}},unname=()=>{named.forEach(e=>e.style.viewTransitionName='');named=[]};
const slide=()=>[...document.querySelectorAll('.r .tx')].find(e=>+getComputedStyle(e).opacity>.5);
const panel=u=>[...document.querySelectorAll('.pn a[data-open]')].find(a=>bare(new URL(a.href))===bare(u));

// What carries across: the picture, the project's name and the header. Everything else is wiped over.
const leave=(to,a)=>{
  if($('#feed')){const p=panel(to),t=slide();name(p,'hero');if(p)name($('[data-open]',t),'nm');name(t,'gone');name($('.r header'),'bar');return}
  const box=a&&a.closest('.nx,.fl');if(seen($('.hd')))name($('.hd'),'bar');
  if(box){name($('.nm',box),'nm');name($('.nx-t',box),'gone');name($('p',box),'gone2');name($('img',box),'hero');return}
  if(seen($('.hi img')))name($('.hi img'),'hero');if(seen($('.hero h1'))){name($('.hero .nm'),'nm');name($('.hero h1'),'gone');name($('.hero .ds'),'gone2')}};
const arrive=()=>{
  if($('#feed')){const t=slide(),o=t&&$('[data-open]',t);if(o){name($(`.pn a[data-open="${o.dataset.open}"]`),'hero');name(o,'nm')}name(t,'words');name($('.r header'),'bar');return t?getComputedStyle(t).color:''}
  if(seen($('.hd')))name($('.hd'),'bar');if(seen($('.hero h1'))){name($('.hero .nm'),'nm');name($('.hero h1'),'words');name($('.hero .ds'),'sub')}if(seen($('.hi img')))name($('.hi img'),'hero');return getComputedStyle($('.hero')).color};
// The next page is drawn on from one side with a stripe of its text colour leading the edge.
const curve=x=>{let a=0,b=1,u=x;const z=(p,q,u)=>3*(1-u)*(1-u)*u*p+3*(1-u)*u*u*q+u*u*u;for(let i=0;i<20;i++){u=(a+b)/2;z(.7,.2,u)<x?a=u:b=u}return z(0,1,u)};
const wipe=back=>{const N=48,D=950,lag=.075,cut=(l,r)=>back?`inset(0 ${l}% 0 ${r}%)`:`inset(0 ${r}% 0 ${l}%)`,at=t=>100*curve(Math.min(1,Math.max(0,t/(1-lag)))),page=[],band=[],old=[];
  for(let i=0;i<=N;i++){const t=i/N,e=at(t-lag),l=at(t);page.push({clipPath:cut(0,100-e)});band.push({clipPath:cut(e,100-l)});old.push({transform:`translateX(${(back?-1:1)*e*.09}%)`})}
  [['new(root)',page],['group(wipe)',band],['old(root)',old]].forEach(([n,k])=>document.documentElement.animate(k,{duration:D,easing:'linear',fill:'both',pseudoElement:`::view-transition-${n}`}))};

const put=(doc,home,at)=>{
  const st=document.createElement('style');st.dataset.css=home?'feed':'page';st.textContent=css[st.dataset.css].text;const was=document.querySelectorAll('[data-css]');document.head.append(st);was.forEach(e=>e.remove());
  document.querySelectorAll(MINE).forEach(e=>e.remove());
  document.body.className=doc.body.className;document.body.setAttribute('style',doc.body.getAttribute('style')||'');
  document.body.prepend(...[...doc.querySelectorAll(MINE)].map(e=>{const n=document.importNode(e,true);n.querySelectorAll('a[href]').forEach(a=>{if(!/^[#]|^\w+:/.test(a.getAttribute('href')))a.setAttribute('href',new URL(a.getAttribute('href'),at).href)});return n}));document.title=doc.title;
  if(home)window.initFeed($('#feed'))};
let step=history.state&&history.state.n||0,turn=0,live=null,here=bare(new URL(location.href));
const go=async(u,{a,pop,y=0}={})=>{
  const me=++turn,home=isHome(u);let doc;
  try{[doc]=await Promise.all([get(u),sheet(home?'feed':'page')])}catch(e){if(me===turn)location.href=u.href;return}
  if(me!==turn)return;if(live){live.skipTransition();unname();document.querySelectorAll('.wipe').forEach(e=>e.remove())}
  const back=pop?pop<0:home;const band=document.createElement('div');band.className='wipe';
  leave(u,a);const swap=()=>{unname();
    if(!pop){const n=(history.state&&history.state.n||0);history.replaceState({n,y:scrollY},'');history.pushState({n:n+1,y:0},'',u.href);step=n+1}
    here=bare(u);put(doc,home,u.href);window.scrollTo({top:y,behavior:'instant'});document.documentElement.style.setProperty('--band',arrive());document.body.append(band)};
  const done=()=>{unname();band.remove();const h=$('#feed')||$('.hero h1');if(h){if(h.id!=='feed')h.tabIndex=-1;h.style.outline='none';h.focus({preventScroll:true})}ahead()};
  if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches){swap();done();return}
  try{const t=live=document.startViewTransition(swap);t.ready.then(()=>wipe(back),()=>{});await t.finished;if(live===t){live=null;done()}}catch(e){if(me===turn)location.href=u.href}};

addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target)return;
  const u=new URL(a.href);if(!ours(u)||bare(u)===here)return;e.preventDefault();go(u,{a})});
history.scrollRestoration='manual';
addEventListener('popstate',e=>{const u=new URL(location.href);if(bare(u)===here||!ours(u))return;const n=e.state&&e.state.n||0;go(u,{pop:n<step?-1:1,y:e.state&&e.state.y||0});step=n});
const near=e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a){const u=new URL(a.href);if(ours(u)&&bare(u)!==here)get(u).catch(()=>{})}};
addEventListener('pointerover',near);addEventListener('pointerdown',near);
// Once things settle, get the likeliest next page ready.
const ahead=()=>setTimeout(()=>{const t=$('#feed')&&slide(),a=t?$('[data-open]',t):$('.nx');sheet($('#feed')?'page':'feed').catch(()=>{});const h=a||$('.pn a');if(h){const u=new URL(h.href);if(ours(u))get(u).catch(()=>{})}if(!$('#feed'))get(new URL(ROOT+'index.html')).catch(()=>{})},350);
document.addEventListener('feedsettle',ahead);if(document.readyState==='complete')ahead();else addEventListener('load',ahead);
if(scrollY===0&&history.state&&history.state.y)window.scrollTo({top:history.state.y,behavior:'instant'});
})();
