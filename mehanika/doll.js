/* Кукла: деревянные детали на тех же суставах, стальные шарниры, резинки вместо мышц */
window.Doll=(B=>{const {scene,bones,ji,J,col,parts,M}=B._,V3=THREE.Vector3,v=(x,y,z)=>new V3(x,y,z),rest=n=>v(...J[ji[n]].slice(2)),all=[],body=[],vis=o=>{o.frustumCulled=false;if(o.isMesh)o.castShadow=o.receiveShadow=true;all.push(o);return o};
/* дерево: волокна вдоль детали */
const tex=(()=>{const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d');g.fillStyle='#c99f68';g.fillRect(0,0,512,1024);g.scale(2,2);let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<210;i++){const x=R()*256,w=.6+R()*2.6,a=.04+R()*.13;g.strokeStyle=R()<.6?`rgba(96,54,22,${a*1.25})`:`rgba(246,214,164,${a})`;g.lineWidth=w;g.beginPath();g.moveTo(x,-5);const k=R()*16-8,p=R()*6;for(let y=0;y<=520;y+=26)g.lineTo(x+Math.sin(y/90+p)*k,y);g.stroke()}
 for(let i=0;i<2;i++){const x=40+R()*170,y=90+R()*330;for(let r=1;r<15;r++){g.strokeStyle=`rgba(110,66,30,${.16-r*.009})`;g.lineWidth=1.3;g.beginPath();g.ellipse(x,y,r*1.5,r*4.2,0,0,7);g.stroke()}}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t})();
const wood=new THREE.MeshStandardMaterial({map:tex,roughness:.36,envMapIntensity:.62,side:2}),steel=new THREE.MeshStandardMaterial({color:col(0xb9bec6),roughness:.24,metalness:1,envMapIntensity:1.5,side:2}),dark=new THREE.MeshStandardMaterial({color:col(0x3a3d43),roughness:.4,metalness:.9,envMapIntensity:1.2}),
 pad=new THREE.MeshStandardMaterial({color:col(0x6fa6bd),roughness:.4,envMapIntensity:.8}),
 rub={pull:0xd63a22,hold:0x2f9a55,help:0xd9a650,off:0xa3968a};const rubT=(()=>{const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');g.fillStyle='#888';g.fillRect(0,0,64,64);for(let i=0;i<64;i++){const v=110+((i*73)%60);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(i,0,1,64)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();const rubM={};for(const k in rub)rubM[k]=new THREE.MeshStandardMaterial({color:col(rub[k]),roughness:.62,envMapIntensity:.5,bumpMap:rubT,bumpScale:.0012,emissive:col(rub[k]),emissiveIntensity:k==='off'?0:.13});
const PALE={pull:col(0xffa07a),hold:col(0x9fe0a8),help:col(0xffe0a0)};const put=(j,g,m,p,q)=>{const o=vis(new THREE.Mesh(g,m));if(p)o.position.copy(p).sub(rest(j));if(q)o.quaternion.copy(q);bones[ji[j]].add(o);body.push(o);return o};
const Y=v(0,1,0),quat=d=>new THREE.Quaternion().setFromUnitVectors(Y,d.clone().normalize());
/* точёная деталь от A к B: r — радиусы по длине */
function limb(j,A,B_,rs,g0=.03,g1=.03,sz=1){const d=B_.clone().sub(A),L=d.length(),u=d.clone().normalize(),n=26,P=[new THREE.Vector2(0,g0)];for(let i=0;i<=n;i++){const t=i/n,k=t*(rs.length-1),a=Math.min(rs.length-2,Math.floor(k)),f=k-a,s=f*f*(3-2*f),r=rs[a]*(1-s)+rs[a+1]*s,e=Math.min(1,Math.sqrt(Math.min(t,1-t)*14+.12));P.push(new THREE.Vector2(r*e,g0+(L-g0-g1)*t))}P.push(new THREE.Vector2(0,L-g1));const o=put(j,new THREE.LatheGeometry(P,30),wood,A,quat(u));o.scale.z=sz;return o}
/* шарнир: вилка, язычок и болт */
function hinge(p,c,C,ax,R,w,up,dn){const q=quat(ax),x=ax.clone().normalize();for(const s of[-1,1]){const a=C.clone().addScaledVector(x,s*w);put(p,new THREE.CylinderGeometry(R,R,.007,36),steel,a,q);put(p,new THREE.CylinderGeometry(R*.38,R*.38,.02,6),dark,C.clone().addScaledVector(x,s*(w+.007)),q);
  const m=a.clone().addScaledVector(up,.026),b=put(p,new THREE.BoxGeometry(.007,.056,R*1.35),steel,m,new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,up,x.clone().cross(up))))}
 put(p,new THREE.CylinderGeometry(R*.26,R*.26,w*2+.03,16),dark,C,q);put(c,new THREE.CylinderGeometry(R*.86,R*.86,w*1.5,32),steel,C,q);put(c,new THREE.BoxGeometry(w*1.4,.056,R*1.1),steel,C.clone().addScaledVector(dn,.026),new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,dn,x.clone().cross(dn))))}
/* шаровой шарнир: чашка на корпусе, шар на конечности */
function ball(p,c,C,R,out,stem){put(c,new THREE.SphereGeometry(R,32,22),steel,C);put(p,new THREE.SphereGeometry(R*1.2,32,16,0,2*Math.PI,0,1.32),dark,C,quat(out));put(c,new THREE.CylinderGeometry(R*.42,R*.42,.05,16),steel,C.clone().addScaledVector(stem,R+.012),quat(stem))}
const dir=(a,b)=>b.clone().sub(a).normalize();
/* корпус */
{const e=(j,x,y,z,a,b,c,m=wood)=>{const o=put(j,new THREE.SphereGeometry(1,40,28),m,v(x,y,z));o.scale.set(a,b,c);return o};
 const lat=(j,pts,sx,sz,C)=>{const o=put(j,new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),44),wood,C);o.scale.set(sx,1,sz);return o};
 lat('root',[[0,-.062],[.055,-.06],[.088,-.035],[.106,.005],[.108,.035],[.094,.062],[.06,.07],[0,.07]],1.18,.8,v(0,.845,.066));
 for(const [s,r] of[['spine_01',.062],['spine_02',.066],['spine_03',.07]]){const c=rest(s).clone();c.z=.078;put(s,new THREE.CylinderGeometry(r*1.05,r,.036,36),wood,c.clone().add(v(0,.026,0))).scale.z=.86;put(s,new THREE.SphereGeometry(.021,20,14),steel,c);const pd=put(s,new THREE.CylinderGeometry(r*.9,r*.9,.016,32),pad,c.clone().add(v(0,-.002,0)));pd.scale.z=.86}
 lat('spine_05',[[0,-.155],[.072,-.15],[.094,-.115],[.112,-.045],[.121,.03],[.112,.09],[.078,.125],[.034,.137],[0,.138]],1.14,.78,v(0,1.245,.072));put('spine_04',new THREE.SphereGeometry(.022,20,14),steel,v(0,1.083,.076));
 const n=rest('neck_01'),h=rest('head');put('neck_01',new THREE.CylinderGeometry(.03,.034,.085,28),wood,v(0,1.415,.078));put('neck_01',new THREE.SphereGeometry(.027,20,14),steel,v(0,1.375,.077));put('head',new THREE.SphereGeometry(.025,20,14),steel,v(0,1.468,.076));lat('head',[[0,-.112],[.034,-.106],[.056,-.074],[.072,-.022],[.078,.03],[.07,.078],[.044,.108],[0,.118]],.94,1.12,v(0,1.592,.09))}
for(const s of['r','l']){const k=s==='r'?-1:1,S=n=>n+'_'+s,T=rest(S('thigh')),K=rest(S('shin')),F=rest(S('foot')),U=rest(S('upper_arm')),E=rest(S('forearm')),W=rest(S('hand')),X=v(1,0,0);
 limb(S('thigh'),T,K,[.036,.058,.056,.047,.04],.05,.045);limb(S('shin'),K,F,[.036,.047,.043,.031,.027],.045,.04);hinge(S('thigh'),S('shin'),K,X,.041,.036,dir(K,T),dir(K,F));hinge(S('shin'),S('foot'),F,X,.03,.03,dir(F,K),v(0,-.6,.8).normalize());ball('root',S('thigh'),T,.034,v(k*-.5,.75,0).normalize(),dir(T,K));
 limb(S('upper_arm'),U,E,[.027,.039,.037,.03,.026],.045,.034);limb(S('forearm'),E,E.clone().lerp(W,.5),[.026,.034,.03],.034,.0);limb(S('radius'),E.clone().lerp(W,.5),W,[.03,.026,.021],.0,.024);const ea=v(k*.9718,.1935*1,-.1348);hinge(S('upper_arm'),S('forearm'),E,ea,.031,.028,dir(E,U),dir(E,W));
 put(S('hand'),new THREE.SphereGeometry(.02,20,14),steel,W);ball(S('scapula'),S('upper_arm'),U,.029,v(k*-.75,.6,0).normalize(),dir(U,E));{const a=v(k*.07,1.33,.07),b=U.clone().add(v(k*-.03,.022,0)),d=b.clone().sub(a);put(S('scapula'),new THREE.CylinderGeometry(.012,.012,d.length()+.03,16),steel,a.clone().add(b).multiplyScalar(.5),quat(d))}
 /* лопатка */{const sh=new THREE.Shape();[[.066,1.365],[.1,1.372],[.152,1.352],[.15,1.3],[.128,1.262],[.09,1.165],[.074,1.2]].forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p));sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:.007,bevelEnabled:true,bevelSize:.005,bevelThickness:.003,bevelSegments:3}),P=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i);P.setXYZ(i,k*x,y,P.getZ(i)-.032+(x-.07)*.42+(y-1.25)*.1);uv.setXY(i,x*4,y*3)}g.computeVertexNormals();put(S('scapula'),g,wood,v(0,0,0))}
 /* кисть и стопа */
 {const M1=rest(S('middle_01')),d=dir(W,M1),o=put(S('hand'),new THREE.SphereGeometry(1,28,20),wood,W.clone().lerp(M1,.56),quat(d));o.scale.set(.031,.052,.019);const M2=rest(S('middle_02')),M3=rest(S('middle_03')),p=put(S('middle_01'),new THREE.SphereGeometry(1,24,16),wood,M1.clone().lerp(M2,.55),quat(dir(M1,M2)));p.scale.set(.031,.034,.014);const q=put(S('middle_02'),new THREE.SphereGeometry(1,24,16),wood,M2.clone().lerp(M3,.8),quat(dir(M2,M3)));q.scale.set(.03,.03,.013);const t=rest(S('thumb_02')),t3=rest(S('thumb_03')),th=put(S('thumb_01'),new THREE.SphereGeometry(1,20,14),wood,t.clone().lerp(rest(S('thumb_01')),.35),quat(dir(rest(S('thumb_01')),t)));th.scale.set(.013,.034,.013)}
 {const ex=(j,pts,w,x)=>{const sh=new THREE.Shape();pts.forEach((p,i)=>i?sh.lineTo(...p):sh.moveTo(...p));sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:true,bevelSize:.008,bevelThickness:.01,bevelSegments:4});g.rotateY(-Math.PI/2);g.translate(w/2,0,0);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*3,uv.getX(i)*3);put(j,g,wood,v(x,0,0))};
  ex(S('foot'),[[.012,-.058],[.176,-.058],[.176,-.04],[.12,-.012],[.098,.004],[.05,.004],[.02,-.016]],.052,k*.078);ex(S('toes'),[[.194,-.058],[.24,-.058],[.246,-.05],[.236,-.036],[.194,-.034]],.056,k*.088);put(S('toes'),new THREE.CylinderGeometry(.011,.011,.082,16),steel,v(k*.086,-.047,.185),quat(X))}}
const nj=(b,n)=>/^(root|spine|neck|head)/.test(n)?n:n+'_'+b.s;
/* Резинки. Мышца = резинка между двумя стойками. Точка: [сустав, x, y, z, (нормаль)], x — наружу. Точка сама садится на поверхность дерева.
   Правило: между опорами резинка всегда прямая. Высоту стоек подбирает solve: ровно столько, чтобы прямая нигде не касалась дерева. На сгибе колена, таза и локтя стоит ролик. */
const F_=[0,0,1],Bk=[0,0,-1],SB=[.25,0,-1];
const L=[
['glute','gluteus_maximus',1,['root',.05,.885,-.02],['thigh',.085,.64,.02],{w:'thigh',p:'root',r:.1,s:[.1,0,-1]},'g'],
['glute2','gluteus_maximus',.9,['root',.085,.89,-.01],['thigh',.12,.68,.04],{w:'thigh',p:'root',r:.1,s:[.45,0,-1]},'g'],
['gmed','gluteus_medius',.9,['root',.115,.895,.07],['thigh',.15,.73,.075]],
['ham','biceps_femoris_long',1,['root',.068,.79,0,[0,-1,-.6]],['shin',.085,.253,.008],0,'g'],
['ham2','semitendinosus',.9,['root',.04,.79,0,[0,-1,-.6]],['shin',.045,.253,.01],0,'g'],
['quad','vastus_lateralis',1.1,['thigh',.085,.725,.137],['shin',.074,.32,.122],{w:'shin',p:'thigh',r:.064,s:F_},'q'],
['rf','rectus_femoris',.9,['root',.085,.88,.14],['shin',.085,.325,.12],{w:'shin',p:'thigh',r:.064,s:F_},'qh'],
['hf','psoas_major',1,['spine_05',.04,1.12,.15],['thigh',.075,.72,.137],0,'h'],
['add','adductor_magnus',.9,['root',.03,.815,.14],['thigh',.05,.6,.13],0,'g'],
['calf','gastrocnemius_medial',1,['thigh',.076,.44,.008],['foot',.074,-.028,.012,Bk],{w:'shin',p:'thigh',r:.062,s:Bk},'c'],
['calfs','gastrocnemius_medial',1,['thigh',.077,.473,.008],['shin',.07,.175,.012],{w:'shin',p:'thigh',r:.055,s:Bk},'c'],
['sol','soleus',.9,['shin',.07,.3,.02],['foot',.074,-.022,.012,Bk,.02],0,'c'],
['tib','tibialis_anterior',.8,['shin',.075,.29,.13],['foot',.074,-.012,.12,[0,1,.35]]],
['abs','rectus_abdominis',1.1,['spine_05',.036,1.115,.15],['root',.036,.86,.152],0,'a'],
['obl','external_oblique',.9,['spine_05',.11,1.15,.12],['root',.035,.855,.156],0,'a'],
['iob','internal_oblique',.9,['root',.11,.885,.11],['spine_05',.06,1.13,.15],0,'a'],
['ql','quadratus_lumborum',.9,['root',.07,.89,-.01],['spine_05',.06,1.12,-.02]],
['tra','transversus_abdominis',0],
['back','erector_spinae',1.1,['root',.034,.88,-.02],['spine_05',.036,1.16,-.03],0,'s'],
['lat','latissimus_dorsi',1,['root',.09,.885,0],['upper_arm',.184,1.189,.02],0,'l',['spine_05',.03,1.14,-.03]],
['lat2','latissimus_dorsi',1,['root',.1,.885,.02],['upper_arm',.234,1.155,.044],0,'l'],
['tmaj','teres_major',.8,['scapula',.1,1.19,-.04,SB],['upper_arm',.223,1.189,.038]],
['pec','pectoralis_major_sternocostal',1,['spine_05',.03,1.225,.17],['upper_arm',.176,1.215,.12],0,'l'],
['pec2','pectoralis_major_abdominal',.8,['spine_05',.04,1.165,.165],['upper_arm',.176,1.19,.12],0,'l'],
['pec3','pectoralis_major_clavicular',.9,['spine_05',.045,1.32,.13],['upper_arm',.18,1.225,.12]],
['dl','deltoid_lateral',1,['scapula',.15,1.36,.03,[.6,.6,-.4]],['upper_arm',.226,1.195,.045]],
['da','deltoid_anterior',.9,['scapula',.14,1.36,.075,[.1,.8,.6]],['upper_arm',.224,1.195,.099],{w:'upper_arm',p:'scapula',r:.052,s:[.2,0,1]}],
['dp','deltoid_posterior',.9,['scapula',.125,1.35,-.02,[0,.25,-1]],['upper_arm',.2,1.19,.02]],
['ss','supraspinatus',.7,['scapula',.09,1.362,-.01,[0,.6,-1]],['upper_arm',.197,1.255,.029]],
['is','infraspinatus',.8,['scapula',.1,1.25,-.034,SB],['upper_arm',.206,1.235,.032]],
['tm','trapezius_middle',.9,['spine_05',.016,1.33,-.02],['scapula',.135,1.345,-.02,SB]],
['rh','rhomboids',.9,['spine_05',.016,1.362,-.01],['scapula',.08,1.285,-.036,SB]],
['serr','serratus_anterior',1,['spine_05',.135,1.2,.1],['scapula',.125,1.255,-.01,[1,0,-.4]]],
['sub','subscapularis',.8,['scapula',.12,1.33,.1,[-.1,0,1]],['upper_arm',.186,1.226,.121]],
['tmin','teres_minor',.7,['scapula',.112,1.225,-.034,SB],['upper_arm',.202,1.255,.033]],
['brh','brachialis',1,['upper_arm',.19,1.19,.12],['forearm',.222,.935,.11]],
['wf','flexor_carpi_radialis',.8,['upper_arm',.179,1.081,.11],['hand',.25,.8,.14,[-.2,0,1]]],
['we','extensor_carpi_radialis_longus',.8,['upper_arm',.25,1.125,.07,[1,0,-.25],.034],['hand',.262,.79,.115,[.6,0,-1]]],
['gmin','gluteus_minimus',.8,['root',.1,.87,.09],['thigh',.13,.75,.1]],
['tfl','tensor_fasciae_latae',.9,['root',.12,.89,.11],['shin',.115,.33,.09]],
['piri','piriformis',.9,['root',.03,.86,-.02],['thigh',.14,.745,.05]],
['sart','sartorius',.8,['root',.11,.88,.12],['shin',.03,.33,.11],{w:'thigh',p:'thigh',at:[.075,.6,.0785],r:.072,s:[-.15,0,1]}],
['per','fibularis_longus',.8,['shin',.12,.3,.075],['foot',.112,-.03,.05,[1,.2,0],.026]],
['tibp','tibialis_posterior',.8,['shin',.035,.27,.06],['foot',.036,-.03,.06,[-1,.2,0]]],
['tl','trapezius_lower',.8,['spine_05',.018,1.17,-.03],['scapula',.1,1.34,-.022,SB]],
['tu','trapezius_upper',.8,['neck_01',.02,1.435,.055],['scapula',.13,1.366,.03,[0,1,-.2],.022]],
['bi','biceps_brachii_long',1.1,['scapula',.146,1.35,.1,[0,.35,1]],['forearm',.222,.94,.11]],
['br','brachioradialis',.8,['upper_arm',.23,1.12,.085],['radius',.255,.84,.115]],
['tri','triceps_lateral',1.1,['upper_arm',.178,1.24,.03],['forearm',.226,.99,.03],{w:'forearm',p:'upper_arm',r:.05,s:Bk}],
['tri2','triceps_long',.9,['scapula',.135,1.285,-.02,[.4,0,-1]],['forearm',.214,.99,.03],{w:'forearm',p:'upper_arm',r:.05,s:Bk}]].filter(l=>l[2]);
/* твёрдое дерево: точёные детали как профиль радиуса вдоль оси, шарниры как шары */
const WC=[],SG=['r','l'];{const lt=(j,O,pr,sx=1,sz=1,q=new THREE.Quaternion(),s=0)=>WC.push({j,i:ji[j],O,pr,sx,sz,s,m:new THREE.Matrix4().compose(O.clone().sub(rest(j)),q,v(1,1,1)),h0:pr[0][1],h1:pr[pr.length-1][1]}),bl=(j,O,r,s)=>WC.push({j,i:ji[j],O,r,s,m:new THREE.Matrix4().makeTranslation(...O.clone().sub(rest(j)).toArray())});
 lt('root',v(0,.845,.066),[[0,-.062],[.055,-.06],[.088,-.035],[.106,.005],[.108,.035],[.094,.062],[.06,.07],[0,.071]],1.18,.8);
 lt('spine_05',v(0,1.245,.072),[[0,-.156],[.072,-.15],[.094,-.115],[.112,-.045],[.121,.03],[.112,.09],[.078,.125],[.034,.137],[0,.139]],1.14,.78);
 for(const [n,r] of[['spine_01',.062],['spine_02',.066],['spine_03',.07]]){const c=rest(n).clone();c.z=.078;lt(n,c,[[r*1.05,-.012],[r*1.05,.045]],1,.86)}
 lt('neck_01',v(0,1.415,.078),[[.034,-.045],[.03,.045]]);
 for(const s of SG){const k=s==='r'?-1:1,S=n=>n+'_'+s,T=rest(S('thigh')),K=rest(S('shin')),F=rest(S('foot')),U=rest(S('upper_arm')),E=rest(S('forearm')),W=rest(S('hand')),H=E.clone().lerp(W,.5);
  const lm=(j,A,Z,rs,g0,g1)=>{const d=Z.clone().sub(A),l=d.length();lt(S(j),A,rs.map((r,i)=>[r,g0+(l-g0-g1)*i/(rs.length-1)]),1,1,quat(d),s)};
  lm('thigh',T,K,[.036,.058,.056,.047,.04],.05,.045);lm('shin',K,F,[.036,.047,.043,.031,.027],.045,.04);lm('upper_arm',U,E,[.027,.039,.037,.03,.026],.045,.034);lm('forearm',E,H,[.026,.034,.03],.034,0);lm('radius',H,W,[.03,.026,.021],0,.024);
  WC.push({j:S('scapula'),i:ji[S('scapula')],O:v(0,0,0),pl:1,k,s,m:new THREE.Matrix4().makeTranslation(...rest(S('scapula')).negate().toArray())});bl(S('thigh'),T,.041,s);bl(S('shin'),K,.043,s);bl(S('foot'),F,.031,s);bl(S('upper_arm'),U,.036,s);bl(S('forearm'),E,.033,s)}}
const prr=(c,h)=>{const P=c.pr;if(h<c.h0||h>c.h1)return 0;let i=1;while(i<P.length-1&&P[i][1]<h)i++;const a=P[i-1],b=P[i];return a[0]+(b[0]-a[0])*(h-a[1])/Math.max(1e-6,b[1]-a[1])};
/* стойка: основание на поверхности и направление наружу, в системе кости */
const mI=new THREE.Matrix4(),pt_=v();
function mount(b,p){const n=nj(b,p[0]),i=ji[n],q=v(b.k*p[1],p[2],p[3]);let N=p[4]?v(b.k*p[4][0],p[4][1],p[4][2]).normalize():null;const c=WC.find(c=>c.j===n&&c.pr);if(c&&!(p[4]&&/foot|hand/.test(n))){mI.copy(c.m).invert();const l=q.clone().sub(rest(n)).applyMatrix4(mI),h=Math.max(c.h0+.004,Math.min(c.h1-.004,l.y)),r=prr(c,h),d=Math.hypot(l.x/c.sx,l.z/c.sz)||1e-4;l.set(l.x*r/d,h,l.z*r/d);if(!N){const r2=prr(c,h+.006)||r,r1=prr(c,h-.006)||r;N=v(l.x/c.sx/c.sx,-(r2-r1)/.012*r*.8,l.z/c.sz/c.sz).normalize().transformDirection(c.m)}return{i,p:l.applyMatrix4(c.m),n:N}}if(/^scapula/.test(n)&&p[1]<.153){const f=-.032+(p[1]-.07)*.42+(p[2]-1.25)*.1;if(N&&N.z<-.5)q.z=f-.003;else if(N&&N.z>.5&&p[3]<.03)q.z=f+.01}return{i,p:q.sub(rest(n)),n:N||v(0,0,-1),mn:p[5]}}
const ringG=new THREE.CylinderGeometry(.0098,.0098,.0042,22),pinG=new THREE.CylinderGeometry(.0058,.0058,.017,16),stemG=new THREE.CylinderGeometry(.0044,.0052,1,14),footG=new THREE.CylinderGeometry(.0085,.0095,.004,18);stemG.translate(0,.5,0);
const pulG=new THREE.LatheGeometry([[0,-.0085],[.0135,-.0085],[.0135,-.0058],[.0105,-.0046],[.0105,.0046],[.0135,.0058],[.0135,.0085],[0,.0085]].map(p=>new THREE.Vector2(...p)),30);
const N=30,Rn=10,CP=6,LM=2*(N+1)+2*CP,LP=1,bands=[],G0=.0088,MG=.0112;
for(const s of SG)for(const [id,mus,r,A,Z,w,sw,T3] of L){const g=new THREE.BufferGeometry(),P=new Float32Array(LP*LM*Rn*3),Nn=new Float32Array(LP*LM*Rn*3),UV=new Float32Array(LP*LM*Rn*2),I=[];for(let i=0;i<LM;i++)for(let j=0;j<Rn;j++){const k=(i+1)%LM,a=i*Rn+j,b=i*Rn+(j+1)%Rn,c=k*Rn+j,d=k*Rn+(j+1)%Rn;I.push(a,b,c,b,d,c);UV[a*2]=j/Rn*2;UV[a*2+1]=i/LM*20}g.setAttribute('uv',new THREE.BufferAttribute(UV,2));g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Nn,3));g.setIndex(I);const m=vis(new THREE.Mesh(g,rubM.pull));m.receiveShadow=false;scene.add(m);
 const nd=[A,Z].concat(T3?[T3]:[]),hk=nd.map(()=>{const h=new THREE.Group();h.add(vis(new THREE.Mesh(pinG,steel)),vis(new THREE.Mesh(ringG,steel)));h.children[1].position.y=.0088;h.frustumCulled=false;all.push(h);scene.add(h);const t=vis(new THREE.Mesh(stemG,steel)),f=vis(new THREE.Mesh(footG,dark));scene.add(t,f);return{h,t,f}});
 let wh=null;if(w){wh=[vis(new THREE.Mesh(pulG,steel)),vis(new THREE.Mesh(stemG,dark))];scene.add(...wh)}
 const b={id,s,k:s==='r'?-1:1,mus:mus+'_'+s,r,w:w||null,sw:sw||'',m,hk,wh,P,Nn,L0:0,h:nd.map(()=>.014),wr:w?w.r:0,roll:false};bands.push(b);b.defs=nd}
/* пружина ахилла */
const spr=['r','l'].map(s=>{const m=vis(new THREE.Mesh(new THREE.BufferGeometry(),rubM.pull));scene.add(m);return{s,m}});
const Q=new THREE.Quaternion();
const wp=(b,p)=>{const n=nj(b,p[0]),i=ji[n];return v(b.k*p[1]-J[i][2],p[2]-J[i][3],p[3]-J[i][4]).applyMatrix4(bones[i].matrixWorld)};
for(const b of bands)b.nd=b.defs.map(p=>mount(b,p));
/* снимок позы: где основания стоек, куда они смотрят, где ось сустава под роликом */
function snap(b){const o={p:[],n:[]};for(const d of b.nd){const m=bones[d.i].matrixWorld;o.p.push(d.p.clone().applyMatrix4(m));o.n.push(d.n.clone().transformDirection(m))}if(b.w){const c=nj(b,b.w.w),pa=nj(b,b.w.p),sv=v(b.k*b.w.s[0],b.w.s[1],b.w.s[2]).normalize();o.C=b.w.at?wp(b,[b.w.w,...b.w.at]):v().setFromMatrixPosition(bones[ji[c]].matrixWorld);bones[ji[pa]].getWorldQuaternion(Q);const n=sv.clone().applyQuaternion(Q);bones[ji[c]].getWorldQuaternion(Q);n.add(sv.clone().applyQuaternion(Q));o.cn=n.length()<.15?null:n.normalize()}return o}
/* опоры по порядку: стойка, (ролик), стойка */
function nodes(b,o,h=b.h,wr=b.wr){const E=o.p.map((p,i)=>p.clone().addScaledVector(o.n[i],h[i])),A=E[0],Z=E[1];let via=null;if(b.w&&o.cn){const d=Z.clone().sub(A),t=Math.max(.04,Math.min(.96,o.C.clone().sub(A).dot(d)/d.lengthSq())),q=A.clone().addScaledVector(d,t);if(q.sub(o.C).dot(o.cn)<wr)via=o.C.clone().addScaledVector(o.cn,wr)}return{E,via}}
const segs=(b,x)=>b.nd.length===3?[[x.E[0],x.E[1],0,1],[x.E[1],x.E[2],1,2],[x.E[2],x.E[0],2,0]]:x.via?[[x.E[0],x.via,0,-1],[x.via,x.E[1],-1,1]]:[[x.E[0],x.E[1],0,1]];
/* глубина точки в дереве. inv — обратные матрицы деталей в этой позе */
const inv=()=>{const W=WC.map(c=>new THREE.Matrix4().multiplyMatrices(bones[c.i].matrixWorld,c.m)),I=W.map(m=>m.clone().invert());I.W=W;return I};
const g_=v(),gW=v(),mW=new THREE.Matrix4(),BKS=/^(tm|tl|rh|is|tmin|tmaj|dp|ss|lat|tri2)$/;let WM=[];
function pen(p,iv,s,mg,sd_=0){let D=0;for(let k=0;k<WC.length;k++){const c=WC[k];if(c.s&&c.s!==s)continue;pt_.copy(p).applyMatrix4(iv[k]);let d;if(c.pl){if(!sd_)continue;const x=pt_.x*c.k,y=pt_.y;if(x<.06||x>.158||y<1.16||y>1.378)continue;const f=-.032+(x-.07)*.42+(y-1.25)*.1;d=sd_>0?pt_.z-(f-.004)+mg*.8:f+.011-pt_.z+mg*.8;if(d>.035)continue;g_.set(0,0,-sd_)}else if(c.r){d=c.r+mg-pt_.length();g_.copy(pt_)}else{const y=pt_.y;if(y<c.h0-mg||y>c.h1+mg)continue;const r=prr(c,Math.max(c.h0+1e-4,Math.min(c.h1-1e-4,y)));if(!r)continue;const l=Math.hypot(pt_.x,pt_.z)||1e-5,ra=r/Math.hypot(pt_.x/l/c.sx,pt_.z/l/c.sz);d=ra+mg-l;g_.set(pt_.x/c.sx/c.sx,0,pt_.z/c.sz/c.sz);if(d>0&&c.h1-c.h0<.09)d=Math.min(d,.05)}if(d>D){D=d;gW.copy(g_).normalize().transformDirection(WM[k])}}return D}
/* подбор стоек: прогоняем всё движение и поднимаем ровно настолько, чтобы прямая прошла мимо дерева */
const CAP=.075,q_=v();
function solve(b,S,IV){const side=BKS.test(b.id)?1:/^(sub|da)$/.test(b.id)?-1:0,hm=b.nd.map((d,i)=>{let m=0;for(const o of S){const x=nodes(b,o);const q=i===1&&x.via||i===0&&x.via?x.via:x.E[i?0:1];m=Math.max(m,q.clone().sub(x.E[i]).normalize().dot(o.n[i]))}return Math.max(d.mn||0,.012+.014*m)}),h=hm.slice();let wr=b.w?b.w.r:0;for(let it=0;it<26;it++){let any=0;b.res=0;const up=h.map(()=>0);let uw=0;S.forEach((o,k)=>{WM=IV[k].W;const x=nodes(b,o,h,wr),ef=i=>{const c=o.n[i].dot(gW);return c>.15?1/Math.max(.45,c):.25};for(const [A,Z,a,z] of segs(b,x))for(let i=1;i<15;i++){const u=i/15;q_.copy(A).lerp(Z,u);const d=pen(q_,IV[k],b.s,b.nd.length===3?MG*.75:MG,side);if(d<4e-4)continue;any=Math.max(any,d);b.res=any;const e=Math.min(1,Math.min(u,1-u)*7);const ga=a>=0?.8*d*(1-u)*ef(a):0,gz=z>=0?.8*d*u*ef(z):0;if(a>=0)up[a]=Math.max(up[a],ga*e);else uw=Math.max(uw,.8*d*(1-u)*e);if(z>=0)up[z]=Math.max(up[z],gz*e);else uw=Math.max(uw,.8*d*u*e)}});if(!any)break;up.forEach((d,i)=>h[i]=Math.min(CAP,h[i]+d));wr=Math.min((b.w?b.w.r:0)+.03,wr+uw)}
 b.h=h;b.wr=wr;b.roll=false;S.forEach(o=>{if(nodes(b,o).via)b.roll=true})}
const tg=v(),nn=v(),bb=v();
function skin(P,Nn,C,rad){let up=null;for(let i=0;i<C.length;i++){tg.copy(C[Math.min(C.length-1,i+1)]).sub(C[Math.max(0,i-1)]).normalize();if(!up){up=Math.abs(tg.x)<.8?v(1,0,0):v(0,0,1)}nn.copy(up).addScaledVector(tg,-up.dot(tg)).normalize();up.copy(nn);bb.crossVectors(tg,nn);const r=rad(i/(C.length-1));for(let j=0;j<Rn;j++){const a=j/Rn*2*Math.PI,c=Math.cos(a),s=Math.sin(a),k=(i*Rn+j)*3,x=nn.x*c+bb.x*s,y=nn.y*c+bb.y*s,z=nn.z*c+bb.z*s;P[k]=C[i].x+x*r;P[k+1]=C[i].y+y*r;P[k+2]=C[i].z+z*r;Nn[k]=x;Nn[k+1]=y;Nn[k+2]=z}}}
/* резинка: замкнутая плоская петля вокруг двух винтов. g0 — полузазор, w — полуширина, th — полутолщина */
const pq=v(),sd=v(),nr=v();
/* нитка внатяг: прямые отрезки, углы скруглены только у опор */
function taut(pt,n,cut=.035){const P=[pt[0].clone()];for(let i=1;i<pt.length-1;i++){const a=pt[i-1],p=pt[i],c=pt[i+1],l1=p.distanceTo(a),l2=p.distanceTo(c),k=Math.min(cut,l1*.45,l2*.45),A=p.clone().lerp(a,k/l1),C=p.clone().lerp(c,k/l2);for(let j=0;j<=6;j++){const u=j/6;P.push(A.clone().multiplyScalar((1-u)**2).addScaledVector(p,2*u*(1-u)).addScaledVector(C,u*u))}}P.push(pt[pt.length-1].clone());const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+P[i].distanceTo(P[i-1]));const T=L[L.length-1],o=[];let k=1;for(let i=0;i<=n;i++){const d=T*i/n;while(k<P.length-1&&L[k]<d)k++;o.push(P[k-1].clone().lerp(P[k],(d-L[k-1])/Math.max(1e-6,L[k]-L[k-1])))}return o}
/* грудная клетка твёрдая: резинка ложится поверх дерева, а не сквозь него */
const cm=new THREE.Matrix4();function chest(C,e=.006){const j=ji.spine_05,o=J[j];cm.copy(bones[j].matrixWorld).invert();for(const p of C){p.applyMatrix4(cm);const x=p.x+o[2],y=p.y+o[3]-1.245,z=p.z+o[4]-.072,q=1-(y/.158)**2;if(q>.02){const k=Math.sqrt(q),a=.139*k+e,c=.096*k+e,d=Math.hypot(x/a,z/c);if(d<1&&d>.05){p.x=x/d-o[2];p.z=z/d+.072-o[4]}}p.applyMatrix4(bones[j].matrixWorld)}return C}
/* бедро, голень и плечо тоже твёрдые: резинка огибает дерево снаружи */
const WD=[['thigh','shin',[.036,.058,.056,.047,.04],.05,.045],['shin','foot',[.036,.047,.043,.031,.027],.045,.04],['upper_arm','forearm',[.027,.039,.037,.03,.026],.045,.034]],w0=v(),w1=v(),w2=v();
function wood_(C,s,e=.0035){for(const [a,b,R,o0,o1] of WD){w0.setFromMatrixPosition(bones[ji[a+'_'+s]].matrixWorld);w1.setFromMatrixPosition(bones[ji[b+'_'+s]].matrixWorld).sub(w0);const L=w1.length();w1.divideScalar(L);for(const p of C){w2.copy(p).sub(w0);const h=w2.dot(w1),u=(h-o0)/(L-o0-o1);if(u<=0||u>=1)continue;const f=u*(R.length-1),i=Math.min(R.length-2,Math.floor(f)),r=(R[i]+(R[i+1]-R[i])*(f-i)+e)*Math.min(1,Math.min(u,1-u)*12);w2.addScaledVector(w1,-h);const d=w2.length();if(d<r&&d>.004)p.addScaledVector(w2,r/d-1)}}return C}
/* петля на трёх гвоздях */
function tri(p,g){const c=p[0].clone().add(p[1]).add(p[2]).divideScalar(3),q=p.map(v=>v.clone().addScaledVector(v.clone().sub(c).normalize(),g*1.25)),m=q[0].clone().lerp(q[1],.5),o=taut([m,q[1],q[2],q[0],m],LM,.03);o.length=LM;return o}
function strap(b,C0,R,g0,w,th,wob,q=0,Qx=null,off=0,vi=-1){const qs=[0,1,-1][q],C=C0.map((p,i)=>p.clone().addScaledVector(R,.0035*q+(off?.002*Math.sin(i*.55+q*2.1):0)));g0*=1+.34*qs;const L=[];const S_=[];for(let i=0;i<=N;i++){tg.copy(C[Math.min(N,i+1)]).sub(C[Math.max(0,i-1)]).normalize();sd.crossVectors(tg,R);if(sd.lengthSq()<.02)sd.set(0,1,0).cross(tg);sd.normalize();if(i&&sd.dot(S_[i-1][0])<0)sd.negate();S_.push([sd.clone(),tg.clone()])}
 const G=i=>off?g0*(1-.42*Math.sin(Math.PI*i/N))*(1+wob*Math.sin(i*.45)*.7):vi<0?g0:g0*(.34+.66*Math.min(1,(i<vi?(vi-i)/Math.max(1,vi):(i-vi)/Math.max(1,N-vi))));for(let i=0;i<=N;i++)L.push([C[i],S_[i][0],G(i)]);const arc=(i,sg)=>{const [s,t]=S_[i];for(let k=1;k<=CP;k++){const a=k/(CP+1)*Math.PI;L.push([C[i].clone().addScaledVector(t,sg*Math.sin(a)*g0),s,Math.cos(a)*g0*sg])}};arc(N,1);for(let i=N;i>=0;i--)L.push([C[i],S_[i][0],-G(i)]);arc(0,-1);
 const Q_=Qx||L.map(([c,s,o])=>c.clone().addScaledVector(s,o));for(let i=0;i<LM;i++){tg.copy(Q_[(i+1)%LM]).sub(Q_[(i+LM-1)%LM]).normalize();nr.copy(R).addScaledVector(tg,-R.dot(tg)).normalize();sd.crossVectors(tg,nr);const tw=(wob?Math.sin(i*.2)*wob:0)+(q===1?Math.PI*Math.min(1,Math.max(0,(i-6)/(N-12)))*(i<=N?1:0):0);for(let j=0;j<Rn;j++){const a=j/Rn*2*Math.PI,c0=Math.cos(a),s0=Math.sin(a),ex=Math.sign(c0)*Math.pow(Math.abs(c0),.32),ey=Math.sign(s0)*Math.pow(Math.abs(s0),.32),X=ex*w,Y_=ey*th,x=X*Math.cos(tw)-Y_*Math.sin(tw),y=X*Math.sin(tw)+Y_*Math.cos(tw),k=((q*LM+i)*Rn+j)*3;b.P[k]=Q_[i].x+sd.x*x+nr.x*y;b.P[k+1]=Q_[i].y+sd.y*x+nr.y*y;b.P[k+2]=Q_[i].z+sd.z*x+nr.z*y;{const nx=Math.sign(c0)*Math.pow(Math.abs(c0),1.7)/w,ny=Math.sign(s0)*Math.pow(Math.abs(s0),1.7)/th,ct=Math.cos(tw),st=Math.sin(tw);pq.set(0,0,0).addScaledVector(sd,nx*ct-ny*st).addScaledVector(nr,nx*st+ny*ct).normalize()};b.Nn[k]=pq.x;b.Nn[k+1]=pq.y;b.Nn[k+2]=pq.z}}}
const SPN=150;{for(const q of spr){const I=[];for(let i=0;i<SPN;i++)for(let j=0;j<Rn;j++){const a=i*Rn+j,b=i*Rn+(j+1)%Rn;I.push(a,b,a+Rn,b,b+Rn,a+Rn)}q.P=new Float32Array((SPN+1)*Rn*3);q.N=new Float32Array((SPN+1)*Rn*3);q.m.geometry.setAttribute('position',new THREE.BufferAttribute(q.P,3));q.m.geometry.setAttribute('normal',new THREE.BufferAttribute(q.N,3));q.m.geometry.setIndex(I)}}
/* о: off — выключенные группы, vv — как были видны мышцы слева */
function pose(o,R=v(0,0,1)){const kind=id=>{const p=parts[id];if(!p||!p.visible)return 0;const m=p.material;return m===M.pull?'pull':m===M.hold?'hold':m===M.help?'help':0},ten=kind('calcaneal_tendon_r')&&o.spring;
 for(const b of bands){let k=(api.only?!api.only.includes(b.id):b.id==='lat2'||b.id==='calfs')||api.near&&b.s!==api.near?0:kind(b.mus);const off=o.off&&[...b.sw].some(c=>o.off[c]);if(off)k=b.id==='glute'?0:'off';if(ten&&b.id==='sol')k=0;const on=!!k;b.m.visible=on;b.m.userData.on=on;b.hk.forEach(k=>{k.h.visible=k.t.visible=k.f.visible=on});if(b.wh)b.wh.forEach(m=>m.visible=false);if(!on)continue;
  b.C=null;const o_=snap(b);const X=nodes(b,o_),E=X.E;
  let pt=X.via&&!off?[E[0],X.via,E[1]]:[E[0],E[1]],l=0;for(let i=1;i<pt.length;i++)l+=pt[i].distanceTo(pt[i-1]);const st=Math.max(1,Math.min(2.6,l/(b.L0&&b.L0<8?b.L0:l))),sx=o.ten!=null&&b.id==='calfs'?o.ten:Math.min(1,st-1),lz=b.nd.length===3;
  if(off){const w=[];pt.forEach((p,i)=>{w.push(p);if(i<pt.length-1){const q=p.clone().lerp(pt[i+1],.5);q.y-=.028;q.x+=b.k*.012;w.push(q)}});pt=w}
  const pin=lz?E.slice():null,C=off?wood_(new THREE.CatmullRomCurve3(pt,false,'centripetal').getPoints(N),b.s):taut(pt,N,.012);
  /* активная мышца тянет всегда, и короткая тоже: между опорами только прямая. Чем длиннее, тем тоньше и светлее. Провисает только выключенная */
  const te=Math.pow(st,-.5)*(.86+.14*b.r),ta=.2+.6*sx;let vi=-1;if(X.via&&!off){let m=9;C.forEach((p,i)=>{const d=p.distanceTo(X.via);if(d<m){m=d;vi=i}})}
  strap(b,C,R,off?.0035:G0,off?.0075:.0056*te,off?.0055:.0034*te,off?.5:0,0,lz&&!off?tri(pin,G0*.8):null,off,vi);b.m.geometry.attributes.position.needsUpdate=b.m.geometry.attributes.normal.needsUpdate=true;
  b.hk.forEach((k,i)=>{const T=lz?pin[i]:i?C[N]:C[0];k.h.position.copy(T);k.h.quaternion.setFromUnitVectors(Y,R);const B0=o_.p[i];tg.copy(T).sub(B0);const L_=tg.length();k.t.visible=L_>.004;k.t.position.copy(B0);k.t.scale.y=L_;if(L_>1e-4)k.t.quaternion.setFromUnitVectors(Y,tg.divideScalar(L_));k.f.position.copy(B0).addScaledVector(o_.n[i],.0015);k.f.quaternion.setFromUnitVectors(Y,o_.n[i])});b.C=C;b.kind=k;
  if(off)b.m.material=rubM.off;else{const m=b.mt||(b.mt=rubM.pull.clone());m.color.copy(rubM[k].color).lerp(PALE[k],ta*.5);m.emissive.copy(rubM[k].color);m.emissiveIntensity=.07+.08*ta;m.roughness=.6-.2*ta;b.m.material=m}
  if(b.wh){const on=b.roll&&!!o_.cn;b.wh.forEach(m=>m.visible=on);if(on){const c=o_.C.clone().addScaledVector(o_.cn,b.wr-.0138);b.wh[0].position.copy(c);nn.crossVectors(tg.copy(E[1]).sub(E[0]),o_.cn);if(nn.lengthSq()<1e-7)nn.set(1,0,0);b.wh[0].quaternion.setFromUnitVectors(Y,nn.normalize());b.wh[1].position.copy(o_.C);b.wh[1].scale.y=Math.max(.001,b.wr-.0138);b.wh[1].quaternion.setFromUnitVectors(Y,o_.cn)}}}
 for(const q of spr){const on=ten&&q.s==='r';q.m.visible=!!on;if(!on)continue;const b={s:'r',k:-1},a=wp(b,['shin',.07,.175,.012]),z=wp(b,['foot',.07,-.04,.004]),d=z.clone().sub(a),x=v(1,0,0).applyQuaternion(bones[ji.shin_r].getWorldQuaternion(Q)),y=d.clone().normalize().cross(x).normalize(),C=[],sf=Math.min(1,o.ten||0),sr=.0235-.0135*sf;for(let i=0;i<=SPN;i++){const u=i/SPN,e=Math.min(1,Math.min(u,1-u)*12),f=u*2*Math.PI*10;C.push(a.clone().addScaledVector(d,u).addScaledVector(x,Math.cos(f)*sr*e).addScaledVector(y,Math.sin(f)*sr*e))}skin(q.P,q.N,C,()=>.0046-.0016*sf);{const m=q.mt||(q.mt=rubM.pull.clone());m.color.copy(rubM.pull.color).lerp(PALE.pull,sf*.7);m.emissiveIntensity=.12+.35*sf;q.m.material=m}q.m.geometry.attributes.position.needsUpdate=q.m.geometry.attributes.normal.needsUpdate=true}}
const show=x=>{for(const o of all)o.visible=x};show(false);/* длина резинки сейчас: для стрелок */
const len=(id,s)=>{const b=bands.find(b=>b.id===id&&b.s===s);if(!b){const c={s,k:s==='r'?-1:1};return wp(c,['shin',.07,.175,.012]).distanceTo(wp(c,['foot',.07,-.04,.004]))}const x=nodes(b,snap(b));let l=0;for(const [A,Z] of (b.nd.length===3?segs(b,x).slice(0,1):segs(b,x)))l+=A.distanceTo(Z);return l};
const path=(id,s)=>{const b=bands.find(b=>b.id===id&&b.s===s);if(b)return b.m.userData.on&&b.C?b.C.map(p=>[p.x,p.y,p.z]):null;const c={s,k:s==='r'?-1:1},a=wp(c,['shin',.07,.175,.012]),z=wp(c,['foot',.07,-.04,.004]);return Array.from({length:N+1},(_,i)=>{const p=a.clone().lerp(z,i/N);return[p.x,p.y,p.z]})};
/* длина покоя: чуть короче самого короткого положения в сцене, поэтому резинка всегда хоть немного натянута */
const tune=(ps,f)=>{const A=bands.filter(b=>!api.only||api.only.includes(b.id)),S=A.map(()=>[]),IV=[];for(const p of ps){f(p);IV.push(inv());A.forEach((b,i)=>S[i].push(snap(b)))}A.forEach((b,i)=>{solve(b,S[i],IV);b.L0=9;b.hi=0;for(const o of S[i]){const x=nodes(b,o);let l=0;for(const [P,Z] of (b.nd.length===3?segs(b,x).slice(0,1):segs(b,x)))l+=P.distanceTo(Z);b.L0=Math.min(b.L0,l);b.hi=Math.max(b.hi,l)}})};
const api={bands,_t:{mount,snap,solve,inv,nodes},tune,only:null,near:null,pose,show,all,body,len,path,mat:{wood,steel,dark}};return api})(Body);
