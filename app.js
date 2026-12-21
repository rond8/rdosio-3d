import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {TransformControls} from 'three/addons/controls/TransformControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';

const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const KEY='rdosio3d.scene';
const FOV=50,H=10;

const view=$('#viewport'),canvas=$('#gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x3a3a3a);
const world=new THREE.Group();
scene.add(world);
const objects=[];

const persp=new THREE.PerspectiveCamera(FOV,1,0.05,1000);
persp.position.set(6,5,8);
const ortho=new THREE.OrthographicCamera(-1,1,1,-1,-500,1000);
let cam=persp;

const controls=new OrbitControls(cam,canvas);
controls.enableDamping=true;
controls.dampingFactor=0.12;
controls.target.set(0,0.5,0);
controls.update();

const amb=new THREE.AmbientLight(0xffffff,0.45);
scene.add(amb);
const sun=new THREE.DirectionalLight(0xffffff,2.2);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-15;
sun.shadow.camera.right=15;
sun.shadow.camera.top=15;
sun.shadow.camera.bottom=-15;
sun.shadow.camera.near=0.5;
sun.shadow.camera.far=60;
sun.shadow.bias=-0.0004;
sun.shadow.normalBias=0.02;
scene.add(sun,sun.target);
const L={az:45,el:55};
function placeSun(){
  const a=THREE.MathUtils.degToRad(L.az),e=THREE.MathUtils.degToRad(L.el),d=20;
  sun.position.set(Math.sin(a)*Math.cos(e)*d,Math.sin(e)*d,Math.cos(a)*Math.cos(e)*d);
}
placeSun();

const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200).rotateX(-Math.PI/2),new THREE.ShadowMaterial({opacity:0.35}));
floor.position.y=-0.002;
floor.receiveShadow=true;
scene.add(floor);

const grid=new THREE.Group();
grid.add(new THREE.GridHelper(60,60,0x777777,0x4b4b4b));
const axisX=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-30,0.001,0),new THREE.Vector3(30,0.001,0)]),new THREE.LineBasicMaterial({color:0xb3402f}));
const axisZ=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0.001,-30),new THREE.Vector3(0,0.001,30)]),new THREE.LineBasicMaterial({color:0x4a8fd0}));
grid.add(axisX,axisZ);
scene.add(grid);

const tc=new TransformControls(cam,canvas);
tc.setSize(0.8);
scene.add(tc);

let sel=null,tool='select',box=null,dragged=false,moved=false;

function resize(){
  const w=view.clientWidth,h=view.clientHeight;
  if(!w||!h)return;
  renderer.setSize(w,h,false);
  persp.aspect=w/h;
  persp.updateProjectionMatrix();
  const a=w/h;
  ortho.left=-H*a/2;ortho.right=H*a/2;ortho.top=H/2;ortho.bottom=-H/2;
  ortho.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(view);

function toast(msg){
  const t=$('#toast');
  t.textContent=msg;
  t.classList.add('show');
  clearTimeout(toast.id);
  toast.id=setTimeout(()=>t.classList.remove('show'),2600);
}

function download(blob,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}

const PRIMS={
  Cube:()=>new THREE.BoxGeometry(1,1,1),
  Sphere:()=>new THREE.SphereGeometry(0.5,48,32),
  Cylinder:()=>new THREE.CylinderGeometry(0.5,0.5,1,48),
  Cone:()=>new THREE.ConeGeometry(0.5,1,48),
  Torus:()=>new THREE.TorusGeometry(0.5,0.18,24,64),
  Plane:()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2)
};
const REST={Cube:0.5,Sphere:0.5,Cylinder:0.5,Cone:0.5,Torus:0.68,Plane:0};
const ICON={Cube:'\u25A3',Sphere:'\u25CF',Cylinder:'\u25AD',Cone:'\u25B2',Torus:'\u25CE',Plane:'\u25B1'};

function uniq(base){
  const names=new Set(objects.map(o=>o.name));
  if(!names.has(base))return base;
  let i=1;
  const f=n=>base+'.'+String(n).padStart(3,'0');
  while(names.has(f(i)))i++;
  return f(i);
}

function mats(o){
  const s=new Set();
  o.traverse(c=>{
    if(c.isMesh||c.isLine||c.isPoints)[].concat(c.material).forEach(m=>m&&s.add(m));
  });
  return [...s];
}

function makePrim(type){
  const mat=new THREE.MeshStandardMaterial({color:0xcccccc,roughness:0.5,metalness:0,side:type==='Plane'?THREE.DoubleSide:THREE.FrontSide});
  const m=new THREE.Mesh(PRIMS[type](),mat);
  m.castShadow=true;
  m.receiveShadow=true;
  m.userData.prim=type;
  m.name=uniq(type);
  return m;
}

function addObject(o){
  world.add(o);
  objects.push(o);
}

function snap(){
  return{
    sel,
    list:objects.map(o=>({
      o,n:o.name,v:o.visible,
      p:o.position.toArray(),
      r:[o.rotation.x,o.rotation.y,o.rotation.z],
      s:o.scale.toArray(),
      m:mats(o).map(m=>({m,c:m.color?m.color.getHex():null,ro:m.roughness,me:m.metalness,w:!!m.wireframe}))
    }))
  };
}

function restore(st){
  objects.forEach(o=>world.remove(o));
  objects.length=0;
  st.list.forEach(e=>{
    const o=e.o;
    o.name=e.n;
    o.visible=e.v;
    o.position.fromArray(e.p);
    o.rotation.set(e.r[0],e.r[1],e.r[2]);
    o.scale.fromArray(e.s);
    e.m.forEach(x=>{
      if(x.c!==null)x.m.color.setHex(x.c);
      if(x.ro!==undefined)x.m.roughness=x.ro;
      if(x.me!==undefined)x.m.metalness=x.me;
      x.m.wireframe=x.w;
    });
    world.add(o);
    objects.push(o);
  });
  select(st.sel&&objects.includes(st.sel)?st.sel:null);
}

let hist=[],hi=-1;
function commit(){
  hist=hist.slice(0,hi+1);
  hist.push(snap());
  if(hist.length>100)hist.shift();
  hi=hist.length-1;
}
function undo(){
  if(hi>0){hi--;restore(hist[hi]);}
}
function redo(){
  if(hi<hist.length-1){hi++;restore(hist[hi]);}
}

function applyTool(){
  if(tool!=='select')tc.setMode(tool);
  const on=!!sel&&tool!=='select'&&sel.visible;
  tc.visible=on;
  tc.enabled=on;
  $$('[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===tool));
}
function setTool(t){
  tool=t;
  applyTool();
}

function select(o){
  sel=o;
  if(box){scene.remove(box);box.geometry.dispose();box=null;}
  if(o){
    tc.attach(o);
    box=new THREE.BoxHelper(o,0xe87d0d);
    scene.add(box);
  }else tc.detach();
  applyTool();
  renderOutliner();
  refresh();
}

function renderOutliner(){
  const ul=$('#outliner');
  ul.textContent='';
  objects.forEach(o=>{
    const li=document.createElement('li');
    if(o===sel)li.className='on';
    const ic=document.createElement('i');
    ic.textContent=o.userData.prim?ICON[o.userData.prim]:'\u25C6';
    const nm=document.createElement('span');
    nm.textContent=o.name;
    const ey=document.createElement('button');
    ey.textContent=o.visible?'\u25C9':'\u25CB';
    ey.title='Toggle visibility';
    ey.setAttribute('aria-label','Toggle visibility');
    ey.onclick=e=>{
      e.stopPropagation();
      o.visible=!o.visible;
      applyTool();
      renderOutliner();
      commit();
    };
    li.onclick=()=>select(o);
    li.append(ic,nm,ey);
    ul.append(li);
  });
  if(!objects.length){
    const li=document.createElement('li');
    li.className='empty';
    li.textContent='Scene is empty. Use Add to create objects.';
    ul.append(li);
  }
  $('#stat').textContent=objects.length+(objects.length===1?' object':' objects');
}

const rnd=(v,d)=>{const k=Math.pow(10,d);return Math.round(v*k)/k;};
function setVal(i,v){
  if(document.activeElement!==i)i.value=v;
}

function refresh(){
  const has=!!sel;
  $('#pempty').hidden=has;
  $('#pbody').hidden=!has;
  if(!sel)return;
  setVal($('#p-name'),sel.name);
  $$('[data-t]').forEach(i=>{
    const t=i.dataset.t,k=+i.dataset.i;
    let v;
    if(t==='position')v=sel.position.getComponent(k);
    else if(t==='scale')v=sel.scale.getComponent(k);
    else v=THREE.MathUtils.radToDeg([sel.rotation.x,sel.rotation.y,sel.rotation.z][k]);
    setVal(i,rnd(v,t==='rotation'?2:3));
  });
  const m=mats(sel).find(x=>x.color);
  $('#matbox').hidden=!m;
  if(m){
    setVal($('#p-color'),'#'+m.color.getHexString());
    setVal($('#p-rough'),m.roughness!==undefined?m.roughness:0.5);
    setVal($('#p-metal'),m.metalness!==undefined?m.metalness:0);
    $('#o-rough').textContent=rnd(+$('#p-rough').value,2);
    $('#o-metal').textContent=rnd(+$('#p-metal').value,2);
    $('#p-wire').checked=!!m.wireframe;
  }
}

$('#p-name').addEventListener('input',e=>{
  if(!sel)return;
  sel.name=e.target.value||'Object';
  renderOutliner();
});
$('#p-name').addEventListener('change',commit);

$$('[data-t]').forEach(i=>{
  i.addEventListener('input',()=>{
    if(!sel)return;
    const v=parseFloat(i.value);
    if(isNaN(v))return;
    const k=+i.dataset.i,t=i.dataset.t;
    if(t==='position')sel.position.setComponent(k,v);
    else if(t==='scale'){if(v!==0)sel.scale.setComponent(k,v);}
    else{
      const a=[sel.rotation.x,sel.rotation.y,sel.rotation.z];
      a[k]=THREE.MathUtils.degToRad(v);
      sel.rotation.set(a[0],a[1],a[2]);
    }
  });
  i.addEventListener('change',()=>{refresh();commit();});
});

function eachMat(fn){
  if(sel)mats(sel).forEach(fn);
}
$('#p-color').addEventListener('input',e=>eachMat(m=>{if(m.color)m.color.set(e.target.value);}));
$('#p-color').addEventListener('change',commit);
$('#p-rough').addEventListener('input',e=>{
  $('#o-rough').textContent=rnd(+e.target.value,2);
  eachMat(m=>{if('roughness' in m)m.roughness=+e.target.value;});
});
$('#p-rough').addEventListener('change',commit);
$('#p-metal').addEventListener('input',e=>{
  $('#o-metal').textContent=rnd(+e.target.value,2);
  eachMat(m=>{if('metalness' in m)m.metalness=+e.target.value;});
});
$('#p-metal').addEventListener('change',commit);
$('#p-wire').addEventListener('change',e=>{
  eachMat(m=>{m.wireframe=e.target.checked;});
  commit();
});

tc.addEventListener('dragging-changed',e=>{
  controls.enabled=!e.value;
  if(e.value){dragged=true;moved=false;}
  else{
    setTimeout(()=>{dragged=false;},0);
    if(moved){moved=false;commit();}
  }
});
tc.addEventListener('objectChange',()=>{moved=true;refresh();});

function setCamera(kind){
  const toOrtho=kind==='ortho';
  if(toOrtho===(cam===ortho)){syncCamUI();return;}
  const t=controls.target;
  const dir=cam.position.clone().sub(t);
  const dist=dir.length();
  dir.normalize();
  const k=2*Math.tan(THREE.MathUtils.degToRad(FOV/2));
  if(toOrtho){
    ortho.zoom=H/(dist*k);
    ortho.position.copy(cam.position);
    ortho.quaternion.copy(cam.quaternion);
    cam=ortho;
  }else{
    const d=H/(ortho.zoom*k);
    persp.position.copy(t).addScaledVector(dir,d);
    persp.quaternion.copy(cam.quaternion);
    cam=persp;
  }
  cam.updateProjectionMatrix();
  controls.object=cam;
  tc.camera=cam;
  controls.update();
  syncCamUI();
}
function syncCamUI(){
  const o=cam===ortho;
  $('#s-cam').value=o?'ortho':'persp';
  $('#camBtn').textContent=o?'O':'P';
}

function addPrim(type){
  if(!PRIMS[type])return;
  const m=makePrim(type);
  m.position.set(0,REST[type],0);
  while(objects.some(o=>o.position.distanceTo(m.position)<0.3))m.position.x+=1.2;
  addObject(m);
  select(m);
  commit();
}

function duplicate(){
  if(!sel)return;
  const c=sel.clone(true);
  c.traverse(n=>{
    if(n.isMesh)n.material=Array.isArray(n.material)?n.material.map(m=>m.clone()):n.material.clone();
  });
  c.name=uniq(sel.name.replace(/\.\d{3}$/,''));
  c.position.x+=0.6;
  addObject(c);
  select(c);
  setTool('translate');
  commit();
}

function del(){
  if(!sel)return;
  const i=objects.indexOf(sel);
  world.remove(sel);
  objects.splice(i,1);
  select(null);
  commit();
}

function newScene(){
  objects.forEach(o=>world.remove(o));
  objects.length=0;
  select(null);
  commit();
}

function frame(){
  if(!sel)return;
  const b=new THREE.Box3().setFromObject(sel);
  if(b.isEmpty())return;
  const c=b.getCenter(new THREE.Vector3());
  const size=b.getSize(new THREE.Vector3());
  const delta=c.clone().sub(controls.target);
  cam.position.add(delta);
  controls.target.copy(c);
  if(cam===persp){
    const dir=cam.position.clone().sub(c).normalize();
    const d=Math.max(size.x,size.y,size.z,0.5)*2.2;
    cam.position.copy(c).addScaledVector(dir,d);
  }
  controls.update();
}

const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
let down=null;
canvas.addEventListener('pointerdown',e=>{
  down={x:e.clientX,y:e.clientY,g:!!sel&&tool!=='select'&&tc.axis!==null};
});
canvas.addEventListener('pointerup',e=>{
  if(!down||e.button!==0)return;
  const d=Math.hypot(e.clientX-down.x,e.clientY-down.y);
  const g=down.g;
  down=null;
  if(d>5||g||dragged)return;
  const r=canvas.getBoundingClientRect();
  ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(ndc,cam);
  const hit=ray.intersectObjects(objects.filter(o=>o.visible),true)[0];
  if(!hit){select(null);return;}
  let o=hit.object;
  while(o&&!objects.includes(o))o=o.parent;
  select(o||null);
});

const gltfLoader=new GLTFLoader();
const objLoader=new OBJLoader();

function prep(o){
  o.traverse(c=>{if(c.isMesh){c.castShadow=true;c.receiveShadow=true;}});
}
function toStd(m){
  return new THREE.MeshStandardMaterial({color:m&&m.color?m.color.clone():new THREE.Color(0xcccccc),roughness:0.6,metalness:0,side:THREE.DoubleSide});
}
function addModel(root,name){
  const w=new THREE.Group();
  w.add(root);
  w.userData.kind='model';
  w.name=uniq(name);
  prep(w);
  let b=new THREE.Box3().setFromObject(w);
  const s=b.getSize(new THREE.Vector3());
  const m=Math.max(s.x,s.y,s.z);
  if(m>20||(m>0&&m<0.2))w.scale.multiplyScalar(2/m);
  b=new THREE.Box3().setFromObject(w);
  if(!b.isEmpty()){
    const c=b.getCenter(new THREE.Vector3());
    w.position.set(-c.x,-b.min.y,-c.z);
  }
  addObject(w);
  select(w);
  commit();
}

async function importFile(f){
  const ext=f.name.split('.').pop().toLowerCase();
  const base=f.name.replace(/\.[^.]+$/,'');
  try{
    if(ext==='glb'||ext==='gltf'){
      const data=ext==='glb'?await f.arrayBuffer():await f.text();
      const g=await new Promise((res,rej)=>gltfLoader.parse(data,'',res,rej));
      addModel(g.scene,base);
    }else if(ext==='obj'){
      const g=objLoader.parse(await f.text());
      g.traverse(c=>{if(c.isMesh)c.material=Array.isArray(c.material)?c.material.map(toStd):toStd(c.material);});
      addModel(g,base);
    }else toast('Unsupported file type: .'+ext);
  }catch(err){
    toast('Could not import '+f.name+'. GLTF files must be self-contained, or use GLB.');
  }
}

function exportGLB(){
  const list=objects.filter(o=>o.visible);
  if(!list.length){toast('Nothing to export');return;}
  new GLTFExporter().parse(list,r=>download(new Blob([r],{type:'model/gltf-binary'}),'scene.glb'),()=>toast('Export failed'),{binary:true});
}

function snapshot(){
  const hide=[tc,grid,box].filter(Boolean);
  const vis=hide.map(o=>o.visible);
  hide.forEach(o=>{o.visible=false;});
  renderer.render(scene,cam);
  canvas.toBlob(b=>{
    if(b)download(b,'rdosio-3d-render.png');
    else toast('Snapshot failed');
  },'image/png');
  hide.forEach((o,i)=>{o.visible=vis[i];});
}

function toB64(buf){
  const a=new Uint8Array(buf);
  let s='';
  for(let i=0;i<a.length;i+=0x8000)s+=String.fromCharCode.apply(null,a.subarray(i,i+0x8000));
  return btoa(s);
}
function fromB64(s){
  const b=atob(s),a=new Uint8Array(b.length);
  for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);
  return a.buffer;
}
function exportOne(o){
  return new Promise((res,rej)=>{
    const c=o.clone(true);
    c.position.set(0,0,0);
    c.rotation.set(0,0,0);
    c.scale.set(1,1,1);
    new GLTFExporter().parse(c,res,rej,{binary:true});
  });
}

async function serialize(){
  const list=[];
  for(const o of objects){
    const base={name:o.name,visible:o.visible,position:o.position.toArray(),rotation:[o.rotation.x,o.rotation.y,o.rotation.z],scale:o.scale.toArray()};
    if(o.userData.prim){
      const m=o.material;
      list.push({...base,prim:o.userData.prim,material:{color:m.color.getHex(),roughness:m.roughness,metalness:m.metalness,wireframe:!!m.wireframe}});
    }else list.push({...base,glb:toB64(await exportOne(o))});
  }
  return{
    app:'rdosio-3d',version:1,
    camera:{type:cam===ortho?'ortho':'persp',position:cam.position.toArray(),target:controls.target.toArray(),zoom:cam.zoom},
    lights:{dirIntensity:sun.intensity,dirColor:'#'+sun.color.getHexString(),azimuth:L.az,elevation:L.el,shadows:sun.castShadow,ambient:amb.intensity},
    objects:list
  };
}

async function loadScene(d){
  if(!d||d.app!=='rdosio-3d'||!Array.isArray(d.objects))throw new Error('bad');
  const next=[];
  for(const e of d.objects){
    let o;
    if(e.prim&&PRIMS[e.prim]){
      o=makePrim(e.prim);
      const m=e.material||{};
      if(m.color!==undefined)o.material.color.setHex(m.color);
      if(m.roughness!==undefined)o.material.roughness=m.roughness;
      if(m.metalness!==undefined)o.material.metalness=m.metalness;
      o.material.wireframe=!!m.wireframe;
    }else if(e.glb){
      const g=await new Promise((res,rej)=>gltfLoader.parse(fromB64(e.glb),'',res,rej));
      o=g.scene.children.length===1?g.scene.children[0]:g.scene;
      if(o.parent)o.parent.remove(o);
      o.userData.kind='model';
      prep(o);
    }else continue;
    o.name=e.name||'Object';
    o.visible=e.visible!==false;
    o.position.fromArray(e.position);
    o.rotation.set(e.rotation[0],e.rotation[1],e.rotation[2]);
    o.scale.fromArray(e.scale);
    next.push(o);
  }
  objects.forEach(o=>world.remove(o));
  objects.length=0;
  next.forEach(addObject);
  const l=d.lights;
  if(l){
    setLights(l.dirIntensity,l.azimuth,l.elevation,l.dirColor,l.shadows,l.ambient);
  }
  if(d.camera){
    setCamera(d.camera.type);
    cam.position.fromArray(d.camera.position);
    controls.target.fromArray(d.camera.target);
    if(d.camera.zoom&&cam===ortho)cam.zoom=d.camera.zoom;
    cam.updateProjectionMatrix();
    controls.update();
  }
  hist=[];hi=-1;
  select(null);
  commit();
}

function setLights(di,az,el,col,sh,ai){
  if(di!==undefined)sun.intensity=di;
  if(az!==undefined)L.az=az;
  if(el!==undefined)L.el=el;
  if(col)sun.color.set(col);
  if(sh!==undefined)sun.castShadow=!!sh;
  if(ai!==undefined)amb.intensity=ai;
  placeSun();
  $('#s-dint').value=sun.intensity;
  $('#s-daz').value=L.az;
  $('#s-del').value=L.el;
  $('#s-dcol').value='#'+sun.color.getHexString();
  $('#s-dsh').checked=sun.castShadow;
  $('#s-aint').value=amb.intensity;
  $('#o-dint').textContent=rnd(sun.intensity,2);
  $('#o-daz').textContent=Math.round(L.az)+'\u00B0';
  $('#o-del').textContent=Math.round(L.el)+'\u00B0';
  $('#o-aint').textContent=rnd(amb.intensity,2);
}
$('#s-dint').addEventListener('input',e=>setLights(+e.target.value));
$('#s-daz').addEventListener('input',e=>setLights(undefined,+e.target.value));
$('#s-del').addEventListener('input',e=>setLights(undefined,undefined,+e.target.value));
$('#s-dcol').addEventListener('input',e=>setLights(undefined,undefined,undefined,e.target.value));
$('#s-dsh').addEventListener('change',e=>setLights(undefined,undefined,undefined,undefined,e.target.checked));
$('#s-aint').addEventListener('input',e=>setLights(undefined,undefined,undefined,undefined,undefined,+e.target.value));
$('#s-cam').addEventListener('change',e=>setCamera(e.target.value));
$('#s-grid').addEventListener('change',e=>{grid.visible=e.target.checked;});

async function saveJSON(){
  try{
    const d=await serialize();
    download(new Blob([JSON.stringify(d)],{type:'application/json'}),'scene.rdosio3d.json');
  }catch(e){toast('Could not save the scene');}
}
async function saveLocal(){
  try{
    localStorage.setItem(KEY,JSON.stringify(await serialize()));
    toast('Scene saved to this browser');
  }catch(e){toast('Browser storage is full or blocked. Use Save Scene JSON instead.');}
}
async function loadLocal(){
  let s=null;
  try{s=localStorage.getItem(KEY);}catch(e){toast('Browser storage is blocked');return;}
  if(!s){toast('No saved scene in this browser');return;}
  try{await loadScene(JSON.parse(s));toast('Scene loaded');}
  catch(e){toast('The saved scene is invalid');}
}

const ACT={
  new:newScene,
  savejson:saveJSON,
  loadjson:()=>$('#fj').click(),
  savelocal:saveLocal,
  loadlocal:loadLocal,
  import:()=>$('#fi').click(),
  exportglb:exportGLB,
  snapshot,
  undo,redo,
  dup:duplicate,
  del,
  deselect:()=>select(null),
  persp:()=>setCamera('persp'),
  ortho:()=>setCamera('ortho'),
  camtoggle:()=>setCamera(cam===ortho?'persp':'ortho'),
  frame,
  grid:()=>{grid.visible=!grid.visible;$('#s-grid').checked=grid.visible;}
};

function closeMenus(){
  $$('.menu.open').forEach(m=>m.classList.remove('open'));
}
$$('.mb').forEach(b=>{
  b.addEventListener('click',e=>{
    e.stopPropagation();
    const m=b.parentElement,was=m.classList.contains('open');
    closeMenus();
    if(!was)m.classList.add('open');
  });
  b.addEventListener('mouseenter',()=>{
    if($('.menu.open')&&!b.parentElement.classList.contains('open')){
      closeMenus();
      b.parentElement.classList.add('open');
    }
  });
});
document.addEventListener('click',closeMenus);
$$('[data-act]').forEach(b=>b.addEventListener('click',()=>{
  const f=ACT[b.dataset.act];
  if(f)f();
}));
$$('[data-add]').forEach(b=>b.addEventListener('click',()=>addPrim(b.dataset.add)));
$$('[data-tool]').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.tool)));

$('#fi').addEventListener('change',async e=>{
  for(const f of e.target.files)await importFile(f);
  e.target.value='';
});
$('#fj').addEventListener('change',async e=>{
  const f=e.target.files[0];
  e.target.value='';
  if(!f)return;
  try{await loadScene(JSON.parse(await f.text()));toast('Scene loaded');}
  catch(err){toast('That file is not a valid RDOSIO 3D scene');}
});
view.addEventListener('dragover',e=>e.preventDefault());
view.addEventListener('drop',async e=>{
  e.preventDefault();
  for(const f of e.dataTransfer.files){
    if(/\.json$/i.test(f.name)){
      try{await loadScene(JSON.parse(await f.text()));}catch(err){toast('Invalid scene file');}
    }else await importFile(f);
  }
});

addEventListener('keydown',e=>{
  if(e.target.matches('input:not([type=range]):not([type=checkbox]),textarea,select'))return;
  const k=e.key.toLowerCase();
  const mod=e.ctrlKey||e.metaKey;
  if(mod&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return;}
  if(mod&&k==='y'){e.preventDefault();redo();return;}
  if(mod&&k==='s'){e.preventDefault();saveJSON();return;}
  if(mod||e.altKey)return;
  if(e.shiftKey&&k==='d'){e.preventDefault();duplicate();return;}
  if(k==='g'||k==='w')setTool('translate');
  else if(k==='r'||k==='e')setTool('rotate');
  else if(k==='s')setTool('scale');
  else if(k==='q')setTool('select');
  else if(k==='escape')select(null);
  else if(k==='x'||k==='delete'||k==='backspace'){e.preventDefault();del();}
  else if(k==='f')frame();
});

renderer.setAnimationLoop(()=>{
  controls.update();
  if(box){box.visible=!!sel&&sel.visible;box.update();}
  renderer.render(scene,cam);
});

resize();
setLights();
syncCamUI();
const first=makePrim('Cube');
first.position.set(0,0.5,0);
addObject(first);
select(first);
commit();
