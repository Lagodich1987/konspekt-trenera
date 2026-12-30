/* Настоящая митохондрия в клетке: срез, две мембраны, кристы с горлышками. Молекулы едут перед срезом. */
const OG={z:-5,cy:-23.5,HL:9.5,Ro:22.6,Ri:20.6,fl:-36.55,TM:.5,cr:[
 {x:-15.8,s:1,tip:-22,p:0},{x:-20.4,s:1,tip:-27.5,p:1.4},{x:-24.8,s:1,tip:-25,p:2.2},{x:19.6,s:1,tip:-27,p:.7},{x:24.2,s:1,tip:-24.5,p:3},
 {x:-11.2,s:1,tip:-25,p:.4,zb:-12.5},{x:-6.6,s:-1,tip:-13,p:1.9,zb:-13.5},{x:-1.8,s:1,tip:-27,p:2.6,zb:-13},{x:3,s:-1,tip:-14,p:.9,zb:-13.8},{x:7.8,s:1,tip:-25,p:3.3,zb:-13},{x:12.6,s:-1,tip:-13,p:1.1,zb:-13.4}]};
const ogW=(c,y,z)=>.75*Math.sin(.21*y+c.p)+.5*Math.sin(.28*z+c.p*2);
const ogD=(x,y,z)=>{const a=Math.max(Math.abs(x)-OG.HL,0),b=y-OG.cy+.5*Math.sin(x*.13+1),c=(z-OG.z)*1.15;return Math.sqrt(a*a+b*b+c*c)};
const ogO=(x,y,z)=>ogD(x,y,z)-OG.Ro;
function ogM(x,y,z){const r=ogD(x,y,z);let m=smax(r-OG.Ri,OG.fl-y,1.2);for(const c of OG.cr){if(Math.abs(x-c.x)>4)continue;const a=x-c.x-ogW(c,y,z),t=c.s>0?c.tip-y:y-c.tip,h=1.08+.4*Math.exp(-(t*t)/3);let e=Math.max(r-(OG.Ri-2.4),t);if(c.s<0)e=Math.max(e,OG.fl+2.4-y);if(c.zb)e=Math.max(e,z-c.zb);const sl=smax(Math.abs(a)-h,e,.9),z0=c.zb?c.zb-1.6:OG.z;const nk=q=>Math.max(Math.hypot(a,z-q)-.72,c.s>0?OG.cy+6-y:y-(OG.fl+6));m=smax(m,-smin(sl,Math.min(nk(z0),nk(z0-7)),.5),.5)}return m}
function buildOrg(g){
 const std=(c,o={})=>new TH.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:.02,envMapIntensity:.45,side:TH.DoubleSide,vertexColors:true},o)),grp=new TH.Group();g.add(grp);
 const inn=new TH.Mesh(net(ogM,-32,32,-46,-2,-24.2,OG.z,.6,true,2.4),std('#ffb876'));grp.add(inn);
 grp.add(new TH.Mesh(net(ogO,-34,34,-48,1,-26,OG.z,1.1),std('#c9785c')));
 const fr=new TH.Mesh(net(ogO,-34,34,-48,1,OG.z,16.1,1.1),std('#d98a6c',{transparent:true,roughness:.5}));grp.add(fr);
 const N=900,po=IM(new TH.IcosahedronGeometry(1,1),mat('#b9644a',{transparent:true}),N);rs=31;for(let i=0;i<N;i++){const x=-31+rnd()*62,a=(rnd()-.5)*Math.PI,dx=Math.max(Math.abs(x)-OG.HL,0),r=Math.sqrt(Math.max(0,OG.Ro**2-dx*dx));if(r<2)continue;putS(po,x,OG.cy-.5*Math.sin(x*.13+1)+r*Math.sin(a),OG.z+r*Math.cos(a)/1.15,.3+rnd()*.25)}fin(po);grp.add(po);
 // срез
 const x0=-33,x1=33,y0=-47.5,y1=.5,ppu=26,cw=(x1-x0)*ppu,ch=(y1-y0)*ppu,cv=document.createElement('canvas');cv.width=cw;cv.height=ch;const cx=cv.getContext('2d'),im=cx.createImageData(cw,ch),d=im.data,w=.8/ppu,CO=[150,72,50],CI=[222,116,38],CL=[170,214,247];
 const bl=(a,b,v)=>{const u=clamp(.5+v/(2*w));return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]};
 for(let j=0;j<ch;j++){const y=y1-(j+.5)/ppu;for(let i=0;i<cw;i++){const x=x0+(i+.5)/ppu,o=ogO(x,y,OG.z);if(o>w)continue;const m=ogM(x,y,OG.z);if(m<-w)continue;const k=(j*cw+i)*4,c=o>-1?bl(CL,CO,o+.6):bl(CI,CL,m-OG.TM);d[k]=c[0];d[k+1]=c[1];d[k+2]=c[2];d[k+3]=255*Math.min(clamp(.5-o/(2*w)),clamp(.5+m/(2*w)))}}
 cx.putImageData(im,0,0);const tx=new TH.CanvasTexture(cv);tx.anisotropy=4;const cap=new TH.Mesh(new TH.PlaneGeometry(x1-x0,y1-y0),new TH.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.05,depthWrite:false}));cap.position.set(0,(y0+y1)/2,OG.z+.02);cap.renderOrder=-1;grp.add(cap);
 // белки на складках: насосы на стенках, турбины на ребре
 const surf=(p,q)=>{for(let t=0;t<4;t+=.08){const x=p.x+q.x*t,y=p.y+q.y*t,z=p.z+q.z*t;if(ogM(x,y,z)<0)return V(x,y,z)}return null};
 const hd=IM(SG,mat('#2aa596'),420),sk=IM(CG,mat('#7c8798'),420),px=IM(SG,mat('#ffffff'),420),PC=['#b7a2e0','#a3b4e6','#dfa9c6'].map(C);rs=57;
 OG.cr.forEach(c=>{const zt=c.zb||OG.z;for(let z=zt-.9;z>zt-10;z-=1.45){const y=c.tip+c.s*1,x=c.x+ogW(c,y,z);if(ogM(x,y,z)<.2)continue;for(const e of[-1,1]){const q=V(e*.75,-c.s*.8,0).normalize(),s=surf(V(x,y,z),q);if(!s||sk.userData.i>416)continue;const a=s.clone().addScaledVector(q,.85);setC(sk,sk.userData.i++,s,a,.1);putS(hd,a.x,a.y,a.z,.38)}}
  for(let k=0;k<14;k++){const y=c.tip+c.s*(2+rnd()*12),z=zt-.8-rnd()*8,x=c.x+ogW(c,y,z);if(ogM(x,y,z)<.5)continue;const s=surf(V(x,y,z),V(k%2?1:-1,0,0));if(!s||px.userData.i>416)continue;putS(px,s.x,s.y,s.z,.36+.1*(k%3===0),PC[k%3],.8,1.2,1)}});
 fin(hd);fin(sk);fin(px);grp.add(hd,sk,px);
 const rb=IM(SG,mat('#a98a72'),260);let t=0;while(rb.userData.i<110&&t++<4000){const x=-26+rnd()*52,y=-35+rnd()*30,z=-10-rnd()*10;if(ogM(x,y,z)<-.5)putS(rb,x,y,z,.2)}grp.add(fin(rb));
 return{g:grp,fr,po,set(u){fr.visible=po.visible=u<1;fr.material.opacity=po.material.opacity=1-u;fr.position.z=po.position.z=u*14;fr.material.depthWrite=po.material.depthWrite=u<.05}}}
