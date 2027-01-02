/* Живая мышца: пучки, волокна и бледное сухожилие. Один рисунок для всех страниц */
window.Myo=(()=>{let T=null;const tex=()=>{if(T)return T;const n=48,d=new Uint8Array(n*n*n);let r=7;for(let i=0;i<d.length;i++){r=(r*1103515245+12345)&0x7fffffff;d[i]=r>>16&255}
T=new THREE.DataTexture3D(d,n,n,n);T.format=THREE.RedFormat;T.type=THREE.UnsignedByteType;T.minFilter=T.magFilter=THREE.LinearFilter;T.wrapS=T.wrapT=T.wrapR=THREE.RepeatWrapping;T.unpackAlignment=1;return T};
/* o: ten — насколько бледное сухожилие, lo и hi — цвет в бороздах и на гребнях, k — ключ */
const skin=(rd,m,o)=>{if(!rd.capabilities.isWebGL2)return m;const c=h=>{const q=new THREE.Color(h).convertSRGBToLinear();return`vec3(${q.r.toFixed(4)},${q.g.toFixed(4)},${q.b.toFixed(4)})`};
m.extensions={derivatives:true};m.onBeforeCompile=s=>{s.uniforms.uN={value:tex()};
s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 fib;attribute float ten;varying vec3 vF,vO;varying float vT;').replace('#include <begin_vertex>',`#include <begin_vertex>
vF=fib;vT=ten;vO=position*${(o.s||1).toFixed(3)};`);
s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
precision highp sampler3D;uniform sampler3D uN;varying vec3 vF,vO;varying float vT;float FV=0.,TN=0.;
float lic(vec3 p,vec3 d,float s,float len){float a=0.;for(int i=0;i<12;i++){a+=texture(uN,(p+d*len*(float(i)/11.-.5))*s).r;}return clamp((a/12.-.5)*4.6,-1.,1.);}`)
.replace('#include <color_fragment>',`#include <color_fragment>
if(dot(vF,vF)>.2){const mat3 RT=mat3(.6943,.5345,-.4819,-.6263,.7788,-.0386,.3547,.3286,.8754);vec3 d=RT*normalize(vF),pO=RT*vO;float a=lic(pO,d,4.4,.058),b=lic(pO+3.1,d,8.5,.031),e=lic(pO+7.7,d,17.,.0155);
FV=clamp(a*.26+b*.38+e*.36,-1.,1.);
TN=smoothstep(.34,.66,vT+(a*.22+b*.13));vec3 tint=diffuseColor.rgb/max(vec3(.02),vColor);float h=smoothstep(-.7,.55,FV);
vec3 fl=mix(${o.lo?c(o.lo):'tint*.24'},${o.hi?c(o.hi):'tint*1.3'},h);${o.lo?`fl*=UT;`:''}
diffuseColor.rgb=mix(fl,vec3(.76,.7,.585)*(1.+FV*.16),TN*${(o.ten||.95).toFixed(2)})*vColor;${o.sheen?`float fr=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.42,.36)*vColor,fr*${o.sheen});`:''}}`)
.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor-FV*.12+TN*.08,.2,1.);`)
.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 q=-vViewPosition,sx=dFdx(q),sy=dFdy(q);float hx=dFdx(FV),hy=dFdy(FV);vec3 k1=cross(sy,normal),k2=cross(normal,sx);float dt=dot(sx,k1);vec3 g=sign(dt)*(hx*k1+hy*k2)*${(o.bump||.0012).toFixed(5)};normal=normalize(abs(dt)*normal-g);}`)
if(o.lo)s.fragmentShader=s.fragmentShader.replace('float FV=0.,TN=0.;','float FV=0.,TN=0.;const vec3 UT=vec3(1.);')};
m.customProgramCacheKey=()=>'myo'+o.k;return m};
/* мелким мышцам без посчитанных волокон направление берём вдоль самой мышцы */
const fill=(P,F)=>{if(F.some(x=>x))return;const n=P.length/3,c=[0,0,0];for(let i=0;i<P.length;i++)c[i%3]+=P[i]/n;let v=[.3,1,.2];for(let k=0;k<14;k++){const w=[0,0,0];for(let i=0;i<n;i++){const x=P[i*3]-c[0],y=P[i*3+1]-c[1],z=P[i*3+2]-c[2],d=x*v[0]+y*v[1]+z*v[2];w[0]+=x*d;w[1]+=y*d;w[2]+=z*d}const l=Math.hypot(...w)||1;v=w.map(x=>x/l)}for(let i=0;i<F.length;i++)F[i]=Math.round(v[i%3]*127)};
/* кость: поры, лёгкая желтизна в углублениях, неровный блеск */
const bone=(rd,m)=>{if(!rd.capabilities.isWebGL2)return m;m.extensions={derivatives:true};m.onBeforeCompile=s=>{s.uniforms.uN={value:tex()};
s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nprecision highp sampler3D;uniform sampler3D uN;varying vec3 vO;float BV=0.,HV=0.;')
.replace('#include <color_fragment>',`const mat3 RT=mat3(.6943,.5345,-.4819,-.6263,.7788,-.0386,.3547,.3286,.8754);vec3 w=RT*vO;float oc=vColor.r;float n1=texture(uN,w*.45).r,n2=texture(uN,w*1.7+.3).r,n3=texture(uN,w.yzx*5.5+.7).r,n4=texture(uN,w*13.).r,n5=texture(uN,w.zxy*29.).r;BV=(n2-.5)*.7+(n3-.5)*.6+(n4-.5)*.6;HV=(n3-.5)*.25+(n4-.5)*.5+(n5-.5)*.45;
vec3 tn=mix(vec3(.62,.41,.22),vec3(1.),smoothstep(.12,.8,oc));diffuseColor.rgb*=mix(.3,1.,oc)*tn*(1.+(n1-.5)*.3+BV*.13);`)
.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+BV*.18,.3,1.);')
.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 q=-vViewPosition,sx=dFdx(q),sy=dFdy(q);float hx=dFdx(HV),hy=dFdy(HV);vec3 k1=cross(sy,normal),k2=cross(normal,sx);float dt=dot(sx,k1);vec3 g=sign(dt)*(hx*k1+hy*k2)*.00035;normal=normalize(abs(dt)*normal-g);}`)};m.customProgramCacheKey=()=>'bone';return m};
return{skin,fill,bone}})();
