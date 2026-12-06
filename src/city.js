/* ================= 3D city: a living diorama of your economy ================= */
const City=(()=>{
const T=window.THREE;if(T&&T.ColorManagement)T.ColorManagement.legacyMode=false;
const box0=document.createElement('div');box0.className='city';
if(!T||!(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl')||c.getContext('experimental-webgl'))}catch(e){return false}})()){
 box0.innerHTML='<p class="small" style="padding:16px">3D city view needs WebGL, which this viewer does not support.</p>';
 return{attach(slot){if(slot)slot.appendChild(box0)},pulse(){}}}
let ren,scene,cam,ctl,clock,running=false,started=false,firstBuild=true,idle=0,blackout=false;
const items=new Map(),anims=[],parts=[],lightMats=[],cars=[];
let sun,hemi,ocean,hud;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const mats={};
function mat(c,o){const k=c+JSON.stringify(o||{});return mats[k]||(mats[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o||{})))}
function mesh(geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o}
const bx=(w,h,d,m,x=0,y=0,z=0)=>mesh(new T.BoxGeometry(w,h,d),m,x,y+h/2,z);
const cy=(rt,rb,h,m,x=0,y=0,z=0,seg=12)=>mesh(new T.CylinderGeometry(rt,rb,h,seg),m,x,y+h/2,z);
const C={grass:0x86b45f,grass2:0x6f9e4c,soil:0x7a5a3a,road:0x3b4046,walk:0xc9c3b6,sand:0xe2d2a2,white:0xf3f0e8,conc:0xc9c4bb,steel:0x8d969e,dark:0x2b2f33,roof:0xa5523d,roof2:0x56606b,tree:0x3f8a3f,tree2:0x2f6e3a,trunk:0x6b4a2f,tin:0xa3acb1,rust:0xa0603a,yellow:0xe8b23a,red:0xd6452f,solar:0x1d3a5f};

/* ---- facade textures with lit windows for night ---- */
const tex={};
function facade(kind){if(tex[kind])return tex[kind];
 const mk=()=>{const c=document.createElement('canvas');c.width=c.height=128;return c};
 const a=mk(),b=mk(),g=a.getContext('2d'),h=b.getContext('2d');
 const base={office:'#8fa3b3',glass:'#4f7fa6',apt:'#e2d3b8',brick:'#a8603f',white:'#eceae4'}[kind];
 g.fillStyle=base;g.fillRect(0,0,128,128);h.fillStyle='#000';h.fillRect(0,0,128,128);
 for(let r=0;r<4;r++)for(let q=0;q<4;q++){const x=q*32+5,y=r*32+7,w=22,hh=18;
  if(kind==='glass'){const gr=g.createLinearGradient(x,y,x+w,y+hh);gr.addColorStop(0,'#bfe0f5');gr.addColorStop(1,'#5c8db6');g.fillStyle=gr;g.fillRect(x-4,y-4,w+8,hh+6)}
  else{g.fillStyle=kind==='white'?'#5d6f7d':'#33424e';g.fillRect(x,y,w,hh);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x,y,w,3)}
  if(Math.random()<.6){h.fillStyle=Math.random()<.5?'#ffcf73':'#fff0c4';h.fillRect(x,y,w,hh)}}
 const t1=new T.CanvasTexture(a),t2=new T.CanvasTexture(b);
 for(const t of[t1,t2]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4}t1.encoding=T.sRGBEncoding;
 return tex[kind]={map:t1,emi:t2}}
function fmat(kind,rx,ry){const f=facade(kind),map=f.map.clone(),emi=f.emi.clone();map.needsUpdate=emi.needsUpdate=true;map.repeat.set(rx,ry);emi.repeat.set(rx,ry);
 const m=new T.MeshStandardMaterial({map,emissiveMap:emi,emissive:0xffc978,emissiveIntensity:0,roughness:kind==='glass'?.2:.8,metalness:kind==='glass'?.45:0});lightMats.push(m);return m}

/* ---- builders: each returns a Group standing on y=0 ---- */
const B={};
B.tower=(r,p)=>{const g=new T.Group(),w=p.w,h=p.h,side=fmat(p.kind,Math.max(1,Math.round(w/1.1)),Math.max(1,h/3.2)),top=mat(0x6d747a);
 const m=new T.Mesh(new T.BoxGeometry(w,h,w),[side,side,top,top,side,side]);m.position.y=h/2;m.castShadow=m.receiveShadow=true;g.add(m);
 if(h>8&&p.setback){const h2=Math.round(h*.3),w2=w*.68,m2=new T.Mesh(new T.BoxGeometry(w2,h2,w2),[side,side,top,top,side,side]);m2.position.y=h+h2/2;m2.castShadow=true;g.add(m2);
  g.add(cy(.04,.04,2.4,mat(C.steel,{metalness:.6}),0,h+h2,0,6));const tip=mesh(new T.SphereGeometry(.09,8,6),new T.MeshBasicMaterial({color:0xff3b30}),0,h+h2+2.45,0);g.add(tip);g.userData.blink=tip}
 else{g.add(bx(w*.45,.35,w*.35,mat(C.steel,{metalness:.5}),w*.15,h,-w*.15))}
 g.add(bx(w+.2,.25,w+.2,mat(C.conc),0,0,0));return g};
B.build=(r)=>{const g=new T.Group(),h=2+r()*3;
 g.add(bx(1.6,h,1.6,mat(C.conc,{transparent:true,opacity:.95})));g.add(bx(1.75,h*.8,1.75,mat(0x3f9b5a,{transparent:true,opacity:.35}),0,h*.2,0));
 const y=mat(C.yellow);g.add(bx(.18,h+3.5,.18,y,1.2,0,1.2));const jib=new T.Group();jib.position.set(1.2,h+3.5,1.2);
 jib.add(bx(4,.16,.16,y,1,0,0));jib.add(bx(.7,.35,.35,mat(C.conc),-1.1,-.1,0));const hook=cy(.01,.01,1.5,mat(C.dark),2.4,-1.5,0,4);jib.add(hook);
 g.add(jib);g.userData.tick=(dt,t)=>{jib.rotation.y=Math.sin(t*.25+r()*0)*1.3};return g};
B.plaza=(r)=>{const g=new T.Group();g.add(bx(2.6,.06,2.6,mat(0xd8d0bf),0,0,0));for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.4;g.add(tree(r,Math.cos(a)*.85,Math.sin(a)*.85,.8))}
 g.add(cy(.35,.4,.15,mat(0x9fb8c6),0,.06,0,16));const f=cy(.05,.05,.35,new T.MeshBasicMaterial({color:0xcdeafe}),0,.2,0,6);g.add(f);return g};
function tree(r,x,z,s=1){const g=new T.Group();g.position.set(x,0,z);g.add(cy(.05*s,.07*s,.4*s,mat(C.trunk),0,0,0,6));
 const col=r()<.5?C.tree:C.tree2;const c=mesh(r()<.5?new T.ConeGeometry(.32*s,.9*s,8):new T.SphereGeometry(.34*s,10,8),mat(col),0,.75*s,0);g.add(c);return g}
B.trees=(r,p)=>{const g=new T.Group();for(let i=0;i<p.n;i++)g.add(tree(r,(r()-.5)*2.4,(r()-.5)*2.4,.8+r()*.5));return g};
B.houses=(r,p)=>{const g=new T.Group();const walls=[0xf1e6d2,0xe8d5b5,0xdfe7ea,0xf4d8c4,0xd5e3cf];
 for(const[x,z]of[[-.65,-.65],[.65,-.65],[-.65,.65],[.65,.65]]){const w=.8+r()*.25,d=.75+r()*.2,h=.5+p.q*.25;const hg=new T.Group();hg.position.set(x,0,z);hg.rotation.y=Math.floor(r()*4)*Math.PI/2;
  hg.add(bx(w,h,d,mat(walls[Math.floor(r()*walls.length)])));const rf=mesh(new T.ConeGeometry(Math.max(w,d)*.76,.42,4),mat(r()<.6?C.roof:C.roof2),0,h+.21,0);rf.rotation.y=Math.PI/4;hg.add(rf);
  if(p.q>=2&&r()<.6)hg.add(bx(.45,.03,.3,mat(0x4fb3e0,{roughness:.1}),0,0,d/2+.3));g.add(hg)}
 if(r()<.5)g.add(tree(r,0,0,.6));return g};
B.apts=(r,p)=>{const g=new T.Group(),h=p.h,side=fmat('apt',2,h/3.2),top=mat(0x8b8f93);const m=new T.Mesh(new T.BoxGeometry(2.2,h,1.3),[side,side,top,top,side,side]);m.position.y=h/2;m.castShadow=m.receiveShadow=true;g.add(m);g.add(tree(r,-1,1,.7));g.add(tree(r,1,1,.6));return g};
B.shacks=(r)=>{const g=new T.Group();const cols=[C.tin,C.rust,0x5b84b1,0x8fa36a,0xb8a27a];
 for(let i=0;i<7;i++){const x=(r()-.5)*2.2,z=(r()-.5)*2.2,w=.5+r()*.25,h=.35+r()*.12;const s=new T.Group();s.position.set(x,0,z);s.rotation.y=r()*.6;
  s.add(bx(w,h,w*.85,mat(cols[Math.floor(r()*cols.length)],{metalness:.3,roughness:.6})));const rf=bx(w+.12,.04,w*.85+.1,mat(C.tin,{metalness:.5,roughness:.5}),0,h,0);rf.rotation.z=.12;s.add(rf);g.add(s)}
 g.add(bx(2.6,.02,2.6,mat(0x9a7b55),0,0,0));return g};
B.rdp=(r)=>{const g=new T.Group();for(const[x,z]of[[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7]]){const h=new T.Group();h.position.set(x,0,z);h.add(bx(.7,.42,.6,mat(0xeee6d6)));h.add(bx(.82,.05,.72,mat(0x7b8a96),0,.42,0));g.add(h)}g.add(bx(2.6,.02,2.6,mat(0xa8b47a),0,0,0));return g};
B.factory=(r,p)=>{const g=new T.Group(),wall=mat([0xbdb6aa,0xa9b2b8,0xc7b9a0][Math.floor(r()*3)]);g.add(bx(2.4,1,1.7,wall));
 for(let i=0;i<3;i++){const s=mesh(new T.BoxGeometry(.8,.05,1.7),mat(C.roof2),-.8+i*.8,1.18,0);s.rotation.z=.42;g.add(s);g.add(bx(.04,.33,1.7,mat(0x9cc6dd,{roughness:.2}),-.47+i*.8,1,0))}
 g.add(cy(.13,.18,2.6,mat(0xb94a3a),.85,0,.55,10));g.add(cy(.19,.19,.18,mat(C.white),.85,1.8,.55,10));
 g.add(bx(.9,.6,.6,mat(0x5d6a75),-1.6,0,.4));g.userData.emit=[{p:V(.85,2.7,.55),col:0x8a8f94,s:.7,rate:p.strike?0:1.2}];
 if(p.strike){for(let i=0;i<8;i++){const m=person(r,i);m.position.set(-1+i*.28,0,1.15);g.add(m)}g.userData.bob=true}return g};
B.coal=(r,p)=>{const g=new T.Group();const pts=[];for(let i=0;i<=12;i++){const y=i/12*3.4;pts.push(new T.Vector2(.7*Math.sqrt(1+((y-2.3)/1.3)**2),y))}
 const cm=mat(0xcfc9be,{side:T.DoubleSide});for(const x of[-1.4,.2]){const t=mesh(new T.LatheGeometry(pts,28),cm,x,0,-.8);g.add(t)}
 g.add(bx(2.2,1.6,1.4,mat(0x9aa0a6),.9,0,1.2));g.add(cy(.18,.25,4.6,mat(0xc9c4bb),2,0,1.2,12));g.add(cy(.26,.26,.2,mat(C.red),2,3.6,1.2,12));
 for(let i=0;i<5;i++)g.add(bx(.5,.3+r()*.2,.5,mat(0x1d1d1f),-1.5+i*.5,0,1.6));
 g.userData.emit=[{p:V(-1.4,3.5,-.8),col:0xf4f4f2,s:1.4,rate:p.on?1.6:.2},{p:V(.2,3.5,-.8),col:0xf4f4f2,s:1.4,rate:p.on?1.6:.2},{p:V(2,4.7,1.2),col:0x6f7378,s:.9,rate:p.on?1.4:.1}];return g};
B.turbine=(r)=>{const g=new T.Group(),w=mat(C.white);g.add(cy(.05,.1,3.4,w,0,0,0,10));g.add(bx(.2,.18,.42,w,0,3.35,0));
 const hub=new T.Group();hub.position.set(0,3.44,.24);for(let i=0;i<3;i++){const a=new T.Group();a.rotation.z=i*Math.PI*2/3;const bl=mesh(new T.BoxGeometry(.09,1.5,.03),w,0,.75,0);a.add(bl);hub.add(a)}
 hub.add(mesh(new T.SphereGeometry(.08,8,6),w,0,0,0));g.add(hub);const sp=.8+r()*.8;g.userData.tick=(dt)=>{hub.rotation.z+=dt*sp*(blackout?.3:1)};return g};
B.solar=(r)=>{const g=new T.Group();for(let i=0;i<5;i++)for(let j=0;j<3;j++){const p=mesh(new T.BoxGeometry(1.1,.04,.6),mat(C.solar,{metalness:.6,roughness:.25}),-2.4+j*1.2*2,.35,-2+i*1);p.rotation.x=-.5;g.add(p);g.add(cy(.03,.03,.3,mat(C.steel),-2.4+j*2.4,0,-2+i,4))}return g};
B.crane=(r)=>{const g=new T.Group(),y=mat(C.yellow);for(const[x,z]of[[-.5,-.45],[.5,-.45],[-.5,.45],[.5,.45]])g.add(bx(.1,2.4,.1,y,x,0,z));
 g.add(bx(1.2,.25,1,y,0,2.4,0));g.add(bx(4.2,.16,.22,y,1.6,2.8,0));g.add(bx(.12,1.2,.12,y,-.2,2.65,0));
 const tr=new T.Group();tr.add(bx(.3,.15,.3,mat(C.dark)));tr.add(cy(.01,.01,1.2,mat(C.dark),0,-1.2,0,4));tr.add(bx(.6,.3,.25,mat([C.red,0x2e6f8e,0x3a8f5a][Math.floor(r()*3)]),0,-1.5,0));tr.position.set(1.5,2.65,0);g.add(tr);
 const ph=r()*6;g.userData.tick=(dt,t)=>{tr.position.x=.8+1.8*(.5+.5*Math.sin(t*.5+ph))};return g};
B.containers=(r,p)=>{const g=new T.Group(),cols=[C.red,0x2e6f8e,0x3a8f5a,C.yellow,0xe9ecef,0x7a4fa0];
 for(let i=0;i<p.n;i++){const x=(i%3)*.75-.75,z=Math.floor(i/3)%6*.32-.8,y=Math.floor(i/18)*.3;g.add(bx(.7,.28,.3,mat(cols[Math.floor(r()*cols.length)]),x,y,z))}return g};
B.ship=(r,p)=>{const g=new T.Group();const hull=bx(4,.6,1.1,mat(0x7d2e2a),0,-.25,0);g.add(hull);g.add(bx(4,.12,1.12,mat(0x22262a),0,.28,0));
 const cols=[C.red,0x2e6f8e,0x3a8f5a,C.yellow];for(let i=0;i<6;i++)g.add(bx(.55,.3,.95,mat(cols[Math.floor(r()*4)]),-1.3+i*.5,.4,0));
 g.add(bx(.5,.8,1,mat(C.white),1.6,.4,0));g.add(cy(.08,.08,.4,mat(C.dark),1.6,1.2,0,8));
 const sp=.8+r()*.5,off=r()*60;g.userData.free=true;g.userData.tick=(dt,t)=>{const zz=((t*sp+off)%70)-35;g.position.z=p.dir>0?zz:-zz;g.rotation.y=p.dir>0?Math.PI/2:-Math.PI/2;g.position.y=Math.sin(t*1.3+off)*.04};
 g.userData.emit=[{p:V(1.6,1.7,0),col:0x6f7378,s:.5,rate:.5}];return g};
function flagTex(cols){const c=document.createElement('canvas');c.width=96;c.height=60;const g=c.getContext('2d');cols.forEach((col,i)=>{g.fillStyle=col;g.fillRect(i*32,0,32,60)});const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
B.parliament=(r,p)=>{const g=new T.Group(),w=mat(C.white);g.add(bx(4,.3,2.6,mat(C.conc)));g.add(bx(3.6,1.3,2.1,w,0,.3,0));
 for(let i=0;i<8;i++)g.add(cy(.07,.07,1.1,w,-1.55+i*.443,.3,1.25,8));g.add(bx(3.7,.25,.5,w,0,1.4,1.25));
 g.add(cy(.75,.8,.5,w,0,1.6,0,24));const d=mesh(new T.SphereGeometry(.78,24,12,0,Math.PI*2,0,Math.PI/2),mat(0x7fa8a0,{metalness:.4,roughness:.4}),0,2.1,0);g.add(d);
 g.add(cy(.03,.03,2.2,mat(C.steel),1.6,1.6,-.6,6));const geo=new T.PlaneGeometry(1.1,.68,12,6);const fl=new T.Mesh(geo,new T.MeshStandardMaterial({map:flagTex(p.flag),side:T.DoubleSide,roughness:.9}));fl.position.set(2.16,3.4,-.6);fl.castShadow=true;g.add(fl);
 const base=geo.attributes.position.array.slice();g.userData.tick=(dt,t)=>{const a=geo.attributes.position.array;for(let i=0;i<a.length;i+=3){const x=base[i]+.55;a[i+2]=Math.sin(x*5-t*5)*.09*x}geo.attributes.position.needsUpdate=true};return g};
B.cbank=(r)=>{const g=new T.Group(),s=mat(0xd8cdb8);g.add(bx(2.4,.25,2,mat(C.conc)));g.add(bx(2.1,1.5,1.6,s,0,.25,0));for(let i=0;i<6;i++)g.add(cy(.08,.08,1.3,mat(C.white),-.9+i*.36,.25,.9,8));
 const ped=mesh(new T.CylinderGeometry(.01,1.25,.5,3,1),mat(C.white),0,2.05,.9);ped.rotation.set(Math.PI/2,0,Math.PI/2);ped.scale.set(1,1,.25);g.add(bx(2.2,.15,.4,mat(C.white),0,1.75,.9));
 g.add(mesh(new T.CylinderGeometry(.25,.25,.05,20),mat(0xd4a017,{metalness:.8,roughness:.3}),0,1.25,.83));g.children[g.children.length-1].rotation.x=Math.PI/2;return g};
function person(r,i){const g=new T.Group();const col=[0xd6452f,0xf2b705,0x2e6f8e,0x3a8f5a,0xffffff][Math.floor(r()*5)];g.add(cy(.06,.07,.28,mat(col),0,0,0,6));g.add(mesh(new T.SphereGeometry(.06,8,6),mat(0x5a3b2a),0,.34,0));
 if(r()<.4){g.add(bx(.02,.3,.02,mat(C.trunk),.08,.2,0));g.add(bx(.25,.16,.02,mat(C.white),.08,.5,0))}g.userData.ph=i*.7+r()*3;return g}
B.protest=(r,p)=>{const g=new T.Group();for(let i=0;i<p.n;i++){const m=person(r,i);m.position.set((r()-.5)*3.2,0,(r()-.5)*1.2);g.add(m)}g.userData.bob=true;return g};
B.school=(r)=>{const g=new T.Group();g.add(bx(2.6,.7,1,mat(0xe9c46a)));g.add(bx(2.7,.08,1.1,mat(C.roof),0,.7,0));
 g.add(bx(4.6,.03,2.4,mat(0x5c9e45),0,0,1.9));g.add(bx(4.2,.035,.05,mat(C.white),0,0,1.9));g.add(bx(.05,.04,2,mat(C.white),0,0,1.9));
 for(const x of[-2,2])g.add(bx(.04,.6,.6,mat(C.white),x,0,1.9));return g};
B.uni=(r)=>{const g=new T.Group(),br=fmat('brick',3,1);const m=new T.Mesh(new T.BoxGeometry(2.6,1.3,1.3),[br,br,mat(C.roof2),mat(C.roof2),br,br]);m.position.y=.65;m.castShadow=m.receiveShadow=true;g.add(m);
 g.add(bx(.6,2.8,.6,mat(0xa8603f),0,0,.2));g.add(mesh(new T.ConeGeometry(.5,.7,4),mat(C.roof2),0,3.15,.2));g.children[g.children.length-1].rotation.y=Math.PI/4;
 const clk=mesh(new T.CylinderGeometry(.18,.18,.03,16),mat(C.white),0,2.4,.52);clk.rotation.x=Math.PI/2;g.add(clk);g.add(tree(r,-1.1,1,.8));g.add(tree(r,1.1,1,.8));return g};
B.hospital=(r)=>{const g=new T.Group(),side=fmat('white',2,1.1);const m=new T.Mesh(new T.BoxGeometry(2,1.8,1.6),[side,side,mat(C.conc),mat(C.conc),side,side]);m.position.y=.9;m.castShadow=m.receiveShadow=true;g.add(m);
 const red=mat(C.red);g.add(bx(.9,.05,.28,red,0,1.8,0));g.add(bx(.28,.05,.9,red,0,1.8,0));g.add(bx(.6,.1,.6,mat(0xf2b705),0,1.8,-.55));return g};
B.stadium=(r)=>{const g=new T.Group();const bowl=mesh(new T.CylinderGeometry(3.1,2.4,1.3,40,1,true),mat(0xdfe3e6,{side:T.DoubleSide}),0,.65,0);bowl.scale.z=.72;g.add(bowl);
 const seats=mesh(new T.CylinderGeometry(3,2.3,1.2,40,1,true),mat(0xd6452f,{side:T.BackSide}),0,.64,0);seats.scale.z=.7;g.add(seats);
 const pitch=mesh(new T.CircleGeometry(2.3,40),mat(0x4f9d3f),0,.06,0);pitch.rotation.x=-Math.PI/2;pitch.scale.y=.68;g.add(pitch);g.add(bx(2.6,.01,.04,mat(C.white),0,.07,0));
 for(const[x,z]of[[-3,-2],[3,-2],[-3,2],[3,2]]){g.add(cy(.05,.05,2.4,mat(C.steel),x,0,z,6));const l=bx(.5,.25,.1,new T.MeshBasicMaterial({color:0xfff6d5}),x,2.4,z);g.add(l)}return g};
B.tech=(r)=>{const g=new T.Group(),gl=fmat('glass',3,1);const m=new T.Mesh(new T.CylinderGeometry(1.4,1.4,1.2,24),[gl,mat(0x5c9e45),mat(0x5c9e45)]);m.position.y=.6;m.castShadow=m.receiveShadow=true;g.add(m);
 for(let i=0;i<4;i++){const p=mesh(new T.BoxGeometry(.5,.03,.3),mat(C.solar,{metalness:.6}),-.6+i*.4,1.25,.2);p.rotation.x=-.4;g.add(p)}g.add(tree(r,1.6,1.2,.8));g.add(tree(r,-1.6,-1.1,.8));return g};
B.empty=(r)=>{const g=new T.Group();g.add(bx(2.6,.02,2.6,mat(0xa08661),0,0,0));if(r()<.5)g.add(bx(.8,.5,.5,mat(0x8c96a0),(r()-.5)*1.4,0,(r()-.5)*1.4));return g};

/* ---- world: diorama base, roads, sea ---- */
function base(){
 const land=new T.Mesh(new T.BoxGeometry(34,1.2,42),[mat(C.soil),mat(C.soil),mat(C.grass),mat(C.soil),mat(C.soil),mat(C.soil)]);land.position.set(-4,-.6,0);land.receiveShadow=true;scene.add(land);
 const beach=bx(2,.3,42,mat(C.sand),13.8,-.32,0);beach.castShadow=false;scene.add(beach);
 ocean=new T.Mesh(new T.PlaneGeometry(400,400,1,1),new T.MeshStandardMaterial({color:0x2a7fb0,roughness:.18,metalness:.2}));ocean.rotation.x=-Math.PI/2;ocean.position.y=-.25;ocean.receiveShadow=true;scene.add(ocean);
 const pier=bx(4.4,.3,16,mat(0xb7b2a8),15.6,-.2,0);scene.add(pier);
 const rm=mat(C.road,{roughness:.95}),wm=mat(C.walk),lm=new T.MeshBasicMaterial({color:0xf0e6c0});
 for(const x of[-12,-4,4,12]){const r=bx(1.8,.03,42,rm,x,0,0);r.castShadow=false;scene.add(r);for(let z=-20;z<20;z+=1.6){const d=bx(.08,.035,.7,lm,x,0,z);d.castShadow=false;scene.add(d)}}
 for(const z of[-12,-4,4,12]){const r=bx(32.2,.032,1.8,rm,-4,0,z);r.castShadow=false;scene.add(r);for(let x=-20;x<12;x+=1.6){const d=bx(.7,.036,.08,lm,x,0,z);d.castShadow=false;scene.add(d)}}
 for(const z of[-18.6,18.6])for(let x=-19;x<12;x+=2.2)scene.add(tree(Math.random,x,z,.9));
}

/* ---- smoke particles ---- */
const pg=new T.SphereGeometry(.25,8,6);
function puff(pos,col,s){if(parts.length>150)return;const m=new T.MeshStandardMaterial({color:col,transparent:true,opacity:.5,roughness:1,depthWrite:false});const o=new T.Mesh(pg,m);o.position.copy(pos);o.scale.setScalar(s*.6);scene.add(o);parts.push({o,l:0,max:2.6+Math.random()*1.6,s,vx:.35+Math.random()*.2})}

/* ---- cars ---- */
const CARC=[0xd6452f,0xf3f0e8,0x2e6f8e,0x22262a,0xe8b23a,0x8d969e,0x3a8f5a];
function setCars(n){while(cars.length<n){const g=new T.Group(),c=CARC[cars.length%CARC.length];g.add(bx(.55,.17,.27,mat(c,{metalness:.3,roughness:.4}),0,.04,0));g.add(bx(.28,.13,.24,mat(0x9cc6dd,{roughness:.2}),-.03,.2,0));
 const hl=bx(.03,.05,.2,new T.MeshBasicMaterial({color:0xfff4c2}),.28,.09,0);g.add(hl);
 const vert=Math.random()<.5,line=[-12,-4,4,12][Math.floor(Math.random()*4)],dir=Math.random()<.5?1:-1;
 g.userData={vert,line,dir,pos:Math.random()*40-20,sp:2.5+Math.random()*2};scene.add(g);cars.push(g)}
 while(cars.length>n){const g=cars.pop();scene.remove(g)}}
function moveCars(dt){for(const g of cars){const u=g.userData;u.pos+=u.dir*u.sp*dt;const lo=-20,hi=u.vert?20:12;if(u.pos>hi)u.pos=lo;if(u.pos<lo)u.pos=hi;
 if(u.vert){g.position.set(u.line+u.dir*.42,0,u.pos);g.rotation.y=u.dir>0?-Math.PI/2:Math.PI/2}else{g.position.set(u.pos,0,u.line-u.dir*.42);g.rotation.y=u.dir>0?0:Math.PI}}}

/* ---- city plan from the economy ---- */
function plan(s){
 const out=[],add=(k,type,x,z,p={},ry=0)=>out.push({k,type,x,z,p,ry,sig:type+JSON.stringify(p)});
 const ch=s.choices||{},inc=s.ypc/100000;const lots=(x,z)=>[[x-1.5,z-1.5],[x+1.5,z-1.5],[x-1.5,z+1.5],[x+1.5,z+1.5]];
 // CBD towers: income and confidence
 const cbd=[[0,0],[-8,0],[0,-8],[-8,-8]].flatMap(([x,z])=>lots(x,z)).sort((a,b)=>Math.hypot(a[0]+4,a[1]+4)-Math.hypot(b[0]+4,b[1]+4));
 const nT=Math.round(cl(4+(inc-1)*30+(s.conf-45)/6,3,16)),nB=s.g>2.5?2:s.g>1?1:0;
 cbd.forEach(([x,z],i)=>{const r=rng(s.country+'t'+i);const h=Math.max(2,Math.round((2.5+inc*5.5)*(1.55-i/14)*(.7+r()*.6)));
  if(i<nT)add('c'+i,'tower',x,z,{h,w:+(1.5+r()*.8).toFixed(2),kind:r()<.5?'glass':'office',setback:r()<.5});
  else if(i<nT+nB)add('c'+i,'build',x,z);else add('c'+i,'plaza',x,z)});
 // government quarter
 add('parl','parliament',-9.4,7.6,{flag:s.flag});add('bank','cbank',-6,9.4);
 if(s.appr<35)add('protest','protest',-9.4,10.4,{n:Math.round(cl((35-s.appr)*1.2+8,8,36))});
 // industry: investment
 const ind=[[8,-16],[8,-8],[0,-16]].flatMap(([x,z])=>lots(x,z));const nF=Math.round(cl(3+(s.inv-14)*.9+(inc-1)*12,1,12));
 ind.forEach(([x,z],i)=>add('f'+i,i<nF?'factory':'empty',x,z,i<nF?{strike:s.pi>7&&i<2}:{}));
 // energy: infrastructure & choices
 const renew=ch.ipp===0,coal=!(renew&&s.infra>55);
 if(coal)add('coal','coal',-16,-16,{on:s.infra>=35});else add('coalgone','solar',-16,-16);
 if(renew||s.infra>52)add('solar','solar',-8,-16);else add('pw','trees',-8,-16,{n:6});
 const nW=Math.round(cl((s.infra-30)/5+(renew?4:0),0,9));for(let i=0;i<nW;i++)add('w'+i,'turbine',-19+i*3.4,-19.6);
 // port: trade
 const nC=Math.round(cl(2+s.ca*.4+(ch.ports===0?2:0)+(ch.tariff===1?1:0)+(inc-1)*5,1,5));
 for(let i=0;i<nC;i++)add('cr'+i,'crane',15.2,-6+i*3);add('cont','containers',14,-.5,{n:Math.round(cl(nC*7,6,36))});
 add('ship0','ship',21,0,{dir:1});if(nC>=3)add('ship1','ship',24,0,{dir:-1});if(nC>=5)add('ship2','ship',27,0,{dir:1});
 // homes: income
 let res=[[-16,-8],[-16,0],[-16,8],[-16,16],[-8,16],[0,16]];
 if(ch.cup===0){add('stad','stadium',-16,8);res=res.filter(b=>!(b[0]===-16&&b[1]===8))}
 if(s.human>58||ch.e_startup!=null){add('tech','tech',-16,16);res=res.filter(b=>!(b[0]===-16&&b[1]===16))}
 res.flatMap(([x,z])=>lots(x,z)).forEach(([x,z],i)=>{const r=rng(s.country+'h'+i);
  if(x===-9.5&&z===14.5)add('hosp','hospital',x,z);else if(x===-1.5&&z===14.5&&s.human>50)add('uni','uni',x,z);
  else if(inc>1.2&&r()<(inc-1.1)*1.5)add('h'+i,'apts',x,z,{h:Math.round(2+inc*2)});else add('h'+i,'houses',x,z,{q:inc>1.45?2:inc>1.15?1:0})});
 add('school','school',8,16);
 // townships: unemployment and inequality
 const tw=[[0,8],[8,8],[8,0]].flatMap(([x,z])=>lots(x,z));const share=cl((s.u-12)/30*.6+(s.gini-.5)*2,0,1),nS=Math.round(12*share);
 tw.forEach(([x,z],i)=>add('t'+i,i<nS?'shacks':inc>1.3?'houses':'rdp',x,z,inc>1.3&&i>=nS?{q:0}:{}));
 // parks: approval
 const nP=Math.round(cl(2+(s.appr-30)/6,1,8));for(let i=0;i<nP;i++)add('p'+i,'trees',10.4,-15+i*4.2,{n:4});
 return{out,cars:Math.round(cl(8+s.g*3+(inc-1)*28,4,36)),blackout:s.infra<35}}

/* ---- sync scene with plan, animating changes ---- */
function sync(s){const P=plan(s);blackout=P.blackout;const seen=new Set();let k=0;
 for(const it of P.out){seen.add(it.k);const cur=items.get(it.k);if(cur&&cur.sig===it.sig)continue;
  if(cur)remove(cur);const g=B[it.type](rng(s.country+'|'+it.k+'|'+it.sig),it.p);g.position.set(it.x,0,it.z);g.rotation.y=it.ry;scene.add(g);
  const delay=firstBuild?k*.03:k*.18;k++;g.scale.y=.001;anims.push({g,t:-delay,d:1.1,up:true});items.set(it.k,{g,sig:it.sig})}
 for(const[key,cur]of items)if(!seen.has(key)){remove(cur);items.delete(key)}
 setCars(P.cars);firstBuild=false}
function remove(cur){anims.push({g:cur.g,t:0,d:.6,up:false})}
function dispose(g){scene.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){for(const m of[].concat(o.material)){const i=lightMats.indexOf(m);if(i>=0){lightMats.splice(i,1);m.map&&m.map.dispose();m.emissiveMap&&m.emissiveMap.dispose();m.dispose()}}}})}
const ease=x=>{const c=1.7;x=x-1;return 1+(c+1)*x*x*x+c*x*x};

/* ---- setup & loop ---- */
function init(){
 ren=new T.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.outputEncoding=T.sRGBEncoding;
 box0.appendChild(ren.domElement);ren.domElement.style.touchAction='none';
 hud=document.createElement('div');hud.className='hud';box0.appendChild(hud);
 scene=new T.Scene();scene.background=new T.Color(0x9fd3ee);scene.fog=new T.Fog(0x9fd3ee,80,190);
 cam=new T.PerspectiveCamera(40,1,.5,500);cam.position.set(30,30,38);
 ctl=new T.OrbitControls(cam,ren.domElement);ctl.target.set(-3,0,0);ctl.enableDamping=true;ctl.enablePan=false;ctl.minDistance=14;ctl.maxDistance=85;ctl.maxPolarAngle=Math.PI*.45;ctl.autoRotate=true;ctl.autoRotateSpeed=.35;
 ctl.addEventListener('start',()=>{ctl.autoRotate=false;idle=0});
 hemi=new T.HemisphereLight(0xdff2ff,0x6a7d4a,.6);scene.add(hemi);
 sun=new T.DirectionalLight(0xfff2d8,1.1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=sc.bottom=-30;sc.right=sc.top=30;sc.near=1;sc.far=140;sun.shadow.bias=-.0006;scene.add(sun);scene.add(sun.target);
 base();clock=new T.Clock();
 new ResizeObserver(()=>{const w=box0.clientWidth,h=box0.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1?55:40;cam.updateProjectionMatrix()}).observe(box0);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&running)loop()});
 started=true}
const sky=new T.Color(),cDay=new T.Color(0x9fd3ee),cNight=new T.Color(0x0e1a2b),cDusk=new T.Color(0xf2a061),sunC=new T.Color();
let T0=0,acc=0;
function loop(){if(!running||document.hidden||!box0.isConnected){running=box0.isConnected&&running;return}
 requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);T0+=dt;const t=T0;
 // day–night: 120 s per day
 const ph=(t/120+.22)%1,e=Math.sin(ph*Math.PI*2),day=cl((e+.15)/.4,0,1),dusk=cl(1-Math.abs(e)/.3,0,1);
 sky.copy(cNight).lerp(cDay,day).lerp(cDusk,dusk*.45);scene.background.copy(sky);scene.fog.color.copy(sky);
 sun.position.set(Math.cos(ph*Math.PI*2)*45,Math.max(4,e*45),18);sun.intensity=.12+1.05*day;sunC.set(0xfff2d8).lerp(cDusk,dusk*.6);sun.color.copy(sunC);hemi.intensity=.22+.45*day;
 ocean.material.color.setHex(0x2a7fb0).lerp(cNight,(1-day)*.6);
 const nightI=(1-day)*(blackout?(Math.random()<.03?.6:.04):1.25);for(const m of lightMats)m.emissiveIntensity=nightI;
 // animations
 for(let i=anims.length-1;i>=0;i--){const a=anims[i];a.t+=dt;if(a.t<0)continue;const x=Math.min(1,a.t/a.d);
  if(a.up){a.g.scale.y=Math.max(.001,ease(x));if(x>.05&&x<.12&&!a.dust){a.dust=1;for(let j=0;j<4;j++)puff(a.g.position.clone().add(V((Math.random()-.5)*2,.2,(Math.random()-.5)*2)),0xc9b28d,.9)}}
  else a.g.scale.y=Math.max(.001,1-x);
  if(x>=1){if(!a.up)dispose(a.g);anims.splice(i,1)}}
 acc+=dt;const doEmit=acc>.12;if(doEmit)acc=0;
 for(const{g}of items.values()){const u=g.userData;if(u.tick)u.tick(dt,t);
  if(u.bob)g.traverse(o=>{if(o.userData.ph!=null)o.position.y=Math.abs(Math.sin(t*5+o.userData.ph))*.07});
  if(u.blink)u.blink.visible=Math.sin(t*3)>0;
  if(doEmit&&u.emit&&g.scale.y>.95)for(const em of u.emit)if(Math.random()<em.rate*.12*3)puff(g.localToWorld(em.p.clone()),em.col,em.s)}
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.l+=dt;const k=p.l/p.max;p.o.position.y+=dt*(.9-k*.3);p.o.position.x+=dt*p.vx;p.o.scale.setScalar(p.s*(.6+k*1.6));p.o.material.opacity=.5*(1-k);
  if(k>=1){scene.remove(p.o);p.o.material.dispose();parts.splice(i,1)}}
 moveCars(dt);
 idle+=dt;if(!ctl.autoRotate&&idle>10)ctl.autoRotate=true;
 ctl.update();ren.render(scene,cam)}
function hudHTML(s){const sc=s.prosperity??score(s).total;
 return`<span><b>${sc}</b> index</span><span>${r1(s.g)}% growth</span><span>${r1(s.pi)}% inflation</span><span>${r1(s.u)}% jobless</span>`}
return{attach(slot,s){if(!slot){running=false;return}if(!started)init();slot.appendChild(box0);hud.innerHTML=hudHTML(s);sync(s);if(!running){running=true;clock.getDelta();loop()}}}
})();
