{
const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- модель ---------- */
const canvas=document.createElement('canvas');let rd;
try{rd=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true})}catch(e){throw e}
rd.outputEncoding=THREE.sRGBEncoding; rd.setPixelRatio(Math.min(devicePixelRatio||1,2));
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(28,1,.05,20);
rd.toneMapping=THREE.ACESFilmicToneMapping;rd.toneMappingExposure=.9;
scene.add(new THREE.HemisphereLight(0xfff4ec,0x2a2224,.3));
const key=new THREE.DirectionalLight(0xfff3e6,1.5),rim=new THREE.DirectionalLight(0xffb08c,1.0);scene.add(key,rim);
/* студийный свет: три мягких окна */
const studio=r=>{const e=new THREE.Scene(),b=(w,h,x,y,z,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};e.add(new THREE.Mesh(new THREE.SphereGeometry(12,24,16),new THREE.MeshBasicMaterial({color:0x17161a,side:1})));b(7,4,-5,6,5,0xfff4e8,3.2);b(3,8,8,1,1,0xffd9c4,1.7);b(8,2.5,0,2,-8,0xdfe7ff,2.2);b(10,10,0,-7,0,0x2a2220,1);const p=new THREE.PMREMGenerator(r),t=p.fromScene(e,.035).texture;p.dispose();return t};scene.environment=studio(rd);
const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:new THREE.Color(c).convertSRGBToLinear(),vertexColors:true,roughness:.43,metalness:0,envMapIntensity:.8},o));
const M={muscle:mat(0xa8463c),bone:mat(0xe3d3b0,{roughness:.56}),soft:mat(0xcfc0a6,{roughness:.4,side:2}),shell:mat(0x8a7a73),mut:mat(0xa8463c,{roughness:.6}),sel:mat(0xf08a1c,{emissive:0xc24400,emissiveIntensity:.12,roughness:.4}),
 ghost:mat(0xe0a090,{transparent:true,opacity:.09,depthWrite:false}),dim:mat(0x9b9484,{roughness:.7})};
Myo.bone(rd,M.bone);Myo.bone(rd,M.dim);
/* Волокна: направление посчитано от начала мышцы к креплению (уравнение Лапласа, как у Choi и Blemker, 2013) */
Myo.skin(rd,M.muscle,{k:'m',lo:0x4a100e,hi:0xb8443a,sheen:.35});Myo.skin(rd,M.mut,{k:'d',lo:0x2c1513,hi:0x6a3a33,ten:.6});Myo.skin(rd,M.sel,{k:'s',ten:.8,lo:0x6e2205,hi:0xfb8a2a});Myo.skin(rd,M.soft,{k:'c',lo:0x8f7f66,hi:0xe2d5bb,ten:.01});
const parts=[], byBase={};
const top=new Set(('rectus_abdominis external_oblique latissimus_dorsi trapezius_upper trapezius_middle trapezius_lower pectoralis_major_clavicular pectoralis_major_sternocostal pectoralis_major_abdominal sternocleidomastoid deltoid_anterior deltoid_lateral deltoid_posterior biceps_brachii_long biceps_brachii_short triceps_long triceps_lateral brachioradialis flexor_carpi_radialis palmaris_longus flexor_carpi_ulnaris flexor_digitorum_superficialis extensor_carpi_radialis_longus extensor_digitorum extensor_carpi_ulnaris gluteus_maximus tensor_fasciae_latae sartorius rectus_femoris vastus_lateralis adductor_longus gracilis biceps_femoris_long semitendinosus gastrocnemius_medial gastrocnemius_lateral tibialis_anterior extensor_digitorum_longus fibularis_longus thoracolumbar_fascia iliotibial_tract linea_alba plantar_aponeurosis').split(' '));
const D=window.DATA, of={}; D.forEach((d,i)=>{d.n=i;d.ids.forEach(x=>of[x]=d)});
function build(){const fb=atob(FIB.b64),F=new Int8Array(fb.length);for(let i=0;i<fb.length;i++)F[i]=fb.charCodeAt(i);
  const m=window.MODEL,s=atob(m.b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);m.b64='';
  for(const [id,layer,la,off,nv,nt] of m.parts){
    let o=off;const q=new Uint16Array(u.buffer,o,nv*3);o+=nv*6;const ix=new Uint16Array(u.buffer,o,nt*3);o+=nt*6;
    const nn=new Int8Array(u.buffer,o,nv*3);o+=nv*3;const sh=new Uint8Array(u.buffer,o,nv);
    const p=new Float32Array(nv*3),c=new Float32Array(nv*3);
    for(let i=0;i<nv;i++)for(let k=0;k<3;k++){p[i*3+k]=m.lo[k]+q[i*3+k]/65535*(m.hi[k]-m.lo[k]);c[i*3+k]=.2+.8*Math.pow(sh[i]/255,1.35)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3,true));g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(new THREE.BufferAttribute(ix,1));{const a=FIB.at[id],f=new Int8Array(nv*3),t=new Uint8Array(nv);if(a!==undefined){f.set(F.subarray(a,a+nv*3));for(let i=0;i<nv;i++)t[i]=F[a+nv*3+i]}if(layer!=='bones'&&1||layer==='muscles')Myo.fill(p,f);g.setAttribute('fib',new THREE.BufferAttribute(f,3,true));g.setAttribute('ten',new THREE.BufferAttribute(t,1,true))}g.computeBoundingBox();g.computeBoundingSphere();
    const base=id.replace(/_[lr]$/,''),me=new THREE.Mesh(g);me.userData={id,base,layer,la,left:id.endsWith('_l')};scene.add(me);parts.push(me);(byBase[base]=byBase[base]||[]).push(me);if(m.v===2&&/_r$/.test(id)){const ml=new THREE.Mesh(g);ml.scale.x=-1;ml.userData={id:base+'_l',base,layer,la,left:true};scene.add(ml);parts.push(ml);byBase[base].push(ml)}
  }
}
/* ---------- вид ---------- */
let layer=0,sel=null,view={az:-20,el:4,d:4.1,x:0,y:.73,z:.09},goal=null,dirty=true;
const HOME={az:-20,el:4,d:4.1,x:0,y:.73,z:.09};
/* одна выбранная структура: «изолировать» делает остальное прозрачным, «убрать» прячет её, чтобы увидеть, что под ней */
const wipe=async()=>{try{for(const k of await caches.keys())await caches.delete(k)}catch(e){}location.reload()};
function heal(e){console.error(e);const w=$('#wait');if(!w)return;let n=1;try{n=+(sessionStorage.getItem('re3t')||0);sessionStorage.setItem('re3t',n+1)}catch(x){}if(!n){w.textContent='Обновляю файлы…';wipe();return}
  const miss=['MODEL','FIB','Myo','THREE'].filter(k=>!window[k]);w.innerHTML='<span>Тело не загрузилось: '+(miss.length?'не дошёл файл модели':'ошибка показа')+'.<br><button id="again" style="min-height:48px;padding:0 20px;margin:14px 0;border:0;border-radius:14px;background:var(--ink);color:#1a1614;font-weight:600">Загрузить ещё раз</button><br><small>'+esc(miss.join(', ')||String(e&&e.message||e)).slice(0,160)+'</small></span>';$('#again').onclick=()=>{w.textContent='Загружаю…';wipe()}}
let iso=true;const gone=[];
function paint(){
  const ids=sel?new Set(sel.ids||[sel.base]):null,bone=sel&&[...ids].some(i=>(byBase[i]||[]).some(p=>p.userData.layer==='bones')),I=iso||tab==='cards',hid=new Set(tab==='cards'?[]:gone.flatMap(g=>g.ids)),lay=sel?(bone?2:sel.deep||[...ids].every(i=>!top.has(i))?Math.max(1,Math.min(layer,1)):layer===2?0:layer):layer;
  for(const p of parts){const u=p.userData,on=ids&&ids.has(u.base);let vis=true,mt;
    if(on)mt=M.sel;
    else if(u.layer==='bones')mt=bone?M.dim:M.bone;
    else if(sel&&I){mt=M.ghost;vis=!bone||u.layer==='muscles'}
    else{mt=u.layer==='muscles'?(sel?M.mut:M.muscle):M.soft;if(lay===2)vis=false;else if(lay===1)vis=!top.has(u.base)}
    if(u.layer==='shell'||hid.has(u.base))vis=false;p.visible=vis;p.material=mt;p.renderOrder=mt===M.ghost?2:on?1:0}
  bar();dirty=true}
function bar(){const c=tab==='cards',n=gone.length;$('#layers').hidden=!!sel&&!c;$('#one').hidden=!sel||c;$('#iso').setAttribute('aria-pressed',iso);$('#undo').hidden=!n||c;$('#all').hidden=n<2;if(n)$('#back').textContent='↩ Вернуть: '+gone[n-1].n}
function frameFor(d){
  const b=new THREE.Box3();for(const id of d.ids)for(const p of byBase[id]||[])if(!p.userData.left)b.union(p.geometry.boundingBox);
  if(b.isEmpty())return HOME;const c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3());
  const asp=cam.aspect||1,t=Math.tan(14*Math.PI/180);
  return{az:d.az,el:d.ids[0]==='pelvic_floor'?-35:6,d:Math.max(1.3,Math.min(3.6,Math.max(s.y*1.55,Math.max(s.x,s.z)*1.9/asp)/(2*t)+.12)),x:c.x*.85,y:c.y,z:c.z}}
function go(v,now){let a=((v.az-view.az+540)%360)-180;goal=Object.assign({},v,{az:view.az+a});if(now||calm){view=goal;goal=null}dirty=true}
function pick(d,now){sel=d;paint();if(d)go(frameFor(d),now)}
function size(){const p=canvas.parentNode;if(!p)return;const w=p.clientWidth,h=p.clientHeight;if(!w||!h)return;rd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true}
const ro=new ResizeObserver(size);
function mount(el){if(canvas.parentNode===el)return;ro.disconnect();el.appendChild(canvas);ro.observe(el);size()}
function tick(){requestAnimationFrame(tick);
  if(goal){let far=0;for(const k in goal){const e=goal[k]-view[k];view[k]+=e*.14;far=Math.max(far,Math.abs(e)*(k==='az'||k==='el'?.01:1))}if(far<.002){view=goal;goal=null}dirty=true}
  if(!dirty||!canvas.isConnected)return;dirty=false;
  const a=view.az*Math.PI/180,e=view.el*Math.PI/180,ce=Math.cos(e);
  let d=view.d;if(view===HOME||d>=4.09){const t=Math.tan(14*Math.PI/180);d=Math.max(d,.78/(2*t*cam.aspect))}
  cam.position.set(view.x+Math.sin(a)*ce*d,view.y+Math.sin(e)*d,view.z+Math.cos(a)*ce*d);cam.lookAt(view.x,view.y,view.z);
  key.position.set(Math.sin(a-.6)*3,3+view.y,Math.cos(a-.6)*3);rim.position.set(Math.sin(a+2.5)*3,2,Math.cos(a+2.5)*3);
  rd.render(scene,cam)}
/* ---------- пальцы ---------- */
const pts=new Map();let moved=0,pinch=0,midY=0;
canvas.addEventListener('pointerdown',e=>{if(!$('#tip').hidden){$('#tip').hidden=true;K.hint=1;save()}canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1)moved=0;else{moved=99;pinch=0}goal=null});
canvas.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===1){moved+=Math.abs(dx)+Math.abs(dy);view=Object.assign({},view,{az:view.az-dx*.45,el:Math.max(-40,Math.min(60,view.el+dy*.3))})}
  else{const [a,b]=[...pts.values()],r=Math.hypot(a[0]-b[0],a[1]-b[1]),my=(a[1]+b[1])/2;if(pinch){view=Object.assign({},view,{d:Math.max(.6,Math.min(5,view.d*pinch/r)),y:Math.max(0,Math.min(1.65,view.y+(my-midY)/canvas.clientHeight*view.d*.5))})}pinch=r;midY=my}
  dirty=true});
const up=e=>{if(pts.delete(e.pointerId)&&!pts.size&&moved<9&&e.type==='pointerup')tap(e);pinch=0};
canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
canvas.addEventListener('wheel',e=>{e.preventDefault();view=Object.assign({},view,{d:Math.max(.6,Math.min(5,view.d*Math.exp(e.deltaY*.001)))});dirty=true},{passive:false});
const ray=new THREE.Raycaster();
function tap(e){
  if(tab==='cards'){flip();return}
  const r=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);
  const H=l=>ray.intersectObjects(parts.filter(p=>p.visible&&l(p)))[0],gh=sel&&iso;
  const h=gh?H(p=>p.material===M.sel)||(sel.g==='b'?H(p=>p.material!==M.ghost):0)||H(p=>p.userData.layer!=='bones')||H(()=>1):H(()=>1);
  if(!h){close();return}const u=h.object.userData,d=of[u.base];if(sel&&(sel===d||sel.base===u.base))return;if(d)show(d,true);else{sel={base:u.base};paint();info(null,u.la)}}
/* ---------- тело ---------- */
const names=d=>`<h2>${esc(d.ru)}</h2><p class="lat"><i>${esc(d.la)}</i> · <b lang="es">${esc(d.es)}</b></p>`;
const ext=d=>{const e=EXTRA[d.ids[0]];return e?`<p class="xt"><b>Сверх курса.</b> ${esc(e[0])} <a href="${e[2]}" target="_blank" rel="noopener">${esc(e[1])}</a></p>`:''};
const more=d=>`<p class="fn">${esc(d.fn)}</p><p class="oi">${esc(d.oi)}</p>${d.ex.length?`<ul class="ex">${d.ex.map(x=>MV[x]?`<li class="go"><a class="ml" data-t="${esc(x)}" href="../mehanika/index.html#${MV[x]}">${esc(x)}</a></li>`:`<li>${esc(x)}</li>`).join('')}</ul>`:''}${ext(d)}`;
const MEH={"rectus_abdominis":"mzhivot-1","external_oblique":"mzhivot-2","internal_oblique":"mzhivot-3","quadratus_lumborum":"mzhivot-4","erector_spinae":"mzhivot-5","latissimus_dorsi":"mspina-1","teres_major":"mspina-2","trapezius_upper":"mspina-3","trapezius_middle":"mspina-4","trapezius_lower":"mspina-5","rhomboids":"mspina-6","serratus_anterior":"mspina-7","pectoralis_major_clavicular":"mplecho-1","pectoralis_major_sternocostal":"mplecho-1","pectoralis_major_abdominal":"mplecho-1","deltoid_anterior":"mplecho-2","deltoid_lateral":"mplecho-3","deltoid_posterior":"mplecho-4","supraspinatus":"mplecho-5","infraspinatus":"mplecho-6","teres_minor":"mplecho-7","subscapularis":"mplecho-8","biceps_brachii_long":"mruka-1","biceps_brachii_short":"mruka-1","brachialis":"mruka-2","brachioradialis":"mruka-3","triceps_long":"mruka-4","triceps_lateral":"mruka-4","triceps_medial":"mruka-4","flexor_carpi_radialis":"mruka-5","palmaris_longus":"mruka-5","flexor_carpi_ulnaris":"mruka-5","flexor_digitorum_superficialis":"mruka-5","extensor_carpi_radialis_longus":"mruka-6","extensor_carpi_radialis_brevis":"mruka-6","extensor_digitorum":"mruka-6","extensor_carpi_ulnaris":"mruka-6","gluteus_maximus":"mtaz-1","gluteus_medius":"mtaz-2","gluteus_minimus":"mtaz-3","tensor_fasciae_latae":"mtaz-4","piriformis":"mtaz-5","iliacus":"mtaz-6","psoas_major":"mtaz-6","adductor_magnus":"mtaz-7","adductor_longus":"mtaz-7","adductor_brevis":"mtaz-7","sartorius":"mtaz-8","vastus_lateralis":"mbedro-1","vastus_medialis":"mbedro-1","vastus_intermedius":"mbedro-1","rectus_femoris":"mbedro-2","biceps_femoris_long":"mbedro-3","semitendinosus":"mbedro-4","semimembranosus":"mbedro-4","gastrocnemius_medial":"mgolen-1","gastrocnemius_lateral":"mgolen-1","soleus":"mgolen-2","tibialis_anterior":"mgolen-3","fibularis_longus":"mgolen-4","fibularis_brevis":"mgolen-4","tibialis_posterior":"mgolen-5"};
function info(d,la){const el=$('#info');el.hidden=false;el.scrollTop=0;el.innerHTML=`<div class="hd"><div>${d?names(d):`<h2><i>${esc(la)}</i></h2><p class="lat">Описания для этой структуры пока нет</p>`}</div><button class="x" id="ix" aria-label="Закрыть">×</button></div>${d?more(d):''}${d&&d.ids.some(i=>MEH[i])?`<p><a class="mv" href="../mehanika/#${MEH[d.ids.find(i=>MEH[i])]}">▶ Посмотреть, как она двигает</a></p>`:''}`;$('#ix').onclick=close}
function show(d,stay){$('#tip').hidden=true;info(d);size();sel=d;paint();const f=frameFor(d);if(stay&&!d.deep){f.az=view.az;f.el=view.el;f.d=Math.min(view.d,Math.max(f.d,1.6))}go(f)}
function close(){sel=null;$('#info').hidden=true;size();paint();go(HOME)}
$('#iso').onclick=()=>{iso=!iso;K.solid=iso?0:1;save();paint()};
$('#rm').onclick=()=>{const l=sel.ids||[sel.base];gone.push({ids:l,n:sel.ru||'мышцу'});sel=null;$('#info').hidden=true;size();paint()};
$('#back').onclick=()=>{gone.pop();paint()};$('#all').onclick=()=>{gone.length=0;paint()};
/* движение открывается поверх тела: закрыл, и ты на той же мышце */
const MV={"Скручивания": "kor-1", "Планка": "kor-5", "Мёртвый жук": "zhuk-1", "Прогулка фермера в одной руке": "kor-3", "Становая тяга": "stan-1", "Румынская тяга": "tyaga-1", "Гиперэкстензия": "kor-2", "Тяга верхнего блока": "tyagi-2", "Подтягивания": "tyagi-2", "Тяга гантели в наклоне": "tyagi-1", "Горизонтальная тяга": "tyagi-1", "Жим над головой": "zhimy-2", "Жим лёжа": "zhimy-1", "Разведения гантелей в стороны": "mahi-1", "Подъём на бицепс": "sgib-1", "Ягодичный мост со штангой": "kupr-3", "Присед": "prised-1", "Приседания": "prised-1", "Глубокий присед": "prised-1", "Тяжёлые приседания и тяги": "prised-1", "Разгибание ног": "razgib-2", "Сгибание ног": "sgib-2"};
function motion(u,t){const o=$('#mov');o.hidden=false;$('#mvt').textContent=t;const f=document.createElement('iframe');f.title=t;f.src=u;f.onload=()=>{try{const s=f.contentDocument.createElement('style');s.textContent='header,.bk,#sec,#tabs,#inf{display:none!important}body{display:flex!important;flex-direction:column}main{flex:1}';f.contentDocument.head.append(s);f.contentWindow.dispatchEvent(new Event('resize'))}catch(e){}};$('#mvf').replaceChildren(f);$('#mvx').focus()}
const unmove=()=>{$('#mov').hidden=true;$('#mvf').replaceChildren()};$('#mvx').onclick=unmove;
document.addEventListener('click',e=>{const a=e.target.closest('a.mv,a.ml');if(a){e.preventDefault();motion(a.href,a.dataset.t||(sel&&sel.ru)||'Движение')}});
$('#layers').onclick=e=>{const b=e.target.closest('button');if(!b)return;layer=+b.dataset.l;sel=null;$('#info').hidden=true;press('#layers',b);paint()};
$('#turn').onclick=()=>go(Object.assign({},goal||view,{az:(goal||view).az+180.001}));
const press=(p,b)=>document.querySelectorAll(p+' button').forEach(x=>x.setAttribute('aria-pressed',x===b));
function rows(){const q=$('#q').value.trim().toLowerCase().replace(/ё/g,'е');$('#rows').innerHTML=Object.entries(GROUPS).map(([g,t])=>{const l=D.filter(d=>d.g===g&&(d.ru+' '+d.la+' '+d.es+' '+d.ex.join(' ')).toLowerCase().replace(/ё/g,'е').includes(q));return l.length?`<h3>${t}</h3>`+l.map(d=>`<button data-n="${d.n}">${esc(d.ru)}<small>${esc(d.la)} · ${esc(d.es)}</small></button>`).join(''):''}).join('')+`<p id="cred">Мышцы и кости: <a href="https://www.z-anatomy.com/">Z-Anatomy</a>, лицензия <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, изменены: сетка упрощена, добавлены волокна, сухожилия и тени, над прямой мышцей живота снят апоневроз; изменённая модель доступна на тех же условиях. Основа: <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/">BodyParts3D</a>, © The Database Center for Life Science.</p>`}
$('#find').onclick=()=>{$('#list').hidden=false;rows()};$('#lx').onclick=()=>$('#list').hidden=true;$('#q').oninput=rows;
$('#rows').onclick=e=>{const b=e.target.closest('button');if(b){$('#list').hidden=true;show(D[b.dataset.n])}};
/* ---------- карточки ---------- */
let tab='body',deck='all',mode='fn',run=[],at=0,back=false,ok=0,again=[],K={};
try{K=JSON.parse(localStorage.getItem('lag-anat')||'{}')||{}}catch(e){}
const save=()=>{try{localStorage.setItem('lag-anat',JSON.stringify(K))}catch(e){}};
const MODES={fn:'Работа → мышца',pic:'Картинка → название',es:'Русский → испанский'};
const LEAD={fn:'Прочитай, что делает мышца, вспомни название, переверни.',pic:'Посмотри, что подсвечено жёлтым, назови, переверни.',es:'Вспомни испанское название. Нужно, если учишься в Испании.'};
const kid=d=>mode+':'+d.ids[0], pool=()=>D.filter(d=>deck==='all'||d.g===deck);
$('#deck').innerHTML=[['all','Всё'],...Object.entries(GROUPS)].map(([k,t])=>`<button data-k="${k}" aria-pressed="${k===deck}">${t}</button>`).join('');
$('#mode').innerHTML=Object.entries(MODES).map(([k,t])=>`<button data-k="${k}" aria-pressed="${k===mode}">${t}</button>`).join('');
$('#deck').onclick=e=>{const b=e.target.closest('button');if(b){deck=b.dataset.k;press('#deck',b);start()}};
$('#mode').onclick=e=>{const b=e.target.closest('button');if(b){mode=b.dataset.k;press('#mode',b);start()}};
/* коробки: 0 новая, 1–3 знал столько раз подряд; сначала то, что знаешь хуже */
function start(list){run=list||pool().map(d=>[(K[kid(d)]||0)+Math.random()*.9,d]).sort((a,b)=>a[0]-b[0]).slice(0,12).map(x=>x[1]);at=0;ok=0;again=[];back=false;draw()}
function draw(){
  const p=pool(),c=$('#card'),d=run[at];$('#known').textContent='Знаю уверенно: '+p.filter(x=>(K[kid(x)]||0)>=3).length+' из '+p.length;
  $('#bar i').style.width=run.length?at/run.length*100+'%':'0';
  if(!d){$('#pos').textContent='Подход закончен';canvas.remove();c.innerHTML=`<div class="end"><b>${ok} из ${run.length}</b><span>${again.length?'Остальные вернутся первыми.':'Чисто. Можно брать следующие.'}</span></div>`;
    $('#acts').innerHTML=(again.length?`<button id="rep">Повторить ошибки: ${again.length}</button>`:'')+'<button class="pri" id="nx">Ещё подход</button>';if($('#rep'))$('#rep').onclick=()=>start(again);$('#nx').onclick=()=>start();return}
  $('#pos').textContent=`${at+1} из ${run.length}`;$('#lead').textContent=LEAD[mode];$('#lead').hidden=at>0||back;
  const b=d.g==='b',s=d.g==='c';
  if(!back){canvas.remove();
    c.innerHTML=mode==='pic'?'<div class="pic"></div><div class="face a"><span class="hint">Что подсвечено?</span></div>':`<div class="face q"><p>${esc(mode==='fn'?d.q:d.ru)}</p><span class="hint">${mode==='es'?'Как это по-испански?':b?'Какая это кость?':s?'Что это?':'Какая это мышца?'}</span></div>`;
    if(mode==='pic'){mount(c.querySelector('.pic'));pick(d,true)}
    $('#acts').innerHTML='<button class="pri" id="fl">Перевернуть</button>';$('#fl').onclick=flip}
  else{c.innerHTML=`<div class="pic"></div><div class="face a">${mode==='es'?`<h2 lang="es">${esc(d.es)}</h2><p class="lat">${esc(d.ru)} · <i>${esc(d.la)}</i></p>`:names(d)}<p class="fn">${esc(d.fn)}</p><p class="oi">${esc(d.oi)}</p>${ext(d)}</div>`;
    mount(c.querySelector('.pic'));layer=0;pick(d,true);
    $('#acts').innerHTML='<button id="no">Не знал</button><button class="pri" id="ye">Знал</button>';$('#no').onclick=()=>mark(0);$('#ye').onclick=()=>mark(1)}
}
let busy=false;
function turn(f){if(busy)return;const c=$('#card');if(calm){f();return}busy=true;c.style.transform='rotateY(90deg)';setTimeout(()=>{f();c.style.transition='none';c.style.transform='rotateY(-90deg)';c.offsetWidth;c.style.transition='';c.style.transform='';busy=false},190)}
function flip(){if(!run[at])return;turn(()=>{back=!back;draw()})}
function mark(y){if(busy)return;const d=run[at],k=kid(d);K[k]=y?Math.min(3,(K[k]||0)+1):0;save();if(y)ok++;else again.push(d);turn(()=>{at++;back=false;draw()})}
$('#card').onclick=e=>{if(e.target!==canvas&&!e.target.closest('a'))flip()};
$('#card').onkeydown=e=>{if(e.target===$('#card')&&(e.key===' '||e.key==='Enter')){e.preventDefault();flip()}};
addEventListener('keydown',e=>{if(tab!=='cards'||!back)return;if(e.key==='1')mark(0);if(e.key==='2')mark(1)});
const goTab=b=>{if(!b||b.dataset.t===tab)return;tab=b.dataset.t;press('#tabs',b);$('#body').hidden=tab!=='body';$('#cards').hidden=tab!=='cards';$('#list').hidden=true;
  if(tab==='body'){gone.length=0;mount($('#stage'));sel=null;$('#info').hidden=true;layer=0;press('#layers',$('#layers button'));paint();go(HOME,true)}else start()};
$('#tabs').onclick=e=>goTab(e.target.closest('button'));
/* ссылки из конспекта: #gluteus_maximus открывает мышцу, #cards-n открывает колоду */
function link(){const h=location.hash.slice(1),d=of[h],m=h.match(/^cards-(\w+)$/);if(d){if(tab!=='body')goTab($('#tabs [data-t=body]'));show(d)}else if(m&&(GROUPS[m[1]]||m[1]==='all')){deck=m[1];{const b=$(`#deck [data-k="${deck}"]`);press('#deck',b);setTimeout(()=>b.parentNode.scrollLeft=b.offsetLeft-60)}if(tab==='cards')start();else goTab($('#tabs [data-t=cards]'))}}
addEventListener('hashchange',link);
setTimeout(()=>{try{iso=!K.solid;build();try{sessionStorage.removeItem('re3t')}catch(e){}$('#wait').remove();mount($('#stage'));paint();tick();link();if(!sel&&tab==='body'&&!K.hint)$('#tip').hidden=false}catch(e){heal(e)}},30);
window.__a={show:n=>show(D.find(d=>d.ids[0]===n)),D,parts,byBase,pick:n=>pick(D.find(d=>d.ids[0]===n),true)};
}
