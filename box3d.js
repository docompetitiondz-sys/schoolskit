// Studio: a rigid magnetic box and its contents, lit by an area light and a sky dome.
// While nothing moves, many lighting samples are averaged, which gives soft shadows and contact shading.
window.Box3D=async(cv,{onPick,reduced,stage,samples=110})=>{
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI,G=(...a)=>new T.BoxGeometry(...a),small=Math.min(innerWidth,innerHeight)<600;
const R=new T.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:false});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.outputColorSpace=T.LinearSRGBColorSpace;R.autoClear=true;
const S=new T.Scene(),cam=new T.PerspectiveCamera(24,1,20,900),ld=new T.TextureLoader();
const tex=n=>new Promise((ok,no)=>ld.load(n,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=R.capabilities.getMaxAnisotropy();ok(t)},0,no));
const N={},F=['letter.jpg','reply.jpg','coverv.jpg','c1.webp','c2.webp','c3.webp','guide.jpg','cert.jpg','sum.jpg','cal.jpg','stick.webp','hippo.jpg','coto.jpg','xpert.jpg','flyer.jpg','folder.jpg','lid.webp','inlid.webp'];
await Promise.all([...F.map(async f=>N[f.split('.')[0]]=await tex('tex/'+f)),...['hippo','coto','xpert'].map(async f=>N['l'+f]=await tex('img/'+f+'.png'))]);
// fine paper grain
const gc=document.createElement('canvas');gc.width=gc.height=256;{const x=gc.getContext('2d'),d=x.createImageData(256,256);let s=7;for(let i=0;i<d.data.length;i+=4){s=(s*16807)%2147483647;d.data[i]=d.data[i+1]=d.data[i+2]=118+s%20;d.data[i+3]=255}x.putImageData(d,0,0)}
const grain=new T.CanvasTexture(gc);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(.12,.12);
// reflections: one large softbox in a warm room
const es=new T.Scene();es.background=new T.Color(.5,.42,.38);const sb=(x,y,z,w,h,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c,c*.96,c*.9),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};sb(30,40,10,46,30,7);sb(-40,25,-25,30,40,2);
S.environment=new T.PMREMGenerator(R).fromScene(es,.03).texture;
const M=(c,r=.7,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,envMapIntensity:.22,...o});
const pur=M(0x401753,.5,{bumpMap:grain,bumpScale:.35,envMapIntensity:.34}),inn=M(0x381346,.62,{bumpMap:grain,bumpScale:.35}),foam=M(0x1d0c27,1,{envMapIntensity:.1}),pit=M(0x170920,1,{envMapIntensity:.06}),ora=M(0xe8660a,.34,{envMapIntensity:.6}),met=M(0xc4bec8,.24,{metalness:1,envMapIntensity:1}),pap=M(0xf1ede9,.9),edge=M(0xded7d2,.95);
const face=(t,r=.8)=>M(0xe4e0dc,r,{map:t}),clear=(t,r=.5)=>M(0xe9e6e3,r,{map:t,transparent:true,alphaTest:.02,envMapIntensity:.5});
const floorC=new T.Color(0xe9bda0),gnd=new T.Mesh(new T.PlaneGeometry(1800,1800),M(0xe9bda0,1,{envMapIntensity:.12}));gnd.rotation.x=-PI/2;gnd.receiveShadow=true;S.add(gnd);S.background=floorC;
const add=(p,g,m,x=0,y=0,z=0,sh=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!!sh;o.receiveShadow=true;p.add(o);return o};
// board with softened edges: w along x, h along y, d thick in z, centred
const rr=(s,x,y,w,h,r)=>{s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,PI/2,PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,PI,PI*1.5);return s};
const board=(w,h,d,r=.12,b=.07)=>{const s=rr(new T.Shape(),-w/2+b,-h/2+b,w-2*b,h-2*b,r),g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:6});g.translate(0,0,-(d-2*b)/2);return g};
const W=45,D=33,H=13,t=.34,kit=new T.Group();S.add(kit);
// tray body
{const b=add(kit,board(W+.5,D+.5,.34),pur,0,.17,0);b.rotation.x=-PI/2;
for(const s of[1,-1]){const f=add(kit,board(W,H,t,.04),pur,0,H/2+.2,s*(D-t)/2);const e=add(kit,board(D-2*t,H,t,.04),pur,s*(W-t)/2,H/2+.2,0);e.rotation.y=PI/2;
add(kit,G(W-2*t-.02,H-.5,.02),inn,0,H/2+.1,s*(D/2-t-.015),0);add(kit,G(.02,H-.5,D-2*t-.02),inn,s*(W/2-t-.015),H/2+.1,0,0)}
for(const x of[-13,13]){const m=add(kit,new T.CircleGeometry(.9,40),M(0x43195a,.45),x,H-2.2,D/2+.004,0)}}
// hinged lid with magnetic flap
const hinge=new T.Group();hinge.position.set(0,H+.4,-D/2-.2);kit.add(hinge);{const sp=add(kit,board(W+.5,H+.3,.3,.05),pur,0,H/2+.2,-D/2-.2)}
const LD=D+.75,top=add(hinge,board(W+.5,LD,.3),pur,0,0,LD/2-.1);top.rotation.x=-PI/2;
const lt=add(hinge,new T.PlaneGeometry(30,22),clear(N.lid,.35),0,.158,LD/2+.2,0);lt.rotation.x=-PI/2;
const inl=add(hinge,new T.PlaneGeometry(32,23.4),clear(N.inlid,.45),0,-.158,LD/2-.6,0);inl.rotation.x=PI/2;
const flapP=new T.Group();flapP.position.set(0,0,LD-.1);hinge.add(flapP);const FL=H-.6,flap=add(flapP,board(W+.5,FL,.28),pur,0,0,FL/2);flap.rotation.x=-PI/2;
// fitted inserts
const th=[1.9,1.3,2.4],base=[9.4,5.9,.5],L=[0,1,2].map(i=>{const g=new T.Group();kit.add(g);g.userData.y=base[i];return g}),picks=[];
const holes=[[],[],[]];
const item=(l,i,x,z,w,d,o={})=>{const g=new T.Group(),sink=o.sink??.9;g.position.set(x,th[l]-sink,z);g.userData={i,y:th[l]-sink,h:0,w,d};L[l].add(g);picks.push(g);if(!o.round)holes[l].push([x-w/2-.16,-z-d/2-.16,w+.32,d+.32]);else holes[l].push({x,y:-z,r:w/2+.16});return g};
const slab=(g,tx,w,d,h,y=0,side=edge,r=.8)=>add(g,G(w,h,d),[side,side,face(tx,r),side,side,side],0,y+h/2,0);
slab(item(0,0,11.1,0,19.4,27.4),N.letter,19.4,27.4,.07,.83);
{const g=item(0,1,-5.9,-5,11.9,17,{sink:.9});const c=add(g,board(11.9,17,.22,.5,.05),M(0x4f2165,.6,{bumpMap:grain,bumpScale:.5}),0,1.34,0);c.rotation.x=-PI/2;const c2=c.clone();c2.position.y=.11;g.add(c2);add(g,G(11.4,1.05,16.5),pap,.12,.72,0);add(g,G(.35,1.2,17),M(0x4f2165,.6),-5.8,.72,0);const q=add(g,new T.PlaneGeometry(11.7,16.55),face(N.coverv,.6),0,1.456,0,0);q.rotation.x=-PI/2;q.material.color.set(0xffffff);add(g,G(.5,.03,17.04),ora,4.6,1.475,0,0);const rb=add(g,G(.45,.04,1.9),ora,-1.5,.6,9.2);
const p=new T.Group();p.position.set(2.75,.46,13.9);g.add(p);const cy=(a,b,l,m,x)=>{const o=add(p,new T.CylinderGeometry(a,b,l,40),m,x,0,0);o.rotation.z=PI/2};p.rotation.y=PI/2;cy(.44,.44,9,ora,0);cy(.13,.44,1.1,met,5.05);cy(.05,.06,.35,met,5.75);cy(.46,.46,.22,met,-1);cy(.26,.26,.6,met,-4.8);add(p,G(3.1,.12,.2),met,-2.9,.56,0);add(p,G(.2,.3,.2),met,-4.35,.44,0);holes[0].push([-3.85,-14.6,1.4,11.4])}
{const g=item(0,2,-16.9,-7.7,7.7,11.55);[N.c3,N.c2,N.c1].forEach((tx,k)=>{for(let j=0;j<3;j++){const m=add(g,new T.PlaneGeometry(7.7,11.55),clear(tx,.75),(k-1)*.03,.5+k*.22+j*.06,0);m.rotation.x=-PI/2;m.renderOrder=k*3+j}})}
slab(item(0,3,-13.65,9.45,14.1,9.4),N.reply,14.1,9.4,.12,.83);
{const g=item(1,4,14.3,-5.4,12.2,17.25,{sink:.8});for(let k=0;k<3;k++)add(g,G(12.1,.28,17.1),pap,0,.14+k*.3,0);slab(g,N.guide,12.2,17.25,.12,.86,edge,.5)}
slab(item(1,5,-2.2,-7.6,18.2,12.87,{sink:.8}),N.cert,18.2,12.87,.14,.71);
slab(item(1,6,-16.6,-7.7,8.6,12.16,{sink:.8}),N.sum,8.6,12.16,.07,.77);
slab(item(1,7,-9.7,7.5,21.6,12.57,{sink:.8}),N.cal,21.6,12.57,.6,.5);
{const g=item(1,8,11.9,9.2,9.6,9.6,{round:1,sink:.8});const m=add(g,new T.CylinderGeometry(4.8,4.8,.07,90),pap,0,.79,0),p=add(g,new T.PlaneGeometry(9.6,9.6),clear(N.stick,.4),0,.83,0,0);p.rotation.x=-PI/2}
[[9,'hippo',18.3,2.9,2.07],[10,'coto',13.1,.8,6.7],[11,'xpert',7.9,1.35,6.5]].forEach(([i,k,x,lw,lh])=>{const r=2.05,g=item(2,i,x,0,4.2,28.8,{sink:2.1}),c=N[k].clone();c.userData={k};c.needsUpdate=true;c.center.set(.5,.5);c.rotation=PI/2;
const b=add(g,new T.CylinderGeometry(r,r,28.6,96,1,true),face(c,.42),0,r,0);b.rotation.x=PI/2;const w=add(g,new T.CylinderGeometry(r+.04,r+.04,7.8,96,1,true),pap,0,r,0);w.rotation.x=PI/2;
for(const s of[1,-1])for(let k=0;k<5;k++){const e=add(g,new T.RingGeometry(r-.16*(k+1)+.03,r-.16*k,64),M(0xf4f0ec,.9,{side:2}),0,r,s*(14.3-k*.1))}add(g,new T.CylinderGeometry(1.25,1.25,28.2,48,1,true),M(0xbdb5b0,.9,{side:2}),0,r,0).rotation.x=PI/2;
const lg=N['l'+k];if(lh>4){lg.center.set(.5,.5);lg.rotation=PI/2}const q=add(g,new T.PlaneGeometry(lw,lh,24,1),M(0xf1ede9,.9,{map:lg,transparent:true}),0,0,0,0),P=q.geometry.attributes.position,q0=r+.055;for(let j=0;j<P.count;j++){const a=P.getX(j)/q0,y=P.getY(j);P.setXYZ(j,Math.sin(a)*q0,r+Math.cos(a)*q0,-y)}q.geometry.computeVertexNormals()});
{const g=item(2,12,-1.3,0,12.6,17.8,{sink:1.9});let s=3;for(let k=0;k<14;k++){s=(s*16807)%2147483647;add(g,G(12.5,.12,17.7),k%2?pap:edge,(s%100-50)/900,.1+k*.135,(s%77-38)/800)}slab(g,N.flyer,12.6,17.8,.1,1.95,edge,.45)}
{const g=item(2,13,-14.6,0,11.9,16.83,{sink:1.6});add(g,G(11.5,.9,16.4),pap,0,.6,0);const b=add(g,board(11.9,16.83,.16,.3,.04),M(0x3b1650,.6),0,.1,0);b.rotation.x=-PI/2;slab(g,N.folder,11.9,16.83,.16,1.1,M(0x3b1650,.6),.5)}
L.forEach((g,i)=>{const w=W-2*t-.3,d=D-2*t-.3,s=rr(new T.Shape(),-w/2,-d/2,w,d,.1);holes[i].forEach(h=>{const p=new T.Path();if(h.r)p.absarc(h.x,h.y,h.r,0,PI*2,true);else rr(p,...h,.25);s.holes.push(p)});const e=new T.ExtrudeGeometry(s,{depth:th[i]-.3,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2,curveSegments:24});e.rotateX(-PI/2);e.translate(0,.25,0);add(g,e,foam);add(g,G(w,.2,d),pit,0,.1,0)});
// lights
const key=new T.DirectionalLight(0xfff1e2,1),sky=new T.DirectionalLight(0xf6ecff,0),amb=new T.HemisphereLight(0xfff4ee,0xe8b795,1);const sm=small?1024:2048;
for(const l of[key,sky]){l.castShadow=true;l.shadow.mapSize.set(l===key?sm:1024,l===key?sm:1024);Object.assign(l.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:20,far:330});l.shadow.normalBias=.05;l.shadow.bias=-.0004;l.target.position.set(0,12,0);S.add(l,l.target)}S.add(amb);
const kd=V(.62,1,.5).normalize(),ku=V(1,0,-1.24).normalize(),kv=V().crossVectors(kd,ku),hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
const rig=n=>{if(n<0){key.position.copy(kd).multiplyScalar(160).add(key.target.position);key.intensity=2.8;sky.intensity=0;sky.castShadow=false;amb.intensity=1.05}else{const a=hal(n+1,2)*PI*2,r=Math.sqrt(hal(n+1,3))*.2,d=kd.clone().addScaledVector(ku,Math.cos(a)*r).addScaledVector(kv,Math.sin(a)*r).normalize();key.position.copy(d).multiplyScalar(160).add(key.target.position);key.intensity=2.8;
const y=.1+.9*hal(n+1,5),q=hal(n+1,7)*PI*2,c=Math.sqrt(1-y*y);sky.castShadow=true;sky.position.set(Math.cos(q)*c,y,Math.sin(q)*c).multiplyScalar(160).add(sky.target.position);sky.intensity=2.05;amb.intensity=.2}};
// compositing
const rt=(o={})=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:false,...o}),live=rt({depthBuffer:true,samples:4}),smp=rt({depthBuffer:true,samples:small?0:4});let A=rt({type:T.FloatType}),B=rt({type:T.FloatType});
if(!R.extensions.get('EXT_color_buffer_float')){A=rt();B=rt()}
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',sh=(f,U)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;'+f,uniforms:U,depthTest:false,depthWrite:false});
const mixM=sh('uniform sampler2D a,b;uniform float k;void main(){gl_FragColor=mix(texture2D(a,u),texture2D(b,u),k);}',{a:{},b:{},k:{value:1}});
const out=sh(`uniform sampler2D a,b;uniform float k,asp,gain;uniform vec2 c;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 x=mix(texture2D(a,u).rgb,texture2D(b,u).rgb,k);vec2 d=(u-c)*vec2(asp,1.);x*=mix(1.06,.8,smoothstep(.1,1.5,length(d)));x*=gain;
vec3 t=vec3(.62);x=mix(x,t+(1.-t)*(1.-exp(-(x-t)/(1.-t))),step(t,x));x=mix(1.055*pow(max(x,0.),vec3(1./2.4))-.055,12.92*x,step(x,vec3(.0031308)));
x=mix(x,x*x*(3.-2.*x),.16);x+=(h(gl_FragCoord.xy)-.5)/170.;gl_FragColor=vec4(x,1.);}`,{a:{value:live.texture},b:{},k:{value:0},asp:{value:1},gain:{value:1.02},c:{value:new T.Vector2(.5,.5)}});
const pass=(m,to)=>{qm.material=m;R.setRenderTarget(to);R.render(qs,qc)};
// language: swap every printed surface
const reg=[],sets={ar:N};S.traverse(o=>[].concat(o.material||[]).forEach(m=>{if(!m.map)return;const k=m.map.userData.k||Object.keys(N).find(k=>N[k]===m.map);if(k&&k[0]!=='l'||k==='letter'||k==='lid')if(!reg.some(r=>r.m===m))reg.push({m,k,r:m.map.rotation})}));
const turn=(t,r)=>{const c=t.clone();c.needsUpdate=true;c.center.set(.5,.5);c.rotation=r;return c};
const setLang=async l=>{want=l;if(!sets[l]){const s=sets[l]={...N};await Promise.all(F.filter(f=>f!=='coverv.jpg').map(async f=>s[f.split('.')[0]]=await tex('tex/'+l+'/'+f)))}if(want!==l)return;reg.forEach(x=>{x.m.map=x.r?turn(sets[l][x.k],x.r):sets[l][x.k]});wake()};let want='ar';
// state
let layer=-1,go=0,yaw=0,pitc=0,drag,hover,lidT=0,outT=[0,0,0],cT=0,w=0,h=0,last=0,n=0,still=null;const st={x:0,y:0,w:1,h:1};
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,near=(a,b,k)=>Math.abs(a-b)<.0015?b:a+(b-a)*k;
const size=()=>{const c=cv.getBoundingClientRect(),s=(stage||cv).getBoundingClientRect();if(!c.width||!c.height)return;let p=Math.min(devicePixelRatio||1,2);p=Math.min(p,Math.sqrt((small?1.5e6:3e6)/(c.width*c.height)));const nw=Math.round(c.width*p),nh=Math.round(c.height*p);
Object.assign(st,{x:s.left-c.left,y:s.top-c.top,w:s.width,h:s.height});if(nw!==w||nh!==h){w=nw;h=nh;R.setPixelRatio(1);R.setSize(w,h,false);for(const r of[live,smp,A,B])r.setSize(w,h)}
cam.aspect=st.w/st.h;cam.setViewOffset(st.w,st.h,-st.x,-st.y,c.width,c.height);cam.updateProjectionMatrix();out.uniforms.asp.value=c.width/c.height;out.uniforms.c.value.set((st.x+st.w/2)/c.width,1-(st.y+st.h/2)/c.height);wake()};
let tgt=V(0,0,0),dist=100,dir=V(0,0,1);
const pose=()=>{const l=ease(lidT);hinge.rotation.x=-l*1.9;flapP.rotation.x=PI/2-.0-l*(PI/2-.85);
L.forEach((g,i)=>{const o=ease(outT[i]);const up=i===layer||layer<0&&i===0?1:0;g.userData.u=near(g.userData.u??0,(up&&layer>=0)?9.7+(1.9-th[i])-base[i]:0,reduced?1:.16);g.position.set(-o*26,g.userData.y+g.userData.u+o*74,-o*30);g.rotation.z=o*.25;g.visible=outT[i]<.99});
const c=ease(cT),a=.62*(1-c)+.17*c+yaw,e=.6*(1-c)+.98*c+pitc,tan=Math.tan(cam.fov*PI/360),wide=62*(1-c)+51*c,tall=44*(1-c)+(st.w<500?67:60)*c;dist=Math.max(wide/2/(tan*cam.aspect),tall/2/tan)+10;tgt.set(0,5.5*(1-c)+15.6*c,-1*(1-c)-3.5*c);
if(still){cam.clearViewOffset();cam.aspect=w/h;cam.updateProjectionMatrix();const s=still;tgt.copy(s.t);dir.set(Math.sin(s.a)*Math.cos(s.e),Math.sin(s.e),Math.cos(s.a)*Math.cos(s.e));dist=s.d}else dir.set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e))};
const aim=k=>{cam.position.copy(tgt).addScaledVector(dir,dist);cam.lookAt(tgt);if(k>=0){const a=hal(k+1,11)*PI*2,r=Math.sqrt(hal(k+1,13))*.22,x=V(1,0,0).applyQuaternion(cam.quaternion),y=V(0,1,0).applyQuaternion(cam.quaternion);cam.position.addScaledVector(x,Math.cos(a)*r).addScaledVector(y,Math.sin(a)*r);cam.lookAt(tgt);const px=dist*2*Math.tan(cam.fov*PI/360)/h/(st.h/(h*(cv.clientHeight/h)))||0,p2=2*Math.tan(cam.fov*PI/360)/h;cam.rotateY((hal(k+1,2)-.5)*p2);cam.rotateX((hal(k+1,3)-.5)*p2)}cam.updateMatrixWorld()};
const show=k=>{out.uniforms.b.value=A.texture;out.uniforms.k.value=k;pass(out,null)};
const sample=()=>{rig(n);aim(n);R.setRenderTarget(smp);R.render(S,cam);mixM.uniforms.a.value=A.texture;mixM.uniforms.b.value=smp.texture;mixM.uniforms.k.value=1/(n+1);pass(mixM,B);[A,B]=[B,A];n++};
const sig=()=>[lidT,cT,...outT,yaw,pitc,...L.map(g=>(g.userData.u||0).toFixed(3)),...picks.map(g=>g.userData.h)].join();
const frame=now=>{const dt=Math.min(.05,(now-last)/1000||.016);last=now;const op=layer>=0,before=sig(),step=(v,to,sp)=>reduced?to:v<to?Math.min(to,v+dt*sp):Math.max(to,v-dt*sp);
const any=outT.some(o=>o>0);lidT=step(lidT,op||any?1:0,.72);cT=step(cT,op?1:0,.72);outT=outT.map((o,i)=>step(o,op&&i<layer?1:0,1.15));const k=reduced?1:1-Math.exp(-dt*5.2);if(!drag){yaw=near(yaw,0,k);pitc=near(pitc,0,k)}
picks.forEach(g=>{const u=g.userData;u.h=near(u.h,g===hover?.9:0,reduced?1:Math.min(1,k*2.2));g.position.y=u.y+u.h});pose();
if(before!==sig()||drag||n<0||force){force=0;n=0;rig(-1);aim(-1);R.setRenderTarget(live);R.render(S,cam);show(0)}
else if(n<samples){const t0=performance.now();let c=0;do{sample();c++}while(c<4&&n<samples&&performance.now()-t0<7);const a=Math.min(1,Math.max(0,(n-10)/34));show(a*a*(3-2*a))}else{go=0;return}
requestAnimationFrame(frame)};
let force=1;const wake=()=>{force=1;if(!go){go=1;last=performance.now();requestAnimationFrame(frame)}};
// input
const ray=new T.Raycaster(),hit=e=>{const b=cv.getBoundingClientRect();aim(-1);ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);if(layer<0)return ray.intersectObjects([kit],true)[0]?{userData:{i:-1}}:0;let o=(ray.intersectObjects(L[layer].children,true)[0]||{}).object;while(o&&o.userData.i===undefined)o=o.parent;return o};
const el=stage||cv;el.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw,pitc,m:0}});
addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6)drag.m=1;if(!drag.m)return;const op=layer>=0;yaw=Math.max(-.8,Math.min(.8,drag.yaw-dx*.006));pitc=Math.max(op?-.4:-.28,Math.min(op?.3:.6,drag.pitc+dy*.004));wake()}else if(el.contains(e.target)&&e.pointerType=='mouse'){const o=hit(e),p=o&&o.userData.i>=0?o:null;el.style.cursor=o?'pointer':'grab';if(p!==(hover||null)){hover=p;wake()}}});
addEventListener('pointerup',e=>{if(!drag)return;const m=drag.m;drag=0;if(m)wake();else if(el.contains(e.target)){const o=hit(e);if(o)onPick(o.userData.i)}});addEventListener('pointercancel',()=>{drag=0;wake()});el.addEventListener('pointerleave',()=>{if(hover){hover=0;wake()}});
const ob=new ResizeObserver(size);ob.observe(cv);if(stage)ob.observe(stage);size();
return{set:l=>{if(l===layer)return;layer=l;hover=0;wake()},busy:()=>go,size,lang:setLang,sets,T,S,kit,picks,L,board,add,M,face,N,gnd,still:o=>{still=o;out.uniforms.gain.value=o.g||1.02;wake()},samples:v=>{samples=v}}};
