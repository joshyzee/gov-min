/* ---- extra builders for the country map ---- */
B.headframe=(r,p)=>{const g=new T.Group(),st=mat(0x8a5a3c,{metalness:.3});for(const[x,z]of[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]]){const l=bx(.1,2.6,.1,st,x*.6,0,z*.6);g.add(l)}
 const brace=bx(.1,2.8,.1,st,.9,0,0);brace.rotation.z=.35;g.add(brace);const wh=mesh(new T.TorusGeometry(.4,.06,6,16),mat(0x3b3f44,{metalness:.6}),0,2.7,0);g.add(wh);
 g.add(bx(1.4,.6,1,mat(0x9aa0a6),-1.2,0,0));const heap=mesh(new T.ConeGeometry(1.1,1,10),mat(0x5a5048),1.3,.5,1);g.add(heap);
 g.userData.tick=(dt)=>{wh.rotation.z+=dt*1.5};return g};
B.fields=(r)=>{const g=new T.Group(),cols=[0xd8c35a,0x9bbf4a,0x7aa63c,0xc9a55a];for(let i=0;i<4;i++){const f=bx(1.15,.05,2.4,mat(cols[Math.floor(r()*4)]),-1.5+i*1.0,0,0);g.add(f);
 for(let j=0;j<5;j++)g.add(bx(.04,.07,2.3,mat(0x6b8f34),-1.85+i*1.0+j*.18,0,0))}
 for(let i=0;i<2;i++){g.add(cy(.28,.28,1.2,mat(0xd9dde0,{metalness:.5}),1.9,0,-1+i*.7,12));g.add(mesh(new T.ConeGeometry(.3,.3,12),mat(0xb8bec4,{metalness:.5}),1.9,1.35,-1+i*.7))}return g};
B.mast=(r)=>{const g=new T.Group();g.add(cy(.05,.12,3,mat(0xd0d4d8,{metalness:.5}),0,0,0,6));for(let i=0;i<3;i++){const d=bx(.25,.4,.08,mat(0xffffff),Math.cos(i*2.1)*.15,2.5,Math.sin(i*2.1)*.15);d.rotation.y=-i*2.1;g.add(d)}g.add(bx(.6,.4,.5,mat(0x9aa3ab),.6,0,0));return g};
B.pylons=(r)=>{const g=new T.Group(),m=mat(0x8e959b,{metalness:.6});for(let i=0;i<3;i++){const x=-1.4+i*1.4;g.add(cy(.04,.14,2,m,x,0,0,4));g.add(bx(.9,.06,.06,m,x,1.8,0));g.add(bx(.6,.06,.06,m,x,1.5,0))}g.add(bx(1.1,.9,1,mat(0xc7c2b6),0,0,1.1));return g};
B.desal=(r)=>{const g=new T.Group();g.add(bx(2.2,.7,1.2,mat(0xeef2f4),0,0,0));for(let i=0;i<3;i++)g.add(cy(.35,.35,.6,mat(0x6fa8c9,{roughness:.3}),-.8+i*.8,0,1,12));g.add(bx(.2,.1,2.4,mat(0x9aa3ab),1.3,0,0));return g};
B.dam=(r)=>{const g=new T.Group();const w=bx(3,1.1,.5,mat(0xbdb8ad),0,0,0);g.add(w);for(let i=0;i<3;i++)g.add(bx(.3,.6,.2,mat(0x9fc8e4,{roughness:.1}),-1+i,.2,.33));return g};
B.resort=(r)=>{const g=new T.Group();for(let i=0;i<3;i++){const h=.8+r()*.6;g.add(bx(.8,h,.7,mat(C.white),-1.1+i*1.1,0,0));g.add(bx(.85,.06,.75,mat(0x2e6f8e),-1.1+i*1.1,h,0))}
 g.add(bx(1.4,.04,.7,mat(0x4fb3e0,{roughness:.1}),0,0,1.1));g.add(tree(r,-1.4,1.2,.7));g.add(tree(r,1.4,1.2,.7));return g};
B.cluster=(r,p)=>{const g=new T.Group();const L=[[-1.05,-1.05],[1.05,-1.05],[-1.05,1.05],[1.05,1.05]];
 L.forEach(([x,z],i)=>{let o;if(i<p.t){o=B.tower(r,{h:Math.max(2,Math.round(p.h*(1.2-i*.18)*(.8+r()*.4))),w:+(1+r()*.4).toFixed(2),kind:r()<.5?'glass':'office',setback:p.h>9&&r()<.5})}
  else o=r()<p.sh?B.shacks(r):B.houses(r,{q:p.q});o.position.set(x,0,z);if(i>=p.t)o.scale.setScalar(.8);g.add(o)});return g};
B.factories=(r,p)=>{const g=new T.Group();for(let i=0;i<p.n;i++){const f=B.factory(r,{strike:p.strike});f.position.set(-.9+(i%2)*1.9,0,-.9+Math.floor(i/2)*1.9);f.scale.setScalar(.75);g.add(f);if(f.userData.emit){g.userData.emit=(g.userData.emit||[]).concat(f.userData.emit.map(e=>({p:e.p.clone().multiplyScalar(.75).add(f.position),col:e.col,s:e.s,rate:e.rate})))}}
 if(p.strike)g.userData.bob=true;return g};
B.portyard=(r,p)=>{const g=new T.Group();g.add(bx(3.4,.1,3.2,mat(0xb7b2a8),0,0,0));for(let i=0;i<p.n;i++){const c=B.crane(r);c.position.set(-.6,0,-1.2+i*.8);c.scale.setScalar(.6);g.add(c);const tk=c.userData.tick;g.userData.ticks=(g.userData.ticks||[]).concat(tk)}
 const ct=B.containers(r,{n:Math.min(18,p.n*5)});ct.position.set(-1,0.1,0);ct.scale.setScalar(.9);g.add(ct);g.userData.tick=(dt,t)=>{for(const f of g.userData.ticks)f(dt,t)};return g};
B.capitol=(r,p)=>{const g=new T.Group();const a=B.parliament(r,p);a.scale.setScalar(.6);a.position.set(-.3,0,-.5);g.add(a);const b=B.cbank(r);b.scale.setScalar(.6);b.position.set(.9,0,1.1);g.add(b);g.userData.tick=a.userData.tick;return g};
B.forest=(r)=>{const g=new T.Group();for(let i=0;i<9;i++)g.add(tree(r,(r()-.5)*3,(r()-.5)*3,1+r()*.6));return g};
B.lodge=(r)=>{const g=new T.Group();g.add(bx(1.2,.6,.8,mat(0x8a5a3c)));const rf=mesh(new T.ConeGeometry(.95,.6,4),mat(C.roof2),0,.9,0);rf.rotation.y=Math.PI/4;g.add(rf);g.add(tree(r,1,.8,.9));g.add(tree(r,-1,.9,.8));return g};
B.windrow=(r,p)=>{const g=new T.Group();for(let i=0;i<p.n;i++){const t=B.turbine(r);t.position.set(-1.2+(i%2)*2.4,0,-1.2+Math.floor(i/2)*1.6);g.add(t);g.userData.ticks=(g.userData.ticks||[]).concat(t.userData.tick)}g.userData.tick=(dt,t)=>{for(const f of g.userData.ticks)f(dt,t)};return g};

/* ---- country generation (deterministic from the country name) ---- */
const SPEC=['capital','port','mining','industry','farm','high','desert','lakes','green'];
const TILEC={capital:0x93c06b,port:0x9cc77a,mining:0xb39a72,industry:0xa7ab92,farm:0xcdc46c,high:0x7f9f69,desert:0xe2cb92,lakes:0x86c290,green:0x5fa85a};
let MAP=null,tiles,tileMesh,provLabels=[],sel=null,mode='prov',railLines=[],trains=[],shipPath=0;
const S3=Math.sqrt(3);
function genMap(name){const R=rng(name+'|map'),a=R()*6,b=R()*6,c=R()*6,RAD=10.5;const out=[];
 for(let q=-14;q<=14;q++)for(let r=-14;r<=14;r++){const x=S3*(q+r/2),z=1.5*r,d=Math.hypot(x,z),th=Math.atan2(z,x);
  const lim=RAD*(1+.17*Math.sin(3*th+a)+.1*Math.sin(5*th+b)+.06*Math.sin(7*th+c));if(d<lim)out.push({q,r,x,z,d,edge:lim-d})}
 // provinces: farthest-point seeds
 const seeds=[out.reduce((m,t)=>t.d<m.d?t:m,out[0])];
 while(seeds.length<9){let best=null,bd=-1;for(const t of out){const md=Math.min(...seeds.map(s=>Math.hypot(s.x-t.x,s.z-t.z)))+R()*.8;if(md>bd){bd=md;best=t}}seeds.push(best)}
 for(const t of out){let bi=0,bd=1e9;seeds.forEach((s,i)=>{const dd=Math.hypot(s.x-t.x,s.z-t.z)+(rng(name+t.q+','+t.r)()-.5)*1.2;if(dd<bd){bd=dd;bi=i}});t.seed=bi}
 // spec assignment: seed 0 (most central) = capital; most coastal = port; rest shuffled
 const coastShare=seeds.map((s,i)=>out.filter(t=>t.seed===i&&t.edge<1.6).length/Math.max(1,out.filter(t=>t.seed===i).length));
 const order=[0];const portSeed=coastShare.map((v,i)=>[v,i]).filter(x=>x[1]!==0).sort((a,b)=>b[0]-a[0])[0][1];order[1]=portSeed;
 const rest=seeds.map((_,i)=>i).filter(i=>i!==0&&i!==portSeed).sort(()=>R()-.5);
 const specOfSeed={};specOfSeed[0]=0;specOfSeed[portSeed]=1;rest.forEach((si,k)=>specOfSeed[si]=k+2);
 for(const t of out){t.prov=specOfSeed[t.seed];const sp=SPEC[t.prov];const n=rng(name+'h'+t.q+','+t.r)();
  t.h=.35+n*.12+(sp==='high'?.5+n*1.3:0)+(sp==='mining'?n*.25:0);t.lake=sp==='lakes'&&n<.22&&t.edge>1.2;if(t.lake)t.h=.18}
 const prov=SPEC.map((sp,i)=>{const ts=out.filter(t=>t.prov===i&&!t.lake);const s=seeds[Object.keys(specOfSeed).find(k=>specOfSeed[k]===i)];
  const cx=ts.reduce((a,t)=>a+t.x,0)/ts.length,cz=ts.reduce((a,t)=>a+t.z,0)/ts.length;
  ts.sort((p,q)=>Math.hypot(p.x-s.x,p.z-s.z)-Math.hypot(q.x-s.x,q.z-s.z));return{sp,seed:s,cx,cz,tiles:ts,coast:ts.filter(t=>t.edge<1.6).sort((p,q)=>p.edge-q.edge)}});
 return{tiles:out,prov,RAD}}

function buildMap(name){
 MAP=genMap(name);tiles=MAP.tiles;
 const geo=new T.CylinderGeometry(.97,1,1,6);geo.translate(0,.5,0);
 tileMesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.9,flatShading:true}),tiles.length);tileMesh.castShadow=false;tileMesh.receiveShadow=true;
 const m4=new T.Matrix4();tiles.forEach((t,i)=>{m4.makeScale(1,t.h,1);m4.setPosition(t.x,-.3,t.z);tileMesh.setMatrixAt(i,m4)});scene.add(tileMesh);
 const lakeM=new T.MeshStandardMaterial({color:0x3a8fc0,roughness:.15,metalness:.2});tiles.filter(t=>t.lake).forEach(t=>{const w=new T.Mesh(new T.CylinderGeometry(.99,.99,.08,6),lakeM);w.position.set(t.x,-.3+t.h+.02,t.z);scene.add(w)});
 // snow caps
 const snow=mat(0xf4f6f8);tiles.filter(t=>t.h>1.6).forEach(t=>{const s=mesh(new T.ConeGeometry(.6,.35,6),snow,t.x,-.3+t.h+.17,t.z);s.castShadow=false;scene.add(s)});
 // rail from capital to each provincial seed
 const rm=mat(0x5b4636),sm=mat(0x9aa0a6);railLines=[];
 MAP.prov.forEach((p,i)=>{if(i===0)return;const a=MAP.prov[0].seed,b=p.seed,pts=[];for(let k=0;k<=24;k++){const x=a.x+(b.x-a.x)*k/24,z=a.z+(b.z-a.z)*k/24;pts.push(V(x,topAt(x,z)+.04,z))}
  for(let k=0;k<24;k++){const p0=pts[k],p1=pts[k+1],len=p0.distanceTo(p1);const seg=new T.Mesh(new T.BoxGeometry(.14,.05,len+.02),rm);seg.position.copy(p0).lerp(p1,.5);seg.lookAt(p1);seg.receiveShadow=true;scene.add(seg)}
  railLines.push({prov:i,pts})});
 // labels
 const lw=box0.querySelector('.labels');lw.innerHTML='';provLabels=MAP.prov.map((p,i)=>{const b=document.createElement('button');b.className='plabel';b.dataset.p=i;b.onclick=()=>select(i);lw.appendChild(b);return b});
}
function topAt(x,z){let best=null,bd=1e9;for(const t of tiles){const d=(t.x-x)**2+(t.z-z)**2;if(d<bd){bd=d;best=t}}return best?-.3+best.h:0}
const ramp=(v)=>{const c=new T.Color();const a=new T.Color(0xd64532),m=new T.Color(0xf2c14e),g=new T.Color(0x3a9d5d);return v<.5?c.copy(a).lerp(m,v*2):c.copy(m).lerp(g,(v-.5)*2)};
let PV=null;
function paint(){if(!tileMesh)return;const col=new T.Color();
 tiles.forEach((t,i)=>{const P=PV&&PV[t.prov];let c;
  if(mode==='prov'||!P)c=col.setHex(TILEC[SPEC[t.prov]]);
  else if(mode==='inc')c=ramp(cl((P.inc-.6)/.9,0,1));else if(mode==='u')c=ramp(cl(1-(P.u-5)/40,0,1));else c=ramp(cl((P.avg-20)/60,0,1));
  c=c.clone().offsetHSL(0,0,(rng(t.q+','+t.r)()-.5)*.05);if(sel!=null&&t.prov!==sel)c.multiplyScalar(.55);if(sel!=null&&t.prov===sel)c.offsetHSL(0,0,.06);
  tileMesh.setColorAt(i,c)});tileMesh.instanceColor.needsUpdate=true}
