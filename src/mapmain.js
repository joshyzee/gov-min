/* ---- what stands on the map, from the economy ---- */
const SC=.38;
function plan(s){const out=[],used=new Set(),ch=s.choices||{},inc=s.ypc/100000,renew=ch.ipp===0;
 const put=(k,type,t,p={},sc=SC)=>{if(!t)return;used.add(t);out.push({k,type,t,p,sc,sig:type+JSON.stringify(p)})};
 const take=(list)=>list.find(t=>!used.has(t));
 MAP.prov.forEach((M,i)=>{const P=s.prov[i],ip=P.inc*inc,T=M.tiles,k=x=>'p'+i+x;
  const nCl=i===0?3:P.pop>.11?2:1;
  for(let c=0;c<nCl;c++)put(k('c'+c),'cluster',take(T),{t:Math.round(cl((ip-.55)*5+(i===0?1.5:0)-c*.8,0,4)),h:Math.round((2+ip*5)*(i===0?1.3:1)),sh:+cl((P.u-12)/35,0,.9).toFixed(1),q:ip>1.4?2:ip>1.1?1:0});
  const nS=P.u>38?3:P.u>28?2:P.u>18?1:0;for(let c=0;c<nS;c++)put(k('s'+c),'shacks',take(T),{});
  if(P.inf.health>55||i===0)put(k('hosp'),'hospital',take(T),{},.32);
  if(P.inf.schools>55)put(k('sch'),'school',take(T),{},.3);
  if(i===0){put('capitol','capitol',take(T),{flag:s.flag});if(s.appr<35)put('protest','protest',take(T),{n:Math.round(cl((35-s.appr)+10,10,30))},.5);
   if(ch.cup===0)put('stad','stadium',take(T),{},.3);if(s.human>50)put('uni','uni',take(T),{},.34);if(s.human>58||ch.e_startup!=null)put('tech','tech',take(T),{},.34)}
  const sp=SPEC[i];
  if(sp==='port'){const n=Math.round(cl(1+s.ca*.4+(ch.ports===0?2:0)+(ch.tariff===1?1:0)+(inc-1)*4,1,4));put('yard','portyard',take(M.coast)||take(T),{n},.42);
   if(s.infra>50||renew)put('wind1','windrow',take(M.coast.slice(2))||take(T),{n:Math.round(cl((s.infra-40)/8+(renew?2:0),2,4))},.3)}
  if(sp==='mining'){const n=Math.round(cl(1+(s.inv-14)*.4,1,3));for(let c=0;c<n;c++)put(k('m'+c),'headframe',take(T.slice(2)),{},.36);
   if(!(renew&&P.inf.power>55))put('coal','coal',take(T.slice(1)),{on:P.inf.power>=35},.36)}
  if(sp==='industry'){const n=Math.round(cl(1+(s.inv-14)*.4+(inc-1)*5,1,3));for(let c=0;c<n;c++)put(k('f'+c),'factories',take(T),{n:Math.round(cl(2+(ip-1)*3,1,4)),strike:s.pi>7&&c===0},.42)}
  if(sp==='farm'){const n=3+(P.inf.water>55?1:0);for(let c=0;c<n;c++)put(k('fd'+c),'fields',take(T.slice(1)),{},.4)}
  if(sp==='high'){put(k('lodge'),'lodge',take(T.slice(2)),{},.36);put(k('fo'),'forest',take(T.slice(3)),{},.4)}
  if(sp==='desert'){const n=Math.round(cl((P.inf.power-30)/15+(renew?2:0),0,4));for(let c=0;c<n;c++)put(k('sol'+c),'solar',take(T.slice(1)),{},.34);
   if(P.inf.power>40||renew)put(k('wr'),'windrow',take(T.slice(2)),{n:renew?4:2},.3)}
  if(sp==='lakes'){put(k('dam'),'dam',take(T.slice(1)),{},.4);put(k('fd'),'fields',take(T.slice(2)),{},.4)}
  if(sp==='green'){put(k('fo1'),'forest',take(T.slice(1)),{},.4);put(k('fo2'),'forest',take(T.slice(3)),{},.4);const n=s.appr>50?2:1;for(let c=0;c<n;c++)put(k('rs'+c),'resort',take(M.coast)||take(T),{},.36)}
 });
 const nYard=(out.find(o=>o.k==='yard')||{p:{n:1}}).p.n;
 const PM={dam:['dam',{}],solar:['solar',{}],port:['portyard',{n:2}],hosp:['hospital',{}],uni:['uni',{}],fibre:['mast',{}],house:['houses',{q:1}],sez:['factories',{n:3}],grid:['pylons',{}],desal:['desal',{}]};
 (s.projects||[]).forEach(x=>{const M=MAP.prov[x.pr];if(!M)return;if(x.st==='build')put('pj'+x.id,'build',take(M.tiles),{},.3);else if(PM[x.t])put('pj'+x.id,PM[x.t][0],take(M.tiles),PM[x.t][1],.35)});
 return{out,ships:nYard>=3?3:nYard>=2?2:1,trains:MAP.prov.map((_,i)=>{const t=s.prov[i].inf.transport;return t>65?2:t>35?1:0}),black:s.prov.map(P=>P.inf.power<35)}}

let provBlack=[],nShips=1,ships=[],onSel=null,camGoal=null;
function sync(s){if(!MAP||MAP.name!==s.country){clearMap();buildMap(s.country);MAP.name=s.country;firstBuild=true}
 PV=s.prov;const P=plan(s);provBlack=P.black;const seen=new Set();let k=0;
 for(const it of P.out){seen.add(it.k);const cur=items.get(it.k);if(cur&&cur.sig===it.sig)continue;if(cur)remove(cur);
  curProv=it.t.prov;const g=B[it.type](rng(s.country+'|'+it.k+'|'+it.sig),it.p);g.scale.setScalar(it.sc);
  const w=new T.Group();w.add(g);w.position.set(it.t.x,-.3+it.t.h,it.t.z);w.rotation.y=(Math.floor(rng(it.k)()*6))*Math.PI/3;scene.add(w);
  const delay=firstBuild?k*.02:k*.15;k++;w.scale.y=.001;anims.push({g:w,t:-delay,d:1.1,up:true});items.set(it.k,{g:w,inner:g,sig:it.sig})}
 for(const[key,cur]of items)if(!seen.has(key)){remove(cur);items.delete(key)}
 setShips(P.ships);setTrains(P.trains);paint();firstBuild=false}
function clearMap(){for(const[,c]of items)dispose(c.g);items.clear();for(const o of[...scene.children])if(!o.isLight&&o!==ocean&&o!==sun.target){scene.remove(o)}ships=[];trains=[];sel=null}
function setShips(n){while(ships.length<n){curProv=1;const g=B.ship(rng('ship'+ships.length),{dir:1});g.userData.tick=null;g.scale.setScalar(.35);g.userData.off=ships.length*2.1;scene.add(g);ships.push(g)}while(ships.length>n)scene.remove(ships.pop())}
function setTrains(arr){for(const tr of trains)scene.remove(tr.g);trains=[];
 railLines.forEach(L=>{const n=arr[L.prov];for(let j=0;j<n;j++){const g=new T.Group(),cols=[0xd6452f,0xe9ecef,0x2e6f8e];for(let c=0;c<3;c++){const car=bx(.22,.16,.5,mat(cols[c===0?0:j%2+1]),0,0,-c*.55);g.add(car)}scene.add(g);trains.push({g,L,u:j*.5,sp:.05+.02*j})}})}
function select(i){sel=(i===sel?null:i);paint();if(sel==null)camGoal={t:V(0,0,1),d:47};else{const p=MAP.prov[sel];camGoal={t:V(p.cx,0,p.cz),d:16}}ctl.autoRotate=false;idle=-1e9;
 box0.querySelector('.reset').hidden=sel==null;onSel&&onSel(sel)}

/* ---- setup & loop ---- */
function init(){
 ren=new T.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.outputEncoding=T.sRGBEncoding;
 box0.appendChild(ren.domElement);ren.domElement.style.touchAction='none';
 const lab=document.createElement('div');lab.className='labels';box0.appendChild(lab);
 hud=document.createElement('div');hud.className='hud';box0.appendChild(hud);
 const ctr=document.createElement('div');ctr.className='mapctl';ctr.innerHTML=`<div class="seg">${[['prov','Provinces'],['inc','Income'],['u','Jobs'],['infra','Infrastructure']].map(([m,l])=>`<button data-m="${m}" class="${m==='prov'?'on':''}">${l}</button>`).join('')}</div><button class="reset" hidden>Whole country</button>`;box0.appendChild(ctr);
 ctr.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;ctr.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===b));paint();labelTxt()});
 ctr.querySelector('.reset').onclick=()=>select(sel);
 scene=new T.Scene();scene.background=new T.Color(0x9fd3ee);scene.fog=new T.Fog(0x9fd3ee,60,150);
 cam=new T.PerspectiveCamera(40,1,.3,400);cam.position.set(0,36,31);
 ctl=new T.OrbitControls(cam,ren.domElement);ctl.target.set(0,0,1);ctl.enableDamping=true;ctl.enablePan=true;ctl.screenSpacePanning=false;ctl.minDistance=6;ctl.maxDistance=60;ctl.maxPolarAngle=Math.PI*.42;ctl.autoRotate=true;ctl.autoRotateSpeed=.3;
 ctl.addEventListener('start',()=>{ctl.autoRotate=false;idle=0;camGoal=null});
 hemi=new T.HemisphereLight(0xdff2ff,0x6a7d4a,.6);scene.add(hemi);
 sun=new T.DirectionalLight(0xfff2d8,1.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=sc.bottom=-20;sc.right=sc.top=20;sc.near=1;sc.far=120;sun.shadow.bias=-.0005;scene.add(sun);scene.add(sun.target);
 ocean=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshStandardMaterial({color:0x2a7fb0,roughness:.18,metalness:.2}));ocean.rotation.x=-Math.PI/2;ocean.position.y=-.12;ocean.receiveShadow=true;scene.add(ocean);
 clock=new T.Clock();
 // tap to pick a province
 const ray=new T.Raycaster(),v2=new T.Vector2();let down=null;
 ren.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
 ren.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>8)return;const r=ren.domElement.getBoundingClientRect();
  v2.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(v2,cam);const h=ray.intersectObject(tileMesh)[0];if(h&&h.instanceId!=null)select(tiles[h.instanceId].prov===sel?sel:tiles[h.instanceId].prov)});
 new ResizeObserver(()=>{const w=box0.clientWidth,h=box0.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<1?52:38;cam.updateProjectionMatrix()}).observe(box0);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&running)loop()});
 started=true}
function labelTxt(){if(!PV)return;provLabels.forEach((b,i)=>{const P=PV[i];const m=mode==='inc'?` · ${Math.round(P.inc*100)}`:mode==='u'?` · ${r1(P.u)}%`:mode==='infra'?` · ${Math.round(P.avg)}`:'';b.textContent=P.name+m;b.classList.toggle('on',i===sel)})}
const sky=new T.Color(),cDay=new T.Color(0x9fd3ee),cNight=new T.Color(0x0e1a2b),cDusk=new T.Color(0xf2a061),sunC=new T.Color(),pv=new T.Vector3();
let T0=0,acc=0;
function loop(){if(!running||document.hidden||!box0.isConnected){running=box0.isConnected&&running;return}
 requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);T0+=dt;const t=T0;
 const ph=(t/150+.22)%1,e=Math.sin(ph*Math.PI*2),day=cl((e+.15)/.4,0,1),dusk=cl(1-Math.abs(e)/.3,0,1);
 sky.copy(cNight).lerp(cDay,day).lerp(cDusk,dusk*.45);scene.background.copy(sky);scene.fog.color.copy(sky);
 sun.position.set(Math.cos(ph*Math.PI*2)*35,Math.max(4,e*35),14);sun.intensity=.15+1.05*day;sunC.set(0xfff2d8).lerp(cDusk,dusk*.6);sun.color.copy(sunC);hemi.intensity=.25+.45*day;
 ocean.material.color.setHex(0x2a7fb0).lerp(cNight,(1-day)*.6);
 const night=1-day;for(const m of lightMats){const b=provBlack[m.userData.prov];m.emissiveIntensity=night*(b?(Math.random()<.03?.6:.04):1.25)}
 for(let i=anims.length-1;i>=0;i--){const a=anims[i];a.t+=dt;if(a.t<0)continue;const x=Math.min(1,a.t/a.d);
  if(a.up){a.g.scale.y=Math.max(.001,ease(x));if(x>.05&&!a.dust){a.dust=1;for(let j=0;j<3;j++)puff(a.g.position.clone().add(V((Math.random()-.5),.1,(Math.random()-.5))),0xc9b28d,.35)}}
  else a.g.scale.y=Math.max(.001,1-x);if(x>=1){if(!a.up)dispose(a.g);anims.splice(i,1)}}
 acc+=dt;const doEmit=acc>.15;if(doEmit)acc=0;
 for(const{inner:g}of items.values()){const u=g.userData;if(u.tick)u.tick(dt,t);
  if(u.bob)g.traverse(o=>{if(o.userData.ph!=null)o.position.y=Math.abs(Math.sin(t*5+o.userData.ph))*.07});
  if(u.blink)u.blink.visible=Math.sin(t*3)>0;
  if(doEmit&&u.emit&&g.parent.scale.y>.95)for(const em of u.emit)if(Math.random()<em.rate*.3)puff(g.localToWorld(em.p.clone()),em.col,em.s*.4)}
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.l+=dt;const k=p.l/p.max;p.o.position.y+=dt*(.5-k*.15);p.o.position.x+=dt*p.vx*.4;p.o.scale.setScalar(p.s*(.6+k*1.6));p.o.material.opacity=.5*(1-k);
  if(k>=1){scene.remove(p.o);p.o.material.dispose();parts.splice(i,1)}}
 const Rs=(MAP?MAP.RAD:10)+3.2;ships.forEach((g,j)=>{const a=t*.04*(j%2?-1:1)+g.userData.off;g.position.set(Math.cos(a)*Rs,-.1+Math.sin(t+j)*.02,Math.sin(a)*Rs);g.rotation.y=-a+(j%2?0:Math.PI)});
 for(const tr of trains){tr.u=(tr.u+dt*tr.sp)%2;const f=tr.u<1?tr.u:2-tr.u,pts=tr.L.pts,x=f*(pts.length-1),i0=Math.min(pts.length-2,Math.floor(x));pv.copy(pts[i0]).lerp(pts[i0+1],x-i0);tr.g.position.copy(pv).add(V(0,.1,0));tr.g.lookAt(tr.u<1?pts[i0+1].clone().add(V(0,.1,0)):pts[i0].clone().add(V(0,.1,0)))}
 if(camGoal){ctl.target.lerp(camGoal.t,.08);const dir=cam.position.clone().sub(ctl.target);const d=dir.length();dir.setLength(d+(camGoal.d-d)*.08);cam.position.copy(ctl.target).add(dir);if(Math.abs(d-camGoal.d)<.2&&ctl.target.distanceTo(camGoal.t)<.1)camGoal=null}
 idle+=dt;if(!ctl.autoRotate&&idle>12&&sel==null)ctl.autoRotate=true;
 ctl.update();ren.render(scene,cam);
 if(MAP){const W=box0.clientWidth,H=box0.clientHeight;MAP.prov.forEach((p,i)=>{pv.set(p.cx,topAt(p.cx,p.cz)+1.1,p.cz).project(cam);const b=provLabels[i];if(!b)return;
  const vis=pv.z<1&&Math.abs(pv.x)<1.1&&Math.abs(pv.y)<1.1;b.style.display=vis?'':'none';b.style.transform=`translate(${(pv.x*.5+.5)*W}px,${(-pv.y*.5+.5)*H}px) translate(-50%,-50%)`})}}
function hudHTML(s){const sc=s.prosperity??score(s).total;return`<span><b>${sc}</b> index</span><span>${r1(s.g)}% growth</span><span>${r1(s.pi)}% inflation</span><span>${r1(s.u)}% jobless</span>`}
return{attach(slot,s){if(!slot){running=false;return}if(!started)init();slot.appendChild(box0);hud.innerHTML=hudHTML(s);sync(s);labelTxt();if(!running){running=true;clock.getDelta();loop()}},
 onSelect(f){onSel=f},select(i){if(i!==sel)select(i)},get sel(){return sel}}
})();
