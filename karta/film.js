/* Фильм: один мир, одна шкала времени. Всё положение — функция времени, поэтому работают пауза и перемотка. */
{
const $=i=>document.getElementById(i);
const LINE={ink:'var(--ink)',ph:'var(--ph)',gc:'var(--gc)',gl:'var(--gl)',la:'var(--la)',fa:'var(--fa)',kr:'var(--kr)',et:'var(--et)'};
let SC=[],START=[],TOTAL=0;const BUILT=new Set();const beg=id=>{const i=SC.findIndex(s=>s.id===id);return i<0?1e9:START[i]};
const st={T:0,depth:1};
let playing=false,started=false,R=null,scene,cam,W={},LABELS=[];
const sceneAt=T=>{let i=SC.length-1;while(i&&T<START[i])i--;return i};
window.tw=(a,b,t)=>V(lerp(a.x,b.x,t),lerp(a.y,b.y,t),lerp(a.z,b.z,t));
const fly=(a,b,t,h=0)=>{const u=ease(clamp(t)),p=tw(a,b,u);p.z+=Math.sin(u*Math.PI)*h;return p};
const along=(P,Tm,t)=>{if(t<=Tm[0])return P[0].clone();for(let i=0;i<P.length-1;i++)if(t<=Tm[i+1])return tw(P[i],P[i+1],ease(seg(t,Tm[i],Tm[i+1])));return P[P.length-1].clone()};

/* ---------- molecules ---------- */
let M;
function mats(){M={c:mat('#e8730c'),c2:mat('#7a8aa6'),o:mat('#e5484d'),h:mat('#58aef0'),p:mat('#e0559a'),atp:mat('#e0a71c'),coa:mat('#ffffff'),s:mat('#e6b800'),nad:mat('#0ea596'),fad:mat('#e3b100'),carn:mat('#ffffff'),gly:mat('#8b95a5'),enz:mat('#ffffff'),cr:mat('#ffffff'),hp:mat('#ff4d5e',{emissive:'#7a0f1a',emissiveIntensity:.35}),e:mat('#fff3a0',{emissive:'#ffd21f',emissiveIntensity:.9}),water:mat('#3d8bf2'),lip:mat('#e9b45f'),memc:mat('#c98f6a'),n:mat('#3fa35c'),ket:mat('#0b8a7e'),ca:mat('#33c4e6',{emissive:'#1a8fb0',emissiveIntensity:.5}),grey:mat('#aab4c4')}}
function atpM(k=1){const g=new TH.Group();const b=ball(M.atp,.62);b.position.set(-.95,0,0);const b2=ball(M.atp,.46);b2.position.set(-1.7,.35,0);const b3=ball(M.atp,.4);b3.position.set(-1.6,-.45,.1);g.add(b,b2,b3);const P=[0,1,2].map(i=>{const q=ball(M.p,.4);q.position.set(i*.82,(i%2)*.14,0);g.add(q);return q});g.scale.setScalar(k);g.n=n=>P.forEach((q,i)=>q.visible=i<n);return g}
function taxi(kind){const g=new TH.Group();const c=ball(M[kind],.72);c.scale.set(.95,.6,.7);const h=[-.36,.36].map(x=>{const b=ball(M.h,.32);b.position.set(x*1.1,.66,0);b.scale.setScalar(.4);g.add(b);return b});g.add(c);g.load=v=>h.forEach(b=>b.visible=v);return g}
function coaM(){const g=new TH.Group();g.add(cluster(M.coa,9,.75,['#2f6fe0','#2160d6','#4a86f0','#1c4fb5'],7));const s=ball(M.s,.24);s.position.set(-.8,0,.1);g.add(s);return g}
function co2M(){const g=new TH.Group(),c=ball(M.c,.42),a=ball(M.o,.36),b=ball(M.o,.36);a.position.x=-.66;b.position.x=.66;g.add(c,a,b);g.c=c;return g}
function acetylM(){const g=new TH.Group(),a=ball(M.c,.45),b=ball(M.c,.45),k=coaM();a.position.set(-.45,0,0);b.position.set(-1.3,.3,0);k.position.set(1.05,0,0);g.add(a,b,k);g.coa=k;return g}
function glucoseM(){const g=new TH.Group();for(let i=0;i<6;i++){const a=i*Math.PI/3,b=ball(M.c,.45);b.position.set(Math.cos(a)*.92,Math.sin(a)*.92,0);g.add(b)}return g}
const add=(g,o)=>{g.add(o);return o};
const pos=(o,p,vis=true)=>{o.position.copy(p);o.visible=vis};

/* ---------- static world ---------- */
function bilayer(m,x0,x1,z0,z1,y,step,r,skip){const nx=Math.floor((x1-x0)/step),nz=Math.floor((z1-z0)/step),im=IM(new TH.IcosahedronGeometry(1,1),m,2*(nx+1)*(nz+1));for(const s of[-1,1])for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){const x=x0+i*step+(j%2)*step/2;if(skip&&skip(x,z0+j*step))continue;putS(im,x,y+s*r*1.7,z0+j*step,r)}return fin(im)}
function tails(m,x0,x1,z,y,step,r,skip){const n=Math.floor((x1-x0)/step)+1,im=IM(CG,m,n*4);for(let i=0;i<n;i++)for(const s of[-1,1])for(const e of[-.32,.32]){const x=x0+i*step+e*r*1.6;if(skip&&skip(x0+i*step,z))continue;setC(im,im.userData.i++,V(x,y+s*r*1.5,z),V(x+e*.12,y+s*.05,z),r*.13)}return fin(im)}
function wall(pts,z0,z1,color,op){const n=pts.length,a=[],ix=[];pts.forEach(p=>a.push(p.x,p.y,z0,p.x,p.y,z1));for(let i=0;i<n-1;i++){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}const g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute(a,3));g.setIndex(ix);g.computeVertexNormals();return new TH.Mesh(g,new TH.MeshStandardMaterial({color,side:TH.DoubleSide,transparent:true,opacity:op,roughness:.7,depthWrite:false}))}
function rrect(x,y0,y1,r){const p=[];const arc=(cx,cy,a0,a1)=>{for(let i=0;i<=10;i++){const a=lerp(a0,a1,i/10);p.push(V(cx+r*Math.cos(a),cy+r*Math.sin(a),0))}};arc(x-r,y1-r,0,Math.PI/2);arc(-x+r,y1-r,Math.PI/2,Math.PI);arc(-x+r,y0+r,Math.PI,1.5*Math.PI);arc(x-r,y0+r,1.5*Math.PI,2*Math.PI);p.push(p[0].clone());return p}
const RBC=[];
const PROT=[];
function buildWorld(){
 const g=new TH.Group();scene.add(g);W.g=g;
 // blood vessel (back half + translucent front)
 const vg=new TH.CylinderGeometry(5.4,5.4,76,40,1,true,Math.PI*.5,Math.PI);vg.rotateZ(Math.PI/2);
 const v=new TH.Mesh(vg,new TH.MeshStandardMaterial({color:'#d9534a',side:TH.DoubleSide,transparent:true,opacity:.5,roughness:.8,depthWrite:false}));v.position.set(0,45,0);g.add(v);W.vessel=v;
 for(let i=0;i<9;i++){const b=new TH.Group(),t=new TH.Mesh(new TH.TorusGeometry(1.05,.5,10,22),W.rb||(W.rb=mat('#d63a34'))),d=ball(W.rb,1);d.scale.set(1.05,1.05,.32);b.add(t,d);b.rotation.set(.9+i*.7,.5+i,.2*i);g.add(b);RBC.push(b)}
 // sarcolemma with gate
 g.add(bilayer(M.memc,-34,34,-9,3,35,1.15,.5,(x,z)=>Math.hypot(x+8,z)<1.9||Math.hypot(x+24,z)<1.7||Math.hypot(x-15,z)<1.7));g.add(tails(mat('#ecc6a8'),-34,34,2.5,35,1.15,.5));
 const gate=(x,cols,s)=>{const q=new TH.Group();for(let k=0;k<6;k++){const a=k*Math.PI/3,c=new TH.Mesh(CG,mat(cols[k%2]));c.scale.set(.55,3.4,.55);c.position.set(1.35*Math.cos(a),0,1.35*Math.sin(a));q.add(c)}q.position.set(x,35,0);g.add(q);return q};
 W.glut=gate(-8,['#7a8594','#98a3b3']);W.mct=gate(-24,['#cf3a80','#e06aa2']);W.cd36=gate(15,['#d98a2b','#eba44f']);W.adi=buildAdipo(g);
 // glycogen granule
 {const im=IM(SG,M.c,150);rs=17;for(let i=0;i<150;i++){const u=rnd()*2*Math.PI,q=Math.acos(2*rnd()-1),r=4.1*Math.cbrt(rnd());putS(im,r*Math.sin(q)*Math.cos(u),r*Math.cos(q),r*Math.sin(q)*Math.sin(u),.48)}fin(im);const gg=new TH.Group();gg.add(im,ball(mat('#8f9bb0'),1.1));gg.position.set(-22,21,-1);g.add(gg);W.gly=gg}
 // lipid droplet
 {const DG=W.drop=new TH.Group();g.add(DG);const d=new TH.Mesh(new TH.SphereGeometry(6,32,24),new TH.MeshStandardMaterial({color:'#ffc94f',transparent:true,opacity:.32,roughness:.25,depthWrite:false}));d.position.set(21,22,-3);DG.add(d);const im=IM(SG,M.c,70);rs=23;for(let i=0;i<70;i++){const u=rnd()*2*Math.PI,q=Math.acos(2*rnd()-1),r=5*Math.cbrt(rnd());putS(im,21+r*Math.sin(q)*Math.cos(u),22+r*Math.cos(q),-3+r*Math.sin(q)*Math.sin(u),.34)}DG.add(fin(im))}
 // mitochondrion
 {W.org=buildOrg(g);
  const ho=x=>[[-18,2.7],[-13.2,1.3],[-6,2],[5,2],[15,1.7],[21.5,1.3]].some(([c,r])=>Math.abs(x-c)<r);
  g.add(bilayer(mat('#d9923f'),-26.5,26.5,-6,2,-37,.95,.42,(x,z)=>ho(x)&&Math.abs(z)<1.7));g.add(tails(mat('#f3cf9a'),-26.5,26.5,1.6,-37,.95,.42));
  }
 // respiratory complexes
 const cx=(x,parts)=>{const q=new TH.Group();parts.forEach(([dx,dy,r,cols,s])=>{const c=cluster(M.enz,20,r,cols,s);c.position.set(dx,dy,0);q.add(c)});q.position.set(x,-37,0);g.add(q);return q};
 const v1=['#7a4fd6','#6a3fc6','#9370e6'],v2=['#a07ae0','#8d66d0'],v3=['#4f74dd','#3f62c9','#6d8fee'],v4=['#c4508f','#ad3f7b','#d873aa'];
 W.c1=cx(-18,[[0,0,1.7,v1,41],[-1.4,1.9,1.5,v1,42],[-1.9,3.8,1.3,v1,43],[1.5,-.1,1.4,v1,44]]);
 W.c2=cx(-13.2,[[0,.4,1.1,v2,45],[0,2,1.1,v2,46]]);
 W.c3=cx(-6,[[0,.2,1.8,v3,47],[0,2.1,1.5,v3,48],[0,-1.8,1.2,v3,49]]);
 W.c4=cx(5,[[0,.2,1.8,v4,50],[0,2,1.4,v4,51],[0,-1.7,1.2,v4,52]]);
 W.q=ball(mat('#8bbf3f'),.55);W.cc=ball(mat('#e2553f'),.62);g.add(W.q,W.cc);
 // ATP synthase
 {const q=new TH.Group();q.position.set(15,-37,0);g.add(q);const rot=new TH.Group();q.add(rot);for(let k=0;k<8;k++){const a=k*Math.PI/4,c=new TH.Mesh(new TH.CylinderGeometry(.52,.52,3.2,12),mat(k?'#e0a71c':'#d9342b'));c.position.set(1.25*Math.cos(a),0,1.25*Math.sin(a));rot.add(c)}
  const sh=new TH.Mesh(new TH.CylinderGeometry(.42,.6,4.6,12),mat('#6b7585'));sh.position.set(.12,3.4,0);rot.add(sh);const kn=ball(mat('#d9342b'),.4);kn.position.set(.62,2.5,0);rot.add(kn);
  for(let k=0;k<6;k++){const a=k*Math.PI/3+.3,c=cluster(M.enz,12,1.15,k%2?['#1f9e8a','#2bb39d','#178a78']:['#3f7fe8','#5a94f0','#2f6bd0'],60+k);c.position.set(1.75*Math.cos(a),6.4,1.75*Math.sin(a));q.add(c)}
  const p=[V(2.6,-1,-1),V(2.9,2,-1.4),V(3.3,5,-1.4),V(2.6,8,-.8),V(.6,8.6,-.3)];q.add(new TH.Mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(p),30,.34,8,false),mat('#a985ff')));const an=cluster(M.enz,10,.95,['#a985ff','#9370e6'],71);an.position.set(2.6,-.4,-.9);q.add(an);W.syn=q;W.rot=rot}
 W.ant=cx(21.5,[[0,0,1.25,['#8a96a8','#a3aebe','#76828f'],53]]);
 // proton pool
 rs=77;for(let i=0;i<34;i++){const b=ball(M.hp,.33);b.userData.h=V(-21+rnd()*41,-39.6-rnd()*3.2,-3.5+rnd()*4.5);b.userData.r=rnd()*7;g.add(b);PROT.push(b)}
 // sarcomere and bridge
 W.full=buildFull();W.full.g.position.set(0,-62,0);g.add(W.full.g);
 W.br=buildBridge();W.br.g.position.set(0,-62,0);g.add(W.br.g);
}

/* ---------- scenes: build() returns pose(t) ---------- */
const PR=V(0,-51.5,0),HUB=V(1,-11.5,0),K=V(-8,-22.5,0),KR=6.4;
const S3={};
const mk=(id,f)=>{if(!SC.some(s=>s.id===id)||BUILT.has(id))return;BUILT.add(id);const g=new TH.Group();W.g.add(g);const r=f(g);S3[id]=Object.assign(r,{g})};
const L=(t,c,p,w,d=1)=>({t,c,p,w,d});
const at=(o,dy=1)=>()=>{let q=o;while(q){if(!q.visible)return null;q=q.parent}const p=new TH.Vector3();o.getWorldPosition(p);p.y+=dy;return p};
const fx=(x,y,z=0)=>()=>V(x,y,z);
const CC={ph:'var(--ph)',fa:'var(--fa)',nad:'var(--ke)',fad:'#a98300',coa:'var(--kr)',car:'var(--et)',co2:'var(--mut)',p:'#c0397f',la:'var(--la)',gl:'var(--gl)',mut:'var(--mut)',hp:'#d8283c',ok:'var(--ok)'};
function buildScenes(){
mk('karta',()=>({open:[3.5,6.5],pose(){},cam:[[0,0,-9,62,124,-.42,.16],[11,0,-9,62,120,.1,.1]],
 labels:[L('кровь: топливо и кислород',CC.gl,fx(0,45,3)),L('гликоген',CC.fa,fx(-22,26.5)),L('капля жира',CC.fa,fx(21,29)),L('митохондрия — электростанция',CC.coa,fx(0,-22)),L('саркомер — мотор',CC.gl,fx(0,-56))]}));

mk('atf',g=>{const a=add(g,atpM(1.5)),p=add(g,ball(M.p,.6)),gl=add(g,new TH.Mesh(SG,new TH.MeshBasicMaterial({color:'#ffd85e',transparent:true,opacity:0,depthWrite:false})));const e=V(1.64*1.5,.05,0);
 return{cam:[[1.6,0,-51.5,13,9,-.2,.12],[13,0,-51.5,12,9,.2,.1]],pose(t){pos(a,PR);const off=t>4.8&&t<11.8;a.n(off?2:3);const h=PR.clone().add(e);p.visible=off;p.position.copy(t<9.4?fly(h,V(5,-49.6,1),seg(t,4.8,6.6)):fly(V(5,-49.6,1),h,seg(t,9.4,11.8)));const f=Math.sin(seg(t,4.8,6)*Math.PI);gl.position.copy(h);gl.scale.setScalar(.6+f*2.6+.001);gl.material.opacity=.45*f},
 labels:[L('аденозин',CC.ph,fx(-2.3,-50),[1.5,4.6]),L('три фосфата',CC.p,fx(1.3,-50.3),[1.5,4.6]),L('энергия!',CC.ph,fx(2.6,-49.2),[4.9,6.4]),L('АДФ',CC.ph,at(a,1.5),[6.4,11.6]),L('фосфат',CC.p,at(p,1),[6.4,11.6]),L('снова АТФ',CC.ph,at(a,1.5),[12,13])]}});

mk('krf',g=>{const a=add(g,atpM(1.5));a.rotation.z=Math.PI;const cr=add(g,cluster(M.cr,12,1.05,['#3d9a6b','#4fb381','#2f8258'],19)),p=add(g,ball(M.p,.6));const A=V(3.3,-51.5,0),e=V(3.3-1.64*1.5,-51.6,0);
 return{cam:[[1,.8,-51.5,15,9,.15,.1],[8,.8,-51.5,14.5,9,-.1,.1],[13,0,-50,17,11,-.15,.1]],pose(t){a.n(t>5.6?3:2);pos(a,A);const c=t<8.4?fly(V(-8,-49.5,1),V(-1.6,-51.5,0),seg(t,.6,3.6)):fly(V(-1.6,-51.5,0),V(-7,-46.6,0),seg(t,8.4,12.6));cr.position.copy(c);const hold=c.clone().add(V(1.45,0,.2));p.visible=t<=5.6;p.position.copy(t<4.2?hold:fly(hold,e,seg(t,4.2,5.6),1.2))},
 labels:[L('креатинфосфат',CC.ok,at(cr,1.7),[.8,4.2]),L('АДФ',CC.ph,at(a,1.6),[.8,4.6]),L('фосфат перескочил',CC.p,at(p,1.1),[4.3,5.5]),L('АТФ готова',CC.ph,at(a,1.6),[5.7,8.4]),L(['креатин едет заряжаться','креатин → к митохондрии'],CC.ok,at(cr,1.6),[8.6,13])]}});

mk('toplivo',g=>{const a=add(g,glucoseM()),b=add(g,glucoseM()),p=add(g,ball(M.p,.45)),ins=add(g,cluster(M.enz,7,.7,['#8a5cd6','#a07ae0'],33));const more=[0,1,2].map(()=>add(g,glucoseM()));
 return{cam:[[1.8,-8,42.5,24,17,.2,.12],[5,-8,38,19,15,.1,.15],[9.6,-9,33,18,14,-.05,.1],[12,-17,23,20,16,-.15,.1],[17,-15,23,20,16,0,.1]],pose(t){
  a.position.copy(along([V(-27,45,2.5),V(-11,44.5,2),V(-8,40,0),V(-8,30,0),V(-8,28,0)],[0,3.8,5.2,8.4,9.6],t));a.rotation.set(.2,t*.8,t*.5);
  more.forEach((m,i)=>{pos(m,V(-30+((t*4+i*17)%62),44+i*1.7-1.4,1-i));m.rotation.set(i,t*.6,t*.4+i)});
  ins.visible=st.depth>1||t>4;ins.position.copy(fly(V(4,43,2),V(-4.9,37.2,1.2),seg(t,3,5.4)));W.glut.scale.set(1+.22*seg(t,4.6,5.4),1,1+.22*seg(t,4.6,5.4));
  const u=seg(t,11.4,15.6);b.visible=p.visible=t>11.4;b.position.copy(fly(V(-18.6,21,2),V(-9.5,24,0),u,2));b.rotation.set(.2,t*.6,t*.3);p.position.copy(b.position).add(V(1.7,0,0))},
 labels:[L('глюкоза',CC.fa,at(a,1.7),[.8,9.8]),L('инсулин',CC.car,at(ins,1.2),[4.2,8]),L(['ворота','GLUT4','GLUT4'],CC.mut,fx(-8,32.6),[5,9.6]),L('гликоген',CC.fa,fx(-22,26),[10.4,17]),L(['глюкоза с фосфатом','глюкоза с фосфатом','глюкозо-1-фосфат'],CC.fa,at(b,1.7),[12.2,17]),L('фосфорилаза',CC.mut,fx(-18,17),[11.4,15],3)]}});

for(const[GI,FG]of[['glikoliz',0],['glikolizG',1]])mk(GI,g=>{const C=[...Array(6)].map(()=>add(g,ball(M.c,.52))),P=[...Array(4)].map(()=>add(g,ball(M.p,.42))),inv=[0,1].map(()=>add(g,atpM(.8))),gain=[0,1,2,3].map(()=>add(g,atpM(.8))),tx=[0,1].map(()=>add(g,taxi('nad'))),pf=add(g,cluster(M.enz,14,1.5,['#f0a79f','#e58d84','#f5bdb7'],81)),al=add(g,cluster(M.enz,14,1.5,['#f0a79f','#e58d84','#f5bdb7'],82));const X=-8;
 return{tail:0,cam:[[1.6,X,24.6,14,11,.12,.08],[6.4,X,22.5,14,11,-.05,.08],[9,X,17.5,15,12,0,.08],[12.6,X,14.5,17,12,.08,.08],[14,X,11.5,20,13,.05,.08],[17,X,10,20,13,0,.08],[21,X,7,16,12,-.08,.1]],pose(t){
  const y=along([V(0,27,0),V(0,24,0),V(0,21.5,0),V(0,17,0),V(0,14.5,0),V(0,10.5,0),V(0,7,0)],[0,2.4,6.2,9,12.6,16.8,18.6],t).y,sp=1.42+1.9*ease(seg(t,6.8,8.8)),op=ease(seg(t,.4,2)),H=[X-sp,X+sp];
  C.forEach((b,i)=>{const h=i<3?0:1,j=i%3,ln=V(H[h]+(j-1)*.95,y+(i%2)*.34,0),a=(5-i)*Math.PI/3+Math.PI/6,rg=V(X+Math.cos(a)*1,y+Math.sin(a)*1,0);b.position.copy(tw(rg,ln,op))});
  const slot=[V(H[0]-2,y+.1,0),V(H[1]+2,y+.1,0),V(H[0]+.95,y-1,.2),V(H[1]-.95,y-1,.2)];
  inv.forEach((a,i)=>{const s=i?1:-1,t0=2.6+i*1.3,h=V(X+s*4.9,24+(i?0:0),1);a.rotation.z=i?Math.PI:0;const q=t<t0+1.2?fly(V(X+s*11,27,3),h,seg(t,t0,t0+1.2)):fly(h,V(X+s*11,20,3),seg(t,t0+1.6,t0+3));a.visible=!(FG&&!i)&&t>t0&&t<t0+3;a.position.copy(q);a.n(t<t0+1.3?3:2);const pp=P[i];pp.visible=FG&&!i||t>t0+1.3;const from=V(h.x-s*1.3,h.y,1);pp.position.copy(FG&&!i?slot[0]:t<t0+1.9?fly(from,slot[i],seg(t,t0+1.3,t0+1.9)):slot[i])});
  [2,3].forEach((k,i)=>{const pp=P[k],s=i?1:-1;pp.visible=t>10.4;pp.position.copy(fly(V(X+s*7,9.5,3),slot[k],seg(t,10.4,11.6)))});
  tx.forEach((x,i)=>{const s=i?1:-1,h=V(H[i]+s*.4,y+1.9,.6);x.visible=t>8.9&&t<13;x.load(t>11);x.position.copy(t<11.3?fly(V(X+s*9.5,20,3),h,seg(t,8.9,10.3)):fly(h,V(X+s*9.5,9,3),seg(t,11.3,13)))});
  gain.forEach((a,k)=>{const i=k%2,s=i?1:-1,w=k>1?1:0,t0=12.9+w*2,h=V(X+s*(w?6.2:7),y-1.4,1);a.rotation.z=i?Math.PI:0;a.visible=t>t0&&t<t0+3.2;a.position.copy(t<t0+1?fly(V(X+s*12,12,3),h,seg(t,t0,t0+1)):fly(h,V(X+s*12,5,3),seg(t,t0+1.7,t0+3.2)));const pi=w?i+2:i,pp=P[pi],end=V(h.x-s*1.3,h.y,1);a.n(t<t0+1.6?2:3);if(t>t0+1){pp.position.copy(fly(slot[pi],end,seg(t,t0+1,t0+1.6)));pp.visible=t<t0+1.6}});
  pos(pf,V(X,20.8,-2.4),st.depth>2);pos(al,V(X,16.8,-2.4),st.depth>2)},
 cnt(t){const o=FG?(t<5.2?0:1):t<3.9?0:t<5.2?1:2,p=t<14.5?0:t<16.5?2:4;return`АТФ: вложили <b>${o}</b> · получили <b>${p}</b>${t>17?` · в плюсе <b>${4-o}</b>`:''}`},
 labels:[L(FG?'глюкоза с фосфатом':'глюкоза: 6 углеродов',CC.fa,()=>V(X,C[0].position.y+1.9,0),[.8,2.6]),L('АТФ отдаёт фосфат',CC.ph,at(inv[0],1.3),[2.8,4.6]),L(FG?'АТФ отдаёт фосфат':'ещё одна АТФ',CC.ph,at(inv[1],1.3),[4.6,6.2]),L('ФФК-1 — главный кран',CC.gl,fx(X,18.6),[4.2,6.4],3),L('разрез',CC.gl,()=>V(X,C[0].position.y+1.2,0),[6.8,8.6]),L(['такси НАД забирает водороды','НАД⁺ → НАДН','НАД⁺ → НАДН'],CC.nad,at(tx[0],1.5),[9.4,12.6]),L('+2 АТФ',CC.ph,at(gain[1],1.2),[14.5,16]),L('+2 АТФ',CC.ph,at(gain[3],1.2),[16.5,17.8]),L('пируват',CC.gl,()=>C[1].position.clone().add(V(0,1.3,0)),[17.8,21]),L('пируват',CC.gl,()=>C[4].position.clone().add(V(0,1.3,0)),[17.8,21])]}});

mk('razvilka',g=>{const A=[0,1,2].map(()=>add(g,ball(M.c,.52))),B=[0,1,2].map(()=>add(g,ball(M.c,.52))),h=[0,1].map(()=>add(g,ball(M.h,.32))),x=add(g,taxi('nad')),la=[0,1].map(()=>{const q=new TH.Group();[0,1,2].forEach(j=>{const b=ball(M.c,.52);b.position.set((j-1)*.95,(j%2)*.34,0);q.add(b)});return add(g,q)});const a0=V(-11.32,7,0),b0=V(-4.68,7,0);
 const chain=(X,p)=>X.forEach((b,j)=>b.position.set(p.x+(j-1)*.95,p.y+(j%2)*.34,p.z));
 return{tail:0,cam:[[1.2,-8,6.6,17,13,-.05,.1],[7.6,-10.5,7,16,13,.1,.1],[10,-15,14,26,20,.1,.1],[13.4,-15,28,38,32,.05,.1],[15,-13,20,36,30,0,.1]],pose(t){
  chain(B,b0);const p=along([a0,V(-13,7,0),V(-14.5,12,3),V(-14.5,25,3),V(-24,35,0),V(-20,43.5,1.5),V(-6,45,2)],[2,3.8,9.4,10.8,12,13.4,15],Math.max(t,2));chain(A,p);
  const hm=p.clone().add(V(0,2.1,.5));x.visible=t>3&&t<9.4;x.load(t<5.8);x.position.copy(t<6.6?fly(V(-20,13,3),hm,seg(t,3,5)):fly(V(-13,9.1,.5),V(-9,22,2),seg(t,6.6,9.4)));
  h.forEach((b,i)=>{b.visible=t>5.8;const e=p.clone().add(V((i?.5:-.5),-.75,.3));b.position.copy(t<6.6?fly(hm.clone().add(V(i?.36:-.36,.6,0)),e,seg(t,5.8,6.6)):e)});
  la.forEach((q,i)=>{q.visible=t>9;pos(q,V(-26+((t*3+i*20)%50),43.6+i*2.4,1),t>9)})},
 labels:[L('пируват',CC.gl,()=>B[1].position.clone().add(V(0,1.3,0)),[.8,9]),L('вниз — в митохондрию',CC.coa,fx(-3,2),[1.2,3.6]),L(['такси с водородами','НАДН'],CC.nad,at(x,1.5),[3.4,5.8]),L(['такси свободно','НАД⁺ → обратно в гликолиз'],CC.nad,at(x,1.5),[6.7,9]),L('лактат',CC.la,()=>A[1].position.clone().add(V(0,1.4,0)),[6.8,15]),L('к сердцу, печени и другим волокнам',CC.la,fx(-3,40.6),[12.6,15]),L('МСТ — выход',CC.mut,fx(-24,32),[10.4,12.6],3)]}});

mk('zhir',g=>{const mkT=()=>{const q=new TH.Group(),c=[...Array(16)].map((_,i)=>add(q,ball(M.c,.42))),o=add(q,ball(M.o,.38));o.position.set(.1,.7,0);q.lay=n=>c.forEach((b,i)=>{b.visible=i<n;b.position.set(i*.62,(i%2)*.36,0)});q.lay(16);return add(g,q)};
 const T3=[mkT(),mkT(),mkT()],gl=add(g,new TH.Group());[1.6,0,-1.6].forEach(y=>{const b=ball(M.gly,.48);b.position.set(0,y,0);gl.add(b)});const lip=add(g,cluster(M.enz,22,1.7,['#1f9e7a','#2bb38c','#178a69','#4cc7a2'],91)),co=add(g,coaM()),ca=add(g,cluster(M.carn,7,.7,['#7a4fd6','#6a3fc6','#9370e6'],92)),a=add(g,atpM(.8)),ac=[...Array(8)].map(()=>add(g,acetylM())),tn=add(g,taxi('nad')),tf=add(g,taxi('fad'));
 const G0=V(8.5,22,1.5),Y=[1.6,0,-1.6],IN=V(15,-18.5,0),up=Math.PI/2;
 return{open:[8.6,10.4],cam:[[1.8,13,22,18,14,.12,.08],[6.6,13,17,20,16,0,.08],[9.4,15,7,18,15,-.08,.06],[13,15,-10.5,20,19,-.05,.08],[15,13,-15.5,18,15,0,.08],[23,12,-15,19,15,.1,.1]],pose(t){
  const cuts=[2.8,4.3,5.4],home=i=>V(G0.x+1.1,G0.y+Y[i],G0.z);
  lip.position.copy(along([V(3,28,4),V(9.6,G0.y+Y[0]+.4,2.6),V(9.6,G0.y+Y[1],2.6),V(9.6,G0.y+Y[2]-.2,2.6),V(2,16,4)],[1,2.7,4.2,5.3,7.6],t));lip.visible=t<7.6;
  [1,2].forEach(i=>{const u=seg(t,cuts[i],cuts[i]+2.6);T3[i].position.copy(fly(home(i),V(26,10-i*3,-3),u,-1));T3[i].visible=u<1});
  gl.position.copy(fly(G0,V(-1,27,4),seg(t,5.8,8.6)));gl.visible=t<8.6;
  const f=T3[0],p=along([home(0),V(12,17,2),V(15,4.5,0),V(15,3.4,0),V(15,-4,0),IN],[3,5,7,9.8,11.6,13.4],t);f.position.copy(p);f.rotation.z=up*ease(seg(t,3.4,6.6));f.visible=true;
  const hd=p.clone().add(V(0,-1.15,0)),bt=13.8,cy=1.15,k=clamp(Math.floor((t-bt)/cy),0,6),v=(t-bt)/cy-k,n=t<bt?16:16-2*(k+(v>.45?1:0));f.lay(n);
  co.visible=(t>6.9&&t<11.2)||t>12.3;co.position.copy(t<8.6?fly(V(8,1,3),V(15,3.3,0),seg(t,6.9,8.5)):t<10?hd:t<11.2?fly(hd,V(7,2,3),seg(t,10,11.2)):t<13.2?fly(V(8,-14,3),hd,seg(t,12.3,13.2)):hd);
  ca.visible=t>9.6&&t<13.4;ca.position.copy(t<10.4?fly(V(20,-2,3),hd,seg(t,9.6,10.4)):t<12.5?hd:fly(hd,V(20,-3.6,2),seg(t,12.5,13.4)));
  a.visible=t>6.9&&t<9.8;a.n(t<8.2?3:1);a.position.copy(t<8.4?fly(V(24,8,3),V(18.4,4.6,1),seg(t,6.9,8)):fly(V(18.4,4.6,1),V(25,3,3),seg(t,8.5,9.8)));a.rotation.z=Math.PI;
  ac.forEach((q,i)=>{const t0=bt+cy*Math.min(i,6)+cy*.45+(i===7?.35:0),u=seg(t,t0,t0+1.9);q.visible=u>0&&u<1;q.position.copy(fly(V(14,-19,.6),V(HUB.x+1+(i%3)*.8,HUB.y-1-(i%2)*1.2,0),u,1.5))});if(t>bt+cy*6+cy*.45+.3)f.visible=co.visible=false;
  const run=t>bt&&t<bt+7*cy;tn.visible=tf.visible=run;const u1=fly(V(17.6,-17,1),V(20,-30,1),seg(v,.35,1)),u2=fly(V(17.4,-14.6,1),V(23,-29,1),seg(v,.2,.95));tn.position.copy(u1);tf.position.copy(u2);tn.load(true);tf.load(true)},
 cnt(t){if(t<13.6)return'';const k=clamp(Math.floor((t-13.8)/1.15+.55),0,7);return`Углеродов в хвосте: <b>${k>=7?0:16-2*k}</b> · ацетил-КоА: <b>${k>=7?8:k}</b> · такси: <b>${2*k}</b>`},
 labels:[L('жир: глицерин и три хвоста',CC.fa,fx(14,25.6),[.8,2.8]),L(['липаза-ножницы','липаза'],CC.ok,at(lip,2.3),[1.8,6.6]),L(['хвост','жирная кислота, 16 углеродов'],CC.fa,()=>{const f=T3[0];return t2(f)},[5,9.4]),L('КоА',CC.coa,at(co,-1.9),[7.2,9.8]),L(['АТФ — плата','АТФ → АМФ'],CC.ph,at(a,1.2),[7,9.6]),L('карнитин — пропуск',CC.car,at(ca,-1.9),[9.8,13]),L('CPT1',CC.mut,fx(10.6,-2),[9.8,12],3),L('ацетил-КоА',CC.gl,fx(6.4,-11.9),[14.8,23]),L(['такси с водородами','ФАДН₂ и НАДН'],CC.nad,fx(19.4,-20.2),[14.2,22])]}});
function t2(f){const p=new TH.Vector3();f.getWorldPosition(p);const a=f.rotation.z;return V(p.x+Math.cos(a)*5+Math.sin(a)*1.2,p.y+Math.sin(a)*5+Math.cos(a)*1.2,p.z)}

mk('krov',g=>{const a=add(g,glucoseM()),ins=add(g,cluster(M.enz,7,.7,['#8a5cd6','#a07ae0'],33)),more=[0,1,2].map(()=>add(g,glucoseM()));
 return{tail:.2,cam:[[1.8,-8,42.5,24,17,.2,.12],[5,-8,38,19,15,.1,.15],[9.4,-8,31,17,13,0,.1]],pose(t){
  a.position.copy(along([V(-27,45,2.5),V(-11,44.5,2),V(-8,40,0),V(-8,30,0),V(-8,27,0)],[0,3.8,5.2,8.6,10.4],t));a.rotation.set(.2*(1-seg(t,8,10)),lerp(t*.8,Math.PI*2,ease(seg(t,7.6,10.2))),t*.5*(1-seg(t,8,10)));
  more.forEach((m,i)=>{pos(m,V(-30+((t*4+i*17)%62),44+i*1.7-1.4,1-i));m.rotation.set(i,t*.6,t*.4+i)});
  ins.position.copy(fly(V(4,43,2),V(-4.9,37.2,1.2),seg(t,3,5.4)));W.glut.scale.set(1+.22*seg(t,4.6,5.4),1,1+.22*seg(t,4.6,5.4))},
 labels:[L('глюкоза',CC.fa,at(a,1.7),[.8,10.6]),L('инсулин',CC.car,at(ins,1.2),[4.2,8]),L(['ворота','GLUT4','GLUT4'],CC.mut,fx(-8,32.6),[5,8.4])]}});

mk('glyk',g=>{const b=add(g,glucoseM()),p=add(g,ball(M.p,.45)),e=add(g,cluster(M.enz,16,1.3,['#8fb7a8','#7aa696','#a9cabd'],35)),h=V(-17.6,22.6,1.6);
 return{tail:.2,cam:[[0,-20,22,24,18,-.4,.25],[4.2,-20,21.6,17,13,.15,.12],[8,-15,23,17,14,.05,.1],[12.4,-9.5,25.5,15,12,.1,.08]],pose(t){
  e.visible=t>2.6&&t<8.4;e.position.copy(t<5?fly(V(-10,31,3),h.clone().add(V(1.6,1.2,.6)),seg(t,2.6,4.6)):fly(h.clone().add(V(1.6,1.2,.6)),V(-9,33,2),seg(t,6.2,8.4)));
  b.visible=t>4.8;p.visible=t>3.6;b.position.copy(t<6.4?h:fly(h,V(-8,27,0),seg(t,6.4,11.8),2));b.rotation.set(0,lerp(1.2,0,ease(seg(t,6.4,11.4))),0);p.position.copy(t<5?fly(V(-10,17,3),h.clone().add(V(-1.7,-.6,.4)),seg(t,3.6,5)):b.position.clone().add(V(-1.9,.1,0)))},
 labels:[L('гликоген',CC.fa,fx(-22,26.2),[.6,8]),L(['ножницы','фосфорилаза','фосфорилаза'],CC.ok,at(e,1.7),[3,6.6]),L('фосфат',CC.p,at(p,-1),[3.7,5.4]),L(['глюкоза с фосфатом','глюкоза с фосфатом','глюкозо-1-фосфат'],CC.fa,at(b,1.7),[6.8,13])]}});

mk('lacin',g=>{const q=[0,1,2].map(()=>add(g,ball(M.c,.52))),h=[0,1].map(()=>add(g,ball(M.h,.32))),x=add(g,taxi('nad')),la=[0,1].map(()=>{const k=new TH.Group();[0,1,2].forEach(j=>{const b=ball(M.c,.52);b.position.set((j-1)*.95,(j%2)*.34,0);k.add(b)});return add(g,k)}),E=V(-15,20,0);
 return{tail:0,cam:[[1.2,-20,42,24,18,.2,.12],[4.6,-23,35,19,15,.05,.12],[8,-16,21,17,13,-.05,.08],[11.8,-10,14,17,13,0,.08]],pose(t){
  const p=along([V(-38,45,2),V(-25,44,2),V(-24,39,0),V(-24,30,0),E,E,V(-4.68,7,0)],[0,2.8,4,6,8,10.4,13],t);q.forEach((b,j)=>b.position.set(p.x+(j-1)*.95,p.y+(j%2)*.34,p.z));
  la.forEach((k,i)=>pos(k,V(-30+((t*3.4+i*22)%62),46+i*1.2,-1)));const hm=E.clone().add(V(0,2.1,.5));
  x.visible=t>6.8&&t<12.6;x.load(t>9.4);x.position.copy(t<9.8?fly(V(-6,25,3),hm,seg(t,6.8,8.6)):fly(hm,V(-2,24,3),seg(t,9.8,12.4)));
  h.forEach((b,i)=>{b.visible=t<9.4;const e=p.clone().add(V(i?.5:-.5,-.75,.3));b.position.copy(t<8.7?e:fly(e,hm.clone().add(V(i?.36:-.36,.6,0)),seg(t,8.7,9.4)))})},
 labels:[L('лактат',CC.la,()=>q[1].position.clone().add(V(0,1.4,0)),[.8,9.3]),L(['дверь','MCT1','MCT1'],CC.mut,fx(-20,33),[3,6]),L(['пустое такси','НАД⁺'],CC.nad,at(x,1.5),[7,9.2]),L(['такси с водородами','НАДН'],CC.nad,at(x,1.5),[9.6,12.4]),L('снова пируват',CC.gl,()=>q[1].position.clone().add(V(0,1.4,0)),[10,13])]}});

/* четыре углерода → два ацетил-КоА в матриксе; общая часть кетонов и аминокислот */
const half=(g,m,t0,from,tx=1)=>{const B=[0,1,2,3].map(()=>add(g,ball(m,.52))),k=[0,1].map(()=>add(g,coaM())),x=add(g,taxi('nad')),E=V(-3,-12,1.5);return{B,k,x,E,pose(t,p0){
  const p=t<t0?p0:along([from,V(-3,2,.5),V(-3,-5,1),E],[t0,t0+1.6,t0+2.8,t0+4],t),s=seg(t,t0+7.4,t0+8.4),z=seg(t,t0+8.8,t0+10.8);
  B.forEach((b,j)=>{const i=j>>1,sg=i?1:-1,o=V((j-1.5)*.95+sg*2.1*ease(s),(j%2)*.34,0),a=E.clone().add(V(sg*2.6,0,0));b.position.copy(p).add(o);if(z>0)b.position.copy(fly(E.clone().add(o),V(HUB.x-1.2+(j%2)*.9,HUB.y+(i?-2.2:0)+(j%2)*.3,0),z))});
  x.visible=t>t0+3.4&&t<t0+7.6;x.load(t>t0+5);x.position.copy(t<t0+5.4?fly(V(7,-20,3),E.clone().add(V(0,2.1,.5)),seg(t,t0+3.4,t0+4.6)):fly(E.clone().add(V(0,2.1,.5)),V(-13,-23,3),seg(t,t0+5.4,t0+7.6)));
  k.forEach((c,i)=>{const sg=i?1:-1;c.visible=t>t0+5.8;const hold=E.clone().add(V(sg*2.1+(i?2.6:-.2+2.2),0,.2)),en=V(HUB.x+1.3,HUB.y+(i?-2.2:0),0);c.position.copy(z>0?fly(hold,en,z):fly(V(sg*11,-4,3),hold,seg(t,t0+5.8,t0+8)))})}}};
mk('ketony',g=>{const A=half(g,M.ket,6.6,V(-23.5,27,0)),mo=[0,1].map(i=>{const k=new TH.Group();[0,1,2,3].forEach(j=>{const b=ball(M.ket,.5);b.position.set((j-1.5)*.95,(j%2)*.34,0);k.add(b)});return add(g,k)});
 return{open:[7,9],tail:0,cam:[[1.2,-20,42,24,18,.2,.12],[5,-22,35,20,16,.05,.12],[8.6,-6,0,26,20,0,.1],[11,-3,-10.5,17,14,.05,.08],[15,-2,-11,18,14,-.05,.08],[18,-3,-14,20,16,0,.08]],pose(t){mo.forEach((k,i)=>pos(k,V(-30+((t*3.4+i*22)%62),46+i*1.2,-1)));A.pose(t,along([V(-38,45,2),V(-25,44,2),V(-24,39,0),V(-24,31,0),V(-23.5,27,0)],[0,3,4.2,5.6,6.6],t))},
 labels:[L('кетон: 4 углерода',CC.ok,()=>A.B[1].position.clone().add(V(.5,1.5,0)),[.8,10.4]),L(['дверь','MCT1','MCT1'],CC.mut,fx(-19.6,33),[3.2,6]),L(['такси с водородами','НАДН'],CC.nad,at(A.x,1.5),[11.6,14]),L('КоА',CC.coa,at(A.k[1],1.4),[12.6,14.8]),L('два ацетил-КоА',CC.gl,()=>A.B[1].position.clone().add(V(2,1.6,0)),[15.2,18])]}});
mk('amino',g=>{const S0=V(4,18,1),A=half(g,M.c,9,S0),n=add(g,ball(M.n,.6)),py=[0,1,2].map(()=>add(g,ball(M.c,.52))),P0=V(-9,18,1);
 return{open:[9.4,11.4],tail:0,cam:[[0,-2,20,24,18,.2,.12],[5,-2.5,19,21,16,-.05,.1],[9,-2,17,22,17,0,.1],[11.4,-3,-2,24,19,0,.1],[13.6,-3,-10.5,17,14,.05,.08],[17.4,-2,-11,18,14,-.05,.08],[20.4,-3,-14,20,16,0,.08]],pose(t){A.pose(t,t<2?fly(V(16,27,1),S0,seg(t,0,2)):S0);const nh=A.B[0].position.clone().add(V(-.95,.5,0)),q=fly(P0,V(-14,44,2),seg(t,7.4,11)),e=q.clone().add(V(1.95,.4,0));py.forEach((b,j)=>{b.position.set(q.x+(j-1)*.95,q.y+(j%2)*.34,q.z);b.visible=t<11});n.visible=t<11;n.position.copy(t<4.4?nh:fly(nh,e,seg(t,4.4,6.4),1.4))},
 labels:[L('аминокислота',CC.fa,()=>A.B[1].position.clone().add(V(.5,1.6,0)),[1,4.4]),L('азот',CC.ok,at(n,1.2),[2.4,6.2]),L('пируват',CC.gl,()=>py[1].position.clone().add(V(0,-1.4,0)),[3,6.4]),L(['аланин — в печень','аланин → печень'],CC.ok,()=>py[1].position.clone().add(V(0,1.6,0)),[6.8,10.4]),L(['остаток — в топку','кетокислота'],CC.fa,()=>A.B[1].position.clone().add(V(.5,1.5,0)),[7,12.4]),L(['такси с водородами','НАДН'],CC.nad,at(A.x,1.5),[14,16.4]),L('два ацетил-КоА',CC.gl,()=>A.B[1].position.clone().add(V(2,1.6,0)),[17.6,20.4])]}});

mk('acetil',g=>{const B=[0,1,2].map(()=>add(g,ball(M.c,.52))),pdh=add(g,cluster(M.enz,34,2.5,['#e9b86a','#dca550','#f2cb8c'],95)),co=add(g,co2M()),x=add(g,taxi('nad')),k=add(g,coaM()),f=[0,1].map(()=>add(g,acetylM())),kt=add(g,new TH.Group()),am=add(g,new TH.Group()),hub=[0,1,2].map(()=>add(g,acetylM()));
 [0,1,2,3].forEach(j=>{const b=ball(M.ket,.5);b.position.set((j-1.5)*.9,(j%2)*.34,0);kt.add(b)});[0,1,2].forEach(j=>{const b=ball(M.c,.5);b.position.set((j-1)*.9,(j%2)*.34,0);am.add(b)});{const b=ball(M.n,.5);b.position.set(-.9,.95,0);am.add(b)}
 const b0=V(-4.68,7,0),E=V(-4,-10,2.6);
 return{open:[.2,2.4],tail:0,cam:[[1.2,-4.5,4,15,13,0,.1],[4.4,-3,-9,16,13,.1,.08],[9.8,-1,-10.5,16,13,0,.08],[12,2,-9.5,24,19,-.08,.1],[16,0,-12.5,23,18,0,.1]],pose(t){
  pos(pdh,V(-4,-10.2,-1));const p=along([b0,V(-4.6,-1,0),V(-4.4,-6,1),E],[.8,2.2,3.4,4.4],t),q=t<9.3?p:fly(E,HUB,seg(t,9.3,10.6));B.forEach((b,j)=>{b.position.set(q.x+(j-1)*.95,q.y+(j%2)*.34,q.z)});
  co.visible=t>4.8&&t<8;const u=seg(t,4.8,7.8);B[0].visible=t<=4.8;co.position.copy(fly(V(E.x-1,E.y,E.z),V(-15,-3,4),u));
  x.visible=t>4&&t<8.6;x.load(t>5.8);x.position.copy(t<6.2?fly(V(5,-20,3),V(E.x,E.y+2.1,E.z+.4),seg(t,4,5.4)):fly(V(E.x,E.y+2.1,E.z+.4),V(-12,-22,3),seg(t,6.2,8.6)));
  k.visible=t>7;k.position.copy(t<8.6?fly(V(7,-16,3),V(E.x+2.4,E.y,E.z),seg(t,7,8.6)):q.clone().add(V(2.4,0,0)));
  f.forEach((a,i)=>{const s=seg(t,10.2+i*.8,12+i*.8);a.visible=s>0;a.position.copy(fly(V(16,-17,1),V(HUB.x+4.6-i*1,HUB.y-2.2-i*1.9,0),s,1))});
  const d=st.depth>1;kt.visible=d&&t>11.4&&t<14;kt.position.copy(fly(V(13,1,2),V(5,-8.4,0),seg(t,11.4,14)));am.visible=d&&t>12.4&&t<15;am.position.copy(fly(V(-15,1,2),V(-3.4,-8,1.5),seg(t,12.4,15)));hub.forEach((a,i)=>{a.visible=d&&t>14&&i<1;a.position.set(HUB.x-1.5,HUB.y-3.9,0)})},
 labels:[L('пируват',CC.gl,()=>B[1].position.clone().add(V(0,1.3,0)),[.6,4.4]),L('ПДГ-комплекс',CC.mut,fx(-4,-13.6),[4.4,9],3),L(['CO₂ — выдыхаем','CO₂'],CC.co2,at(co,1.1),[5,7.6]),L(['такси с водородами','НАДН'],CC.nad,at(x,1.5),[6,8.2]),L('КоА',CC.coa,at(k,1.3),[7.2,9]),L('ацетил-КоА',CC.gl,()=>B[1].position.clone().add(V(1,1.5,0)),[9.2,16]),L('а это из жира',CC.fa,at(f[0],1.3),[11,16]),L('кетоны',CC.nad,at(kt,1.4),[11.6,13.9],2),L('аминокислота',CC.coa,at(am,1.8),[12.6,14.9],2)]}});

mk('krebs',g=>{const ring=new TH.Mesh(new TH.TorusGeometry(KR,.13,10,120),M.grey);ring.position.copy(K);W.g.add(ring);const cg=new TH.ConeGeometry(.32,.8,12);for(let k=0;k<8;k++){const a=Math.PI/2-(k+.5)*Math.PI/4,c=new TH.Mesh(cg,M.grey);c.position.set(K.x+KR*Math.cos(a),K.y+KR*Math.sin(a),0);c.rotation.z=a+Math.PI;W.g.add(c)}
 const at0=k=>{const a=Math.PI/2-k*Math.PI/4;return V(K.x+KR*Math.cos(a),K.y+KR*Math.sin(a),0)},CB=[...Array(6)].map(()=>add(g,ball(M.c2,.52))),ac=add(g,acetylM()),kA=add(g,coaM()),kB=add(g,coaM()),co=[0,1].map(()=>{const q=co2M();q.c.material=M.c2;return add(g,q)}),nx=[0,1,2].map(()=>add(g,taxi('nad'))),fd=add(g,taxi('fad')),a=add(g,atpM(.85)),wt=add(g,new TH.Group());{const o=ball(M.o,.5),h1=ball(M.h,.3),h2=ball(M.h,.28);h1.position.set(-.48,.36,0);h2.position.set(.48,.36,0);wt.add(o,h1,h2)}
 const N=['оксалоацетат','цитрат','изоцитрат','α-кетоглутарат','сукцинил-КоА','сукцинат','фумарат','малат'],T0=2,D0=2.4;let cur=0,mol=V();const dn=V(-10,-34.5,1.5);
 const away=(p,t,to)=>fly(p,to,t,1.5),out=p=>{const d=p.clone().sub(K).setZ(0).normalize();return V(p.x+d.x*7,p.y+d.y*6,3)};
 return{tail:1,cam:[[1.8,K.x,K.y,20,17.5,.05,.05],[23,K.x,K.y,20.5,18,-.05,.05]],pose(t){[ac,kA,kB,...co,...nx,fd,a,wt].forEach(o=>o.visible=false);const k=clamp(Math.floor((t-T0)/D0),0,7),u=clamp((t-T0)/D0-k),mv=seg(u,.62,1);cur=mv>.5?(k+1)%8:k;const s=at0(k),an=Math.PI/2-(k+ease(mv))*Math.PI/4,p=mv>0?V(K.x+KR*Math.cos(an),K.y+KR*Math.sin(an),0):s.clone();let ty='oooo';
  if(k===0){if(u<.4){ac.visible=true;ac.position.copy(fly(HUB,V(s.x+3,s.y,.4),seg(t,.4,T0+.4*D0),1))}else{ty='ooooaa';kA.visible=u<.95;kA.position.copy(fly(V(s.x+4,s.y,.4),V(8,-9,4),seg(u,.42,.95)))}}
  if(k===1)ty='ooooaa';
  if(k===2){ty=u<.12?'ooooaa':'oooaa';co[0].visible=u>.12&&u<.72;co[0].position.copy(away(V(s.x-2.5,s.y,.3),seg(u,.12,.72),V(s.x+5,s.y+6,4)))}
  if(k===3){ty=u<.12?'oooaa':'ooaa';co[1].visible=u>.12&&u<.72;co[1].position.copy(away(V(s.x-2,s.y,.3),seg(u,.12,.72),V(s.x+8,s.y+1,4)));kB.visible=u>.3;const q=p.clone().add(V(2.9,0,.2));kB.position.copy(fly(V(8,-32,3),q,seg(u,.3,.6)))}
  if(k>=4)ty='ooaa';if(k===4){kB.visible=u<.55;kB.position.copy(fly(V(s.x+2.9,s.y,.2),V(8,-30,4),seg(u,.05,.55)));a.visible=u>.25;a.position.copy(fly(V(s.x,s.y-1.7,1),V(-3,-35.4,3),seg(u,.4,1)))}
  [[2,.25,0],[3,.3,1],[7,.1,2]].forEach(([q,b,i])=>{if(k===q){const x=nx[i];x.visible=u>b;x.load(u>b+.22);const h=V(s.x,s.y+(q===7?1.9:-1.9),.6);x.position.copy(u<b+.3?fly(V(K.x,K.y,2),h,seg(u,b,b+.2)):fly(h,dn,seg(u,b+.3,1)))}});
  if(k===5){fd.visible=true;fd.load(u>.3);const h=V(s.x,s.y-1.9,.6);fd.position.copy(u<.4?fly(V(K.x,K.y,2),h,seg(u,.02,.25)):fly(h,V(-13,-35,1.5),seg(u,.4,1)))}
  if(k===6){wt.visible=u<.5;wt.position.copy(fly(V(s.x-7,s.y+3,3),V(s.x,s.y,.8),seg(u,.02,.5)))}
  const n=ty.length;CB.forEach((b,i)=>{b.visible=i<n;if(i<n){b.material=ty[i]==='a'?M.c:M.c2;b.position.set(p.x+(i-(n-1)/2)*.98,p.y+(i%2)*.4,.4)}});mol=p},
 cnt(t){const q=(t-T0)/D0,c=(...x)=>x.filter(z=>q>z).length;return st.depth<2?`CO₂: <b>${c(2.4,3.4)}</b> · такси: <b>${c(2.6,3.6,5.5,7.4)}</b> · АТФ: <b>${c(4.5)}</b>`:`CO₂ <b>${c(2.4,3.4)}</b> · НАДН <b>${c(2.6,3.6,7.4)}</b> · ФАДН₂ <b>${c(5.5)}</b> · АТФ <b>${c(4.5)}</b>`},
 labels:[...N.map((n,k)=>({t:n,c:CC.mut,mu:1,on:()=>cur===k,d:2,w:[0,23],p:()=>{const q=at0(k),d=q.clone().sub(K).normalize();return V(K.x+d.x*(KR-3)*(Math.abs(d.x)>.9?.75:1),K.y+d.y*(KR-2.1)-.2,0)}})),
  L(['ацетил: 2 углерода','ацетил-КоА'],CC.fa,at(ac,1.5),[.4,2.9]),L(['носитель: 4 углерода','оксалоацетат: 4 углерода'],CC.mut,()=>V(K.x-2,K.y+KR+1.7,0),[.8,2.9]),L('стало 6 углеродов',CC.fa,()=>V(mol.x,mol.y+1.7,0),[3.2,5.4]),L('CO₂ — выдыхаем',CC.co2,at(co[0],1.1),[7.1,8.5]),L('такси НАДН',CC.nad,at(nx[0],1.4),[7.9,9.2]),L('CO₂',CC.co2,at(co[1],1.1),[9.5,10.9]),L('такси НАДН',CC.nad,at(nx[1],1.4),[10.3,11.6]),L('АТФ',CC.ph,at(a,1.2),[12.2,14]),L('такси ФАДН₂',CC.fad,at(fd,1.4),[14.6,16.4]),L('вода',CC.coa,at(wt,1.1),[16.5,17.6]),L('такси НАДН',CC.nad,at(nx[2],1.4),[19.2,21.2]),L('носитель снова свободен',CC.mut,()=>V(K.x-1,K.y+KR+1.7,0),[21.4,23])]}});

mk('cep',g=>{const x=add(g,taxi('nad')),f=add(g,taxi('fad')),e=[0,1].map(()=>add(g,ball(M.e,.36))),o=add(g,ball(M.o,.62)),h=[0,1].map(()=>add(g,ball(M.h,.36))),pm=[...Array(10)].map(()=>add(g,ball(M.hp,.36)));
 const EP=[V(-19,-33.4,2.2),V(-17.6,-36.4,2.4),V(-11.6,-37,2),V(-6,-36.6,2.4),V(-5.6,-38.8,2.2),V(3.8,-39,2.2),V(5,-36.4,2.4)],ET=[5,6.6,8,9.3,10.2,12,13.4];
 const pump=[[-17,6],[-18,6.4],[-16.4,6.8],[-18.6,7.2],[-6.8,9],[-5.4,9.4],[-6.4,9.8],[-5,10.2],[4.4,13.4],[5.6,13.9]];
 return{tail:1.2,cam:[[1.8,-16,-34.5,14,12,.12,.12],[6.6,-15.5,-36,13,11,0,.1],[9.6,-7,-36.5,13.5,11,-.05,.1],[13,3.5,-36.5,13.5,11,0,.1],[17.6,4,-37,14,11,.08,.1],[20,2,-39,24,16,0,.1],[24,5,-38.5,22,15,.05,.1]],pose(t){
  x.visible=t<8.4;x.load(t<5);const h0=V(-19,-31,2);x.position.copy(t<5.4?fly(V(-11,-27,2),h0,seg(t,.2,3.4)):fly(h0,V(-16,-20,2),seg(t,5.4,8.4)));
  f.visible=t<9;f.load(t<5.6);const h1=V(-13.2,-33.2,1.6);f.position.copy(t<6?fly(V(-6,-28,2),h1,seg(t,.8,4)):fly(h1,V(-9,-22,2),seg(t,6,9)));
  e.forEach((b,i)=>{b.visible=t>5&&t<14.4;b.position.copy(along(EP,ET,t-i*.28))});W.q.visible=true;const qx=along([V(-14.6,-36.9,1.7),V(-14.6,-36.9,1.7),V(-8.6,-36.9,1.7)],[0,7,8.4],t);W.q.position.copy(qx);W.cc.position.copy(along([V(-4.2,-39.6,1.4),V(-4.2,-39.6,1.4),V(3.4,-39.6,1.4)],[0,10.2,12],t));
  pm.forEach((b,i)=>{const[X,t0]=pump[i];b.visible=t>t0-.6&&t<t0+2;b.position.copy(fly(V(X,-32.6,2.2),V(X+(i%2?.8:-.8),-41,1.2),seg(t,t0,t0+1.6)))});
  o.visible=t>12.4;const ho=V(8.2,-34.6,2.2);o.position.copy(t<16.2?fly(V(14,-28,3),ho,seg(t,12.4,14.2)):fly(ho,V(13,-29,3),seg(t,16.2,19)));h.forEach((b,i)=>{b.visible=t>14.2;const w=o.position.clone().add(V(i?.62:-.62,.46,0));b.position.copy(t<15.6?fly(V(4+i*2,-30,2.6),w,seg(t,14.2,15.6)):w)});if(t>19)o.visible=h[0].visible=h[1].visible=false},
 cnt(t){if(t<5.6)return'';return`${st.depth<2?'Перекачано протонов за одно такси':'H⁺ перекачано на один НАДН'}: <b>${pump.filter(([,z])=>t>z+1).length}</b>`},
 labels:[L(['такси с водородами','НАДН'],CC.nad,at(x,1.5),[.8,5]),L(['пустое такси — назад','НАД⁺ — назад'],CC.nad,at(x,1.5),[5.6,8]),L(['','ФАДН₂','ФАДН₂'],CC.fad,at(f,1.5),[2,5.6],2),L('электроны',CC.fad,at(e[0],1.2),[5.4,13]),L(['протоны — в щель','H⁺ — в щель'],CC.hp,fx(-14,-42),[6.6,8.6]),L(['протоны — в щель','H⁺'],CC.hp,fx(-6,-42),[9.8,11.8]),L('кислород',CC.gl,at(o,1.2),[12.8,15.4]),L('вода',CC.coa,at(o,1.7),[15.7,18.4]),L('протоны ждут, как вода за плотиной',CC.hp,fx(2,-42.6),[18.7,24]),...[['I',-19.6,-31.4],['II',-13.2,-33.6],['III',-6,-32.6],['IV',4.6,-32.8]].map(([n,a,b])=>L(n,CC.car,fx(a,b+.9,1),[5.6,24],2)),L('Q',CC.ok,()=>W.q.position.clone().add(V(0,-1,0)),[6.4,9.6],3),L('цитохром c',CC.gl,()=>W.cc.position.clone().add(V(0,-1.1,0)),[9.8,13],3)]}});

mk('sintaza',g=>{const n=8,hs=[...Array(10)].map(()=>add(g,ball(M.hp,.38))),A=[...Array(n)].map(()=>add(g,atpM(.85))),ad=add(g,atpM(.85)),X=15;const tk=i=>5.2+i*1.33;
 return{tail:1,cam:[[1.8,X,-35,14,14,.15,.08],[10,X,-34,13.5,14.5,-.1,.08],[14.4,X+2,-37,16,14,0,.08],[17,15,-43,19,14,0,.08],[20,6,-50.5,21,13,0,.1]],pose(t){
  hs.forEach((b,i)=>{const v=((t*.75+i/hs.length)%1);b.visible=t>.4;const a=i*2.4;b.position.copy(along([V(X-2.6+Math.cos(a)*1.5,-42.4,2.4),V(X-1.3,-38.9,2),V(X-1.4,-35.2,2),V(X-4.6-(i%3),-31,2.6)],[0,.35,.65,1],v))});
  A.forEach((a,i)=>{const t0=tk(i),u=seg(t,t0,t0+2.6);a.n(3);const end=i<5?V(X-9+(i%3)*2.4,-27+(i%2)*2.4,1):V(20.6+(i-5)*.5,-33.4,1.6);a.visible=t>t0&&(i<5?u<1:true);let p=fly(V(X+(i%2?2.4:-2.4),-30.6,2.6),end,u,.6);if(i>=5&&t>14.4+(i-5)*.8)p=along([end,V(21.5,-36,1.6),V(21.5,-40,1.6),V(17,-46,1.5),V(3+(i-5)*3.4,-51,1)],[0,.8,1.8,3.2,5],t-14.4-(i-5)*.8);a.position.copy(p)});
  ad.n(2);ad.visible=t>14.6;ad.position.copy(along([V(26,-48,1.6),V(22.4,-41,2.6),V(22.2,-34,2.6),V(19,-29,2.6)],[14.6,16.6,18,20],t))},
 cnt(t){return`Сделано АТФ: <b>${A.filter((_,i)=>t>tk(i)).length}</b>`},
 labels:[L('протоны рвутся обратно',CC.hp,fx(X-3,-43.4,2),[1,5]),L(['вал крутится','кольцо и вал вращаются'],CC.gl,fx(X+4.2,-34),[1.8,6]),L('АТФ',CC.ph,at(A[0],1.3),[5.3,7.4]),L('АТФ',CC.ph,at(A[2],1.3),[8,10]),L(['турбина: АТФ-синтаза','АТФ-синтаза'],CC.car,fx(X-3,-26.6),[1.4,5]),L(['выход','обменник ANT','ANT'],CC.mut,fx(24.4,-35.4),[14.4,17.4]),L('АДФ входит',CC.ph,at(ad,-1.6),[15.6,18],2),L('АТФ едет к мотору',CC.ph,at(A[5],1.4),[16.4,20])]}});

mk('mostik',g=>{const O=V(0,-62,0),B=W.br,w=k=>()=>B.anc(k).add(O);
 return{tail:0,cam:[[0,0,-63,22,15,-.1,.06],[17,0,-63,20,15,-.05,.06]],pose(t){let s;if(t<5.4)s=lessonState(3,seg(t,.8,5));else if(t<8.6)s=lessonState(4,seg(t,5.4,8.2));else if(t<11.6){s=lessonState(1,seg(t,8.6,11.2));s.slide+=1}else{s=lessonState(2,seg(t,11.6,15.4));s.slide+=1}s.site=0;B.set(s)},
 labels:[L('актин',CC.gl,()=>V(-7,-55.6,0),[.4,17]),L(['миозин','толстая нить: миозин'],CC.coa,()=>V(7,-69.2,0),[.4,17]),L('АТФ садится',CC.ph,()=>B.obj&&B.nb0().add(O),[1.2,3.4]),L('отцепилась',CC.ok,()=>w('myo')().add(V(-3.6,-.6,0)),[3.8,5.4]),L('взвелась',CC.ph,()=>w('myo')().add(V(-3.8,-.4,0)),[6.6,8.6]),L('мостик',CC.ok,()=>w('bridge')().add(V(-3.4,.4,0)),[9.8,11.6]),L('рывок →',CC.gl,()=>w('slide')().add(V(0,2,0)),[11.9,15]),L('кальций',CC.coa,()=>B.ca[1].visible?B.ca[1].position.clone().add(O).add(V(0,1,0)):null,[8.8,11.6],2),L('фосфат уходит',CC.p,()=>B.nb3().add(O),[10.3,11.1],3)]}});

mk('sarkomer',g=>{const sr=new TH.Group();const tb=new TH.Mesh(new TH.CylinderGeometry(1.25,1.25,26,20),new TH.MeshStandardMaterial({color:'#5fb0e0',transparent:true,opacity:.4,depthWrite:false}));tb.rotation.z=Math.PI/2;sr.add(tb);sr.position.set(0,-53.4,1);g.add(sr);const pu=add(g,cluster(M.enz,14,1.1,['#2b7bb8','#3f93d0'],97));pu.position.set(0,-54.6,2);const ca=[...Array(9)].map(()=>add(g,ball(M.ca,.34))),a=[0,1,2,3,4].map(()=>add(g,atpM(.85))),d=[0,1,2,3,4].map(()=>add(g,atpM(.85)));
 return{cam:[[0,0,-62,37,20,-.35,.2],[7,0,-61,36,20,-.15,.15],[9,0,-57.4,24,15,0,.12],[12.4,0,-57,24,15,.05,.12],[15.4,0,-59,34,26,.15,.1],[22,0,-59,34,26,-.2,.1]],pose(t){sr.visible=pu.visible=t>6&&t<14.5;
  ca.forEach((b,i)=>{b.visible=t>7&&t<14;const v=clamp((t-7.4-i*.45)/1.9);b.position.copy(along([V(-10+i*2.5,-58,4),V(0,-56,3),V(0,-53.6,2),V(-9+i*2.2,-53.4,1.4)],[0,.55,.72,1],v))});
  a.forEach((m,i)=>{const v=((t*.22+i/5)%1);m.visible=t>13;m.scale.setScalar(1.7);m.position.copy(along([V(12,-44,4),V(12,-50,4),V(-12+i*6,-56,5)],[0,.5,1],v));m.n(3)});d.forEach((m,i)=>{const v=((t*.22+i/5+.1)%1);m.visible=t>13;m.scale.setScalar(1.7);m.position.copy(along([V(-12+i*5,-56,5),V(-13,-50,4),V(-12,-44,4)],[0,.5,1],v));m.n(2)})},
 labels:[L(['край саркомера','Z-диск'],CC.mut,()=>V(-W.full.zf,-56,2),[1,6.6]),L('нити скользят',CC.gl,fx(0,-56,2),[2,6.6]),L('кальций откачивают',CC.coa,fx(0,-51),[7.4,12.6]),L('SERCA',CC.mut,fx(3.4,-55,3),[8,12.6],3),L('АТФ из митохондрии',CC.ph,fx(9,-47,4),[14.6,22]),L('АДФ на зарядку',CC.ph,fx(-9,-47,4),[14.6,22])]}});
}

/* ---------- time → world ---------- */
let CK=[];
function camKeys(){CK=[];SC.forEach((s,i)=>S3[s.id].cam.forEach(k=>CK.push([START[i]+k[0],i,...k.slice(1)])))}
function camAt(T){const c=sceneAt(T),K=CK.filter(k=>S3[SC[k[1]].id].cut===S3[SC[c].id].cut&&(!S3[SC[c].id].cut||k[1]===c));if(T<=K[0][0])return K[0].slice(2);for(let i=0;i<K.length-1;i++)if(T<K[i+1][0]){const u=ease(seg(T,K[i][0],K[i+1][0]));return K[i].slice(2).map((v,j)=>lerp(v,K[i+1][j+2],u))}return K[K.length-1].slice(2)}
let orb={y:0,p:0,z:1};
function pose(T,now){
 const ci=sceneAt(T);
 SCENES.forEach(s=>{if(S3[s.id])S3[s.id].g.visible=false});
 SC.forEach((s,i)=>{const o=S3[s.id],lt=T-START[i],on=lt>=0&&lt<s.dur+(o.tail??1.4)||i===ci;o.g.visible=on;if(on)o.pose(clamp(lt,0,s.dur))});
 RBC.forEach((b,i)=>{b.position.set(-38+((now*3.2+i*8.5)%76),45+Math.sin(i*2.1)*2.6,-2+Math.cos(i*1.7)*1.8)});
 const id=SC[ci].id,cs=S3[id],clt=T-START[ci],vw=id==='mostik'?'br':id==='sarkomer'||id==='karta'?'full':cs.view?cs.view(clt):null,inS=id==='mostik'||id==='sarkomer'||/^[mn]\d/.test(cs.cut||'');{let u=0;SC.forEach((s,i)=>{const o=S3[s.id].open;if(o)u=Math.max(u,seg(T-START[i],o[0],o[1]))});if(['krebs','cep','sintaza'].includes(SC[0].id))u=1;W.org.set(ease(u))}W.g.children.forEach(c=>{if(c.userData.st===undefined)c.userData.st=!Object.values(S3).some(s=>s.g===c)&&!W.fix.includes(c)?1:0;if(c.userData.st)c.visible=id!=='mito'&&!inS&&(cs.cut!=='k'||c===W.vessel||RBC.includes(c))});if(W.liver){W.liver.visible=cs.cut==='l';W.liver.er.visible=id==='glcpech'}W.drop.visible=!inS&&!cs.cut&&id!=='mito'&&!['belok','kislorod'].includes(id);W.gly.scale.setScalar(cs.grow?cs.grow(clt):1);W.drop.position.x=id==='zhirakt'?26*ease(seg(T-START[ci],0,3.4)):id==='beta'?26:0;W.adi.visible=['zhirkl','zhirkr'].includes(id);W.gly.visible=!inS&&cs.cut!=='k'&&!['mito','lacin','ketony','belok'].includes(id);W.br.g.visible=vw==='br';W.full.g.visible=vw==='full';W.org.g.visible=id!=='mito'&&!inS&&cs.cut!=='k';{const dk=cs.dim?.(clt)||null;W.full.tk=dk&&dk.includes('titin')?2.1:1;for(const k in W.full.M){const m=W.full.M[k],lo=dk&&!dk.includes(k);if(m.transparent!==!!lo){m.transparent=!!lo;m.needsUpdate=true}m.opacity=lo?.1:1;m.depthWrite=!lo}}
 if(W.full.g.visible){const lt=T-START[ci],mo=id==='sarkomer';const c=mo?(lt<7?ease(seg(lt%7,.8,5.6)):lt<13?1-ease(seg(lt,8,12)):.5-.5*Math.cos((lt-13)*1.3)):.5-.5*Math.cos(now*.8);if(cs.full){const q=cs.full(clt);W.full.upd(q[0],q[1],now)}else if(mo||id==='karta')W.full.upd(3.24-.84*c,mo&&(lt<7||lt>13)?0:-1,now)}
 // turbine and proton pool
 const syn=T-beg('sintaza');W.rot.rotation.y=-(syn>0?syn*Math.PI/2:0);
 const tc=T-beg('cep'),fill=T>=beg('sintaza')?30:clamp(6+Math.max(0,tc-6)*1.7,6,34);PROT.forEach((b,i)=>{b.visible=i<fill&&W.org.g.visible;const h=b.userData.h,r=b.userData.r;b.position.set(h.x+Math.sin(now*.9+r)*.35,h.y+Math.cos(now*1.1+r)*.25,h.z)});
 if(id!=='cep'){W.q.position.set(-10,-36.9,1.7);W.cc.position.set(-.4,-39.6,1.4)}
 if(id!=='toplivo'&&id!=='krov'&&id!=='glykz')W.glut.scale.set(1,1,1);
 // veil on two hard cuts
 const v=[beg('lacin'),beg('sarkomer'),...SC.flatMap((s,i)=>[...(i&&S3[s.id].cut!==S3[SC[i-1].id].cut?[START[i]]:[]),...(S3[s.id].cuts||[]).map(c=>START[i]+c)])].reduce((m,x)=>Math.max(m,T>=x?1-(T-x)/.5:0),0);$('veil').style.opacity=clamp(v*1.3);
}
function frame(T){const el=$('stage'),w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const sz=R.getSize(new TH.Vector2());if(sz.x!==w||sz.y!==h)R.setSize(w,h,false);
 const[x,y,vw,vh,yaw,pit]=camAt(T);cam.aspect=w/h;const tf=Math.tan(16*Math.PI/180),d=Math.max(vw/2/(tf*cam.aspect),vh/2/tf)*orb.z*1.12,a=yaw+orb.y,b=clamp(pit+orb.p,-1.2,1.2);cam.position.set(x+d*Math.sin(a)*Math.cos(b),y+d*Math.sin(b),d*Math.cos(a)*Math.cos(b));cam.lookAt(x,y,0);cam.updateProjectionMatrix();{const dk=matchMedia('(prefers-color-scheme: dark)').matches&&document.documentElement.dataset.theme!=='light'||document.documentElement.dataset.theme==='dark',u=W.org.g.visible?clamp((-2-y)/7)*clamp((46+y)/6)*clamp((60-d)/20):0;scene.fog.color.set(window.STAGE||'#eef2f7').lerp(FC.set(dk?'#3b2a1f':'#fbeedd'),u);scene.fog.near=d+lerp(7,8,u);scene.fog.far=d+lerp(75,24,u);if(SC[sceneAt(T)].id==='mito'&&T>9){scene.fog.color.set(dk?'#3b2a1f':'#ffe9d0');scene.fog.near=d+.5;scene.fog.far=d+17}}cam.updateMatrixWorld();R.render(scene,cam)}

/* ---------- labels ---------- */
let lkey='';
function labels(T){const i=sceneAt(T),s=SC[i],lt=T-START[i],key=s.id+'-'+st.depth;
 if(key!==lkey){lkey=key;$('lb').innerHTML='';LABELS=S3[s.id].labels.filter(l=>(l.d||1)<=st.depth).map(l=>{const e=document.createElement('div');e.className='lb'+(l.mu?' mu':'');e.style.setProperty('--c',l.c);e.textContent=Array.isArray(l.t)?(l.t[st.depth-1]??l.t[l.t.length-1]):l.t;$('lb').append(e);return Object.assign({},l,{e,w0:e.offsetWidth,h0:e.offsetHeight})})}
 const el=$('stage'),w=el.clientWidth,h=el.clientHeight,put=[];
 LABELS.forEach(l=>{const vis=!l.w||(lt>=l.w[0]&&lt<=l.w[1]),p=vis&&l.p();if(!p){l.e.style.opacity=0;return}const q=p.clone().project(cam);let x=(q.x+1)/2*w,y=(1-q.y)/2*h;if(q.z>1||x<-20||x>w+20||y<-10||y>h+10){l.e.style.opacity=0;return}
  const W2=l.w0/2+4,H2=l.h0/2;x=clamp(x,W2,Math.max(W2,w-W2));y=clamp(y,H2+4,h-H2-(cntOn?36:4));for(let n=0;n<5;n++){const c=put.find(r=>Math.abs(r[0]-x)<r[2]+W2-2&&Math.abs(r[1]-y)<r[3]+H2+2);if(!c)break;y=c[1]-c[3]-H2-3;if(y<H2+2)y=c[1]+c[3]+H2+3+n*4}put.push([x,y,W2,H2]);
  l.e.style.opacity=1;l.e.style.transform=`translate(${x-l.w0/2}px,${y-H2}px)`;if(l.on)l.e.classList.toggle('on',!!l.on())})}

let cntOn=false,now=0;const FC=new TH.Color();
function init(){R=new TH.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));$('s3').append(R.domElement);
 scene=new TH.Scene();cam=new TH.PerspectiveCamera(32,1,.5,900);scene.add(new TH.HemisphereLight(0xffffff,0x8f9ab0,.55));const a=new TH.DirectionalLight(0xffffff,.62);a.position.set(6,12,12);scene.add(a);const b=new TH.DirectionalLight(0xcfd8ff,.3);b.position.set(-10,-5,-8);scene.add(b);scene.add(new TH.AmbientLight(0xffffff,.08));
 SG=new TH.SphereGeometry(1,22,16);CG=new TH.CylinderGeometry(1,1,1,10,1);BG=new TH.BoxGeometry(1,1,1);TGe=new TH.TorusGeometry(1,.08,8,40);
 {const es=new TH.Scene(),dm=new TH.Mesh(new TH.SphereGeometry(40,24,16),new TH.ShaderMaterial({side:TH.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float u=p.y*.5+.5;vec3 c=mix(vec3(.10,.12,.17),vec3(.62,.68,.78),u);c+=vec3(2.6)*smoothstep(.86,.95,dot(p,normalize(vec3(.45,.75,.5))));c+=vec3(.7,.8,1.)*smoothstep(.9,.97,dot(p,normalize(vec3(-.8,.25,.45))));gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}'}));es.add(dm);const pm=new TH.PMREMGenerator(R);scene.environment=pm.fromScene(es,.03).texture;pm.dispose()}
 scene.fog=new TH.Fog('#eef2f7',100,300);mats();buildWorld();W.fix=[W.full.g,W.br.g];W.br.nb0=()=>W.br.obj.nb0.position.clone().add(V(0,1.2,0));W.br.nb3=()=>W.br.obj.nb3.position.clone().add(V(0,1,0))}
window.Film={open(id,p){SC=p.sc.map(x=>SCENES.find(s=>s.id===x));let a=0;START=SC.map(s=>{const b=a;a+=s.dur;return b});TOTAL=a;if(!R)init();buildScenes();fatScenes({mk,L,fx,at,CC,M,W,HUB,atpM,taxi,coaM,acetylM,fly,along,ogTop:(x,R)=>{const a=Math.max(x-OG.HL,0);return OG.cy-.5*Math.sin(x*.13+1)+Math.sqrt(R*R-a*a)}});{const XX={mk,L,fx,at,CC,M,W,HUB,atpM,taxi,coaM,acetylM,glucoseM,co2M,fly,along,RBC,bilayer,tails};brainScenes(XX);nerveScenes(XX);originScenes(XX);sarcScenes(XX)}mitoScene(mk,L,fx,CC,atpM,M);camKeys();lkey='';orb={y:0,p:0,z:1};
 const beat=(s,lt)=>{let j=0;s.beats.forEach((b,i)=>{if(lt>=b[0])j=i});return s.beats[j][1]};
 return{id,kind:'3d',title:p.n,c:p.c,steps:SC.flatMap((s,i)=>s.beats.map((b,j)=>({i,j,n:s.beats.length,a:START[i]+b[0],b:START[i]+(j<s.beats.length-1?s.beats[j+1][0]:s.dur)}))),total:TOTAL,items:SC.map((s,i)=>({...s,start:START[i],c:p.c,i})),cap:(it,lt,d)=>beat(SC[it.i],lt)[d-1],texts:(j,d)=>SC[j].beats.map(b=>b[1][d-1]).join(' '),cnt:T=>{const i=sceneAt(T),h=S3[SC[i].id].cnt?.(T-START[i])||'';cntOn=!!h;return h},reset(){orb={y:0,p:0,z:1}},
  orbit(dx,dy,z){orb.y=clamp(orb.y+dx*.007,-1.2,1.2);orb.p=clamp(orb.p+dy*.005,-.9,.9);orb.z=clamp(orb.z*z,.3,4)},
  draw(T,n,d,play){st.depth=d;now=n;if(play===1){orb.y*=.985;orb.p*=.985;orb.z=1+(orb.z-1)*.985}pose(T,n);frame(T);labels(T)}}}};
}
