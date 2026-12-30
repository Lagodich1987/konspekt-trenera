/* Объёмная митохондрия: две мембраны, кристы с горлышками, разрез. Поверхности строятся из формулы объёма. */
const smin=(a,b,k)=>{const h=clamp(.5+.5*(b-a)/k);return lerp(b,a,h)-k*h*(1-h)},smax=(a,b,k)=>-smin(-a,-b,k);
const MI={Ri:6.9,Ro:7.85,HL:10.4,bend:x=>.011*x*x-1.1,TM:.19,cr:[]};
for(let i=0;i<13;i++)MI.cr.push({x:-14.4+i*2.4,s:i%2?1:-1,tip:[3.6,4.3,2.6,4.6,3.2,4.4,4.4,3.5,4.7,2.9,4.2,3.4,3.8][i],p:i*1.37});
const miW=(c,y,z)=>.42*Math.sin(.52*y+c.p)+.3*Math.sin(.55*z+c.p*2);
const miCap=(x,y,z,R)=>{const dx=Math.max(Math.abs(x)-MI.HL,0);return Math.sqrt(dx*dx+y*y+z*z)-R};
/* <0 — матрикс */
function miM(x,yw,z){const y=yw-MI.bend(x),dx=Math.max(Math.abs(x)-MI.HL,0),rho=Math.sqrt(dx*dx+y*y+z*z);let m=rho-MI.Ri;for(const c of MI.cr){if(Math.abs(x-c.x)>2.2)continue;const a=x-c.x-miW(c,y,z),t=-c.s*y-c.tip,h=.56+.24*Math.exp(-(t*t)/.5);const sl=smax(Math.abs(a)-h,Math.max(rho-(MI.Ri-1.3),t),.45);const nk=z=>Math.max(Math.hypot(a,z)-.3,MI.Ri-2.6-c.s*y);const cr=smin(sl,Math.min(nk(z),nk(z+3.6)),.2);m=smax(m,-cr,.28)}return m}
const miO=(x,yw,z)=>miCap(x,yw-MI.bend(x),z,MI.Ro);
/* поверхность нулевого уровня (surface nets) с мягкими тенями по объёму */
function net(f,x0,x1,y0,y1,z0,z1,s,ao,aS=1){const nx=Math.ceil((x1-x0)/s)+1,ny=Math.ceil((y1-y0)/s)+1,nz=Math.round((z1-z0)/s)+1,v=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)v[id(i,j,k)]=f(x0+i*s,y0+j*s,z0+k*s);
 const vi=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[],E=[[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const c=[];let m=0;for(let q=0;q<8;q++){const w=v[id(i+(q&1),j+(q>>1&1),k+(q>>2))];c.push(w);if(w<0)m|=1<<q}if(m===0||m===255)continue;let n=0,a=0,b=0,d=0;for(const[p,q]of E){const A=c[p],B=c[q];if(A<0===B<0)continue;const t=A/(A-B);a+=lerp(p&1,q&1,t);b+=lerp(p>>1&1,q>>1&1,t);d+=lerp(p>>2,q>>2,t);n++}vi[id(i,j,k)]=P.length/3;P.push(x0+(i+a/n)*s,y0+(j+b/n)*s,z0+(k+d/n)*s)}
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const A=v[id(i,j,k)]<0;const q=(B,a,b,c,d)=>{if(A===B)return;const w=[a,b,c,d];if(w.some(x=>x<0||x===undefined))return;A?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)};
  if(j&&k)q(v[id(i+1,j,k)]<0,vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)]);if(i&&k)q(v[id(i,j+1,k)]<0,vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)]);if(i&&j)q(v[id(i,j,k+1)]<0,vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)])}
 const g=new TH.BufferGeometry(),n=P.length/3,N=new Float32Array(P.length),Cc=new Float32Array(P.length),e=.12;for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];let a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(a,b,c)||1;a/=-l;b/=-l;c/=-l;if(!ao){a=-a;b=-b;c=-c}N[i*3]=a;N[i*3+1]=b;N[i*3+2]=c;let o=1;if(ao){const u=clamp(-f(x+a*.9*aS,y+b*.9*aS,z+c*.9*aS)/(.9*aS)),w=clamp(-f(x+a*2*aS,y+b*2*aS,z+c*2*aS)/(1.6*aS));o=(.6+.25*u+.2*w)*lerp(.72,1,clamp((z-z0)/(z1-z0)))}Cc[i*3]=Cc[i*3+1]=Cc[i*3+2]=o}
 g.setAttribute('position',new TH.Float32BufferAttribute(P,3));g.setAttribute('normal',new TH.BufferAttribute(N,3));g.setAttribute('color',new TH.BufferAttribute(Cc,3));g.setIndex(I);return g}
function buildMito(g){
 const std=(c,o={})=>new TH.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:.02,envMapIntensity:.45,side:TH.DoubleSide,vertexColors:true},o));
 const inn=new TH.Mesh(net(miM,-18.2,18.2,-9.4,11.2,-7.8,0,.26,true),std('#ffb876'));g.add(inn);
 g.add(new TH.Mesh(net(miO,-18.9,18.9,-9.8,11.8,-8.4,0,.42),std('#c9785c')));
 const fr=new TH.Mesh(net(miO,-18.9,18.9,-9.8,11.8,0,8.4,.42),std('#d98a6c',{transparent:true,roughness:.6}));g.add(fr);
 // белки-поры на наружной мембране
 const po=IM(new TH.IcosahedronGeometry(1,1),mat('#b9644a',{transparent:true}),420);rs=31;let made=0;while(made<420){const x=-17.5+rnd()*35,a=(rnd()-.5)*Math.PI,dx=Math.max(Math.abs(x)-MI.HL,0),r=Math.sqrt(Math.max(0,MI.Ro**2-dx*dx));made++;if(r<1)continue;putS(po,x,MI.bend(x)+r*Math.sin(a),r*Math.cos(a),.15+rnd()*.1)}fin(po);g.add(po);
 // срез: краска по формуле объёма
 const slice=(x0,x1,y0,y1,ppu,z)=>{const cw=Math.round((x1-x0)*ppu),ch=Math.round((y1-y0)*ppu),cv=document.createElement('canvas');cv.width=cw;cv.height=ch;const cx=cv.getContext('2d'),im=cx.createImageData(cw,ch),d=im.data,w=.7/ppu,CO=[150,72,50],CI=[222,116,38],CL=[160,210,246];
  const bl=(a,b,v)=>{const u=clamp(.5+v/(2*w));return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]};
  for(let j=0;j<ch;j++){const y=y1-(j+.5)/ppu;for(let i=0;i<cw;i++){const x=x0+(i+.5)/ppu,k=(j*cw+i)*4,o=miO(x,y,0);if(o>w)continue;const m=miM(x,y,0);if(m<-w)continue;const c=o>-.4?bl(CL,CO,o+.24):bl(CI,CL,m-MI.TM);d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=255*Math.min(clamp(.5-o/(2*w)),clamp(.5+m/(2*w)))}}
  cx.putImageData(im,0,0);const tx=new TH.CanvasTexture(cv);tx.anisotropy=4;const p=new TH.Mesh(new TH.PlaneGeometry(x1-x0,y1-y0),new TH.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.05,depthWrite:false}));p.position.set((x0+x1)/2,(y0+y1)/2,z);p.renderOrder=z*100;g.add(p);return p};
 slice(-18.6,18.6,-9.6,11.6,40,.01);const zoom=slice(-5.4,5.4,-9.2,7.4,96,.02);
 // найти поверхность кристы от точки по направлению
 const surf=(p,q)=>{for(let t=0;t<2.4;t+=.04){const x=p.x+q.x*t,y=p.y+q.y*t,z=p.z+q.z*t;if(miM(x,y,z)<0)return V(x,y,z)}return null};
 const n0=q=>q.clone().normalize();
 // АТФ-синтазы парами вдоль ребра
 const hd=IM(SG,mat('#1fa394'),420),sk=IM(CG,mat('#6b7585'),420),px=IM(SG,mat('#ffffff'),420),SY=[];rs=57;const PC=['#7a4fd6','#4f74dd','#c4508f'].map(C);
 MI.cr.forEach((c,ci)=>{for(let z=-.35;z>-6;z-=.72){const yc=-c.s*c.tip,x=c.x+miW(c,yc,z)+0,yb=yc+MI.bend(c.x)+c.s*.35;if(miM(x,yb,z)<.1)continue;for(const e of[-1,1]){const q=n0(V(e*.75,-c.s*.8,0)),s=surf(V(x,yb,z),q);if(!s)continue;const a=s.clone().addScaledVector(q,.42);if(sk.userData.i>=418)continue;setC(sk,sk.userData.i++,s,a,.05);putS(hd,a.x+q.x*.06,a.y+q.y*.06,a.z,.19);if(z>-.5)SY.push({c:ci,e,s,a,q})}}
  for(let k=0;k<26;k++){const y=-c.tip+1.2+rnd()*(c.tip+3.4),z=k<6?-.3:-.4-rnd()*5,yy=-c.s*-1*y*1,Y=c.s*y+0,x=c.x+miW(c,Y,z),yb=Y+MI.bend(c.x);if(miM(x,yb,z)<.25)continue;const e=k%2?1:-1,s=surf(V(x,yb,z),V(e,0,0));if(!s||px.userData.i>415)continue;const t=k%3;putS(px,s.x+e*.02,s.y,s.z,.2+.05*(t===0),PC[t],1,1.25,1)}});
 fin(hd);fin(sk);fin(px);if(px.instanceColor)px.instanceColor.needsUpdate=true;g.add(hd,sk,px);
 // рибосомы и кольца ДНК
 const rb=IM(SG,mat('#8d6f5a'),260);let t=0;while(rb.userData.i<230&&t++<4000){const x=-16+rnd()*32,y=-7+rnd()*16,z=-.6-rnd()*6;if(miM(x,y,z)<-.28)putS(rb,x,y,z,.1)}g.add(fin(rb));
 [[-10.9,-2.2,-2.4],[6.1,2.7,-2.6]].forEach(([x,y,z],k)=>{const p=[];for(let i=0;i<16;i++){const a=i/16*6.283;p.push(V(x+Math.cos(a)*(.62+.2*Math.sin(3*a+k)),y+Math.sin(a)*(1+.25*Math.cos(2*a)),z+.3*Math.sin(4*a)))}g.add(new TH.Mesh(new TH.TubeGeometry(new TH.CatmullRomCurve3(p,true),90,.07,6,true),mat('#3f6fe8')))});
 return{fr,po,SY,inn,zoom}}
function mitoScene(mk,L,fx,CC,atpM,M){mk('mito',g=>{const B=buildMito(g),c=MI.cr[6],bx=c.x,yb=MI.bend(bx),neckY=c.s*(MI.Ri-.55)+yb,tipY=-c.s*c.tip+yb,midY=c.s*1.2+yb;
 // точки внутри кармашка для протонов
 rs=91;const IN=[];while(IN.length<30){const y=-c.tip+.3+rnd()*(c.tip+4.6),Y=c.s*y,x=bx+miW(c,Y,0)+(rnd()-.5)*.9;if(miM(x,Y+yb,0)>.3)IN.push(V(x,Y+yb,.16))}
 const pr=IN.map(()=>{const b=new TH.Mesh(SG,M.hp);b.scale.setScalar(.115);g.add(b);return b}),sy=B.SY.filter(s=>s.c===6),out=[...Array(8)].map(()=>{const b=new TH.Mesh(SG,M.hp);b.scale.setScalar(.115);g.add(b);return b}),at=[0,1,2,3].map(()=>{const a=atpM(.24);g.add(a);return a});
 // крупные насосы и турбины у среза, чтобы читались
 const pumps=[-1,0,1,2].map((k,i)=>{const Y=c.s*(-1.6+k*1.9+(i%2)*.4),e=i%2?1:-1,x=bx+miW(c,Y,0)+e*.52,q=cluster(mat('#ffffff'),12,.34,[['#7a4fd6','#9370e6'],['#4f74dd','#6d8fee'],['#c4508f','#d873aa'],['#7a4fd6','#9370e6']][i],200+i);q.position.set(x,Y+yb,.05);g.add(q);return{p:V(x,Y+yb,.2),e}});
 const tur=sy.map(s=>{const q=new TH.Group(),h=cluster(mat('#ffffff'),9,.3,['#1f9e8a','#2bb39d','#3f7fe8'],300),v=new TH.Mesh(CG,mat('#e0a71c'));v.scale.set(.15,.42,.15);h.position.y=.72;const w=new TH.Mesh(CG,mat('#6b7585'));w.scale.set(.06,.5,.06);w.position.y=.42;q.add(h,v,w);q.position.copy(s.s).setZ(.1);q.quaternion.setFromUnitVectors(V(0,1,0),s.q);g.add(q);return{h,s}});
 const lp=(a,b,u)=>V(lerp(a.x,b.x,u),lerp(a.y,b.y,u),lerp(a.z,b.z,u));
 return{cut:'m',tail:0,cam:[[0,0,.6,41,30,-.5,.3],[4.6,0,.6,41,30,-.2,.22],[8.5,0,.6,39,24,.22,.2],[14,0,.4,38,24,-.16,.14],[18.6,0,.3,30,20,.1,.12],[22.5,bx,midY,8.6,13.5,.16,.08],[33,bx,midY-c.s*.2,8.4,13,-.12,.06],[36.5,bx,tipY+c.s*.6,6.6,7.6,-.1,.06],[41,bx,tipY+c.s*.7,6.8,8,.1,.06],[45,0,.5,37,23,.16,.16]],
 pose(t){const u=ease(seg(t,5,8.6));B.fr.visible=B.po.visible=u<1;B.fr.material.opacity=B.po.material.opacity=1-u;B.fr.position.z=B.po.position.z=u*7;B.fr.material.depthWrite=B.po.material.depthWrite=u<.05;
  const near=t>20;B.zoom.visible=t>19&&t<44.4;pr.forEach((b,i)=>{const P=pumps[i%4],t0=26.6+i*.24,v=clamp((t-t0)/1.1);b.visible=near&&t>t0&&t<44;const A=V(P.p.x+P.e*1.1,P.p.y,.3),h=V(IN[i].x+Math.sin(t*2+i)*.05,IN[i].y+Math.cos(t*1.7+i*2)*.06,.16);b.position.copy(v<.4?lp(A,P.p,v/.4):lp(P.p,h,(v-.4)/.6))});
  tur.forEach(q=>q.h.rotation.y=t>33.5?t*4:0);
  out.forEach((b,i)=>{const q=sy[i%sy.length],v=((t-33.8)*.6+i/8)%1;b.visible=t>33.8&&t<43.5&&v>0;const a=V(bx+miW(c,-c.s*c.tip,0),tipY+c.s*1,.2),z=V(q.s.x+q.q.x*.05+.18*q.e*0,q.s.y,.3),f=V(q.a.x+q.q.x*.9+q.e*.5,q.a.y+q.q.y*.2,.35);b.position.copy(v<.5?lp(a,z,v*2):lp(z,f,v*2-1))});
  at.forEach((a,i)=>{const q=sy[i%sy.length],v=((t-35)*.32+i/4)%1;a.visible=t>35&&t<43.5;a.position.copy(lp(V(q.a.x+q.q.x*.5,q.a.y+q.q.y*.5,.4),V(q.a.x+q.e*1.9,q.a.y+q.q.y*(1.6+(i>1)*.6),.5),v))})},
 labels:[L('наружная мембрана',CC.gl,fx(-7,MI.Ro+MI.bend(-7)+.2,1),[1,5]),L('внутренняя мембрана',CC.fa,fx(5,MI.Ro+MI.bend(5)-.4),[8.6,11.4]),L(['щель между мембранами','межмембранное пространство'],CC.coa,fx(-6,MI.Ro+MI.bend(-6)-.5),[12,18]),L(['внутренний зал','матрикс'],CC.fa,fx(4.7,-1.4,0),[12,18]),
  L(['кармашек','криста','криста'],CC.fa,()=>V(bx+2.3,midY-c.s*2.4,0),[21.6,26]),L('горлышко',CC.coa,()=>V(bx+2,neckY-c.s*.6,0),[21.6,33]),L(['насос','комплексы I, III, IV'],CC.car,()=>pumps[3].p.clone().add(V(1.7,0,0)),[26.4,33]),L(['протоны копятся','H⁺ копятся'],CC.hp,()=>V(bx-2.2,midY-c.s*.6,0),[28.5,33]),L(['внутренний зал','матрикс'],CC.mut,()=>V(bx-2.4,tipY-c.s*1.8,0),[21.6,33]),
  L(['турбины','АТФ-синтазы'],CC.ke||'var(--ke)',()=>V(bx,tipY-c.s*1.75,0),[34.2,41]),L('АТФ',CC.ph,()=>at[0].visible?at[0].position.clone().add(V(0,.45,0)):null,[36,41])]}})}
