(()=>{
const C=[["#1a000b", "#fcfef1"], ["#e9fe05", "#1a000b"], ["#8c93ee", "#1a000b"], ["#1a000b", "#e9fe05"], ["#c8d0fe", "#1a000b"], ["#e9fe05", "#1a000b"], ["#fcfef1", "#1a000b"], ["#8c93ee", "#1a000b"]];
const feed={root(el){if(!el||this.el)return;this.el=el;const q=s=>[...el.querySelectorAll(s)],one=s=>el.querySelector(s),tx=q('.tx'),pn=q('.pn'),im=q('.pn img'),bg=q('.bg'),bt=q('[data-go]'),dr=one('.dr'),wh=one('.wh'),st=one('.st'),hd=q('header,.ix'),nm=q('.lg span,.rl');
const still=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(pointer: coarse)'),light=()=>touch.matches||st.offsetWidth<=900,N=C.length,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
// On touch screens the feed follows the finger directly and settles with animations the browser's compositor runs, so it never waits on script.
const G=touch.matches&&!still.matches;if(G)el.classList.add('g');
let t=0,mx=0,my=0,rx=0,ry=0,last=-1,raf=0,was=0,ph=0,rad=0,step=50;
im.forEach(m=>m.decode&&m.decode().catch(()=>{}));
const size=()=>{ph=pn[0].offsetHeight;rad=ph/2/Math.tan(step/2*Math.PI/180)+18;dr.style.transform='translateZ('+(-rad)+'px)'};
// Where everything sits when the feed is at position p.
const P=(i,p)=>{const d=i-p;return still.matches?'translateY('+(-ph/2+d*(ph+24))+'px) rotateX(0deg) translateZ('+rad+'px)':'translateY('+(-ph/2)+'px) rotateX('+(-lim(d*step,-90,90))+'deg) translateZ('+rad+'px)'},
M=(i,p)=>({opacity:i===1&&p<1?1:1-Math.min(1,Math.abs(i-p))*.62,transform:still.matches?'none':'scale(1.14) translateY('+(lim(i-p,-1,1)*-.06*ph)+'px)'}),
X=(i,p)=>i===0?{opacity:lim(1-p*2.6,0,1),transform:still.matches?'none':'translateY('+-p*(st.offsetWidth<=900?300:140)+'px)'}:({opacity:Math.max(0,1-Math.abs(i-p)*2.1),transform:still.matches?'none':'translateY('+(i-p)*70+'px)'}),
B=(i,p)=>i>1?lim((p-i+.75)/.5,0,1):1,
// Out of the dark intro the first colour rises behind its picture instead of fading, so the two never mix. Text changes colour as the edge passes it.
E1=p=>lim(1-p*1.15,0,1)*100,L1=p=>({transform:'translateY('+E1(p)+'%)'}),on=(p,at)=>p<1?(E1(p)<at?1:0):lim(Math.round(p),0,N-1);
const Y=p=>'translateY('+(st.offsetWidth<=900?lim(1-p/.75,0,1)*250:0)+'px)',O=p=>lim((p-.45)/.4,0,1);
const AT=[4,95];const ink=(n,p)=>{if(!el.isConnected)return;hd.forEach((e,i)=>{const c=C[on(p,AT[i])][1];if(e.ink!==c){e.ink=c;e.style.color=c}});if(n===last)return;last=n;if(el.dataset.page)document.body.style.background=C[n][0];bt.forEach((b,m)=>b.setAttribute('aria-current',String(m+1===n)))};
const put=(p,n)=>{wh.style.transform=Y(p);nm.forEach(e=>e.style.opacity=O(p));pn.forEach((e,j)=>{const i=j+1,d=Math.abs(i-p);e.style.visibility=d>1.7?'hidden':'visible';e.style.transform=P(i,p);Object.assign(im[j].style,M(i,p));if(!light())im[j].style.filter='grayscale('+Math.min(1,d)+')'});
tx.forEach((e,i)=>{const x=X(i,p);Object.assign(e.style,x);e.style.visibility=x.opacity>0?'visible':'hidden'});bg.forEach((e,i)=>{if(i===1)Object.assign(e.style,L1(p),{opacity:1});else e.style.opacity=B(i,p)});ink(n===undefined?lim(Math.round(p),0,N-1):n,p)};
const tell=()=>document.dispatchEvent(new Event('feedsettle'));
const draw=now=>{raf=0;if(G){put(t);return}const dt=was&&now?Math.min(50,now-was):16;was=now||0;const goal=el.scrollTop/el.clientHeight;t=still.matches?goal:t+(goal-t)*(1-Math.exp(-dt/(light()?38:Math.min(t,goal)<.98?230:150)));if(Math.abs(goal-t)<.0004)t=goal;const m=1-Math.exp(-dt/260);rx+=(mx-rx)*m;ry+=(my-ry)*m;
if(!still.matches)dr.style.transform='translateZ('+(-rad)+'px) rotateY('+(rx*5)+'deg) rotateX('+(-ry*3)+'deg)';put(t);if(t!==goal||Math.abs(mx-rx)>.002||Math.abs(my-ry)>.002)kick();else{was=0;tell()}};const kick=()=>{if(!raf&&el.isConnected)raf=requestAnimationFrame(draw)};
// Settle: a critically damped spring that carries the finger's speed, sampled once a frame and handed over whole.
let live=[],spring=null;const W0=.0135;let W=W0;const where=()=>live.length?spring(+live[0].currentTime||0):t,stop=()=>{t=where();live.forEach(a=>{a.onfinish=null;a.cancel()});live=[]};
const settle=(goal,v)=>{stop();const from=t,A=from-goal;W=Math.min(from,goal)<.98?.0092:W0;if(Math.abs(A)<.0005){t=goal;put(t);return}v=A*v<0?Math.sign(v)*Math.min(Math.abs(v),W*Math.abs(A)):v;const K=v+W*A;spring=x=>goal+(A+K*x)*Math.exp(-W*x);
let D=200;while(D<1700&&Math.abs(spring(D)-goal)>.0006)D+=16;const n=Math.round(D/16),ps=Array.from({length:n+1},(_,i)=>i<n?spring(i*D/n):goal),lo=Math.min(...ps),hi=Math.max(...ps),near=(i,r)=>i>lo-r&&i<hi+r,go=(e,f)=>live.push(e.animate(ps.map(f),{duration:D,easing:'linear'}));put(goal,goal);
if(lo<1){go(bg[1],L1);hd.forEach((e,i)=>go(e,p=>({color:C[on(p,AT[i])][1]})));nm.forEach(e=>go(e,p=>({opacity:O(p)})));if(st.offsetWidth<=900)go(wh,p=>({transform:Y(p)}))}pn.forEach((e,j)=>{const i=j+1;if(!near(i,1.7))return;e.style.visibility='visible';go(e,p=>({transform:P(i,p)}));go(im[j],p=>M(i,p))});tx.forEach((e,i)=>{if(!near(i,.48))return;e.style.visibility='visible';go(e,p=>X(i,p))});bg.forEach((e,i)=>{if(i>1&&B(i,lo)!==B(i,hi))go(e,p=>({opacity:B(i,p)}))});
t=goal;live[0].onfinish=()=>{live=[];put(t);tell()}};
const place=i=>{if(G)stop();else{const set=()=>{if(el.isConnected&&Math.abs(el.scrollTop-i*el.clientHeight)>2){el.scrollTop=i*el.clientHeight;t=i;draw()}};set();requestAnimationFrame(set);setTimeout(set,60);setTimeout(set,150)}t=i;draw()},to=i=>{if(G)settle(i,0);else el.scrollTo({top:i*el.clientHeight,behavior:still.matches?'auto':'smooth'})};
if(G){let id=null,y0=0,p0=0,s0=0,drag=false,tr=[];const pitch=()=>rad*step*Math.PI/180,edge=p=>p<0?p*.35:p>N-1?N-1+(p-N+1)*.35:p;
el.addEventListener('touchstart',e=>{if(e.touches.length>1){id=null;return}const c=e.touches[0];id=c.identifier;y0=c.clientY;s0=lim(Math.round(t),0,N-1);drag=live.length>0&&Math.abs(where()-t)>.04;if(drag){stop();put(t)}p0=t;tr=[[e.timeStamp,y0]]},{passive:true});
el.addEventListener('touchmove',e=>{if(id===null||e.touches.length>1)return;const c=e.touches[0];if(e.cancelable)e.preventDefault();if(!drag){if(Math.abs(c.clientY-y0)<5)return;drag=true;stop();p0=t;y0=c.clientY}tr.push([e.timeStamp,c.clientY]);while(tr.length>2&&e.timeStamp-tr[0][0]>90)tr.shift();t=edge(p0-(c.clientY-y0)/pitch());put(t)},{passive:false});
const end=e=>{if(id===null)return;id=null;if(!drag)return;drag=false;const a=tr[0],b=tr[tr.length-1],dt=b[0]-a[0],v=dt>0&&e.timeStamp-b[0]<70?-(b[1]-a[1])/dt/pitch():0;let g=Math.abs(v)>.0007?(v>0?Math.floor(t)+1:Math.ceil(t)-1):Math.round(t);settle(lim(lim(g,s0-1,s0+1),0,N-1),v)};el.addEventListener('touchend',end);el.addEventListener('touchcancel',end);
let quiet=0;el.addEventListener('wheel',e=>{const now=e.timeStamp,fresh=now-quiet>140;quiet=now;if(fresh&&Math.abs(e.deltaY)>3)to(lim(t+Math.sign(e.deltaY),0,N-1))},{passive:true});
el.addEventListener('keydown',e=>{const d={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1}[e.key];if(d){e.preventDefault();to(lim(t+d,0,N-1))}})}
// The project in front opens its case study. One waiting above or below scrolls into place first.
el.addEventListener('click',e=>{const h=e.target.closest('.lg,.wk');if(h){e.preventDefault();to(h.matches('.wk')?1:0);return}const x=e.target.closest('[data-open]');if(!x)return;const i=+x.dataset.open;if(Math.abs(where()-i)>.3){e.preventDefault();to(i)}});
el.goTo=place;el.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=el.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;kick()});
if(!G)el.addEventListener('scroll',kick,{passive:true});new ResizeObserver(()=>{size();if(!live.length)kick()}).observe(el);
bt.forEach((b,m)=>b.addEventListener('click',()=>to(m+1)));size();draw()}};
const keys=['vc', 'sandbox', 'battlefy', 'faceit', 'telegraph', 'insider', 'independent'];
window.initFeed=el=>{feed.el=null;feed.root(el);
// Open on the project named in the address, and keep the address in step when one is opened.
const at=keys.indexOf(location.hash.slice(1));if(at>=0)el.goTo(at+1);
el.addEventListener('click',e=>{const a=e.target.closest('[data-open]');if(a&&!e.defaultPrevented&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey)history.replaceState(history.state,'','#'+keys[a.dataset.open-1])})};
const el=document.getElementById('feed');if(el){initFeed(el);if(!location.hash)el.classList.add('first')}})();
