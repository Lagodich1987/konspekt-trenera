/* Общие 3D-помощники, саркомер и мостик (из «Мышцы в 3D») */
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?2*t*t:1-((-2*t+2)**2)/2,seg=(t,a,b)=>clamp((t-a)/(b-a));
const COL={z:'#7f8da3',tm:'#d4a20a',actin:'#e04a3a',tn:'#1fae6b',myo:'#2f6fe0',titin:'#8a5cd6',ca:'#13a6c9',atp:'#c98c00',
 tg:'#8b95a5',lipase:'#1f9e7a',fa:'#e06d00',coa:'#2160d6',carn:'#7344cf',mito:'#c0841a',acetyl:'#d9342b',taxi:'#0b8a7e'};
const TH=window.THREE;
const D=TH?new TH.Object3D():null,UP=TH?new TH.Vector3(0,1,0):null,VA=TH?new TH.Vector3():null,VB=TH?new TH.Vector3():null;
const V=(x,y,z)=>new TH.Vector3(x,y,z),C=h=>new TH.Color(h);
let SG,CG,BG,TGe;let rs=1;const rnd=()=>(rs=(rs*16807)%2147483647)/2147483647;
function mat(hex,o={}){const m=new TH.MeshStandardMaterial(Object.assign({color:hex,roughness:.42,metalness:.04,envMapIntensity:.6},o));m.userData.base=new TH.Color(hex);m.userData.emi=o.emissiveIntensity||0;return m}
function IM(geo,m,n){const im=new TH.InstancedMesh(geo,m,n);im.frustumCulled=false;im.userData.i=0;return im}
function fin(im){im.count=im.userData.i;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;return im}
function setS(im,i,x,y,z,r,c,sx,sy,sz){D.position.set(x,y,z);D.quaternion.identity();D.scale.set(r*(sx||1),r*(sy||1),r*(sz||1));D.updateMatrix();im.setMatrixAt(i,D.matrix);if(c)im.setColorAt(i,c)}
function putS(im,x,y,z,r,c,sx,sy,sz){const i=im.userData.i++;setS(im,i,x,y,z,r,c,sx,sy,sz);return i}
function setC(im,i,a,b,r,c){VB.subVectors(b,a);const L=VB.length()||1e-4;D.position.copy(a).addScaledVector(VB,.5);D.quaternion.setFromUnitVectors(UP,VB.multiplyScalar(1/L));D.scale.set(r,L,r);D.updateMatrix();im.setMatrixAt(i,D.matrix);if(c)im.setColorAt(i,c)}
function putC(im,a,b,r,c){const i=im.userData.i++;setC(im,i,a,b,r,c);return i}
const ball=(m,r)=>{const b=new TH.Mesh(SG,m);b.scale.setScalar(r);return b};
function cluster(m,n,R,cols,seed){rs=seed||3;const im=IM(SG,m,n);const cc=cols.map(C);for(let k=0;k<n;k++){const u=rnd()*2*Math.PI,v=Math.acos(2*rnd()-1),r=(rnd()*.6+.4)*R;putS(im,r*Math.sin(v)*Math.cos(u),r*Math.cos(v)*.85,r*Math.sin(v)*Math.sin(u),R*(.34+rnd()*.2),cc[k%cc.length])}return fin(im)}
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches};

/* ---- full sarcomere ---- */
function buildFull(){
 const g=new TH.Group(),M={z:mat('#9aa6ba'),actin:mat(COL.actin),tm:mat(COL.tm,{emissive:'#6a5000',emissiveIntensity:.2}),tn:mat(COL.tn),myo:mat('#ffffff'),rod:mat(COL.myo),m:mat('#9aa6bd'),titin:mat(COL.titin)};
 const CAT={z:['z'],actin:['actin'],tm:['tm'],tn:['tn'],myo:['myo','rod','m'],titin:['titin']};
 const a=2.6,thick=[[0,0]];for(let k=0;k<6;k++){const t=k*Math.PI/3;thick.push([a*Math.cos(t),a*Math.sin(t)])}
 const thin=[];for(let k=0;k<6;k++){const t=Math.PI/6+k*Math.PI/3;for(const r of[a/Math.sqrt(3),2*a/Math.sqrt(3)])thin.push([r*Math.cos(t),r*Math.sin(t)])}
 const nodes=[];const s=1.15,Rz=4.7;for(const L of[0,1])for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){const y=(i+j*.5+L*.5)*s,z=(j*Math.sqrt(3)/2+L*Math.sqrt(3)/6)*s;if(Math.hypot(y,z)<Rz)nodes.push([L?.5:-.5,y,z])}
 const zG={};
 for(const sd of[-1,1]){const zg=new TH.Group();zG[sd]=zg;g.add(zg);const balls=IM(SG,M.z,nodes.length),rods=IM(CG,M.z,nodes.length*7);
  nodes.forEach(([x,y,z],i)=>{putS(balls,x,y,z,.13);nodes.forEach(([x2,y2,z2],j)=>{if(j<=i)return;const d=Math.hypot(x-x2,y-y2,z-z2);if((x===x2&&Math.abs(d-s)<.05)||(x!==x2&&d<s*.85))putC(rods,V(x,y,z),V(x2,y2,z2),.045)})});zg.add(fin(balls),fin(rods))}
 const fG={},ACOL=['#ffffff','#e4e4e4','#f4f4f4','#d6d6d6'].map(C),P=7.4,LT=12.7;
 const tmG=[0,1].map(q=>{const pts=[];for(let x=0;x<=LT;x+=.3){const an=x*2*Math.PI/P+q*Math.PI+Math.PI/2;pts.push(V(x,.33*Math.cos(an),.33*Math.sin(an)))}return new TH.TubeGeometry(new TH.CatmullRomCurve3(pts),110,.06,6,false)});
 for(const sd of[-1,1]){const f=new TH.Group();fG[sd]=f;g.add(f);f.scale.x=-sd;const rot=sd>0?.16:0,tl=thin.map(([y,z])=>[y*Math.cos(rot)-z*Math.sin(rot),y*Math.sin(rot)+z*Math.cos(rot)]);
  const ai=IM(SG,M.actin,tl.length*2*26*2),ti=IM(SG,M.tn,tl.length*2*7*3);
  tl.forEach(([y,z])=>{for(let q=0;q<2;q++){for(let i=0;i<26;i++){const x=.25+i*.48+q*.24;if(x>LT)break;const an=x*2*Math.PI/P+q*Math.PI;putS(ai,x,y+.21*Math.cos(an),z+.21*Math.sin(an),.19,ACOL[i%4]);putS(ai,x+.08,y+.34*Math.cos(an),z+.34*Math.sin(an),.11,ACOL[(i+2)%4])}
   for(let i=0;i<7;i++){const x=.9+i*1.85,an=x*2*Math.PI/P+q*Math.PI+Math.PI/2;for(let k=0;k<3;k++)putS(ti,x+k*.13,y+(.42+k*.04)*Math.cos(an),z+(.42+k*.04)*Math.sin(an),.1-k*.015)}
   const tm=new TH.Mesh(tmG[q],M.tm);tm.position.set(0,y,z);f.add(tm)}});f.add(fin(ai),fin(ti))}
 const rodG=new TH.CylinderGeometry(.3,.3,15.6,12);rodG.rotateZ(Math.PI/2);thick.forEach(([y,z])=>{const m=new TH.Mesh(rodG,M.rod);m.position.set(0,y,z);g.add(m)});
 const heads=[];thick.forEach(([y,z],ti)=>{for(const sd of[-1,1])for(let i=0;i<16;i++)heads.push({x:sd*(.95+i*.44),y,z,ph:i*2.09+ti*.7+(sd>0?.4:0),sd,r:((i*37+ti*11)%100)/100})});
 const lev=IM(CG,M.myo,heads.length),blob=IM(SG,M.myo,heads.length*2);heads.forEach(()=>{lev.userData.i++;blob.userData.i+=2});
 const blue=C('#3f7ef0'),blue2=C('#6a9cff'),cyan=C('#14b8a6');for(let i=0;i<heads.length;i++){lev.setColorAt(i,blue);blob.setColorAt(2*i,blue);blob.setColorAt(2*i+1,blue2)}g.add(fin(lev),fin(blob));
 const mm=IM(CG,M.m,12),mb=IM(SG,M.m,7);thick.forEach(([y,z])=>putS(mb,0,y,z,.4));for(let k=1;k<7;k++){putC(mm,V(0,0,0),V(0,thick[k][0],thick[k][1]),.07);const n=k%6+1;putC(mm,V(0,thick[k][0],thick[k][1]),V(0,thick[n][0],thick[n][1]),.07)}g.add(fin(mm),fin(mb));
 const tit=[];for(const sd of[-1,1])thick.forEach(([y,z],k)=>{const an=k*1.3+(sd>0?.8:0);tit.push({sd,y,z,oy:.48*Math.cos(an),oz:.48*Math.sin(an)})});
 const TB=40,tb=IM(SG,M.titin,tit.length*TB);tb.userData.i=tit.length*TB;g.add(fin(tb));
 const o={g,M,CAT,zf:16.2};
 o.upd=(SL,mode,Tm)=>{const zf=SL*5;o.zf=zf;for(const sd of[-1,1]){zG[sd].position.x=sd*zf;fG[sd].position.x=sd*(zf-.5)}
  tit.forEach((t,j)=>{const x0=t.sd*(zf-.5),x1=t.sd*7.8,sg=Math.abs(x1-x0),A=.38*clamp(1-sg/13,.08,1);for(let i=0;i<TB;i++){let x,yy=t.y+t.oy,zz=t.z+t.oz;if(i<28){const u=i/27;x=x0+(x1-x0)*u;const w=Math.sin(u*Math.PI*10)*A;yy+=t.oy*w*2;zz+=t.oz*w*2}else{const u=(i-28)/11;x=lerp(x1,t.sd*.4,u)}setS(tb,j*TB+i,x,yy,zz,(i%5===0?.11:.075)*(o.tk||1))}});tb.instanceMatrix.needsUpdate=true;
  const att=[.38,.55,.68][mode]??0,rate=[1.5,1.1,1.3][mode]??0;
  heads.forEach((h,i)=>{const tip=zf-.5-12.7,reach=Math.abs(h.x)>=tip;let on=false,al=.6;
   if(mode>=0&&reach){const u=((Tm*rate+h.r)%1);if(u<att){on=true;const v=u/att;al=mode===0?lerp(.6,-.35,v):mode===1?.12+.05*Math.sin(Tm*30+i):lerp(.1,.95,v)}}
   if(mode<0)al=.6+.05*Math.sin(Tm*1.5+h.ph);
   const ny=Math.cos(h.ph),nz=Math.sin(h.ph),ca=Math.cos(al),sa=Math.sin(al),dx=h.sd*sa,dy=ny*ca,dz=nz*ca;const p0=VA.set(h.x,h.y+ny*.28,h.z+nz*.28),len=on?.62:.45;const p1=V(p0.x+dx*len,p0.y+dy*len,p0.z+dz*len);
   setC(lev,i,p0,p1,.055,on?cyan:blue);setS(blob,2*i,p1.x+dx*.16,p1.y+dy*.16,p1.z+dz*.16,.2,on?cyan:blue,1.15,.9,.9);setS(blob,2*i+1,p1.x+dx*.18,p1.y+dy*.18,p1.z+dz*.18+.1,.14,on?cyan:blue2)});
  lev.instanceMatrix.needsUpdate=blob.instanceMatrix.needsUpdate=true;lev.instanceColor.needsUpdate=blob.instanceColor.needsUpdate=true};
 o.anc=k=>{const zf=o.zf;return({z:V(-zf,3.0,2.0),tm:V(-zf+6,2.7,1.55),actin:V(zf-4,2.35,1.75),tn:V(-zf+3.7,-2.0,1.6),myo:V(3,-1.3,2.55),titin:V((zf-.5+7.8)/2,-1.76,2.13)})[k]};
 o.upd(3.24,-1,0);return o}

/* ---- cross-bridge ---- */
function buildBridge(){
 const g=new TH.Group(),M={actin:mat('#ffffff'),tm:mat(COL.tm,{emissive:'#6a5000',emissiveIntensity:.2}),tn:mat('#ffffff'),myo:mat('#ffffff'),ca:mat('#33c4e6',{emissive:'#1a8fb0',emissiveIntensity:.6}),site:new TH.MeshBasicMaterial({color:'#14b8a6',transparent:true,opacity:0})};
 const CAT={actin:['actin'],tm:['tm'],tn:['tn'],myo:['myo'],ca:['ca']};rs=11;
 const thin=new TH.Group();thin.position.y=3.6;g.add(thin);const AC=['#f06a55','#e8553f','#ff8a6e','#d94a36','#f47c62'].map(C),ai=IM(SG,M.actin,64*6),HP=14,RA=1.05;
 for(let q=0;q<2;q++)for(let i=0;i<30;i++){const x=-17+i*1.15+q*.575,an=x*2*Math.PI/HP+q*Math.PI,cy=RA*Math.cos(an),cz=RA*Math.sin(an);putS(ai,x,cy,cz,.62,AC[(i*3+q)%5]);for(let k=0;k<5;k++)putS(ai,x+(rnd()-.5)*.7,cy+(rnd()-.5)*.7+Math.cos(an)*.2,cz+(rnd()-.5)*.7+Math.sin(an)*.2,.3+rnd()*.15,AC[(i+k)%5])}
 thin.add(fin(ai));const ph0=Math.PI+2*Math.PI*.6/HP,tmg=new TH.Group();thin.add(tmg);
 [0,1].forEach(q=>{const pts=[];for(let x=-17;x<=17;x+=.25){const an=x*2*Math.PI/HP+ph0+q*Math.PI;pts.push(V(x,1.5*Math.cos(an),1.5*Math.sin(an)))}tmg.add(new TH.Mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(pts),300,.27,10,false),M.tm))});
 const TNC=['#1fae6b','#159a5c','#3cc987','#0f8a50'].map(C),tn=IM(SG,M.tn,36),tnPos=[];
 [[-4.2,1],[3.9,0],[-12,0],[11.5,1]].forEach(([x,q])=>{const an=x*2*Math.PI/HP+ph0+q*Math.PI,cy=1.6*Math.cos(an),cz=1.6*Math.sin(an);tnPos.push(V(x,cy,cz));for(let k=0;k<9;k++)putS(tn,x+(k%3-1)*.45,cy+(rnd()-.5)*.5,cz+(rnd()-.5)*.5+.1,k?.3:.42,TNC[k%4])});tmg.add(fin(tn));
 const site=new TH.Mesh(TGe,M.site);site.scale.setScalar(.75);site.rotation.x=Math.PI/2;site.position.set(-.6,-1.2,0);thin.add(site);
 const tk=new TH.Group();tk.position.y=-5.6;g.add(tk);['#3b6fe0','#4f86f7','#2c5bc4','#5d94ff'].forEach((c,k)=>{const pts=[];for(let x=-19;x<=19;x+=.5){const an=x*.35+k*Math.PI/2;pts.push(V(x,.5*Math.cos(an),.5*Math.sin(an)))}const mm=mat(c);M['rod'+k]=mm;CAT.myo.push('rod'+k);tk.add(new TH.Mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(pts),160,.42,10,false),mm))});
 const HC=['#3f7fe8','#5a9bff','#2f63c9','#7ab0ff','#4b8cf5'].map(C),head=new TH.Group();g.add(head);const hb=IM(SG,M.myo,28);rs=5;for(let k=0;k<28;k++){const u=rnd()*2*Math.PI,v=Math.acos(2*rnd()-1),r=rnd()*.65+.35;putS(hb,1.25*r*Math.sin(v)*Math.cos(u),1.05*r*Math.cos(v),1.0*r*Math.sin(v)*Math.sin(u),.42+rnd()*.25,HC[k%5])}head.add(fin(hb));head.scale.setScalar(1.18);
 const LCC=['#5ad2e8','#38b6cf','#8f86f0','#7a70e0','#a99cf5','#45c3dc'].map(C),lv=IM(SG,M.myo,14);lv.userData.i=14;for(let i=0;i<14;i++)lv.setColorAt(i,LCC[i%6]);g.add(fin(lv));
 const nb=['#f0b429','#ff9f43','#ff8a3d','#e0559a'].map((c,i)=>{const m=new TH.Mesh(SG,mat(c,{emissive:c,emissiveIntensity:.2}));m.scale.setScalar(i?.34:.44);g.add(m);return m});
 const ca=[0,1].map(()=>{const m=new TH.Mesh(SG,M.ca);m.scale.setScalar(.5);g.add(m);return m});
 const o={g,M,CAT,head,ca,tnPos,s:{},pocket:V(),obj:{ca1:ca[1],nb0:nb[0],nb3:nb[3]}};
 o.set=s=>{o.s=s;const sl=s.slide*2.4;thin.position.x=sl;tmg.rotation.x=-.62*s.tm;M.site.opacity=s.site||0;
  const hx=lerp(-.6,1.8,(s.th+1)/2),hy=lerp(-.55,1.05,s.att);head.position.set(hx,hy,.3);head.rotation.z=-s.th*.28;
  const P=V(.4,-4.9,.7),H0=V(hx-.2,hy-1.0,.3);for(let i=0;i<14;i++){const u=i/13;setS(lv,i,lerp(P.x,H0.x,u)-Math.sin(u*Math.PI)*1.1,lerp(P.y,H0.y,u),lerp(P.z,H0.z,u)+Math.sin(u*Math.PI)*.4,.3-.08*Math.abs(u-.5))}lv.instanceMatrix.needsUpdate=true;
  o.pocket.set(hx+.85,hy+.15,1.45);const pk=o.pocket,dir=V(.55,.06,.15);
  const place=(m,i,mode,t,ex)=>{const home=V(pk.x+dir.x*i+(i===3?ex:0),pk.y+dir.y*i,pk.z+dir.z*i);if(mode==='off'){m.visible=false;return}m.visible=true;if(mode==='head'){m.position.copy(home);return}const out=mode==='in'?V(-9,-8,5):(i===3?V(8,-7,6):V(9,7,5)),u=ease(t);if(mode==='in')m.position.lerpVectors(out,home,u);else m.position.lerpVectors(home,out,u);m.visible=!(mode==='out'&&t>=.99)};
  const gap=s.gap??0;place(nb[0],0,s.adp,s.adpT,0);place(nb[1],1,s.adp,s.adpT,0);place(nb[2],2,s.adp,s.adpT,0);place(nb[3],3,s.pi,s.piT,gap*.35);
  ca.forEach((m,i)=>{const tp=o.tnPos[i];const w=V(tp.x+sl,tp.y+3.6+.6,tp.z+.6);m.position.lerpVectors(V(w.x+(i?3:-3),9,3),w,ease(s.ca));m.visible=s.ca>0})};
 o.anc=k=>{const s=o.s,sl=(s.slide||0)*2.4,tnW=i=>{const p=o.tnPos[i].clone().applyAxisAngle(V(1,0,0),-.62*(s.tm||0));return V(p.x+sl,p.y+3.6,p.z)};
  return({tn:tnW(1),tnL:tnW(0),tm:V(-7+sl,5.0,.4),actin:V(-9.5+sl,4.6,.4),site:V(-.6+sl,2.4,.1),myo:V(head.position.x,head.position.y,head.position.z+.6),bridge:V(head.position.x,head.position.y+1.0,.6),slide:V(4+sl,4.7,.3),pocket:o.pocket.clone()})[k]};
 o.set(lessonState(0,0));return o}
function lessonState(step,t){
 const s={ca:1,tm:1,att:0,th:-1,slide:0,adp:'head',adpT:0,pi:'head',piT:0,gap:1,site:0};
 if(step===0){s.ca=clamp(t*1.6);s.tm=ease(seg(t,.45,.95));s.site=seg(t,.7,1)}
 if(step>=1)s.site=1;
 if(step===1){s.att=ease(clamp(t*1.5));s.pi=t>.62?'out':'head';s.piT=seg(t,.62,1)}
 if(step>=2)s.pi='off';
 if(step===2){s.att=1;s.th=-1+2*ease(seg(t,0,.8));s.slide=ease(seg(t,0,.8));s.adp=t>.78?'out':'head';s.adpT=seg(t,.78,1);s.site=1-clamp(t*3)}
 if(step>=3){s.slide=1;s.th=1;s.site=0}
 if(step===3){s.gap=0;s.adp='in';s.adpT=seg(t,0,.5);s.pi='in';s.piT=seg(t,0,.5);s.att=1-ease(seg(t,.5,.95))}
 if(step===4){s.adp='head';s.pi='head';s.gap=ease(seg(t,0,.3));s.th=1-2*ease(seg(t,.3,1))}
 return s}

