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
/* резинки. Точка: [сустав,x,y,z] (x — наружу). Обход сустава: {w:сустав,p:верхняя кость,r:радиус,s:сторона} */
const F_=[0,0,1],Bk=[0,0,-1],Ou=[1,0,0];
const L=[
['glute','gluteus_maximus',.0125,[['root',.045,.895,-.018],{w:'thigh',p:'root',r:.083,s:[.25,0,-1]},['thigh',.094,.66,.03]],'g'],
['glute2','gluteus_maximus',.0105,[['root',.075,.90,-.012],{w:'thigh',p:'root',r:.079,s:[.75,0,-.8]},['thigh',.125,.69,.06]],'g'],
['gmed','gluteus_medius',.009,[['root',.115,.895,.07],['thigh',.128,.755,.075]]],
['ham','biceps_femoris_long',.0115,[['root',.06,.79,.004],['thigh',.082,.62,.012],{w:'shin',p:'thigh',r:.044,s:Bk},['shin',.085,.315,.03]],'g'],
['ham2','semitendinosus',.0105,[['root',.05,.785,.002],['thigh',.045,.6,.012],{w:'shin',p:'thigh',r:.044,s:Bk},['shin',.044,.315,.04]],'g'],
['quad','vastus_lateralis',.0135,[['thigh',.085,.725,.137],['thigh',.08,.53,.135],{w:'shin',p:'thigh',r:.062,s:F_,wheel:1},['shin',.074,.325,.122]],'q'],
['rf','rectus_femoris',.0095,[['root',.09,.875,.125],{w:'thigh',p:'root',r:.075,s:F_},['thigh',.095,.6,.14],{w:'shin',p:'thigh',r:.06,s:F_},['shin',.09,.33,.12]],'qh'],
['hf','psoas_major',.0125,[['spine_03',.035,1.075,.13],{w:'thigh',p:'root',r:.056,s:F_},['thigh',.072,.735,.12]],'h'],
['add','adductor_magnus',.009,[['root',.02,.795,.06],['thigh',.045,.6,.07]],'g'],
['calf','gastrocnemius_medial',.012,[['thigh',.075,.445,.028],{w:'shin',p:'thigh',r:.036,s:Bk},['shin',.07,.27,.024],['shin',.07,.12,.03],['foot',.07,-.038,.008]],'c'],
['sol','soleus',.009,[['shin',.055,.29,.03],['shin',.058,.12,.034],['foot',.06,-.036,.01]],'c'],
['tib','tibialis_anterior',.008,[['shin',.075,.3,.12],['shin',.07,.07,.115],['foot',.07,-.02,.13]]],
['abs','rectus_abdominis',.013,[['spine_05',.034,1.115,.15],['spine_02',.036,.99,.155],['root',.034,.845,.152]],'a'],
['obl','external_oblique',.0105,[['spine_05',.112,1.16,.095],['spine_02',.088,1.0,.135],['root',.03,.868,.156]],'a'],
['iob','internal_oblique',.0095,[['root',.112,.89,.095],['spine_02',.09,1.0,.13],['spine_05',.036,1.125,.158]],'a'],
['ql','quadratus_lumborum',.0105,[['root',.075,.9,.0],['spine_03',.05,1.06,.022]]],
['tra','transversus_abdominis',0],
['back','erector_spinae',.0135,[['root',.032,.885,-.02],['spine_02',.034,.985,.004],['spine_05',.036,1.17,-.02],['spine_05',.034,1.3,-.004]],'s'],
['lat','latissimus_dorsi',.012,[['root',.058,.9,-.02],['upper_arm',.176,1.19,.06],['spine_05',.026,1.205,-.03]],'l'],
['tmaj','teres_major',.009,[['scapula',.096,1.185,-.043],['upper_arm',.174,1.225,.045]]],
['pec','pectoralis_major_sternocostal',.0125,[['spine_05',.02,1.225,.172],['upper_arm',.182,1.225,.108]],'l'],
['pec2','pectoralis_major_abdominal',.0095,[['spine_05',.03,1.165,.168],['upper_arm',.182,1.215,.106]],'l'],
['pec3','pectoralis_major_clavicular',.0105,[['spine_05',.028,1.29,.156],['spine_05',.09,1.29,.146],['upper_arm',.184,1.24,.11]]],
['dl','deltoid_lateral',.012,[['scapula',.15,1.368,.068],{w:'upper_arm',p:'scapula',r:.05,s:Ou},['upper_arm',.222,1.2,.07]]],
['da','deltoid_anterior',.0105,[['scapula',.135,1.362,.1],{w:'upper_arm',p:'scapula',r:.05,s:[.45,0,1]},['upper_arm',.2,1.2,.108]]],
['dp','deltoid_posterior',.0105,[['scapula',.135,1.355,-.012],{w:'upper_arm',p:'scapula',r:.05,s:[.4,0,-1]},['upper_arm',.2,1.2,.034]]],
['ss','supraspinatus',.007,[['scapula',.095,1.382,-.012],['upper_arm',.17,1.366,.05]]],
['is','infraspinatus',.0075,[['scapula',.09,1.265,-.036],['upper_arm',.19,1.302,.03]]],
['tm','trapezius_middle',.0105,[['spine_05',.018,1.31,-.028],['scapula',.132,1.345,-.014]]],
['rh','rhomboids',.0095,[['spine_05',.016,1.335,-.026],['scapula',.08,1.24,-.043]]],
['serr','serratus_anterior',.0115,[['spine_05',.118,1.2,.13],['spine_05',.142,1.225,.05],['scapula',.084,1.215,-.016]]],
['sub','subscapularis',.0095,[['scapula',.098,1.24,-.002],['upper_arm',.158,1.315,.112]]],
['tmin','teres_minor',.0075,[['scapula',.112,1.222,-.034],['upper_arm',.192,1.285,.022]]],
['brh','brachialis',.0115,[['upper_arm',.196,1.19,.112],{w:'forearm',p:'upper_arm',r:.024,s:F_},['forearm',.218,.99,.1]]],
['wf','flexor_carpi_radialis',.0095,[['upper_arm',.2,1.075,.09],['forearm',.222,.96,.112],{w:'hand',p:'radius',r:.02,s:F_},['hand',.252,.755,.142]]],
['we','extensor_carpi_radialis_longus',.0095,[['upper_arm',.236,1.08,.066],['forearm',.248,.94,.06],{w:'hand',p:'radius',r:.022,s:Bk},['hand',.262,.755,.112]]],
['gmin','gluteus_minimus',.008,[['root',.1,.868,.075],['thigh',.122,.775,.085]]],
['tfl','tensor_fasciae_latae',.0095,[['root',.128,.9,.105],['thigh',.14,.74,.1],['thigh',.128,.5,.09],['shin',.112,.345,.09]]],
['piri','piriformis',.0095,[['root',.03,.86,-.012],['thigh',.13,.795,.045]]],
['sart','sartorius',.0085,[['root',.118,.895,.12],['thigh',.085,.64,.148],['thigh',.03,.45,.085],['shin',.042,.33,.1]]],
['per','fibularis_longus',.0085,[['shin',.112,.32,.075],['shin',.1,.08,.05],['foot',.108,.0,.045],['foot',.112,-.035,.13]]],
['tibp','tibialis_posterior',.0085,[['shin',.062,.28,.035],['shin',.045,.06,.04],['foot',.034,.0,.05],['foot',.04,-.034,.12]]],
['tl','trapezius_lower',.009,[['spine_05',.018,1.17,-.03],['scapula',.1,1.335,-.027]]],
['tu','trapezius_upper',.009,[['neck_01',.022,1.43,.05],['scapula',.135,1.36,.05]]],
['bi','biceps_brachii_long',.0125,[['scapula',.15,1.33,.122],{w:'forearm',p:'upper_arm',r:.027,s:F_},['forearm',.212,1.0,.106]]],
['br','brachioradialis',.008,[['upper_arm',.226,1.11,.09],{w:'forearm',p:'upper_arm',r:.03,s:[.5,0,1]},['radius',.248,.87,.124]]],
['tri','triceps_lateral',.0125,[['upper_arm',.178,1.265,.03],['upper_arm',.2,1.12,.022],{w:'forearm',p:'upper_arm',r:.034,s:Bk},['forearm',.216,1.005,.04]]],
['tri2','triceps_long',.0095,[['scapula',.128,1.275,.03],['upper_arm',.182,1.13,.026],{w:'forearm',p:'upper_arm',r:.034,s:[-.3,0,-1]},['forearm',.206,1.005,.042]]]].filter(l=>l[2]);
const ringG=new THREE.CylinderGeometry(.0112,.0095,.0055,20),pinG=new THREE.CylinderGeometry(.0056,.0056,.03,14);const N=30,Rn=10,CP=6,LM=2*(N+1)+2*CP,LP=1,bands=[],wheelG=new THREE.TorusGeometry(.017,.007,12,28);wheelG.rotateY(Math.PI/2);
for(const s of['r','l'])for(const [id,mus,r,pts,sw] of L){const g=new THREE.BufferGeometry(),P=new Float32Array(LP*LM*Rn*3),Nn=new Float32Array(LP*LM*Rn*3),UV=new Float32Array(LP*LM*Rn*2),I=[];for(let q=0;q<LP;q++)for(let i=0;i<LM;i++)for(let j=0;j<Rn;j++){const o=q*LM*Rn,k=(i+1)%LM,a=o+i*Rn+j,b=o+i*Rn+(j+1)%Rn,c=o+k*Rn+j,d=o+k*Rn+(j+1)%Rn;I.push(a,b,c,b,d,c);UV[a*2]=j/Rn*2;UV[a*2+1]=i/LM*20}g.setAttribute('uv',new THREE.BufferAttribute(UV,2));g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Nn,3));g.setIndex(I);const m=vis(new THREE.Mesh(g,rubM.pull));scene.add(m);const hk=(id==='lat'?[0,1,2]:[0,1]).map(()=>{const h=new THREE.Group();h.add(vis(new THREE.Mesh(pinG,steel)),vis(new THREE.Mesh(ringG,steel)));h.children[1].position.y=.0165;h.frustumCulled=false;all.push(h);scene.add(h);return h});let wh=null;if(pts.some(p=>p.wheel)){wh=vis(new THREE.Mesh(wheelG,steel));scene.add(wh)}
 bands.push({id,s,k:s==='r'?-1:1,mus:mus+'_'+s,r,pts,sw:sw||'',m,hk,wh,P,Nn,L0:0})}
/* пружина ахилла */
const spr=['r','l'].map(s=>{const m=vis(new THREE.Mesh(new THREE.BufferGeometry(),rubM.pull));scene.add(m);return{s,m}});
const Q=new THREE.Quaternion(),nj=(b,n)=>/^(root|spine|neck|head)/.test(n)?n:n+'_'+b.s;
const wp=(b,p)=>{const n=nj(b,p[0]),i=ji[n];return v(b.k*p[1]-J[i][2],p[2]-J[i][3],p[3]-J[i][4]).applyMatrix4(bones[i].matrixWorld)};
function line(b){const o=[];let wheel=null;b.pts.forEach((p,i)=>{if(!p.w){o.push(wp(b,p));return}const A=o[o.length-1],Z=wp(b,b.pts[i+1]),c=nj(b,p.w),pa=nj(b,p.p),C=v().setFromMatrixPosition(bones[ji[c]].matrixWorld),sv=v(b.k*p.s[0],p.s[1],p.s[2]).normalize();bones[ji[pa]].getWorldQuaternion(Q);const n=sv.clone().applyQuaternion(Q);bones[ji[c]].getWorldQuaternion(Q);n.add(sv.clone().applyQuaternion(Q));if(n.length()<.15)return;n.normalize();
  const d=Z.clone().sub(A),t=Math.max(.05,Math.min(.95,C.clone().sub(A).dot(d)/d.lengthSq())),q=A.clone().addScaledVector(d,t);if(q.sub(C).dot(n)<p.r||p.wheel){const via=C.clone().addScaledVector(n,p.r);o.push(via);if(p.wheel)wheel=[via,n,C]}});return[o,wheel]}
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
function strap(b,C0,R,g0,w,th,wob,q=0,Qx=null,off=0){const qs=[0,1,-1][q],C=C0.map((p,i)=>p.clone().addScaledVector(R,.0035*q+(off?.002*Math.sin(i*.55+q*2.1):0)));g0*=1+.34*qs;const L=[];const S_=[];for(let i=0;i<=N;i++){tg.copy(C[Math.min(N,i+1)]).sub(C[Math.max(0,i-1)]).normalize();sd.crossVectors(tg,R);if(sd.lengthSq()<.02)sd.set(0,1,0).cross(tg);sd.normalize();if(i&&sd.dot(S_[i-1][0])<0)sd.negate();S_.push([sd.clone(),tg.clone()])}
 const G=i=>off?g0*(1-.42*Math.sin(Math.PI*i/N))*(1+wob*Math.sin(i*.45)*.7):g0;for(let i=0;i<=N;i++)L.push([C[i],S_[i][0],G(i)]);const arc=(i,sg)=>{const [s,t]=S_[i];for(let k=1;k<=CP;k++){const a=k/(CP+1)*Math.PI;L.push([C[i].clone().addScaledVector(t,sg*Math.sin(a)*g0),s,Math.cos(a)*g0*sg])}};arc(N,1);for(let i=N;i>=0;i--)L.push([C[i],S_[i][0],-G(i)]);arc(0,-1);
 const Q_=Qx||L.map(([c,s,o])=>c.clone().addScaledVector(s,o));for(let i=0;i<LM;i++){tg.copy(Q_[(i+1)%LM]).sub(Q_[(i+LM-1)%LM]).normalize();nr.copy(R).addScaledVector(tg,-R.dot(tg)).normalize();sd.crossVectors(tg,nr);const tw=(wob?Math.sin(i*.2)*wob:0)+(q===1?Math.PI*Math.min(1,Math.max(0,(i-6)/(N-12)))*(i<=N?1:0):0);for(let j=0;j<Rn;j++){const a=j/Rn*2*Math.PI,c0=Math.cos(a),s0=Math.sin(a),ex=Math.sign(c0)*Math.pow(Math.abs(c0),.32),ey=Math.sign(s0)*Math.pow(Math.abs(s0),.32),X=ex*w,Y_=ey*th,x=X*Math.cos(tw)-Y_*Math.sin(tw),y=X*Math.sin(tw)+Y_*Math.cos(tw),k=((q*LM+i)*Rn+j)*3;b.P[k]=Q_[i].x+sd.x*x+nr.x*y;b.P[k+1]=Q_[i].y+sd.y*x+nr.y*y;b.P[k+2]=Q_[i].z+sd.z*x+nr.z*y;{const nx=Math.sign(c0)*Math.pow(Math.abs(c0),1.7)/w,ny=Math.sign(s0)*Math.pow(Math.abs(s0),1.7)/th,ct=Math.cos(tw),st=Math.sin(tw);pq.set(0,0,0).addScaledVector(sd,nx*ct-ny*st).addScaledVector(nr,nx*st+ny*ct).normalize()};b.Nn[k]=pq.x;b.Nn[k+1]=pq.y;b.Nn[k+2]=pq.z}}}
const SPN=150;{for(const q of spr){const I=[];for(let i=0;i<SPN;i++)for(let j=0;j<Rn;j++){const a=i*Rn+j,b=i*Rn+(j+1)%Rn;I.push(a,b,a+Rn,b,b+Rn,a+Rn)}q.P=new Float32Array((SPN+1)*Rn*3);q.N=new Float32Array((SPN+1)*Rn*3);q.m.geometry.setAttribute('position',new THREE.BufferAttribute(q.P,3));q.m.geometry.setAttribute('normal',new THREE.BufferAttribute(q.N,3));q.m.geometry.setIndex(I)}}
/* о: off — выключенные группы, vv — как были видны мышцы слева */
function pose(o,R=v(0,0,1)){const kind=id=>{const p=parts[id];if(!p||!p.visible)return 0;const m=p.material;return m===M.pull?'pull':m===M.hold?'hold':m===M.help?'help':0},ten=kind('calcaneal_tendon_r')&&o.spring;
 for(const b of bands){let k=api.only&&!api.only.includes(b.id)||api.near&&b.s!==api.near?0:kind(b.mus);const off=o.off&&[...b.sw].some(c=>o.off[c]);if(off)k=b.id==='glute'?0:'off';if(ten&&b.id==='sol')k=0;const on=!!k;b.m.visible=on;b.m.userData.on=on;b.hk.forEach(h=>h.visible=on);if(b.wh)b.wh.visible=on;if(!on)continue;
  b.C=null;let [pt,wheel]=line(b);if(ten&&b.id==='calf')pt=pt.slice(0,-2).concat(wp(b,['shin',.07,.175,.012]));let l=0;for(let i=1;i<pt.length;i++)l+=pt[i].distanceTo(pt[i-1]);const st=Math.max(1,Math.min(2.6,l/(b.L0&&b.L0<8?b.L0:l))),sx=o.ten!=null&&b.id==='calf'?o.ten:Math.min(1,st-1),lz=b.id==='lat';
  if(off){const w=[];pt.forEach((p,i)=>{w.push(p);if(i<pt.length-1){const q=p.clone().lerp(pt[i+1],.5);q.y-=.028;q.x+=b.k*.012;w.push(q)}});pt=w}
  const pin=lz?pt.slice():null;let C=off?new THREE.CatmullRomCurve3(pt,false,'centripetal').getPoints(N):taut(lz?pt.slice(0,2):pt,N);if(/^(lat|pec)/.test(b.id))chest(C);if(!off&&!lz)wood_(C,b.s);
  /* активная мышца тянет всегда, и короткая тоже: ветви прямые и плотно лежат на гвоздях. Чем длиннее, тем тоньше и светлее. Провисает только выключенная */
  const z=b.r/.0115,te=Math.pow(st,-.5),ta=.25+.6*sx;
  let Qx=null;if(lz&&!off){Qx=chest(tri(pin,.0095),.008)}
  strap(b,C,R,off?.0035*z:.0105,off?.0075:.0066*te,off?.0055:.0044*te,off?.5:0,0,Qx,off);b.m.geometry.attributes.position.needsUpdate=b.m.geometry.attributes.normal.needsUpdate=true;b.hk[0].position.copy(C[0]);b.hk[1].position.copy(C[N]);if(b.hk[2])b.hk[2].position.copy(pin[2]);b.hk.forEach(h=>h.quaternion.setFromUnitVectors(Y,R));b.C=C;b.kind=k;
  if(off)b.m.material=rubM.off;else{const m=b.mt||(b.mt=rubM.pull.clone());m.color.copy(rubM[k].color).lerp(PALE[k],ta*.55);m.emissive.copy(rubM[k].color);m.emissiveIntensity=.1+.16*ta;m.roughness=.68-.3*ta;b.m.material=m}
  if(b.wh&&wheel){const [w,n,c]=wheel;b.wh.position.copy(w).addScaledVector(n,-.016);bones[ji[nj(b,'thigh')]].getWorldQuaternion(b.wh.quaternion)}}
 for(const q of spr){const on=ten&&q.s==='r';q.m.visible=!!on;if(!on)continue;const b={s:'r',k:-1},a=wp(b,['shin',.07,.175,.012]),z=wp(b,['foot',.07,-.04,.004]),d=z.clone().sub(a),x=v(1,0,0).applyQuaternion(bones[ji.shin_r].getWorldQuaternion(Q)),y=d.clone().normalize().cross(x).normalize(),C=[],sf=Math.min(1,o.ten||0),sr=.0235-.0135*sf;for(let i=0;i<=SPN;i++){const u=i/SPN,e=Math.min(1,Math.min(u,1-u)*12),f=u*2*Math.PI*10;C.push(a.clone().addScaledVector(d,u).addScaledVector(x,Math.cos(f)*sr*e).addScaledVector(y,Math.sin(f)*sr*e))}skin(q.P,q.N,C,()=>.0046-.0016*sf);{const m=q.mt||(q.mt=rubM.pull.clone());m.color.copy(rubM.pull.color).lerp(PALE.pull,sf*.7);m.emissiveIntensity=.12+.35*sf;q.m.material=m}q.m.geometry.attributes.position.needsUpdate=q.m.geometry.attributes.normal.needsUpdate=true}}
const show=x=>{for(const o of all)o.visible=x};show(false);/* длина резинки сейчас: для стрелок */
const len=(id,s)=>{const b=bands.find(b=>b.id===id&&b.s===s);if(!b){const c={s,k:s==='r'?-1:1};return wp(c,['shin',.07,.175,.012]).distanceTo(wp(c,['foot',.07,-.04,.004]))}const p=line(b)[0];let l=0;for(let i=1;i<p.length;i++)l+=p[i].distanceTo(p[i-1]);return l};
const path=(id,s)=>{const b=bands.find(b=>b.id===id&&b.s===s);if(b)return b.m.userData.on&&b.C?b.C.map(p=>[p.x,p.y,p.z]):null;const c={s,k:s==='r'?-1:1},a=wp(c,['shin',.07,.175,.012]),z=wp(c,['foot',.07,-.04,.004]);return Array.from({length:N+1},(_,i)=>{const p=a.clone().lerp(z,i/N);return[p.x,p.y,p.z]})};
/* длина покоя: чуть короче самого короткого положения в сцене, поэтому резинка всегда хоть немного натянута */
const tune=(ps,f)=>{const A=bands.filter(b=>!api.only||api.only.includes(b.id));A.forEach(b=>{b.L0=9;b.hi=0});for(const p of ps){f(p);for(const b of A){const l=len(b.id,b.s);b.L0=Math.min(b.L0,l);b.hi=Math.max(b.hi,l)}}};
const api={tune,only:null,near:null,pose,show,all,body,len,path,mat:{wood,steel,dark}};return api})(Body);
