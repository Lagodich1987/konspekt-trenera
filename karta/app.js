/* Главная с картой и сериями, проигрыватель, тесты. Сами сцены — в film.js */
{
const $=i=>document.getElementById(i),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const st={v:'home',id:'',T:0,depth:1,done:{},rate:1};const PACE=.6;let hold=0,holdN=0,runS=0;
let P=null,playing=false,now=0,last=0;
const save=()=>{try{localStorage.setItem('put3',JSON.stringify(st))}catch(e){}};
const DN=['','Тренер','Глубже','Наука'],DD=['','Самое главное простыми словами.','Механизмы и откуда берутся цифры.','Ферменты, регуляция и спорные места.'];
const ICO={play:'<path d="M7 4.5l13 7.5-13 7.5z" fill="currentColor"/>',pause:'<path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" fill="currentColor"/>',prev:'<path d="M18 5L8.5 12 18 19zM5 5h2.4v14H5z" fill="currentColor"/>',right:'<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',next:'<path d="M6 5l9.5 7L6 19zM16.6 5H19v14h-2.4z" fill="currentColor"/>',x:'<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',ok:'<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',back:'<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;


const colors=()=>{const p=document.createElement('i');p.style.cssText='position:absolute;visibility:hidden;color:var(--stage)';$('app').append(p);window.STAGE=getComputedStyle(p).color;p.remove()};
const durOf=id=>SERIES[id].sc.reduce((a,s)=>a+SCENES.find(x=>x.id===s).dur,0),mm=s=>`${Math.floor(s/60)}:${String(Math.round(s%60)).padStart(2,'0')}`;
const stw=n=>n+' '+(n%10===1&&n%100!==11?'шаг':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'шага':'шагов');
const SCN=id=>SCENES.find(x=>x.id===id),nst=id=>SERIES[id].sc.reduce((a,s)=>a+SCN(s).beats.length,0);
const lvl=()=>+document.body.dataset.lv||1;
function home(){st.depth=lvl();$('list').innerHTML=HOME.map(([h,a])=>`<h3>${h}</h3><div class="g">${a.map(id=>{const r=SERIES[id];return`<button class="card" data-r="${id}" style="--c:var(--${r.c})"><span class="po"><img src="p-${id}.jpg" alt="" loading="lazy"><em>${st.done[st.depth+'-'+id]?svg('ok'):''}${stw(nst(id))}</em></span><b>${r.n}</b><small>${r.s}</small></button>`}).join('')}</div>`).join('')}
$('films').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b)openP(b.dataset.r,true)});
/* кнопка под легендой карты: выбранная линия → её мультик */
const TO={ph:'ph',gl:'gly',gc:'glc',la:'lac',aa:'aa',kr:'kr',fa:'fat',ke:'ke',et:'kr'};
const at0=(se,sc,b)=>{let t=0;for(const s of SERIES[se].sc){if(s===sc)return t+SCN(s).beats[b][0]+.001;t+=SCN(s).dur}return 0};
const goBtn=(se,sc,b,t)=>`<button class="play3" data-go3="${se}|${sc}|${b}" style="--c:var(--${SERIES[se].c})"><img src="p-${se}.jpg" alt=""><span>${t}</span>${svg('play')}</button>`;
function lineBtn(){const c=document.querySelector('#legend .chip[aria-pressed="true"]'),se=c&&TO[c.dataset.k];$('go3').innerHTML=se?goBtn(se,c.dataset.k==='et'?'cep':SERIES[se].sc[0],0,`<b>${c.textContent.trim()} в 3D</b><small>${SERIES[se].s}</small>`):'';$('go3').hidden=!se}
$('legend').addEventListener('click',()=>setTimeout(lineBtn));
/* на странице станции: тот же шаг в 3D */
window.F3=id=>{const m=ONMAP[id],v=document.querySelector('#view .vh');if(!m||!v)return;v.insertAdjacentHTML('afterend',goBtn(...m,`<b>Посмотреть в 3D</b><small>${SERIES[m[0]].n}: ${SCN(m[1]).name}</small>`))};
document.addEventListener('click',e=>{const b=e.target.closest('[data-go3]');if(!b)return;const[se,sc,q]=b.dataset.go3.split('|');openP(se,true,at0(se,sc,+q))});
document.addEventListener('click',e=>{if(e.target.closest('.lvsw button,[data-setlv]'))setTimeout(()=>{home();if(document.querySelector('#view .play3')===null)return},0)});

/* ---------- views ---------- */
const LINE=c=>c==='ink'?'var(--ink)':`var(--${c})`,idx=T=>{let i=P.items.length-1;while(i&&T<P.items[i].start)i--;return i};
let sy=0;function view(v){const was=st.v;st.v=v;const on=v==='player';if(on&&was!=='player')sy=scrollY;$('app').hidden=!on;document.documentElement.classList.toggle('in3d',on);if(!on){P=null;setPlay(false);ret=null;home();if(was==='player')scrollTo(0,sy)}}
let ret=null;
const load=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=no;document.body.append(e)});
let lib=null;const libs=()=>lib||(lib=(async()=>{if(!window.THREE)await load('../lib/three.min.js');for(const f of['models.js','mito.js','org.js','fat.js','istoki.js','sarc.js','mozg.js','nerv.js','film.js'])await load(f)})().catch(e=>{lib=null;throw e}));
async function openP(id,play,T=0){closeS();st.depth=lvl();const r=SERIES[id];st.id=id;view('player');colors();P=null;setPlay(false);$('load').hidden=false;$('load').textContent='Собираю клетку…';$('cap').textContent='';$('lb').innerHTML='';$('cnt').hidden=true;$('segs').innerHTML='';$('ser').innerHTML=`<i style="background:${LINE(r.c)}"></i><b>${r.h||r.n}</b><small>${DN[st.depth]}</small>`;$('ttl').innerHTML='';
 try{await libs();await new Promise(q=>setTimeout(q,60));if(st.id!==id||st.v!=='player')return;P=window.Film.open(id,{...r})}catch(e){console.error(e);$('load').textContent='3D не загрузилось. Проверь интернет и открой ещё раз.';return}
 $('load').hidden=true;uiI=-1;capK='';$('segs').innerHTML=P.items.map(s=>`<i style="flex:${s.dur};--c:${LINE(SCENES.find(x=>x.id===s.id).c)}"><b></b></i>`).join('');$('seek').max=P.total-.01;document.documentElement.style.setProperty('--acc',LINE(P.c));st.T=cl(T,0,P.total-.02);setPlay(play)}
let uiI=-1,capK='';
function ui(){const i=idx(st.T),it=P.items[i],lt=st.T-it.start;const sp=P.steps[stepAt(st.T)],uk=i*100+sp.j;if(uk!==uiI){uiI=uk;$('ttl').innerHTML=`<i style="background:${LINE(SCENES.find(x=>x.id===it.id).c)}"></i><b>${it.name}</b><span>шаг ${sp.j+1} из ${sp.n}</span>`;chips(it.id,sp.j);save()}
 const c=P.cap(it,lt,st.depth);if(c!==capK){capK=c;$('cap').textContent=c;$('cap').scrollTop=0}
 const h=P.cnt(st.T);$('cnt').hidden=!h;if(h&&$('cnt').innerHTML!==h)$('cnt').innerHTML=h;
 document.querySelectorAll('#segs i b').forEach((b,j)=>b.style.width=cl((st.T-P.items[j].start)/P.items[j].dur)*100+'%');const r=$('seek');if(document.activeElement!==r||playing)r.value=st.T;r.setAttribute('aria-valuetext',it.name)}
/* куда ушло и откуда взялось: ссылки шага */
function chips(sc,b){const c=(CHIPS[sc]?.[b]||[]).filter(x=>!(x[1]===P.id&&SERIES[P.id].sc.includes(x[2])&&0)),m=STAT[sc],ni=NOTES.findIndex(n=>n[0]===sc&&n[1]===b);$('chips').innerHTML=(ni>=0?`<button data-n="${ni}" class="nt">* Сноска ${ni+1}</button>`:'')+(ret?`<button data-ret class="ret">← ${SERIES[ret.id].n}</button>`:'')+c.map(x=>`<button data-j="${x[1]}|${x[2]}|${x[3]}" style="--c:${LINE(SERIES[x[1]].c)}">${x[0]}</button>`).join('')+(m?`<button data-st="${m}" class="stn">Станция на карте</button>`:'');$('chips').scrollLeft=0}
$('chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('n'in b.dataset){const n=NOTES[+b.dataset.n];setPlay(false);openS(`<p class="lvn">Сноска ${+b.dataset.n+1}</p><h2>${n[2]}</h2><p>${n[3]}</p>${nLinks(n)}<button class="gob" id="nc">Смотреть дальше</button>`);$('nc').onclick=()=>{closeS();setPlay(true)};return}if('ret'in b.dataset){const r=ret;ret=null;openP(r.id,false,r.T);return}if(b.dataset.st){view('home');location.hash='';location.hash='st-'+b.dataset.st;scrollTo(0,0);return}const[se,sc,q]=b.dataset.j.split('|'),keep=ret||{id:P.id,T:st.T};if(se===P.id){seek(at0(se,sc,+q));setPlay(true);return}openP(se,true,at0(se,sc,+q));ret=keep.id===se?null:keep};
/* шаги: действие проигрывается, потом картинка ждёт, пока текст можно дочитать, и едет дальше сама */
const stepAt=T=>{const s=P.steps;let i=s.length-1;while(i&&T<s[i].a-1e-4)i--;return i};
const readT=()=>{const n=$('cap').textContent.length;return Math.max(2.4,n/13+1.6-runS*.6)};
function ctl(){const b=$('play');b.innerHTML=svg(playing?'pause':'play');b.setAttribute('aria-label',playing?'Пауза':'Смотреть');ring()}
function ring(){$('wait').style.transform=`scaleX(${hold>0&&holdN?cl(1-hold/holdN):0})`;$('wait').parentNode.classList.toggle('on',hold>0)}
function setPlay(v){if(v&&P&&st.T>=P.total-.05&&!(hold>0)){st.T=0;runS=0}playing=!!(v&&P);ctl();save()}
const seek=T=>{hold=0;runS=0;st.T=cl(T,0,P.total-.01);P.reset&&P.reset();ctl()};
function depth(d){const b=document.querySelector(`.lvsw button[data-lv="${d}"]`);if(b)b.click();st.depth=lvl();capK=''}
['prev','next'].forEach(k=>$(k).innerHTML=svg(k));$('back').innerHTML=svg('back');$('back').onclick=()=>view('home');
$('play').onclick=()=>P&&setPlay(!playing);$('prev').onclick=()=>{if(!P)return;const i=stepAt(st.T),s=P.steps;seek(s[hold>0||st.T-s[i].a>1.2?i:Math.max(0,i-1)].a+.001);setPlay(true)};$('next').onclick=()=>{if(!P)return;const i=stepAt(st.T);if(i<P.steps.length-1){seek(P.steps[i+1].a+.001);setPlay(true)}else finish()};
$('rate').onclick=()=>{st.rate={1:.6,.6:1.5,1.5:1}[st.rate]||1;rt();save()};const rt=()=>$('rate').textContent=String(st.rate).replace('.',',')+'×';
$('seek').oninput=e=>{if(!P)return;setPlay(false);seek(+e.target.value)};

/* ---------- sheet, quiz ---------- */
const sh=$('sheet');function openS(h){$('shc').innerHTML=h;if(!sh.open)sh.showModal();sh.scrollTop=0}function closeS(){if(sh.open)sh.close()}
$('shx').innerHTML=svg('x');$('shx').onclick=closeS;sh.addEventListener('click',e=>{if(e.target===sh)closeS();const g=e.target.closest('[data-go]');if(g){seek(P.items[+g.dataset.go].start);closeS()}const r=e.target.closest('[data-r]');if(r)openP(r.dataset.r,true)});
$('ttl').onclick=()=>{if(!P)return;setPlay(false);const i=idx(st.T);openS(`<h2>${P.title}</h2><p class="lvn">Уровень «${DN[st.depth]}». Нажми на станцию, чтобы перейти к ней.</p><div class="sts">${P.items.map((s,j)=>`<button data-go="${j}" style="--c:${LINE(SCENES.find(x=>x.id===s.id).c)}" class="${i===j?'on':''}"><i></i><span><b>${s.name}</b>${P.texts(j,st.depth)}</span></button>`).join('')}</div>`)};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* на паузе — вопросы по этой станции; в конце — по всей серии */
function quiz(end){playing=false;ctl();const id=P.id,i=idx(st.T),its=end?P.items:[P.items[i]];let Q=its.flatMap(s=>s.quiz[st.depth-1]);if(end)Q=shuf(Q).slice(0,8);
 Q=Q.map(q=>({q:q[0],r:q[1],o:shuf([q[1],q[2],q[3]]),x:q[4]}));let k=0,ok=0;const nm=end?P.title:P.items[i].name;
 const ask=()=>{const q=Q[k];openS(`<p class="lvn">${nm} · «${DN[st.depth]}» · ${k+1} из ${Q.length}</p><h2>${q.q}</h2>${q.o.map((o,j)=>`<button class="opt" data-j="${j}"><span>${'АБВ'[j]}</span>${o}</button>`).join('')}<div id="ex" aria-live="polite"></div>`);
  $('shc').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const g=q.o[+b.dataset.j]===q.r;if(g)ok++;$('shc').querySelectorAll('.opt').forEach(c=>{c.disabled=true;if(q.o[+c.dataset.j]===q.r)c.classList.add('ok');else if(c===b)c.classList.add('bad')});$('ex').innerHTML=`<p class="ex"><b>${g?'Верно.':'Не совсем.'}</b> ${q.x}</p><button class="gob" id="nq">${k<Q.length-1?'Дальше':'Итог'}</button>`;$('nq').onclick=()=>{k++;k<Q.length?ask():fin()};$('nq').scrollIntoView({block:'nearest'})})};
 const fin=()=>{const all=ok===Q.length;if(all&&end)st.done[st.depth+'-'+id]=1;save();openS(`<h2>${ok} из ${Q.length}</h2><p>${all?(end?'Серия пройдена.':'Всё верно, едем дальше.'):'Есть что пересмотреть.'}</p><button class="gob" id="cn">${end?'Дальше':'Смотреть дальше'}</button>${all?'':`<button class="alt" id="ag">${end?'Посмотреть серию ещё раз':'Пересмотреть станцию'}</button>`}`);$('cn').onclick=()=>{if(end)finish(1);else{closeS();setPlay(true)}};$('ag')&&($('ag').onclick=()=>{closeS();seek(end?0:P.items[i].start);setPlay(true)})};
 ask()}
$('test').onclick=()=>P&&quiz(false);
function finish(nq){hold=0;setPlay(false);st.T=P.total-.01;const id=P.id,g=SERIES[id].go,n=g&&SERIES[g];openS(`<h2>${{sarc:'Вот и сокращение',mito:'Внутри митохондрии',all:'Весь путь пройден',pech:'Печень раздала всем',o2:'Вдох и выдох',nerv:'Команда дошла',pere:'Сигнал пошёл дальше'}[id]||'АТФ готова'}</h2>${ret?`<button class="gob" id="fb">← Вернуться: ${SERIES[ret.id].n}</button>`:''}${n?`<p>${g==='sarc'?(id==='nerv'?'Дальше — что происходит внутри волокна.':'Следующая серия — на что её тратит мышца.'):g==='mito'?'Можно заглянуть внутрь самой митохондрии.':g==='glc'?'Дальше глюкоза едет в мышцу.':'Дальше — что происходит на этих мембранах.'}</p><button class="gob next" data-r="${g}"><img src="p-${g}.jpg" alt=""><span><small>Следующая серия</small>${n.n}</span></button>`:''}${nq?'':`<button class="${n?'alt':'gob'}" id="fq">Тест по серии</button>`}<button class="alt" id="fr">Посмотреть ещё раз</button>${st.depth<3?`<button class="alt" id="fd">Та же серия сложнее: «${DN[st.depth+1]}»</button>`:''}<button class="alt" id="fh">К карте</button>`);
 $('fq')&&($('fq').onclick=()=>quiz(true));$('fr').onclick=()=>{closeS();seek(0);setPlay(true)};$('fd')&&($('fd').onclick=()=>{depth(st.depth+1);openP(id,true)});$('fh').onclick=()=>{closeS();view('home')};$('fb')&&($('fb').onclick=()=>{const r=ret;ret=null;openP(r.id,true,r.T)})}
document.querySelectorAll('.help').forEach(b=>b.onclick=()=>{setPlay(false);openS($('tplHelp').innerHTML)});

/* ---------- stage input, loop ---------- */
{const el=$('stage'),M=new Map();let pd=0,mv=0;el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);M.set(e.pointerId,[e.clientX,e.clientY]);mv=0});el.addEventListener('pointermove',e=>{if(!M.has(e.pointerId))return;const[x,y]=M.get(e.pointerId);M.set(e.pointerId,[e.clientX,e.clientY]);mv+=Math.abs(e.clientX-x)+Math.abs(e.clientY-y);if(!P||!P.orbit)return;if(M.size===1){if(mv>6)P.orbit(e.clientX-x,e.clientY-y,1)}else{const[a,b]=[...M.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)P.orbit(0,0,pd/d);pd=d;mv=99}});
 const u=e=>{const h=M.delete(e.pointerId);pd=0;if(h&&e.type==='pointerup'&&mv<8&&!M.size&&P)setPlay(!playing)};el.addEventListener('pointerup',u);el.addEventListener('pointercancel',u)}
addEventListener('keydown',e=>{if(!P||sh.open||e.target.closest('button,input'))return;if(e.key===' '){e.preventDefault();setPlay(!playing)}if(e.key==='ArrowRight')seek(st.T+3);if(e.key==='ArrowLeft')seek(st.T-3)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)setPlay(false)});
function draw(){if(!P)return;P.draw(st.T,now,st.depth,playing&&!(hold>0)?1:0);ui()}
function tick(t){const dt=Math.min(.06,(t-(last||t))/1000);last=t;if(!window.__hold){if(playing&&P){const i=stepAt(st.T),s=P.steps[i];if(hold>0){hold-=dt*st.rate;ring();if(hold<=0){hold=0;runS=0;ring();if(i>=P.steps.length-1)finish();else{st.T=P.steps[i+1].a;P.reset&&P.reset()}}}else{st.T+=dt*st.rate*PACE;runS+=dt;if(st.T>=s.b-.03){st.T=s.b-.03;hold=holdN=readT()}}}if(playing)now+=dt*.8;draw()}requestAnimationFrame(tick)}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{colors()});new MutationObserver(()=>{colors()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
function boot(d){let ls={};try{ls=JSON.parse(localStorage.getItem('put3')||'{}')}catch(e){}const live=d&&d.id!==undefined;Object.assign(st,ls,live?d:{});st.done=st.done||{};const go=live&&d.v==='player'&&SERIES[d.id]?[d.id,d.T]:null;st.v='home';window.claude?.hot?.snapshot?.(()=>st);rt();home();lineBtn();{const m=location.hash.match(/^#st-(.+)$/);if(m)window.F3(decodeURIComponent(m[1]))}{const m=location.hash.match(/^#3d-(\w+)$/);if(m&&SERIES[m[1]])openP(m[1],false,0)}if(go)openP(go[0],false,go[1]);requestAnimationFrame(tick)}
window.__F={st,seek,setPlay,openP,finish,quiz,view,depth,draw:()=>draw(),get P(){return P},set now(v){now=v}};
const hot=window.claude?.hot;hot?.ready?hot.ready(boot):boot(hot?.data);
}
