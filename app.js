const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const L=()=>document.documentElement.lang==='en'?'en':'cs';

// Language
function setLanguage(lang){
  document.documentElement.lang=lang;const t=copy[lang];
  $$('[data-t]').forEach(e=>e.innerHTML=t[e.dataset.t]);
  $$('[data-czk]').forEach(e=>e.textContent=lang==='en'?e.dataset.eur:e.dataset.czk);
  $$('[data-alt]').forEach(e=>e.alt=t[e.dataset.alt]);
  $$('[data-t-label]').forEach(e=>e.setAttribute('aria-label',t[e.dataset.tLabel]));
  $$('[data-mail]').forEach(e=>e.href=`mailto:${e.dataset.mail}?subject=${encodeURIComponent(t.contactMailSubject)}&body=${encodeURIComponent(t.contactMailBody)}`);
  $$('.lang button').forEach(b=>{b.classList.toggle('active',b.id===lang);b.setAttribute('aria-pressed',b.id===lang)});
  if(typeof splitLead==='function')splitLead();
  document.title=lang==='cs'?'Eva’s Vision | AI kreatorka':'Eva’s Vision | AI Creative Studio';
  try{localStorage.setItem('language',lang)}catch{}
}
$$('.lang button').forEach(b=>b.onclick=()=>setLanguage(b.id));
let saved='cs';try{if(localStorage.getItem('language')==='en')saved='en'}catch{}
setLanguage(saved);$('#year').textContent=new Date().getFullYear();

// Smooth scrolling (off when the visitor prefers reduced motion)
const smooth=!calm.matches&&window.Lenis?new Lenis({autoRaf:true,lerp:.09}):null;
const goTo=e=>{const y=e.id==='top'?0:e.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(e).scrollMarginTop)||0);smooth?smooth.scrollTo(y,{duration:1.4}):scrollTo(0,y)};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.ctrlKey||e.metaKey)return;const t=document.getElementById(a.hash.slice(1));if(!t)return;e.preventDefault();$('header').classList.remove('open');$('.menu').setAttribute('aria-expanded','false');goTo(t);try{history.replaceState(null,'',a.hash)}catch{}});
$('.menu').onclick=()=>$('.menu').setAttribute('aria-expanded',$('header').classList.toggle('open'));

// Everything tied to the scroll position
const lead=$('.fill');
function splitLead(){const lead=$('.fill'),w=lead.textContent.trim().split(/\s+/);lead.replaceChildren(...w.flatMap(x=>{const s=document.createElement('span');s.textContent=x;return[s,' ']}))};
splitLead();
{
  const hero=$('.hero'),fade=$$('h1,.say,.notice',hero);let busy=false;
  const draw=()=>{busy=false;const vh=innerHeight;
    if(!calm.matches){
      const p=Math.min(1,Math.max(0,scrollY/(hero.offsetHeight-vh)));
      if(scrollY<hero.offsetHeight+vh){hero.style.setProperty('--p',(p*p*(3-2*p)).toFixed(4));fade.forEach(e=>e.classList.toggle('gone',p>.5))}
    }
    const w=$$('span',lead),r=lead.getBoundingClientRect(),q=calm.matches?1:(vh*.85-r.top)/(vh*.5);w.forEach((s,i)=>s.classList.toggle('dim',i/w.length>q));
  };
  const ask=()=>{if(!busy){busy=true;requestAnimationFrame(draw)}};
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);$$('[data-filter],.lang button').forEach(b=>b.addEventListener('click',ask));ask();
}
// Photos start soft and come into focus when they enter the screen
if(!calm.matches){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('wait');io.unobserve(e.target)}}),{threshold:.2});
  $$('.trio img,.trio video,#about img,#contact img').forEach(e=>{e.classList.add('focus','wait');io.observe(e)});
}

// Portfolio: tabs, project switcher, sideways reels. A link such as #lime-shot opens that project.
const pick=id=>{$$('.strip').forEach(s=>s.hidden=s.id!==id);$$('[data-p]').forEach(b=>{const on=b.dataset.p===id;b.setAttribute('aria-pressed',on);const box=b.parentElement;if(on)box.scrollTo({left:b.offsetLeft-box.clientWidth/2+b.offsetWidth/2,behavior:calm.matches?'auto':'smooth'})});const r=$(`#${id} .reel`);if(r)r.scrollLeft=0};
const show=(f,id)=>{$$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===f));$$('[data-p],.cinema').forEach(e=>e.hidden=e.dataset.category!==f);$('.picks').hidden=f==='video';const first=$(`[data-p][data-category=${f}]`);pick(id||(first?first.dataset.p:'none'))};
$$('[data-filter]').forEach(b=>b.onclick=()=>show(b.dataset.filter));$$('[data-p]').forEach(b=>b.onclick=()=>pick(b.dataset.p));
const fromHash=()=>{const e=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(!e)return;if(e.matches('.strip'))show(e.dataset.category,e.id);else if(e.matches('.film')){show('video');$('.films').scrollLeft=e.offsetLeft-20}else return;requestAnimationFrame(()=>goTo($('.tabs')))};
show('product');fromHash();addEventListener('hashchange',fromHash);

$$('.strip,.cinema').forEach(s=>{
  const r=$('.reel',s),p=$('.prev',s),n=$('.next',s);
  const go=d=>r.scrollBy({left:d*(r.firstElementChild.offsetWidth+14),behavior:calm.matches?'auto':'smooth'});
  const end=()=>r.scrollLeft+r.clientWidth>r.scrollWidth-4;
  // past the last photo the arrow leads to the next project
  const other=d=>{if(!s.id)return null;const a=$$('[data-p]').filter(b=>!b.hidden);return a[a.findIndex(b=>b.dataset.p===s.id)+d]};
  const upd=()=>{p.disabled=r.scrollLeft<4&&!other(-1);n.disabled=end()&&!other(1)};
  const move=d=>{if(d<0?r.scrollLeft<4:end()){const o=other(d);if(o){pick(o.dataset.p);$(d<0?'.prev':'.next',$('#'+o.dataset.p)).focus({preventScroll:true})}}else go(d)};
  p.onclick=()=>move(-1);n.onclick=()=>move(1);r.addEventListener('scroll',upd,{passive:true});new ResizeObserver(upd).observe(r);
  r.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(d)}});
});

// Silent previews play only while visible
const seen=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:i})=>i&&!calm.matches?v.play().catch(()=>{}):v.pause()),{threshold:.35});
$$('.cover-video,.auto').forEach(v=>seen.observe(v));

// Viewer for photos and videos
{
  const d=$('#viewer'),stage=$('.stage'),prev=$('#vp'),next=$('#vk');let set=[],i=0,card;
  const head=(t,a,b)=>{$('#vt').textContent=t;$('#vd').textContent=a||'';$('#vs').textContent=b||''};
  const open=()=>{d.showModal();document.body.style.overflow='hidden';smooth?.stop()};
  const photo=k=>{i=k;const a=set[i],im=new Image();im.src=a.getAttribute('href');im.alt=$('img',a).alt;stage.replaceChildren(im);$('#vn').textContent=`${i+1} / ${set.length}`;prev.disabled=!i;next.disabled=i===set.length-1};
  $$('.shot').forEach(a=>a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();card=a.closest('.strip');set=$$('.shot',card);prev.hidden=next.hidden=false;head(card.dataset.title,copy[L()][card.dataset.desc],copy[L()][card.dataset.disc]);photo(set.indexOf(a));open()}));
  $$('.play').forEach(b=>b.addEventListener('click',()=>{card=b.closest('.film');set=[];const c=$('video',card),v=document.createElement('video');Object.assign(v,{src:c.dataset.full,poster:c.poster,controls:true,playsInline:true});v.setAttribute('aria-label',c.getAttribute('aria-label'));stage.replaceChildren(v);prev.hidden=next.hidden=true;$('#vn').textContent='';head($('h3',card).textContent,$('.cap p',card).textContent,$('.meta',card).textContent);open();v.play().catch(()=>{})}));
  prev.onclick=()=>photo(i-1);next.onclick=()=>photo(i+1);$('#vx').onclick=()=>d.close();
  d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'&&set.length&&i)photo(i-1);if(e.key==='ArrowRight'&&i<set.length-1)photo(i+1)});
  d.addEventListener('close',()=>{stage.replaceChildren();document.body.style.overflow='';smooth?.start()});
}

// Current section
{
  const spy=(box,m)=>{const as=$$('a',box),io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)as.forEach(a=>{const on=a.hash==='#'+e.target.id;a.classList.toggle('now',on);if(on&&box.scrollWidth>box.clientWidth)box.scrollTo({left:a.offsetLeft-60})})}),{rootMargin:m});as.forEach(a=>io.observe($(a.hash)))};
  spy($('nav'),'-45% 0px -50% 0px');spy($('.jump'),'-30% 0px -60% 0px');
}

// Order buttons copy a ready message; the link itself opens Instagram
{
  const box=$('.toast');let tt;
  $$('[data-ig]').forEach(a=>a.addEventListener('click',async()=>{
    const msg=copy[L()][a.dataset.ig];let ok=true;try{await navigator.clipboard.writeText(msg)}catch{ok=false}
    const b=document.createElement('strong'),s=document.createElement('span');b.textContent=copy[L()][ok?'igCopied':'igNotCopied'];s.textContent=msg;box.replaceChildren(b,s);box.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>box.classList.remove('show'),9000);
  }));
}

// Phone shortcuts: hidden on the first screen and while the contact section is open
{
  const q=$('.quick'),c=$('#contact'),f=()=>{const r=c.getBoundingClientRect();q.classList.toggle('off',scrollY<innerHeight*.5||(r.top<innerHeight*.6&&r.bottom>innerHeight*.4))};
  addEventListener('scroll',f,{passive:true});f();
}
