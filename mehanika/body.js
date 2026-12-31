/* Тело: модель с суставами, кости и связки. Рисует three.js */
window.Body=(()=>{
const canvas=document.createElement('canvas');let rd;
try{rd=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true})}catch(e){return null}
rd.outputEncoding=THREE.sRGBEncoding;rd.toneMapping=THREE.ACESFilmicToneMapping;rd.toneMappingExposure=.98;rd.autoClear=true;rd.setPixelRatio(Math.min(devicePixelRatio||1,2));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.05,20);
scene.add(new THREE.HemisphereLight(0xfff4ec,0x2a2224,.28));
const key=new THREE.DirectionalLight(0xfff3e6,1.35),rim=new THREE.DirectionalLight(0xffa27c,1.1);scene.add(key,rim);
/* студийный свет: три мягких окна отражаются в материалах */
const studio=r=>{const e=new THREE.Scene(),b=(w,h,x,y,z,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};e.add(new THREE.Mesh(new THREE.SphereGeometry(12,24,16),new THREE.MeshBasicMaterial({color:0x17161a,side:1})));b(7,4,-5,6,5,0xfff4e8,3.2);b(3,8,8,1,1,0xffd9c4,1.7);b(8,2.5,0,2,-8,0xdfe7ff,2.2);b(10,10,0,-7,0,0x2a2220,1);const p=new THREE.PMREMGenerator(r),t=p.fromScene(e,.035).texture;p.dispose();return t};
window.Studio=studio;scene.environment=studio(rd);
const col=c=>new THREE.Color(c).convertSRGBToLinear();
const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:col(c),vertexColors:true,roughness:.46,metalness:0,skinning:true,envMapIntensity:.75},o));
const M={calm:mat(0x7d4740),pull:mat(0xf0562c,{emissive:0x7a1c00,emissiveIntensity:.25}),help:mat(0xc98a3c,{emissive:0x4a2800,emissiveIntensity:.15}),hold:mat(0x5fae74,{emissive:0x0d3a1c,emissiveIntensity:.25}),
 bone:mat(0xd9ccae,{roughness:.62}),boneMov:mat(0xd9612f,{roughness:.42}),boneGhost:mat(0xeae0c8,{transparent:true,opacity:.26,depthWrite:false}),soft:mat(0xcfc4b4),
 lig:mat(0xb8914a,{side:2,roughness:.45}),ligHot:mat(0xf5c838,{side:2,roughness:.4,emissive:0x6a4a00,emissiveIntensity:.35}),disc:mat(0x86b7c9,{side:2,roughness:.35}),ghost:mat(0xc98a7a,{transparent:true,opacity:.13,depthWrite:false})};
{const n=48,d=new Uint8Array(n*n*n);let r=7;for(let i=0;i<d.length;i++){r=(r*1103515245+12345)&0x7fffffff;d[i]=r>>16&255}
const T=new THREE.DataTexture3D(d,n,n,n);T.format=THREE.RedFormat;T.type=THREE.UnsignedByteType;T.minFilter=T.magFilter=THREE.LinearFilter;T.wrapS=T.wrapT=T.wrapR=THREE.RepeatWrapping;T.unpackAlignment=1;
if(rd.capabilities.isWebGL2)for(const k of['calm','pull','help','hold']){const m=M[k];m.extensions={derivatives:true};m.onBeforeCompile=sh=>{sh.uniforms.uN={value:T};
sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 fib;attribute float ten;varying vec3 vF,vO;varying float vT;').replace('#include <begin_vertex>','#include <begin_vertex>\nvF=fib;vT=ten;vO=position;');
sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
precision highp sampler3D;uniform sampler3D uN;varying vec3 vF,vO;varying float vT;float FV=0.;
float lic(vec3 p,vec3 d,float s,float len){float a=0.;for(int i=0;i<14;i++){a+=texture(uN,(p+d*len*(float(i)/13.-.5))*s).r;}return a/14.;}`)
.replace('#include <color_fragment>',`#include <color_fragment>
if(dot(vF,vF)>.2){vec3 d=normalize(vF);float a=lic(vO,d,6.5,.045),b=lic(vO+3.1,d,14.,.024);FV=clamp((a-.5)*4.6,-1.,1.)*.6+clamp((b-.5)*4.6,-1.,1.)*.4;
float tn=smoothstep(.25,.75,vT+FV*.22);diffuseColor.rgb*=1.+FV*.55;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.72,.60)*(1.+FV*.18)*vColor,tn*${k==='calm'?'.95':'.7'});}`)
.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 q=-vViewPosition,sx=dFdx(q),sy=dFdy(q);float hx=dFdx(FV),hy=dFdy(FV);vec3 k1=cross(sy,normal),k2=cross(normal,sx);float dt=dot(sx,k1);vec3 gr=sign(dt)*(hx*k1+hy*k2)*.0014;normal=normalize(abs(dt)*normal-gr);}`)};m.customProgramCacheKey=()=>'f'+k}}
/* суставы */
const J=MODEL.joints,bones=[],ji={};J.forEach(([n,p,x,y,z],i)=>{const b=new THREE.Bone();b.name=n;ji[n]=i;b.userData.o=p<0?new THREE.Vector3(x,y,z):new THREE.Vector3(x-J[p][2],y-J[p][3],z-J[p][4]);b.position.copy(b.userData.o);bones.push(b);(p<0?scene:bones[p]).add(b)});
scene.updateMatrixWorld(true);const sk=new THREE.Skeleton(bones),I=new THREE.Matrix4();
const parts={};
function build(){const fb=atob(FIB.b64),F=new Int8Array(fb.length);for(let i=0;i<fb.length;i++)F[i]=fb.charCodeAt(i);
 const m=MODEL,s=atob(m.b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);m.b64='';
 for(const [id,layer,la,off,nv,nt]of m.parts){let o=off;const q=new Uint16Array(u.buffer,o,nv*3);o+=nv*6;const ix=new Uint16Array(u.buffer,o,nt*3);o+=nt*6;const nn=new Int8Array(u.buffer,o,nv*3);o+=nv*3;const sh=new Uint8Array(u.buffer,o,nv);o+=nv;const jn=new Uint8Array(u.buffer,o,nv*4);o+=nv*4;const wt=new Uint8Array(u.buffer,o,nv*4);
  const p=new Float32Array(nv*3),c=new Float32Array(nv*3);for(let i=0;i<nv;i++)for(let k=0;k<3;k++){p[i*3+k]=m.lo[k]+q[i*3+k]/65535*(m.hi[k]-m.lo[k]);c[i*3+k]=.2+.8*Math.pow(sh[i]/255,1.35)}
  const g=new THREE.BufferGeometry(),A=(n,a,k,z)=>g.setAttribute(n,new THREE.BufferAttribute(a,k,z));A('position',p,3);A('normal',nn,3,true);A('color',c,3);A('skinIndex',new Uint16Array(jn),4);A('skinWeight',wt,4,true);g.setIndex(new THREE.BufferAttribute(ix,1));
  const a=FIB.at[id],f=new Int8Array(nv*3),t=new Uint8Array(nv);if(a!==undefined){f.set(F.subarray(a,a+nv*3));for(let i=0;i<nv;i++)t[i]=F[a+nv*3+i]}A('fib',f,3,true);A('ten',t,1,true);
  const me=new THREE.SkinnedMesh(g);me.bind(sk,I);me.frustumCulled=false;me.visible=false;me.userData={id,layer,la};scene.add(me);parts[id]=me}}
build();
/* предметы */
const props={};{const sm=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:col(c),roughness:.5,envMapIntensity:.7},o)),yl=sm(0xd9a02f,{roughness:.35}),wd=sm(0xe0bf8c,{roughness:.7}),gr=sm(0x2a2a2c),fe=sm(0xaeb3ba,{metalness:.95,roughness:.25,envMapIntensity:1.2}),pk=sm(0xb9626a,{roughness:.8}),blu=sm(0x3a5f92,{roughness:.7}),wh=sm(0xe9e4da,{roughness:.75}),tp=sm(0xc9a45a,{roughness:.22,envMapIntensity:1}),st=sm(0x4d5563,{roughness:.45,metalness:.3});
 const M_=(g,m,p,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o},cx=(r,h,r2=r,n=28)=>{const g=new THREE.CylinderGeometry(r2,r,h,n);g.rotateZ(Math.PI/2);return g};
 /* карандаш вдоль x */
 const pen=(p,L,r=.017)=>{M_(cx(r,L-.12,r,6),yl,p,-.02);M_(cx(r*1.08,.05),fe,p,L/2-.055);M_(cx(r*.98,.045),pk,p,L/2-.01);M_(cx(.004,.075,r*.96,6),wd,p,-L/2+.005);M_(cx(.0005,.022,.0055,8),gr,p,-L/2-.032)};
 /* моток скотча */
 const tape=(p,x,R,w,m=tp)=>{const g=new THREE.LatheGeometry([[R*.42,-w/2],[R,-w/2],[R,w/2],[R*.42,w/2],[R*.42,-w/2]].map(q=>new THREE.Vector2(...q)),48);g.rotateZ(Math.PI/2);M_(g,m,p,x);const h=new THREE.LatheGeometry([[R*.12,-w*.52],[R*.44,-w*.52],[R*.44,w*.52],[R*.12,w*.52],[R*.12,-w*.52]].map(q=>new THREE.Vector2(...q)),40);h.rotateZ(Math.PI/2);M_(h,wh,p,x)};
 for(const s of['r','l']){const g=new THREE.Group();M_(new THREE.BoxGeometry(.17,.07,.085),blu,g);M_(new THREE.BoxGeometry(.075,.0705,.0855),wh,g,.0485);g.visible=false;bones[ji['hand_'+s]].add(g);g.position.set(s==='r'?-.012:.012,-.1,.026);props['db_'+s]=g}
 const fc=document.createElement('canvas');fc.width=fc.height=256;{const g=fc.getContext('2d'),q=g.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(0,0,0,.6)');q.addColorStop(.16,'rgba(8,7,7,.5)');q.addColorStop(.42,'rgba(66,58,54,.42)');q.addColorStop(.7,'rgba(48,43,41,.24)');q.addColorStop(1,'rgba(20,18,18,0)');g.fillStyle=q;g.fillRect(0,0,256,256)}
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(2.1,2.1),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(fc),transparent:true,depthWrite:false,toneMapped:false}));fl.rotation.x=-Math.PI/2;fl.position.y=-.0745;fl.visible=false;scene.add(fl);props.floor=fl;
 /* коврик, валик и одна гиря в двух руках (упражнения лёжа) */
 const add=(n,g,c,o={})=>{const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial(Object.assign({color:col(c),roughness:.8},o)));m.visible=false;scene.add(m);props[n]=m;return m};
 add('rug',new THREE.BoxGeometry(.66,.01,1.95),0x24406b).position.set(0,-.0795,-.1);add('rug2',new THREE.BoxGeometry(.72,.01,1.95),0x24406b).position.set(0,-.0795,.72);
 const ro=new THREE.CylinderGeometry(.0675,.0675,.46,40);ro.rotateZ(Math.PI/2);add('roll',ro,0xb98a55,{roughness:.9}).position.set(0,-.007,0);
 /* замочек вместо гири */
 {const k1=new THREE.Group(),bs=sm(0xc79a3a,{metalness:.85,roughness:.3,envMapIntensity:1.1});M_(new THREE.BoxGeometry(.12,.1,.05),bs,k1,0,-.115);M_(new THREE.TorusGeometry(.04,.01,10,26,Math.PI),fe,k1,0,-.045);for(const x of[-1,1])M_(new THREE.CylinderGeometry(.01,.01,.03,12),fe,k1,x*.04,-.057);const hc=M_(new THREE.CylinderGeometry(.012,.012,.052,16),gr,k1,0,-.112);hc.rotation.x=Math.PI/2;k1.visible=false;scene.add(k1);props.kb1=k1}
 const br=(n,L,pl)=>{const g=new THREE.Group();pen(g,L);if(pl)for(const x of[-1,1]){tape(g,x*(L/2-.16),.16,.07);tape(g,x*(L/2-.235),.12,.05,sm(0x6f97a8,{roughness:.3}))}g.visible=false;scene.add(g);props[n]=g};br('bar',1.62,1);br('hbar',1.2);br('sbar',.62);
 /* книги: стопка и наклонная опора */
 const book=(p,w,h,d,c,x,y,z,ry=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);const m=sm(c,{roughness:.7});M_(new THREE.BoxGeometry(w,h*.14,d),m,g,0,h*.43);M_(new THREE.BoxGeometry(w,h*.14,d),m,g,0,-h*.43);M_(new THREE.BoxGeometry(w*.96,h*.74,d*.95),wh,g,w*.012);M_(new THREE.BoxGeometry(w*.05,h,d),m,g,-w/2);return g},BC=[0x7b2f26,0x2f4a5c,0xb08a4a,0x4f6b52,0x5a3f5e];
 const pile=(n,w,h,d,y,z,k)=>{const g=new THREE.Group();for(let i=0;i<k;i++)book(g,w*(1.12-.05*((i*3)%k)),h/k,d*(1.02-.03*i),BC[(i+n.length)%5],0,-.0745+h/k*(i+.5),z,i===k-1?0:(i%2?.05:-.04));g.visible=false;scene.add(g);props[n]=g};pile('bench',.34,.425,1.25,0,-.12,4);pile('seat',.44,.44,.46,0,.12,5);pile('stool',.36,.355,.3,0,-.31,4);
 {const g=new THREE.Group();for(const [z,c,w,h] of[[.28,1,.5,.76],[.335,3,.46,.72]]){const a=book(g,w,.052,h,BC[c],0,-.0745+h/2,z);a.rotation.set(Math.PI/2,0,0)}M_(new THREE.BoxGeometry(.3,.22,.16),wd,g,0,.035,.45);g.visible=false;scene.add(g);props.hyper=g}
 {const g=new THREE.Group();M_(cx(.045,.5),sm(0xb98a55,{roughness:.9}),g);g.visible=false;scene.add(g);props.pad=g}
 /* копьё вдоль y: остриё вверх. И диск плоскости, надетый на него */
 {const g=new THREE.Group(),sh=sm(0x6b3f22,{roughness:.45});M_(new THREE.CylinderGeometry(.0105,.0125,1.5,14),sh,g,0,-.05);const hd=M_(new THREE.LatheGeometry([[0,0],[.012,.0],[.014,.03],[.034,.075],[.026,.13],[.008,.215],[0,.225]].map(q=>new THREE.Vector2(...q)),4),fe,g,0,.7);hd.scale.z=.42;M_(new THREE.CylinderGeometry(.0165,.0165,.05,16),tp,g,0,.685);for(let i=0;i<5;i++)M_(new THREE.TorusGeometry(.0135,.0032,8,18),sm(0xb23a2a),g,0,.62-i*.0075).rotation.x=Math.PI/2;for(const a of[0,1,2]){const f=M_(new THREE.BoxGeometry(.055,.15,.003),sm(0xb23a2a,{side:2}),g,0,-.72);f.rotation.y=a*Math.PI/3}M_(new THREE.SphereGeometry(.013,12,8),tp,g,0,-.8);g.visible=false;scene.add(g);props.spear=g;for(const i of[2,3]){const c=g.clone();scene.add(c);props['spear'+i]=c}}
 {const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');q.translate(256,256);q.fillStyle='rgba(140,190,255,.2)';q.beginPath();q.arc(0,0,250,0,7);q.fill();q.strokeStyle='rgba(210,230,255,.95)';q.lineWidth=6;q.beginPath();q.arc(0,0,249,0,7);q.stroke();q.lineWidth=2;q.strokeStyle='rgba(200,222,255,.4)';for(const R of[90,170]){q.beginPath();q.arc(0,0,R,0,7);q.stroke()}for(let i=0;i<36;i++){q.save();q.rotate(i*Math.PI/18);q.fillStyle='rgba(220,235,255,.8)';q.fillRect(i%3?234:220,-1.5,i%3?12:26,3);q.restore()}const m=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,side:2,depthWrite:false,toneMapped:false}),o=new THREE.Mesh(new THREE.CircleGeometry(.42,64),m);o.renderOrder=6;o.visible=false;scene.add(o);props.disc=o}}
const A=new THREE.Quaternion(),B=new THREE.Quaternion();
function pose(p){for(const b of bones){b.quaternion.set(0,0,0,1);b.position.copy(b.userData.o)}
 if(p.name){const P=POSES[p.name],n=P.q.length-1,f=Math.max(0,Math.min(1,p.t))*n,i=Math.min(n-1,Math.floor(f)),u=f-i;
  P.j.forEach((j,k)=>{A.fromArray(P.q[i],k*4);B.fromArray(P.q[i+1],k*4);bones[j].quaternion.copy(A.slerp(B,u))});
  const r=k=>P.r[i][k]*(1-u)+P.r[i+1][k]*u;bones[0].position.set(r(0),r(1),r(2));
  if(P.s)for(const n in P.s[i]){const a=P.s[i][n],b=P.s[i+1][n],q=bones[ji[n]].position;q.x+=a[0]+(b[0]-a[0])*u;q.y+=a[1]+(b[1]-a[1])*u;q.z+=a[2]+(b[2]-a[2])*u}}
 for(const [n,w,tt,only,rt] of p.mix||[]){if(!w)continue;const P=POSES[n],m=P.q.length-1,f=Math.max(0,Math.min(1,tt==null?p.t:tt))*m,i=Math.min(m-1,Math.floor(f)),u=f-i;
  P.j.forEach((j,k)=>{if(only&&!only.test(J[j][0]))return;A.fromArray(P.q[i],k*4);B.fromArray(P.q[i+1],k*4);A.slerp(B,u);const q=bones[j].quaternion;q.slerp(A,w)});if(only&&!rt)continue;const g=bones[0].position;'xyz'.split('').forEach((c,k)=>{g[c]+=(P.r[i][k]*(1-u)+P.r[i+1][k]*u-g[c])*w})}
 for(const n in p.shift||{}){const v=p.shift[n],q=bones[ji[n]].position;q.x+=v[0];q.y+=v[1];q.z+=v[2]}
 for(const n in p.turn||{})for(const v of Array.isArray(p.turn[n][0])?p.turn[n]:[p.turn[n]]){A.setFromAxisAngle(new THREE.Vector3(v[0],v[1],v[2]),v[3]*Math.PI/180);bones[ji[n]].quaternion.premultiply(A)}
 if(p.name==='knee'){const a=POSES.pat.a,n=a.length-1,f=Math.max(0,Math.min(1,p.t))*n,i=Math.min(n-1,Math.floor(f)),c=ji.shin_r,b=bones[ji.patella_r];A.setFromAxisAngle(new THREE.Vector3(1,0,0),-(a[i]+(a[i+1]-a[i])*(f-i))*Math.PI/180);const t=new THREE.Vector3(...POSES.pat.tub).sub(new THREE.Vector3(J[c][2],J[c][3],J[c][4]));b.quaternion.copy(A);b.position.copy(t).sub(t.clone().applyQuaternion(A))}
 if(p.fix)fix(p.fix);
 scene.updateMatrixWorld(true);for(const n of['bar','hbar','sbar'])if(DP.includes(n)){const a=grip('r'),b=grip('l');props[n].position.set(0,(a[1]+b[1])/2,(a[2]+b[2])/2)}
 if(DP.includes('pad')){const a=at('shin_r'),b=at('foot_r'),d=[b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),z=p.name==='legcurl'?-1:1;props.pad.position.set(0,b[1]-d[0]*.1-d[1]/l*-1*.075*z,b[2]-d[1]*.1+d[0]/l*-1*.075*z)}
 if(DP.includes('kb1')){const a=grip('r'),b=grip('l');props.kb1.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)}if(window.Life)Life.follow(grip,p);dirty=true}
const grip=s=>spot('hand_'+s,J[ji['hand_'+s]][2]+(s==='r'?-.012:.012),J[ji['hand_'+s]][3]-.085,J[ji['hand_'+s]][4]+.026);
/* Тело складывается: корпус +dT, голень вперёд +da, колено +dk, спина +sp (градусы). Стопы остаются на полу */
function fix({dT=0,da=0,dk=0,sp=0,hang=0}){const X=new THREE.Vector3(1,0,0),rx=d=>new THREE.Quaternion().setFromAxisAngle(X,d*Math.PI/180),I4=new THREE.Quaternion(),b=n=>bones[ji[n]];
 scene.updateMatrixWorld(true);const f0=at('foot_r'),r=b('root').quaternion,r0=r.clone();r.premultiply(rx(dT));const ri=r.clone().invert();
 for(const s of['_r','_l']){const th=b('thigh'+s).quaternion,sh=b('shin'+s).quaternion,ft=b('foot'+s).quaternion,tw=r0.clone().multiply(th),sw=tw.clone().multiply(sh);tw.premultiply(rx(da-dk));sw.premultiply(rx(da));
  th.copy(ri).multiply(tw);sh.copy(tw).invert().multiply(sw);ft.copy(sw).invert();
  b('thigh_ease1'+s).quaternion.slerpQuaternions(I4,th,1/3);b('thigh_ease2'+s).quaternion.slerpQuaternions(I4,th,2/3);b('shin_ease1'+s).quaternion.slerpQuaternions(I4,sh,.5)}
 if(sp)for(const n of['spine_01','spine_02','spine_03','spine_04','spine_05','neck_01','neck_02'])b(n).quaternion.multiply(rx(sp));
 scene.updateMatrixWorld(true);const f1=at('foot_r'),q=b('root').position;q.y+=f0[1]-f1[1];q.z+=f0[2]-f1[2];
 if(hang===1)for(const s of['_r','_l']){scene.updateMatrixWorld(true);const u=b('upper_arm'+s),P=new THREE.Quaternion();u.parent.getWorldQuaternion(P);u.quaternion.premultiply(P.clone().invert().multiply(rx(-(dT+sp*5))).multiply(P))}
 if(hang&&hang<1)for(const s of['_r','_l']){scene.updateMatrixWorld(true);const D=(n,to,w)=>{const u=b(n+s),c=b(to+s),p=new THREE.Vector3().setFromMatrixPosition(u.matrixWorld),q=new THREE.Vector3().setFromMatrixPosition(c.matrixWorld).sub(p).normalize(),R=new THREE.Quaternion().setFromUnitVectors(q,new THREE.Vector3(q.x*.35,-1,.12).normalize()),P=new THREE.Quaternion();u.parent.getWorldQuaternion(P);const W=P.clone().invert().multiply(new THREE.Quaternion().slerp(R,w)).multiply(P);u.quaternion.premultiply(W);scene.updateMatrixWorld(true)};D('upper_arm','forearm',hang);D('forearm','hand',hang)}
 for(const s of['_r','_l'])for(let i=0;i<14;i++){scene.updateMatrixWorld(true);if(Math.min(at('hand'+s)[1],at('middle_02'+s)[1])>-.05)break;b('upper_arm'+s).quaternion.premultiply(rx(-9));b('forearm'+s).quaternion.premultiply(rx(-5))}}
/* стрелки сил и трос прямо на теле: [{a:откуда,b:куда,c:цвет,line:1}] */
const mk=[],Y1=new THREE.Vector3(0,1,0);
function marks(L=[]){L.forEach((m,i)=>{let g=mk[i];if(!g){const mt=new THREE.MeshBasicMaterial({depthTest:false,transparent:true,toneMapped:false});g=new THREE.Group();g.add(new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,12),mt),new THREE.Mesh(new THREE.ConeGeometry(1,1,18),mt));g.children.forEach(x=>{x.renderOrder=9;x.frustumCulled=false});scene.add(g);mk.push(g)}
  const a=new THREE.Vector3(...m.a),b=new THREE.Vector3(...m.b),d=b.clone().sub(a),l=d.length(),w=(m.w||1)*view.d*.0062,[c,k]=g.children;g.visible=l>.004;if(!g.visible)return;g.position.copy(a);g.quaternion.setFromUnitVectors(Y1,d.normalize());
  const h=m.line?0:Math.min(l*.55,w*5.5);c.scale.set(m.line?w*.45:w,l-h,m.line?w*.45:w);c.position.y=(l-h)/2;k.visible=!m.line;k.scale.set(w*2.6,h||1,w*2.6);k.position.y=l-h/2;c.material.color.copy(col(m.c));c.material.opacity=m.o||1});
 for(let i=L.length;i<mk.length;i++)mk[i].visible=false;dirty=true}
const V=new THREE.Vector3();
const at=n=>{V.setFromMatrixPosition(bones[ji[n]].matrixWorld);return[V.x,V.y,V.z]};
const spot=(n,x,y,z)=>{V.set(x-J[ji[n]][2],y-J[ji[n]][3],z-J[ji[n]][4]).applyMatrix4(bones[ji[n]].matrixWorld);return[V.x,V.y,V.z]};
/* show: {вид: [ids]}; остальное скрыто */
let DP=[],BP=[];
function show(o,pr=[],dp=pr,lf=null){DP=dp;BP=pr;if(window.Life)Life.show(lf&&lf[0],lf?lf.slice(1):[]);for(const id in parts)parts[id].visible=false;for(const k in o)for(const id of o[k]){const p=parts[id];if(!p){console.error('нет части',id);continue}p.visible=true;p.material=M[k];p.renderOrder=/ost$/i.test(k)?2:0}
 for(const k in props)props[k].visible=pr.includes(k);dirty=true}
let view={ar:1.25,az:-90,el:4,d:1,x:0,y:.4,z:.1},goal=null,dirty=true,W=1,H=1;
function go(v,now){const a=((v.az-view.az+540)%360)-180;goal=Object.assign({ar:1.25},v,{az:view.az+a});if(now){view=goal;goal=null}dirty=true}
const ro=new ResizeObserver(size);
function size(){const p=canvas.parentNode;if(!p)return;W=p.clientWidth;H=p.clientHeight;if(!W||!H)return;fit();cam.aspect=W/H;cam.updateProjectionMatrix();dirty=true}
/* холст общий: сначала в него снимается силуэт для схемы, потом главный вид */
let CW=0,CH=0,PW=0,PH=0;function fit(){const w=Math.max(W,PW),h=Math.max(H,PH);if(w!==CW||h!==CH){CW=w;CH=h;rd.setSize(w,h,false);canvas.style.width=w+'px';canvas.style.height=h+'px'}}
const oc=new THREE.OrthographicCamera(-1,1,1,-1,.01,12),OD={side:[-1,0,0],left:[1,0,0],front:[0,0,1],back:[0,0,-1],top:[0,1,0],obl:[-.36,.56,.746]};
/* точка модели в плоскости косого вида, см */
const flat=(dir,p)=>{const R=new THREE.Vector3(...OD[dir]).normalize(),x=new THREE.Vector3(0,1,0).cross(R).normalize(),y=R.clone().cross(x),q=new THREE.Vector3(...p);return[q.dot(x)*100,q.dot(y)*100]};
/* деревянная кукла в той же плоскости */
function dollOn(){const st={sv:[],mv:mk.map(m=>m.visible),f:props.floor.visible,r:props.rug.visible,r2:props.rug2.visible,kp:key.position.clone(),kt:key.target.position.clone(),rp:rim.position.clone(),ki:key.intensity};mk.forEach(m=>m.visible=false);for(const id in parts){st.sv.push([parts[id],parts[id].visible]);parts[id].visible=false}for(const k in props)props[k].visible=DP.includes(k)&&!/^(floor|rug)/.test(k);if(window.Life)Life.vis(false);return st}
function dollOff(st){key.position.copy(st.kp);key.target.position.copy(st.kt);key.target.updateMatrixWorld();key.intensity=st.ki;rim.position.copy(st.rp);Doll.show(false);Room.g.visible=false;for(const [p,q] of st.sv)p.visible=q;mk.forEach((m,i)=>m.visible=st.mv[i]);for(const k in props)props[k].visible=BP.includes(k);if(window.Life)Life.vis(true);dirty=true}
const b1=document.createElement('canvas');b1.width=96;b1.height=96;const bg1=b1.getContext('2d');
/* снимок куклы на столе: сначала размытый фон, потом резкий передний план */
function shoot(g,c,R,S0,w,h,flip){PW=w;PH=h;fit();const pr=rd.getPixelRatio(),B=new THREE.Matrix4().makeBasis(S0,new THREE.Vector3(0,1,0),R);Room.g.quaternion.setFromRotationMatrix(B);const T=new THREE.Vector3(0,.55,0);key.position.copy(R).multiplyScalar(1.5).addScaledVector(S0,flip?1.9:-1.9).add(new THREE.Vector3(0,3.1,0));key.target.position.copy(T);key.target.updateMatrixWorld();key.intensity=1.75;rim.position.copy(R).multiplyScalar(-2).addScaledVector(S0,flip?-2:2).add(new THREE.Vector3(0,1.7,0));
 const put=(x)=>{g.save();if(flip){g.translate(w,0);g.scale(-1,1)}x();g.restore()};rd.setScissorTest(true);
 /* фон */Room.g.visible=true;Room.far(true);const vis=Doll.all.map(o=>o.visible);Doll.all.forEach(o=>o.visible=false);const pv=[];for(const k in props){pv.push([props[k],props[k].visible]);props[k].visible=false}
 const lw=Math.max(2,Math.round(w/3)),lh=Math.max(2,Math.round(h/3));rd.setViewport(0,CH-lh,lw,lh);rd.setScissor(0,CH-lh,lw,lh);rd.render(scene,c);const sw=Math.max(8,Math.round(w/11)),sh=Math.max(8,Math.round(h/11));b1.width=sw;b1.height=sh;bg1.imageSmoothingEnabled=true;bg1.imageSmoothingQuality='high';bg1.drawImage(canvas,0,0,lw*pr,lh*pr,0,0,sw,sh);put(()=>{g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.globalAlpha=1;g.drawImage(b1,.5,.5,sw-1,sh-1,0,0,w,h);g.globalAlpha=.5;g.drawImage(b1,.5,.5,sw-1,sh-1,-w*.012,-h*.012,w*1.024,h*1.024)});
 /* передний план */Doll.all.forEach((o,i)=>o.visible=vis[i]);for(const [p,q] of pv)p.visible=q;props.floor.visible=false;Room.far(false);rd.shadowMap.needsUpdate=true;rd.setViewport(0,CH-h,w,h);rd.setScissor(0,CH-h,w,h);rd.render(scene,c);put(()=>g.drawImage(canvas,0,0,w*pr,h*pr,0,0,w,h));
 const q=g.createRadialGradient(w*.5,h*.45,Math.min(w,h)*.35,w*.5,h*.5,Math.max(w,h)*.75);q.addColorStop(0,'rgba(12,10,10,0)');q.addColorStop(1,'rgba(12,10,10,.62)');g.fillStyle=q;g.fillRect(0,0,w,h)}
const pc=new THREE.PerspectiveCamera(30,1,.1,30);
/* плоскость схемы совпадает с плоскостью куклы, а стол виден сверху: объектив сдвинут, как у фотографов */
function doll(g,dir,r,w,h,o={}){if(!w||!h||!window.Doll)return;const d=OD[dir],flip=!!o.flip,R=new THREE.Vector3(...d).normalize(),S0=new THREE.Vector3(0,1,0).cross(R).normalize();let x0=r[0]/100,x1=r[1]/100;if(flip)[x0,x1]=[-x1,-x0];const D=5.2,n=.5,off=dir==='side'||dir==='left'?.07:.02,ex=(x0+x1)/2,y0=r[2]/100,y1=r[3]/100,ey=Math.max((y0+y1)/2+.25,FY+1.15),z=D-off;
 pc.position.copy(R).multiplyScalar(D).addScaledVector(S0,ex);pc.position.y=ey;pc.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(S0,new THREE.Vector3(0,1,0),R));pc.updateMatrixWorld(true);const k=n/z;pc.projectionMatrix.makePerspective((x0-ex)*k,(x1-ex)*k,(y1-ey)*k,(y0-ey)*k,n,30);pc.projectionMatrixInverse.copy(pc.projectionMatrix).invert();
 Doll.show(true);Doll.near=dir==='side'?'r':dir==='left'?'l':null;Doll.pose(o,R);Doll.near=null;const st=dollOn();shoot(g,pc,R,S0,w,h,flip);dollOff(st)}
/* свободный ракурс: для плоскостей */
function dollFree(g,v,w,h,ex=[]){const DP0=DP;DP=DP.concat(ex);try{dollFree0(g,v,w,h)}finally{DP=DP0}}
function dollFree0(g,v,w,h){if(!w||!h||!window.Doll)return;const a=v.az*Math.PI/180,e=v.el*Math.PI/180,R=new THREE.Vector3(Math.sin(a),0,Math.cos(a)),S0=new THREE.Vector3(0,1,0).cross(R),d=v.d*Math.max(1,(v.ar||.6)*h/w);pc.fov=26;pc.aspect=w/h;pc.near=.1;pc.updateProjectionMatrix();pc.position.set(v.x+Math.sin(a)*Math.cos(e)*d,v.y+Math.sin(e)*d,v.z+Math.cos(a)*Math.cos(e)*d);pc.lookAt(v.x,v.y,v.z);Doll.show(true);Doll.pose({},R);const st=dollOn();shoot(g,pc,R,S0,w,h,false);dollOff(st)}
const FY=-.0745;
/* стол художника */
const Room=(()=>{const g=new THREE.Group(),far=[],near=[];g.position.y=FY;scene.add(g);g.visible=false;const std=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:col(c),roughness:.7,envMapIntensity:.5},o)),A=(l,ge,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);l.push(o);return o};
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t};let s=5;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 const wood=fade=>cv(1024,1024,(q,W,H)=>{q.fillStyle='#543a28';q.fillRect(0,0,W,H);for(let p=0;p<4;p++){const y0=p*256;q.fillStyle=`rgba(${p%2?'30,14,6':'140,90,50'},.12)`;q.fillRect(0,y0,W,256);for(let i=0;i<120;i++){const y=y0+R()*256;q.strokeStyle=R()<.6?`rgba(28,13,6,${.05+R()*.16})`:`rgba(190,130,80,${.03+R()*.08})`;q.lineWidth=.6+R()*2.4;q.beginPath();q.moveTo(0,y);for(let x=0;x<=W;x+=48)q.lineTo(x,y+Math.sin(x/170+p*2+i*.02)*7);q.stroke()}q.fillStyle='rgba(12,6,3,.75)';q.fillRect(0,y0,W,2.5)}
  if(fade){q.globalCompositeOperation='destination-in';const G=q.createRadialGradient(W/2,H*.52,H*.2,W/2,H*.52,H*.47);G.addColorStop(0,'rgba(0,0,0,1)');G.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=G;q.fillRect(0,0,W,H)}});
 const T1=wood(0),T2=wood(1);A(far,new THREE.PlaneGeometry(9,5.6),new THREE.MeshStandardMaterial({map:T1,roughness:.5,envMapIntensity:.45}),0,-.001,-.6,-Math.PI/2);
 const tb=A(near,new THREE.PlaneGeometry(9,5.6),new THREE.MeshStandardMaterial({map:T2,roughness:.44,envMapIntensity:.5,transparent:true,depthWrite:false}),0,0,-.6,-Math.PI/2);tb.receiveShadow=true;tb.renderOrder=-3;
 /* стена, окно, лампа */
 A(far,new THREE.PlaneGeometry(18,9),new THREE.MeshBasicMaterial({toneMapped:false,map:cv(512,256,(q,W,H)=>{const G=q.createLinearGradient(0,0,W,0);G.addColorStop(0,'#3a2c22');G.addColorStop(.45,'#28292a');G.addColorStop(1,'#1c2427');q.fillStyle=G;q.fillRect(0,0,W,H);const L=q.createRadialGradient(W*.47,H*.62,4,W*.47,H*.62,H*.6);L.addColorStop(0,'rgba(255,196,120,.4)');L.addColorStop(.4,'rgba(220,140,70,.17)');L.addColorStop(1,'rgba(200,120,60,0)');q.fillStyle=L;q.fillRect(0,0,W,H)})}),0,3.2,-3.6);
 for(const [x,y] of[[2.5,2.5],[3.35,2.5],[2.5,3.5],[3.35,3.5]])A(far,new THREE.PlaneGeometry(.74,.88),new THREE.MeshBasicMaterial({color:col(0x5d7c93),toneMapped:false}),x,y,-3.5);
 const br=std(0x9a7b3c,{metalness:.8,roughness:.35}),gl=new THREE.MeshBasicMaterial({color:col(0xffdca6),toneMapped:false});A(far,new THREE.CylinderGeometry(.34,.36,.07,32),br,-1.25,.035,-1.9);A(far,new THREE.CylinderGeometry(.03,.03,1.7,12),br,-1.09,.85,-1.9,0,0,-.19);A(far,new THREE.CylinderGeometry(.03,.03,1.25,12),br,-.62,1.93,-1.85,0,0,-1.0);A(far,new THREE.ConeGeometry(.42,.55,32,1,true),std(0x2f6b58,{side:2,roughness:.4}),-.2,2.12,-1.8,0,0,.3);A(far,new THREE.SphereGeometry(.17,20,14),gl,-.25,1.94,-1.75);
 /* стакан с карандашами, книги, банка краски */
 A(far,new THREE.CylinderGeometry(.27,.24,.62,32),std(0xd8cdbb,{roughness:.35}),1.0,.31,-1.45);[0xc9462b,0xe0a63a,0x3f7f63,0x3a5f92,0xd8c3a0,0x7a4a2c,0xb23a5a].forEach((c,i)=>{const a=i/7*6.28;A(far,new THREE.CylinderGeometry(.034,.034,1.15,8),std(c,{roughness:.5}),1.0+Math.cos(a)*.13,.85+(i%3)*.06,-1.45+Math.sin(a)*.13,Math.sin(a)*.14,0,-Math.cos(a)*.16)});
 [[0x7b2f26,1.5,.2,1.05],[0x2f4a5c,1.35,.16,.95],[0xb08a4a,1.2,.14,.9]].forEach(([c,w,h,d],i)=>A(far,new THREE.BoxGeometry(w,h,d),std(c),-2.2+.06*i,[.1,.28,.43][i],-1.2,0,.12-.1*i));A(far,new THREE.CylinderGeometry(.2,.2,.3,28),std(0x3a5f92,{roughness:.3}),1.6,.15,-1.1);
 /* рядом с куклой, в фокусе: лист с наброском, карандаш, ластик */
 const sheet=A(near,new THREE.PlaneGeometry(1.5,1.05),new THREE.MeshStandardMaterial({roughness:.85,envMapIntensity:.4,map:cv(512,360,(q,W,H)=>{q.fillStyle='#e9e1d0';q.fillRect(0,0,W,H);q.strokeStyle='rgba(60,54,50,.55)';q.lineWidth=2;const O=(x,y,a,b,r)=>{for(let k=0;k<3;k++){q.beginPath();q.ellipse(x+R()*3,y+R()*3,a+R()*3,b+R()*3,r,0,6.3);q.stroke()}},Ln=(a,b,c,d)=>{for(let k=0;k<2;k++){q.beginPath();q.moveTo(a+R()*3,b+R()*3);q.lineTo(c+R()*4,d+R()*4);q.stroke()}};for(const [x,z] of[[140,1],[330,-1]]){O(x,60,17,23,0);O(x+4*z,128,30,42,.1*z);O(x+8*z,196,25,19,0);O(x-12*z,245,14,38,.25*z);O(x+34*z,240,14,38,-.5*z);O(x-20*z,308,10,32,-.1*z);O(x+60*z,300,10,32,.3*z);O(x-46*z,130,9,34,.5*z);O(x+52*z,122,9,34,-.7*z)}q.lineWidth=1;Ln(40,338,470,334);Ln(235,20,235,338)})}),1.02,.004,.42,-Math.PI/2,0,.28);sheet.receiveShadow=true;
 {const pn=new THREE.Group(),y=std(0xd9a02f,{roughness:.4}),b=new THREE.Mesh(new THREE.CylinderGeometry(.034,.034,1.0,6),y),c=new THREE.Mesh(new THREE.ConeGeometry(.034,.13,6),std(0xe3c79a)),e=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.09,12),std(0xb9626a));c.position.y=.565;e.position.y=-.54;pn.add(b,c,e);pn.rotation.set(Math.PI/2,0,1.05);pn.position.set(-1.0,.036,.55);pn.traverse(o=>{if(o.isMesh)o.castShadow=true});g.add(pn);near.push(pn)}
 const er=A(near,new THREE.BoxGeometry(.24,.1,.15),std(0xe9e4da),-1.25,.05,.12,0,.5);er.castShadow=er.receiveShadow=true;
 return{g,far:f=>{far.forEach(o=>o.visible=f);near.forEach(o=>o.visible=!f)}}})();
/* стёкла плоскостей и оси */
{const gt=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle='rgba(150,195,255,.2)';q.fillRect(0,0,256,256);q.strokeStyle='rgba(190,218,255,.32)';q.lineWidth=1.5;for(let i=32;i<256;i+=32){q.beginPath();q.moveTo(i,0);q.lineTo(i,256);q.moveTo(0,i);q.lineTo(256,i);q.stroke()}q.strokeStyle='rgba(205,226,255,.95)';q.lineWidth=5;q.strokeRect(3,3,250,250);return new THREE.CanvasTexture(c)})(),m=new THREE.MeshBasicMaterial({map:gt,transparent:true,side:2,depthWrite:false,toneMapped:false});const P=(n,w,h,x,y,z,rx,ry)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);o.renderOrder=6;o.visible=false;scene.add(o);props[n]=o};
 P('gs',1.35,1.98,0,.9,.1,0,Math.PI/2);P('gf',1.5,1.98,0,.9,.07,0,0);P('gt',1.5,1.15,0,1.06,.07,-Math.PI/2,0);P('gsl',2.1,.95,0,.35,-.1,0,Math.PI/2);P('gb',1.7,1.35,0,.55,-.09,0,0);P('gpl',2.3,.95,0,.35,.72,0,Math.PI/2)}
/* диафрагма: в модели её нет, купол добавлен и условный. d: 0 выдох, 1 вдох */
{const m=new THREE.MeshStandardMaterial({color:col(0xd8512e),roughness:.5,side:2,envMapIntensity:.6}),n=new THREE.SphereGeometry(1,48,20,0,2*Math.PI,0,Math.PI/2),P=n.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);P.setY(i,y*(1-.16*Math.exp(-x*x*9))*(1+.08*(x<0?1:0)))}n.computeVertexNormals();const o=new THREE.Mesh(n,m);o.visible=false;scene.add(o);props.diaf=o}
const diaf=d=>{props.diaf.position.set(0,1.093,.082);props.diaf.scale.set(.118,.125-.05*d,.083);dirty=true};diaf(0);
const SY=new THREE.Vector3(0,1,0),SZ=new THREE.Vector3(0,0,1);
/* копьё: p — точка, d — направление, off — насколько ещё не долетело */
const glassZ=(n,z)=>{props[n].position.z=z};
/* ось сустава в мире: ax задана в системе самой кости */
const axis=(j,ax)=>{const q=bones[ji[j]].getWorldQuaternion(new THREE.Quaternion());return new THREE.Vector3(...ax).applyQuaternion(q).normalize().toArray()};
function spear(o){const sp=props['spear'+(o.i||'')],d=new THREE.Vector3(...o.d).normalize(),p=new THREE.Vector3(...o.p);sp.position.copy(p).addScaledVector(d,(o.k||0)-(o.off||0));sp.quaternion.setFromUnitVectors(SY,d);if(o.disc){props.disc.position.copy(p);props.disc.quaternion.setFromUnitVectors(SZ,d);props.disc.scale.setScalar(o.disc)}dirty=true}
rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFSoftShadowMap;rd.shadowMap.autoUpdate=false;key.castShadow=true;key.shadow.mapSize.set(1536,1536);{const c=key.shadow.camera;c.left=c.bottom=-1.5;c.right=c.top=1.5;c.near=.5;c.far=8;c.updateProjectionMatrix();key.shadow.bias=-.0006;key.shadow.normalBias=.012;key.shadow.radius=5}

function mount(el){el.appendChild(canvas);ro.observe(el);size()}
function draw(){if(goal){let far=0;for(const k in goal){const e=goal[k]-view[k];view[k]+=e*.14;far=Math.max(far,Math.abs(e)*(k==='az'||k==='el'?.01:1))}if(far<.0015){view=goal;goal=null}dirty=true}
 if(!dirty)return;dirty=false;if(!canvas.parentNode||!canvas.parentNode.clientWidth)return;const a=view.az*Math.PI/180,e=view.el*Math.PI/180,ce=Math.cos(e),d=view.d*Math.max(1,(view.ar||1.25)/cam.aspect);
 cam.position.set(view.x+Math.sin(a)*ce*d,view.y+Math.sin(e)*d,view.z+Math.cos(a)*ce*d);cam.lookAt(view.x,view.y,view.z);
 key.position.set(Math.sin(a-.6)*3+view.x,3+view.y,Math.cos(a-.6)*3+view.z);key.target.position.set(view.x,view.y,view.z);key.target.updateMatrixWorld();rim.position.set(Math.sin(a+2.6)*3,1.6,Math.cos(a+2.6)*3);rd.setScissorTest(true);const on=window.Life&&Life.on;key.castShadow=!!on;if(on){key.position.set(Math.sin(a-.75)*1.7+view.x,2.7,Math.cos(a-.75)*1.7+view.z);key.target.position.set(0,.45,Math.max(-.7,Math.min(.7,view.z)));key.target.updateMatrixWorld();Doll.show(false);Doll.body.forEach(m=>m.visible=true);rd.shadowMap.needsUpdate=true;rd.setViewport(0,CH-1,1,1);rd.setScissor(0,CH-1,1,1);rd.render(scene,cam);Doll.show(false)}rd.setViewport(0,CH-H,W,H);rd.setScissor(0,CH-H,W,H);rd.render(scene,cam);key.castShadow=true}
const pts=new Map();let pinch=0;
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);pinch=0;goal=null});
canvas.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);
 if(pts.size===1)view=Object.assign({},view,{az:view.az-dx*.5,el:Math.max(-50,Math.min(80,view.el+dy*.35))});else{const [a,b]=[...pts.values()],r=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)view=Object.assign({},view,{d:Math.max(.25,Math.min(6,view.d*pinch/r))});pinch=r}dirty=true});
const up=e=>{pts.delete(e.pointerId);pinch=0};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
canvas.addEventListener('wheel',e=>{e.preventDefault();view=Object.assign({},view,{d:Math.max(.25,Math.min(6,view.d*Math.exp(e.deltaY*.001)))});dirty=true},{passive:false});
const ids=(re,ly)=>Object.keys(parts).filter(i=>(!ly||parts[i].userData.layer===ly)&&(!re||re.test(i)));
const proj=p=>{V.set(...p).project(cam);return[(V.x+1)/2*W,(1-V.y)/2*H]};
const slow=k=>{rd.setPixelRatio(Math.min(rd.getPixelRatio(),k));if(k<=1)key.shadow.radius=2;CW=0;fit();dirty=true};
return{slow,_:{scene,bones,ji,J,col,parts,M},proj,flat,spear,axis,diaf,glassZ,doll,dollFree,marks,mount,pose,show,go,draw,at,spot,ids,parts,mats:M,get view(){return view}}})();
