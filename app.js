import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {TransformControls} from 'three/addons/controls/TransformControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {OBJExporter} from 'three/addons/exporters/OBJExporter.js';
import {STLExporter} from 'three/addons/exporters/STLExporter.js';
import {FontLoader} from 'three/addons/loaders/FontLoader.js';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const KEY='rdosio3d.scene',AUTO='rdosio3d.autosave',THEME='rdosio3d.theme',SEEN='rdosio3d.seen';
const FOV=50,H=10;
const store={
  get(k){try{return localStorage.getItem(k);}catch(e){return null;}},
  set(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}}
};

const IC={
  logo:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  cube:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  sphere:'<circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="8.5" ry="3.2"/>',
  cylinder:'<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v12c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8V6"/>',
  cone:'<path d="M12 3L5 17.5M12 3l7 14.5"/><ellipse cx="12" cy="17.5" rx="7" ry="3"/>',
  torus:'<ellipse cx="12" cy="12" rx="9" ry="6"/><ellipse cx="12" cy="12" rx="3.6" ry="1.9"/>',
  plane:'<path d="M3 16l5-9h13l-5 9z"/>',
  capsule:'<rect x="7" y="3" width="10" height="18" rx="5"/><path d="M7 12h10"/>',
  pyramid:'<path d="M12 3l8 15-8 3-8-3z"/><path d="M12 3v18"/>',
  icosphere:'<path d="M12 3l7.5 4.5v9L12 21l-7.5-4.5v-9z"/><path d="M12 8l4 2.4v4.2L12 17l-4-2.4v-4.2z"/>',
  star:'<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5l-5.4 3 1.2-6L3.3 9.3l6.1-.7z"/>',
  heart:'<path d="M12 20s-8-5-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15 12 20 12 20z"/>',
  ramp:'<path d="M4 19h16V7z"/>',
  model:'<path d="M4 8l8-4 8 4-8 4z"/><path d="M4 8v8l8 4 8-4V8M12 12v8"/>',
  select:'<path d="M5 3l14 7-6 2-2 6z"/>',
  move:'<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  rotate:'<path d="M20 12a8 8 0 1 1-2.5-5.8"/><path d="M20 4v5h-5"/>',
  scale:'<path d="M4 20v-6M4 20h6M4 20l7-7M20 4v6M20 4h-6M20 4l-7 7"/>',
  snap:'<path d="M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4z"/><path d="M6 8h4M14 8h4"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3 3 3 14 0 17M12 3.5c-3 3-3 14 0 17"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
  theme:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>',
  camera:'<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="14" r="3.5"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  drop:'<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>',
  focus:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  play:'<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  pause:'<path d="M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z" fill="currentColor"/>',
  skipstart:'<path d="M6 5v14M19 5v14l-10-7z"/>',
  skipend:'<path d="M18 5v14M5 5v14l10-7z"/>',
  key:'<path d="M12 3l8 9-8 9-8-9z"/><path d="M12 8v8M8 12h8"/>',
  rec:'<circle cx="12" cy="12" r="6" fill="currentColor"/>',
  film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16M16 4v16M3 9h5M16 9h5M3 15h5M16 15h5"/>',
  close:'<path d="M6 6l12 12M18 6L6 18"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  unlink:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/><path d="M4 4l16 16"/>',
  group:'<rect x="3" y="3" width="10" height="10" rx="2"/><rect x="11" y="11" width="10" height="10" rx="2"/>',
  multi:'<rect x="4" y="4" width="11" height="11" rx="2"/><path d="M18 9v11H9"/>',
  text:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  spot:'<path d="M8 3h8l2 6H6zM6 9l-3 12M18 9l3 12M9 9l-1 12M15 9l1 12"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M3 17l5-4 4 3 3-2 6 4"/>',
  curve:'<path d="M3 18C8 18 6 6 12 6s4 12 9 12"/><circle cx="3" cy="18" r="1.6"/><circle cx="21" cy="18" r="1.6"/>',
  ruler:'<path d="M3 15l12-12 6 6-12 12z"/><path d="M7 11l2 2M10 8l2 2M13 5l2 2"/>',
  wall:'<rect x="3" y="7" width="18" height="10"/><path d="M3 12h18M9 7v5M15 12v5"/>',
  walldoor:'<path d="M3 20V6h18v14"/><path d="M9 20v-8h6v8"/>',
  wallwin:'<rect x="3" y="5" width="18" height="14"/><rect x="8" y="9" width="8" height="6"/><path d="M12 9v6"/>',
  slab:'<path d="M3 13l9-5 9 5-9 5z"/><path d="M3 13v3l9 5 9-5v-3"/>',
  column:'<path d="M7 4h10M8 4v16M16 4v16M6 20h12"/>',
  staircase:'<path d="M3 21h5v-5h5v-5h5V6h3"/>',
  gable:'<path d="M2 14L12 5l10 9z"/><path d="M5 14v6h14v-6"/>',
  hip:'<path d="M2 16l6-10h8l6 10z"/><path d="M8 6l4 10 4-10"/>',
  fence:'<path d="M5 20V8l2-2 2 2v12M11 20V8l2-2 2 2v12M17 20V8l2-2 2 2v12M3 12h18M3 16h18"/>',
  table:'<path d="M3 9h18M5 9v11M19 9v11M9 9v6M15 9v6"/>',
  chair:'<path d="M7 3v9h10M7 12v9M17 12v9M7 17h10"/>',
  bed:'<path d="M3 18V7M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-6v6"/><circle cx="7" cy="11" r="1.5"/>',
  sofa:'<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 12a2 2 0 0 1 2 2v3h14v-3a2 2 0 0 1 2-2"/><path d="M5 17v3M19 17v3"/>',
  door:'<rect x="6" y="3" width="12" height="18"/><circle cx="15" cy="13" r="1"/>',
  window:'<rect x="4" y="4" width="16" height="16"/><path d="M12 4v16M4 12h16"/>',
  tree:'<circle cx="12" cy="9" r="6"/><path d="M12 15v6"/>',
  room:'<path d="M3 5h18v14H3z"/><path d="M7 9h10v6H7z"/>',
  house:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  draw:'<path d="M4 20l4-1L19 8l-3-3L5 16z"/><path d="M14 7l3 3"/>',
  rounded:'<rect x="4" y="4" width="16" height="16" rx="6"/>',
  diamond:'<path d="M12 2l8 10-8 10-8-10z"/><path d="M4 12h16M12 2v20"/>',
  dodeca:'<path d="M12 3l7 5-2.5 8.5h-9L5 8z"/><path d="M12 3v5l-5 0M12 8l5 0M7.5 16.5L12 13l4.5 3.5"/>',
  knot:'<path d="M7 9c3-6 10-3 8 2s-9 7-8 2 6-9 10-6"/><circle cx="12" cy="12" r="9"/>',
  spring:'<path d="M5 6c4-2 10-2 14 0M5 10c4-2 10-2 14 0M5 14c4-2 10-2 14 0M5 18c4-2 10-2 14 0"/>',
  stairs:'<path d="M3 20h5v-4h5v-4h5V8h3v12z"/>',
  arrow:'<path d="M9 21V11H5l7-8 7 8h-4v10z"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/><circle cx="12" cy="12" r="7"/>',
  dome:'<path d="M3 18a9 9 0 0 1 18 0z"/>',
  pipe:'<ellipse cx="12" cy="6" rx="7" ry="3"/><ellipse cx="12" cy="6" rx="3.5" ry="1.5"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/>',
  cross:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  unlock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
  eyeoff:'<path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3 3.6M6.5 7.5C3.8 9.3 2 12 2 12s4 7 10 7c1.6 0 3-.4 4.3-1"/>'
};
const svg=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(IC[n]||'')+'</svg>';
$$('[data-ic]').forEach(e=>e.insertAdjacentHTML('afterbegin',svg(e.dataset.ic)));

const view=$('#viewport'),canvas=$('#gl');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;

const scene=new THREE.Scene();
const world=new THREE.Group();
scene.add(world);
const objects=[];

const pmrem=new THREE.PMREMGenerator(renderer);
const envTex=pmrem.fromScene(new RoomEnvironment(),0.04).texture;

const persp=new THREE.PerspectiveCamera(FOV,1,0.05,1000);
persp.position.set(6,5,8);
const ortho=new THREE.OrthographicCamera(-1,1,1,-1,-500,1000);
let cam=persp;

const controls=new OrbitControls(cam,canvas);
controls.enableDamping=true;
controls.dampingFactor=0.12;
controls.target.set(0,0.5,0);
controls.zoomToCursor=true;
controls.screenSpacePanning=true;
controls.minDistance=0.05;
controls.maxDistance=800;
controls.zoomSpeed=1.2;
controls.panSpeed=1.3;
controls.mouseButtons.MIDDLE=THREE.MOUSE.PAN;
controls.update();

const amb=new THREE.AmbientLight(0xffffff,0.3);
scene.add(amb);
const sun=new THREE.DirectionalLight(0xffffff,2);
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
let fx=0,fz=0;
function placeSun(){
  const a=THREE.MathUtils.degToRad(L.az),e=THREE.MathUtils.degToRad(L.el),d=20;
  sun.position.set(fx+Math.sin(a)*Math.cos(e)*d,Math.sin(e)*d,fz+Math.cos(a)*Math.cos(e)*d);
  sun.target.position.set(fx,0,fz);
}

const floor=new THREE.Mesh(new THREE.PlaneGeometry(600,600).rotateX(-Math.PI/2),new THREE.ShadowMaterial({opacity:0.4}));
floor.position.y=-0.002;
floor.receiveShadow=true;
scene.add(floor);

const grid=new THREE.Group();
let gridMesh=null;
const axisX=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1000,0.001,0),new THREE.Vector3(1000,0.001,0)]),new THREE.LineBasicMaterial({color:0xe0675a}));
const axisZ=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0.001,-1000),new THREE.Vector3(0,0.001,1000)]),new THREE.LineBasicMaterial({color:0x5aa0e0}));
grid.add(axisX,axisZ);
scene.add(grid);

const tc=new TransformControls(cam,canvas);
tc.setSize(0.85);
scene.add(tc);

const CAM=new WeakMap(),VID=new WeakMap();
let camView=false,camObj=null,gridWas=true,vidTarget=null;
const RAT={'16:9':16/9,'9:16':9/16,'1:1':1,'4:3':4/3,'21:9':21/9};
const special=o=>['camera','video','light'].includes(o.userData.kind);
const LIT=new WeakMap();
let fontObj=null,fontP=null;
const lastPos=new THREE.Vector3();
const multi=new Set();
let mboxes=[],multiOn=false;
let sel=null,tool='select',box=null,dragged=false,moved=false,snapOn=false,localOn=false;
let theme='dark',bgHex=null,envOn=true;

function rebuildGrid(light){
  if(gridMesh){grid.remove(gridMesh);gridMesh.geometry.dispose();gridMesh.material.dispose();}
  const gc=light?0xb7d3c3:0x2d473a;
  gridMesh=new THREE.GridHelper(160,160,gc,gc);
  gridMesh.position.set(fx,0,fz);
  grid.add(gridMesh);
}
const W={mode:'solid',top:'#5aa9f0',bot:'#e4f4ea',fog:false,fogc:'#cfe6f5',fogd:0.03,ground:false,groundc:'#6fa76a'};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:W.groundc,roughness:1,metalness:0}));
ground.position.y=-0.004;
ground.receiveShadow=true;
ground.visible=false;
scene.add(ground);
function gradTex(){
  const c=document.createElement('canvas');
  c.width=4;c.height=256;
  const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,W.top);gr.addColorStop(1,W.bot);
  g.fillStyle=gr;g.fillRect(0,0,4,256);
  const t=new THREE.CanvasTexture(c);
  t.colorSpace=THREE.SRGBColorSpace;
  return t;
}
function applyWorldUI(){
  $('#w-mode').value=W.mode;
  $('#w-grad').hidden=W.mode!=='gradient';
  $('#w-top').value=W.top;$('#w-bot').value=W.bot;
  $('#w-fog').checked=W.fog;$('#w-fogc').value=W.fogc;$('#w-fogd').value=W.fogd;
  $('#o-fogd').textContent=rnd(W.fogd,3);
  $('#w-ground').checked=W.ground;$('#w-groundc').value=W.groundc;
}
function applyWorld(){
  scene.fog=W.fog?new THREE.FogExp2(W.fogc,W.fogd):null;
  ground.visible=W.ground;
  ground.material.color.set(W.groundc);
  applyBg();
}
function applyBg(){
  const hex=bgHex||(theme==='light'?'#dff0e6':'#12201a');
  if(W.mode==='gradient'){
    if(scene.background&&scene.background.isTexture)scene.background.dispose();
    scene.background=gradTex();
  }else scene.background=new THREE.Color(hex);
  const light=new THREE.Color(W.mode==='gradient'?W.bot:hex).getHSL({h:0,s:0,l:0}).l>0.55;
  rebuildGrid(light);
  floor.material.opacity=light?0.28:0.5;
  $('#s-bg').value=hex;
}
function setBg(hex){
  bgHex=hex||null;
  if(W.mode!=='solid'){W.mode='solid';applyWorldUI();}
  applyBg();
}
function setTheme(t,save=true){
  theme=t;
  document.documentElement.dataset.theme=t;
  $('#themeMeta').content=t==='light'?'#e6f3ec':'#0f1a15';
  if(save)store.set(THEME,t);
  applyBg();
}
function setEnv(on){
  envOn=!!on;
  scene.environment=envOn?envTex:null;
  $('#s-env').checked=envOn;
}

function stageSize(){
  const W=view.clientWidth,H0=view.clientHeight;
  let w=W,h=H0;
  const r=camView&&camObj?RAT[camObj.userData.ratio]:0;
  if(r){
    if(W/H0>r){w=Math.round(H0*r);}
    else{h=Math.round(W/r);}
  }
  return[w,h,W,H0];
}
function resize(){
  const [w,h,W,H0]=stageSize();
  if(!w||!h)return;
  const letter=w!==W||h!==H0;
  canvas.style.width=letter?w+'px':'';
  canvas.style.height=letter?h+'px':'';
  canvas.style.left=letter?Math.round((W-w)/2)+'px':'';
  canvas.style.top=letter?Math.round((H0-h)/2)+'px':'';
  view.classList.toggle('camv',camView);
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
  toast.id=setTimeout(()=>t.classList.remove('show'),2800);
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

function starGeo(){
  const s=new THREE.Shape();
  for(let i=0;i<10;i++){
    const a=Math.PI/5*i+Math.PI/2,r=i%2?0.26:0.6;
    const x=Math.cos(a)*r,y=Math.sin(a)*r;
    if(i)s.lineTo(x,y);else s.moveTo(x,y);
  }
  s.closePath();
  return new THREE.ExtrudeGeometry(s,{depth:0.22,bevelEnabled:true,bevelThickness:0.04,bevelSize:0.04,bevelSegments:2}).translate(0,0,-0.11);
}
function heartGeo(){
  const s=new THREE.Shape();
  s.moveTo(0,-0.55);
  s.bezierCurveTo(-0.15,-0.4,-0.6,-0.1,-0.6,0.2);
  s.bezierCurveTo(-0.6,0.5,-0.2,0.6,0,0.35);
  s.bezierCurveTo(0.2,0.6,0.6,0.5,0.6,0.2);
  s.bezierCurveTo(0.6,-0.1,0.15,-0.4,0,-0.55);
  return new THREE.ExtrudeGeometry(s,{depth:0.25,bevelEnabled:true,bevelThickness:0.05,bevelSize:0.05,bevelSegments:3,curveSegments:24}).translate(0,0,-0.125);
}
function rampGeo(){
  const s=new THREE.Shape([new THREE.Vector2(-0.75,-0.4),new THREE.Vector2(0.75,-0.4),new THREE.Vector2(-0.75,0.4)]);
  return new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-0.5);
}

function springGeo(coils,th){
  const c=Math.round(coils||4);
  class H extends THREE.Curve{getPoint(t,o=new THREE.Vector3()){const a=t*Math.PI*2*c;return o.set(Math.cos(a)*0.4,t*1.2-0.6,Math.sin(a)*0.4);}}
  return new THREE.TubeGeometry(new H(),c*24,th||0.07,10,false);
}
function stairsGeo(n){
  n=Math.round(n||5);
  const h=1/n,list=[];
  for(let i=0;i<n;i++){
    const g=new THREE.BoxGeometry(1.2,h*(i+1),h);
    g.translate(0,h*(i+1)/2-0.5,0.5-h*(i+0.5));
    list.push(g);
  }
  return mergeGeometries(list);
}
function arrowGeo(){
  const s=new THREE.Shape([[-0.15,-0.5],[0.15,-0.5],[0.15,0.1],[0.4,0.1],[0,0.6],[-0.4,0.1],[-0.15,0.1]].map(p=>new THREE.Vector2(p[0],p[1])));
  return new THREE.ExtrudeGeometry(s,{depth:0.2,bevelEnabled:false}).translate(0,0,-0.1);
}
function gearGeo(t){
  t=Math.round(t||12);
  const s=new THREE.Shape(),step=Math.PI*2/t,ri=0.42,ro=0.5;
  const pt=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
  for(let i=0;i<t;i++){
    const a=i*step;
    [[a,ri],[a+step*0.12,ro],[a+step*0.45,ro],[a+step*0.57,ri]].forEach(([an,r],k)=>{
      const [x,y]=pt(an,r);
      if(i===0&&k===0)s.moveTo(x,y);else s.lineTo(x,y);
    });
  }
  s.closePath();
  const hole=new THREE.Path();
  hole.absarc(0,0,0.15,0,Math.PI*2,true);
  s.holes.push(hole);
  return new THREE.ExtrudeGeometry(s,{depth:0.2,bevelEnabled:false}).translate(0,0,-0.1);
}
function domeGeo(){
  const h=new THREE.SphereGeometry(0.6,32,16,0,Math.PI*2,0,Math.PI/2);
  const c=new THREE.CircleGeometry(0.6,32).rotateX(Math.PI/2);
  return mergeGeometries([h,c]);
}
function pipeGeo(w){
  const o=0.5,i=Math.max(0.02,o-(w||0.2));
  return new THREE.LatheGeometry([[i,-0.5],[o,-0.5],[o,0.5],[i,0.5],[i,-0.5]].map(p=>new THREE.Vector2(p[0],p[1])),48);
}
function crossGeo(){
  return mergeGeometries([new THREE.BoxGeometry(1,0.34,0.34),new THREE.BoxGeometry(0.34,1,0.34),new THREE.BoxGeometry(0.34,0.34,1)]);
}
const bx=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x||0,y||0,z||0);
function wallGeo(L,H){L=L||4;H=H||2.8;return bx(L,H,0.2,0,H/2,0);}
function wallDoorGeo(L,dw){
  L=L||4;const H=2.8,dh=2.1,t=0.2;dw=Math.min(dw||1,L-0.4);
  const lw=(L-dw)/2;
  return mergeGeometries([bx(lw,H,t,-(dw/2+lw/2),H/2,0),bx(lw,H,t,dw/2+lw/2,H/2,0),bx(dw,H-dh,t,0,dh+(H-dh)/2,0)]);
}
function wallWinGeo(L,ww){
  L=L||4;const H=2.8,sill=0.9,wh=1.2,t=0.2;ww=Math.min(ww||1.4,L-0.4);
  const lw=(L-ww)/2;
  return mergeGeometries([bx(lw,H,t,-(ww/2+lw/2),H/2,0),bx(lw,H,t,ww/2+lw/2,H/2,0),bx(ww,sill,t,0,sill/2,0),bx(ww,H-sill-wh,t,0,sill+wh+(H-sill-wh)/2,0)]);
}
function slabGeo(W,D){return bx(W||4,0.2,D||4,0,0.1,0);}
function columnGeo(H,W){
  H=H||3;W=W||0.3;
  return mergeGeometries([new THREE.CylinderGeometry(W/2,W/2,H,24).translate(0,H/2,0),bx(W*1.7,0.12,W*1.7,0,0.06,0),bx(W*1.7,0.12,W*1.7,0,H-0.06,0)]);
}
function gableGeo(rise,over){
  rise=rise||1.6;over=over===undefined?0.3:over;
  const hw=2.5+over,L=6+2*over;
  const sh=new THREE.Shape([new THREE.Vector2(-hw,0),new THREE.Vector2(hw,0),new THREE.Vector2(0,rise)]);
  return new THREE.ExtrudeGeometry(sh,{depth:L,bevelEnabled:false}).translate(0,0,-L/2);
}
function hipGeo(rise){
  rise=rise||1.5;
  return new THREE.ConeGeometry(1,rise,4,1).rotateY(Math.PI/4).scale(5.6/1.4142,1,6.6/1.4142).translate(0,rise/2,0);
}
function fenceGeo(L,H){
  L=L||4;H=H||1.1;
  const n=Math.max(2,Math.round(L/0.8)+1),list=[];
  for(let i=0;i<n;i++)list.push(bx(0.08,H,0.08,-L/2+L*i/(n-1),H/2,0));
  list.push(bx(L,0.06,0.04,0,H*0.8,0),bx(L,0.06,0.04,0,H*0.35,0));
  return mergeGeometries(list);
}
function staircaseGeo(n,H){
  n=Math.round(n||12);H=H||2.8;
  const rise=H/n,run=0.28,list=[];
  for(let i=0;i<n;i++)list.push(bx(1.2,rise*(i+1),run,0,rise*(i+1)/2,-n*run/2+(i+0.5)*run));
  return mergeGeometries(list);
}
function tableGeo(W,H){
  W=W||1.4;H=H||0.75;
  const l=[bx(W,0.06,0.8,0,H-0.03,0)];
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>l.push(bx(0.06,H-0.06,0.06,a*(W/2-0.06),(H-0.06)/2,b*0.34)));
  return mergeGeometries(l);
}
function chairGeo(){
  const l=[bx(0.45,0.05,0.45,0,0.45,0),bx(0.45,0.5,0.04,0,0.72,-0.205)];
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>l.push(bx(0.04,0.43,0.04,a*0.2,0.215,b*0.2)));
  return mergeGeometries(l);
}
function bedGeo(){
  return mergeGeometries([bx(1.6,0.3,2,0,0.15,0),bx(1.5,0.2,1.9,0,0.4,0.02),bx(1.6,0.9,0.08,0,0.45,-1.04),bx(0.6,0.12,0.35,-0.4,0.56,-0.7),bx(0.6,0.12,0.35,0.4,0.56,-0.7)]);
}
function sofaGeo(){
  return mergeGeometries([bx(2,0.4,0.9,0,0.2,0),bx(2,0.5,0.2,0,0.65,-0.35),bx(0.2,0.3,0.9,-0.9,0.55,0),bx(0.2,0.3,0.9,0.9,0.55,0)]);
}
const PRIMS={
  Wall:wallGeo,WallDoor:wallDoorGeo,WallWin:wallWinGeo,Slab:slabGeo,Column:columnGeo,Gable:gableGeo,Hip:hipGeo,Fence:fenceGeo,Staircase:staircaseGeo,Table:tableGeo,Chair:chairGeo,Bed:bedGeo,Sofa:sofaGeo,
  Cube:()=>new THREE.BoxGeometry(1,1,1),
  Rounded:a=>new RoundedBoxGeometry(1,1,1,4,a||0.12),
  Sphere:a=>{const w=Math.round(a||48);return new THREE.SphereGeometry(0.5,w,Math.max(4,Math.round(w*2/3)));},
  Cylinder:(a,b)=>new THREE.CylinderGeometry(0.5*(b===undefined?1:b),0.5,1,Math.round(a||48)),
  Cone:a=>new THREE.ConeGeometry(0.5,1,Math.round(a||48)),
  Torus:(a,b)=>{const r=Math.round(b||24);return new THREE.TorusGeometry(0.5,a||0.18,r,Math.round(r*2.7));},
  Plane:()=>new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),
  Capsule:()=>new THREE.CapsuleGeometry(0.3,0.6,8,24),
  Pyramid:()=>new THREE.ConeGeometry(0.7,1,4,1).rotateY(Math.PI/4),
  Icosphere:()=>new THREE.IcosahedronGeometry(0.6,1),
  Diamond:()=>new THREE.OctahedronGeometry(0.6),
  Dodeca:()=>new THREE.DodecahedronGeometry(0.6),
  Knot:a=>new THREE.TorusKnotGeometry(0.4,a||0.14,160,16),
  Spring:springGeo,
  Stairs:stairsGeo,
  Arrow:arrowGeo,
  Gear:gearGeo,
  Dome:domeGeo,
  Pipe:pipeGeo,
  Cross:crossGeo,
  Star:starGeo,
  Heart:heartGeo,
  Ramp:rampGeo
};
const BUILD=[['Wall','Wall','prim'],['WallDoor','Door wall','prim'],['WallWin','Window wall','prim'],['Slab','Floor','prim'],['Column','Column','prim'],['Staircase','Stairs','prim'],['Gable','Gable roof','prim'],['Hip','Hip roof','prim'],['Fence','Fence','prim'],['door','Door','asm'],['window','Window','asm'],['room','Room','asm'],['house','House','asm'],['tree','Tree','asm'],['Table','Table','prim'],['Chair','Chair','prim'],['Bed','Bed','prim'],['Sofa','Sofa','prim']];
const ARCH=new Set(BUILD.filter(b=>b[2]==='prim').map(b=>b[0]));
const PARAMS={
  Wall:[['Length',0.5,60,0.1,4],['Height',1,10,0.1,2.8]],
  WallDoor:[['Length',1.5,30,0.1,4],['Door width',0.6,3,0.05,1]],
  WallWin:[['Length',1.5,30,0.1,4],['Window width',0.5,4,0.05,1.4]],
  Slab:[['Width',0.5,60,0.1,4],['Depth',0.5,60,0.1,4]],
  Column:[['Height',1,10,0.1,3],['Width',0.1,1.5,0.05,0.3]],
  Gable:[['Rise',0.3,5,0.1,1.6],['Overhang',0,1.5,0.05,0.3]],
  Hip:[['Rise',0.3,5,0.1,1.5]],
  Fence:[['Length',1,30,0.1,4],['Height',0.5,2.5,0.1,1.1]],
  Staircase:[['Steps',3,30,1,12],['Height',0.5,6,0.1,2.8]],
  Table:[['Width',0.5,4,0.1,1.4],['Height',0.3,1.2,0.05,0.75]],
  Rounded:[['Roundness',0.02,0.5,0.01,0.12]],
  Sphere:[['Smoothness',6,64,1,48]],
  Cylinder:[['Sides',3,64,1,48],['Top size',0,1,0.05,1]],
  Cone:[['Sides',3,64,1,48]],
  Torus:[['Tube thickness',0.05,0.4,0.01,0.18],['Smoothness',6,48,1,24]],
  Knot:[['Thickness',0.05,0.3,0.01,0.14]],
  Spring:[['Coils',2,10,1,4],['Thickness',0.03,0.2,0.01,0.07]],
  Stairs:[['Steps',2,14,1,5]],
  Gear:[['Teeth',6,32,1,12]],
  Pipe:[['Wall thickness',0.05,0.45,0.01,0.2]]
};
const REST={Cube:0.5,Sphere:0.5,Cylinder:0.5,Cone:0.5,Torus:0.68,Plane:0,Capsule:0.6,Pyramid:0.5,Icosphere:0.6,Star:0.5,Heart:0.6,Ramp:0.4};
const FLAT=new Set(['Pyramid','Icosphere','Ramp','Diamond','Dodeca','Gable','Hip']);
const DOUBLE=new Set(['Plane','Pipe']);

const PRESETS={
  matte:{ro:0.9,me:0},
  plastic:{ro:0.35,me:0},
  metal:{ro:0.3,me:1},
  gold:{c:'#d4af37',ro:0.25,me:1},
  chrome:{c:'#e8e8e8',ro:0.05,me:1},
  glass:{c:'#bfe6ff',ro:0.05,me:0,op:0.35},
  glow:{ro:0.5,me:0,gl:1.2},
  concrete:{c:'#9aa0a6',ro:0.95,me:0},
  plaster:{c:'#f1ece1',ro:0.9,me:0},
  terracotta:{c:'#b5523b',ro:0.8,me:0}
};
const QUICK=['#e8ecea','#f87171','#fb923c','#facc15','#34d399','#22d3ee','#60a5fa','#a78bfa','#f472b6','#64748b'];
const BGS=[['Auto',null],['Mint','#dff0e6'],['Sky','#cfe6f5'],['Sand','#f0e6d2'],['Forest','#12201a'],['Slate','#2b3440'],['Black','#0a0a0a'],['White','#ffffff']];

function buildUI(){
  const g=$('#shapegrid'),m=$('#addmenu');
  Object.keys(PRIMS).filter(n=>!ARCH.has(n)).forEach(n=>{
    const b=document.createElement('button');
    b.className='shape';
    b.dataset.add=n;
    b.title='Add '+n;
    b.innerHTML=svg(n.toLowerCase())+'<span>'+n+'</span>';
    g.append(b);
    const mb=document.createElement('button');
    mb.dataset.add=n;
    mb.textContent=n;
    m.append(mb);
  });
  m.insertAdjacentHTML('beforeend','<hr><button data-act="addcurve">Bezier curve</button><button data-act="addtext">3D text</button><button data-act="addpoint">Lamp (point light)</button><button data-act="addspot">Spotlight</button><button data-act="addcam">Camera</button><button data-act="addvideo">Video screen</button>');
  const bg=$('#buildgrid');
  BUILD.forEach(([k,label,kind])=>{
    const b=document.createElement('button');
    b.className='shape';
    b.title='Add '+label;
    if(kind==='prim')b.dataset.add=k;else b.dataset.asm=k;
    b.innerHTML=svg(k.toLowerCase())+'<span>'+label+'</span>';
    bg.append(b);
  });
  m.insertAdjacentHTML('beforeend','<hr><button data-act="drawwalls">Draw walls</button>'+BUILD.map(([k,label,kind])=>'<button '+(kind==='prim'?'data-add':'data-asm')+'="'+k+'">'+label+'</button>').join(''));
  const sw=$('#swatches');
  QUICK.forEach(c=>{
    const b=document.createElement('button');
    b.className='sw';
    b.style.background=c;
    b.title=c;
    b.setAttribute('aria-label','Color '+c);
    b.onclick=()=>{
      if(!sel)return;
      eachMat(x=>{if(x.color){x.color.set(c);syncGlow(x);}});
      refresh();
      commit();
    };
    sw.append(b);
  });
  const bs=$('#bgsw');
  BGS.forEach(([n,c])=>{
    const b=document.createElement('button');
    b.className='sw';
    b.style.background=c||'linear-gradient(135deg,#12201a 50%,#dff0e6 50%)';
    b.title=n;
    b.setAttribute('aria-label','Background '+n);
    b.onclick=()=>setBg(c);
    bs.append(b);
  });
}
buildUI();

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
function eachMat(fn){
  if(sel)mats(sel).forEach(fn);
}
function syncGlow(m){
  if(m.userData.glowSync&&m.emissive)m.emissive.copy(m.color);
}
function setOpacity(m,v){
  if(m.userData.t0===undefined)m.userData.t0=m.transparent;
  m.opacity=v;
  m.transparent=v<1||m.userData.t0;
}
function setGlow(m,v){
  if(!m.emissive)return;
  if(v>0){m.userData.glowSync=true;m.emissive.copy(m.color);}
  m.emissiveIntensity=v;
}
function applyPreset(m,p){
  if(p.c&&m.color)m.color.set(p.c);
  if(p.ro!==undefined&&'roughness' in m)m.roughness=p.ro;
  if(p.me!==undefined&&'metalness' in m)m.metalness=p.me;
  setOpacity(m,p.op!==undefined?p.op:1);
  if(p.gl)setGlow(m,p.gl);
  else if(m.userData.glowSync)m.emissiveIntensity=0;
  syncGlow(m);
}

const DFK=['tw','bd','tp','wv','inf'];
function cleanDf(d){
  if(!d)return undefined;
  const o={};
  DFK.forEach(k=>{if(+d[k])o[k]=+d[k];});
  return Object.keys(o).length?o:undefined;
}
function subdivide(g){
  let pos=Array.from(g.index?g.toNonIndexed().attributes.position.array:g.attributes.position.array);
  let uv=g.attributes.uv?Array.from((g.index?g.toNonIndexed():g).attributes.uv.array):null;
  for(let pass=0;pass<4;pass++){
    const tris=pos.length/9;
    if(tris*4>90000)break;
    let longest=0;
    for(let t=0;t<tris;t++){
      for(let e=0;e<3;e++){
        const a=t*9+e*3,b=t*9+((e+1)%3)*3;
        longest=Math.max(longest,Math.hypot(pos[a]-pos[b],pos[a+1]-pos[b+1],pos[a+2]-pos[b+2]));
      }
    }
    if(longest<0.14)break;
    const np=[],nu=uv?[]:null;
    const P=(t,i)=>[pos[t*9+i*3],pos[t*9+i*3+1],pos[t*9+i*3+2]];
    const U=(t,i)=>[uv[t*6+i*2],uv[t*6+i*2+1]];
    const mid=(a,b)=>a.map((v,i)=>(v+b[i])/2);
    for(let t=0;t<tris;t++){
      const a=P(t,0),b=P(t,1),c=P(t,2),ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);
      [[a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]].forEach(q=>q.forEach(v=>np.push(...v)));
      if(uv){
        const ua=U(t,0),ub=U(t,1),uc=U(t,2),uab=mid(ua,ub),ubc=mid(ub,uc),uca=mid(uc,ua);
        [[ua,uab,uca],[uab,ub,ubc],[uca,ubc,uc],[uab,ubc,uca]].forEach(q=>q.forEach(v=>nu.push(...v)));
      }
    }
    pos=np;uv=nu;
  }
  const out=new THREE.BufferGeometry();
  out.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  if(uv)out.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  return out;
}
function deformGeo(g,d,lat){
  g.computeBoundingBox();
  const bb=g.boundingBox,y0=bb.min.y,h=Math.max(1e-4,bb.max.y-bb.min.y),ym=(bb.max.y+bb.min.y)/2;
  const cx=(bb.max.x+bb.min.x)/2,cz=(bb.max.z+bb.min.z)/2;
  const rad=Math.max(bb.max.x-bb.min.x,bb.max.y-bb.min.y,bb.max.z-bb.min.z)/2;
  let sg=subdivide(g);
  const pa=sg.attributes.position,v=new THREE.Vector3();
  const tw=(d.tw||0)*Math.PI/180,bd=(d.bd||0)*Math.PI/180,tp=d.tp||0,wv=d.wv||0,inf=d.inf||0;
  for(let i=0;i<pa.count;i++){
    let x=pa.getX(i)-cx,y=pa.getY(i),z=pa.getZ(i)-cz;
    const t=(y-y0)/h;
    if(tp){const s=Math.max(0.02,1-tp*t);x*=s;z*=s;}
    if(tw){const a=tw*(y-ym)/h,c=Math.cos(a),sn=Math.sin(a);const nx=x*c-z*sn,nz=x*sn+z*c;x=nx;z=nz;}
    if(bd){
      const k=bd/h,R=1/k,a=k*(y-ym),r=R-x;
      x=R-r*Math.cos(a);y=ym+r*Math.sin(a);
    }
    if(wv){x+=wv*Math.sin((y-y0)/h*Math.PI*6);z+=wv*Math.cos((y-y0)/h*Math.PI*6);}
    if(inf){
      v.set(x,y-ym,z);
      const l=v.length()||1;
      x+=(v.x/l*rad-x)*inf;y+=(ym+v.y/l*rad-y)*inf;z+=(v.z/l*rad-z)*inf;
    }
    pa.setXYZ(i,x+cx,y,z+cz);
  }
  if(lat){
    const bb2=new THREE.Box3().setFromBufferAttribute(sg.attributes.position);
    sg.userData.latBox=[bb2.min.toArray(),bb2.max.toArray()];
    const n=lat.n,D=lat.d,sz=bb2.getSize(new THREE.Vector3());
    const nn=n-1,bu=new Array(n),bv=new Array(n),bw=new Array(n);
    const C=[];for(let i=0;i<=nn;i++){let c=1;for(let j=0;j<i;j++)c=c*(nn-j)/(j+1);C.push(c);}
    const bern=(u,out)=>{for(let i=0;i<=nn;i++)out[i]=C[i]*Math.pow(u,i)*Math.pow(1-u,nn-i);};
    for(let i=0;i<pa.count;i++){
      const u=sz.x>1e-6?(pa.getX(i)-bb2.min.x)/sz.x:0.5,v=sz.y>1e-6?(pa.getY(i)-bb2.min.y)/sz.y:0.5,w=sz.z>1e-6?(pa.getZ(i)-bb2.min.z)/sz.z:0.5;
      bern(u,bu);bern(v,bv);bern(w,bw);
      let dx=0,dy=0,dz=0;
      for(let a=0;a<n;a++)for(let b=0;b<n;b++){
        const wab=bu[a]*bv[b];
        for(let c=0;c<n;c++){
          const k=((a*n+b)*n+c)*3,ww=wab*bw[c];
          dx+=ww*D[k];dy+=ww*D[k+1];dz+=ww*D[k+2];
        }
      }
      pa.setXYZ(i,pa.getX(i)+dx,pa.getY(i)+dy,pa.getZ(i)+dz);
    }
  }
  const lb=sg.userData.latBox;
  sg.deleteAttribute('normal');
  sg=mergeVertices(sg,1e-4);
  if(lb)sg.userData.latBox=lb;
  sg.computeVertexNormals();
  g.dispose();
  return sg;
}
function buildGeo(type,a,b,d,lat){
  let g=PRIMS[type](a,b);
  d=cleanDf(d);
  return d||lat?deformGeo(g,d||{},lat):g;
}
function newLat(n){
  return{n,d:new Array(n*n*n*3).fill(0)};
}
function latPoints(o){
  const lat=o.userData.lat,lb=o.geometry.userData.latBox;
  if(!lat||!lb)return null;
  const n=lat.n,mn=lb[0],mx=lb[1],out=[];
  for(let a=0;a<n;a++)for(let b=0;b<n;b++)for(let c=0;c<n;c++){
    const k=((a*n+b)*n+c)*3;
    out.push(new THREE.Vector3(
      mn[0]+(mx[0]-mn[0])*a/(n-1)+lat.d[k],
      mn[1]+(mx[1]-mn[1])*b/(n-1)+lat.d[k+1],
      mn[2]+(mx[2]-mn[2])*c/(n-1)+lat.d[k+2]));
  }
  return out;
}
function shapeSig(o){return JSON.stringify([o.userData.prim,o.userData.pa,o.userData.pb,cleanDf(o.userData.df)||null,o.userData.lat||null]);}
function makePrim(type,a,b,df,lat){
  const P=PARAMS[type];
  const pa=a!==undefined?a:P?P[0][4]:undefined,pb=b!==undefined?b:P&&P[1]?P[1][4]:undefined;
  const mat=new THREE.MeshStandardMaterial({color:0xcccccc,roughness:0.5,metalness:0,side:DOUBLE.has(type)?THREE.DoubleSide:THREE.FrontSide,flatShading:FLAT.has(type)});
  const m=new THREE.Mesh(buildGeo(type,pa,pb,df,lat),mat);
  m.userData.pa=pa;
  m.userData.pb=pb;
  m.userData.df=cleanDf(df);
  m.userData.lat=lat||undefined;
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

function matState(m){
  return{m,c:m.color?m.color.getHex():null,ro:m.roughness,me:m.metalness,w:!!m.wireframe,op:m.opacity,tr:m.transparent,em:m.emissive?m.emissive.getHex():null,gl:m.emissiveIntensity,gs:!!m.userData.glowSync,mp:'map' in m?m.map:undefined,ud:{tex:m.userData.tex,img:m.userData.img,rep:m.userData.rep,bump:m.userData.bump}};
}
function matRestore(x){
  const m=x.m;
  if(x.c!==null)m.color.setHex(x.c);
  if(x.ro!==undefined)m.roughness=x.ro;
  if(x.me!==undefined)m.metalness=x.me;
  m.wireframe=x.w;
  m.opacity=x.op;
  m.transparent=x.tr;
  if(x.em!==null&&m.emissive)m.emissive.setHex(x.em);
  if(x.gl!==undefined)m.emissiveIntensity=x.gl;
  m.userData.glowSync=x.gs;
  if(x.mp!==undefined&&m.map!==x.mp){m.map=x.mp;m.needsUpdate=true;}
  if(x.ud){m.userData.tex=x.ud.tex;m.userData.img=x.ud.img;m.userData.rep=x.ud.rep;m.userData.bump=x.ud.bump;syncBump(m);}
}

function snap(){
  return{
    sel,
    list:objects.map(o=>({
      o,n:o.name,v:o.visible,
      p:o.position.toArray(),
      r:[o.rotation.x,o.rotation.y,o.rotation.z],
      s:o.scale.toArray(),
      m:mats(o).map(matState),
      k:o.userData.keys?JSON.stringify(o.userData.keys):null,
      pp:o.userData.prim?shapeSig(o):null,
      lk:!!o.userData.locked,
      cvs:o.userData.kind==='curve'?JSON.stringify(o.userData.cv):null,
      t:o.userData.kind==='text'?JSON.stringify([o.userData.text,o.userData.size,o.userData.depth]):null,
      g:o.userData.kind==='group'?o.children.map(c=>({c,p:c.position.toArray(),r:[c.rotation.x,c.rotation.y,c.rotation.z],s:c.scale.toArray()})):null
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
    e.m.forEach(matRestore);
    o.userData.keys=e.k?JSON.parse(e.k):undefined;
    o.userData.locked=e.lk||undefined;
    if(e.pp&&shapeSig(o)!==e.pp){
      const [ty,pa,pb,df,lat]=JSON.parse(e.pp);
      if(ty!==o.userData.prim){
        o.userData.prim=ty;
        o.material.side=DOUBLE.has(ty)?THREE.DoubleSide:THREE.FrontSide;
        o.material.flatShading=FLAT.has(ty);
        o.material.needsUpdate=true;
      }
      o.userData.pa=pa;o.userData.pb=pb;o.userData.df=df||undefined;o.userData.lat=lat||undefined;
      rebuildShape(o);
    }
    if(e.cvs&&JSON.stringify(o.userData.cv)!==e.cvs){o.userData.cv=JSON.parse(e.cvs);applyCurve(o);}
    if(e.t){const [tx,sz,dp]=JSON.parse(e.t);if(o.userData.text!==tx||o.userData.size!==sz||o.userData.depth!==dp){o.userData.text=tx;o.userData.size=sz;o.userData.depth=dp;applyText(o);}}
    world.add(o);
    if(e.g)e.g.forEach(x=>{o.add(x.c);x.c.position.fromArray(x.p);x.c.rotation.set(x.r[0],x.r[1],x.r[2]);x.c.scale.fromArray(x.s);});
    objects.push(o);
  });
  select(st.sel&&objects.includes(st.sel)?st.sel:null);
  applyTime();
  renderTracks();
}

let hist=[],hi=-1,autoTimer=0;
function histUI(){
  $('#b-undo').disabled=hi<=0;
  $('#b-redo').disabled=hi>=hist.length-1;
}
function commit(noAuto){
  if(noAuto!==true)autoKey();
  hist=hist.slice(0,hi+1);
  hist.push(snap());
  if(hist.length>100)hist.shift();
  hi=hist.length-1;
  histUI();
  clearTimeout(autoTimer);
  autoTimer=setTimeout(autosave,900);
  renderTracks();
}
function undo(){
  if(hi>0){hi--;restore(hist[hi]);histUI();scheduleAuto();}
}
function redo(){
  if(hi<hist.length-1){hi++;restore(hist[hi]);histUI();scheduleAuto();}
}
function scheduleAuto(){
  clearTimeout(autoTimer);
  autoTimer=setTimeout(autosave,900);
}

function applyTool(){
  if(tool!=='select')tc.setMode(tool);
  const on=!!sel&&tool!=='select'&&sel.visible&&!camView&&!sel.userData.locked;
  tc.visible=on;
  tc.enabled=on;
  $$('[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===tool));
}
function setTool(t){
  tool=t;
  applyTool();
}

function switchTab(n){
  $$('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===n));
  $('#pane-object').hidden=n!=='object';
  $('#pane-scene').hidden=n!=='scene';
}

function select(o,keep){
  if(camView&&o&&o.userData.kind==='camera'&&o!==camObj){camObj=o;resize();}
  if(!keep)multi.clear();
  else if(o)multi.delete(o);
  sel=o;
  if(box){scene.remove(box);box.geometry.dispose();box=null;}
  if(o){
    tc.attach(o);
    box=new THREE.BoxHelper(o,0x34d399);
    scene.add(box);
    switchTab('object');
  }else tc.detach();
  applyTool();
  pickBoxes();
  refresh();
  renderTracks();
}

function pickBoxes(){
  mboxes.forEach(b=>{scene.remove(b);b.geometry.dispose();});
  mboxes=[...multi].map(o=>{const b=new THREE.BoxHelper(o,0x86efac);scene.add(b);return b;});
  $('#quick').hidden=!sel;
  $('#q-join').hidden=multi.size===0;
  $('#q-sep').hidden=!(sel&&sel.userData.kind==='group');
  const n=$('#multinote');
  n.hidden=multi.size===0;
  $('#multiBox').hidden=multi.size===0||!sel;
  n.textContent=(multi.size+1)+' picked. Press Join to stick them together.';
  renderOutliner();
}
function togglePick(o){
  if(!sel){select(o);return;}
  if(o===sel){
    if(multi.size){const n=[...multi][0];select(n,true);}
    else select(null);
    return;
  }
  if(multi.has(o))multi.delete(o);else multi.add(o);
  pickBoxes();
}
function additive(e){return e.shiftKey||e.ctrlKey||e.metaKey||multiOn;}

const dark=new THREE.MeshStandardMaterial({color:0x10231b,roughness:0.6});
function updFrustum(o){
  const c=CAM.get(o);
  const a=RAT[o.userData.ratio]||16/9;
  const d=1.6,hh=Math.tan(THREE.MathUtils.degToRad(o.userData.fov/2))*d,hw=hh*a;
  const k=[[-hw,hh],[hw,hh],[hw,-hh],[-hw,-hh]].map(([x,y])=>[x,y,-d]);
  const pts=[];
  k.forEach((v,i)=>{pts.push(0,0,0,...v);const n=k[(i+1)%4];pts.push(...v,...n);});
  c.frustum.geometry.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
  c.frustum.geometry.computeBoundingSphere();
}
function makeCamera(fov,ratio){
  const g=new THREE.Group();
  g.userData.kind='camera';
  g.userData.fov=fov||45;
  g.userData.ratio=RAT[ratio]?ratio:'fit';
  const mat=new THREE.MeshStandardMaterial({color:0x2dd4a0,roughness:0.45});
  const helper=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.34,0.42),mat);
  const lens=new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.15,0.24,24).rotateX(Math.PI/2),dark);
  lens.position.z=-0.3;
  const top=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.1,0.2),mat);
  top.position.set(0,0.22,0.05);
  [body,lens,top].forEach(m=>{m.castShadow=true;});
  const frustum=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x34d399}));
  frustum.raycast=()=>{};
  helper.add(body,lens,top,frustum);
  const c=new THREE.PerspectiveCamera(g.userData.fov,16/9,0.05,1000);
  g.add(helper,c);
  CAM.set(g,{cam:c,helper,frustum});
  g.name=uniq('Camera');
  updFrustum(g);
  return g;
}
function setHelpers(v){
  objects.forEach(o=>{const c=CAM.get(o)||LIT.get(o);if(c)c.helper.visible=v;});
}
function renderCam(){
  if(camView&&camObj&&CAM.has(camObj)){
    const c=CAM.get(camObj).cam;
    c.fov=camObj.userData.fov;
    c.aspect=canvas.width/canvas.height;
    c.updateProjectionMatrix();
    return c;
  }
  return cam;
}
function addCamera(fromView){
  const c=makeCamera(45,'fit');
  if(fromView){
    c.position.copy(cam.position);
    c.quaternion.copy(cam.quaternion);
    if(cam===persp)c.userData.fov=persp.fov;
  }else{
    c.position.set(0,1.6,6);
    c.rotation.x=-0.12;
  }
  updFrustum(c);
  addObject(c);
  select(c);
  commit();
  return c;
}
function setCamView(on){
  if(on===camView)return;
  if(on){
    if(!camObj||!objects.includes(camObj)){
      camObj=sel&&sel.userData.kind==='camera'?sel:objects.find(o=>o.userData.kind==='camera')||null;
    }
    if(!camObj){camObj=addCamera(true);toast('Made a camera from your current view');}
    else if(sel&&sel.userData.kind==='camera')camObj=sel;
    camView=true;
    gridWas=grid.visible;
    grid.visible=false;
    controls.enabled=false;
    $('#v-cam').classList.add('on');
    $('#camtag').hidden=false;
  }else{
    camView=false;
    grid.visible=gridWas;
    controls.enabled=true;
    $('#v-cam').classList.remove('on');
    $('#camtag').hidden=true;
  }
  resize();
  applyTool();
  pickBoxes();
}
function matchCam(){
  const o=sel&&sel.userData.kind==='camera'?sel:camObj;
  if(!o){toast('Select a camera first');return;}
  o.position.copy(cam.position);
  o.quaternion.copy(cam.quaternion);
  if(cam===persp)o.userData.fov=persp.fov;
  updFrustum(o);
  refresh();
  commit();
  toast('Camera moved to your view');
}

async function makeVideoObj(blob,opts){
  const url=URL.createObjectURL(blob);
  const el=document.createElement('video');
  el.muted=!(opts&&opts.sound);
  el.loop=!opts||opts.loop!==false;
  el.playsInline=true;
  el.preload='auto';
  el.src=url;
  await new Promise((res,rej)=>{
    el.onloadeddata=res;
    el.onerror=()=>rej(new Error('video'));
    setTimeout(()=>rej(new Error('timeout')),15000);
  });
  const ar=(el.videoWidth||16)/(el.videoHeight||9);
  const tex=new THREE.VideoTexture(el);
  tex.colorSpace=THREE.SRGBColorSpace;
  const mat=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,toneMapped:false});
  const h=3/ar;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(3,h),mat);
  m.userData.kind='video';
  m.position.set(0,h/2,0);
  m.name=uniq((opts&&opts.name?opts.name.replace(/\.[^.]+$/,''):'Video').slice(0,24)||'Video');
  VID.set(m,{el,blob,url,name:(opts&&opts.name)||'video',sync:!opts||opts.sync!==false});
  el.currentTime=0.01;
  tex.needsUpdate=true;
  return m;
}
async function addVideoFile(f){
  try{
    if(vidTarget){
      const o=vidTarget;vidTarget=null;
      const old=VID.get(o);
      const nm=await makeVideoObj(f,{name:f.name,sync:old?old.sync:true});
      const nv=VID.get(nm);
      o.material.map=nm.material.map;
      o.material.needsUpdate=true;
      o.geometry.dispose();
      o.geometry=nm.geometry;
      VID.set(o,nv);
      if(old){old.el.pause();URL.revokeObjectURL(old.url);}
      refresh();commit();
      toast('Video replaced');
      return;
    }
    const m=await makeVideoObj(f,{name:f.name});
    m.castShadow=false;
    addObject(m);
    select(m);
    commit();
    toast('Video added. Press Play, or animate with the timeline.');
  }catch(err){
    toast('Could not open that video. Try an MP4 or WebM file.');
  }
}
function vidToggle(){
  const v=sel&&VID.get(sel);
  if(!v)return;
  if(v.el.paused)v.el.play().catch(()=>toast('The browser blocked playback. Click Play again.'));
  else v.el.pause();
  setTimeout(refresh,60);
}
function eachVideo(fn){
  objects.forEach(o=>{const v=VID.get(o);if(v&&v.sync)fn(v.el);});
}
function vidSeek(){
  eachVideo(el=>{
    const d=el.duration||0;
    if(!d)return;
    el.currentTime=el.loop?tm%d:Math.min(tm,d-0.02);
  });
}

function loadFont(){
  if(fontObj)return Promise.resolve(fontObj);
  return fontP||(fontP=new Promise((res,rej)=>new FontLoader().load('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/fonts/helvetiker_bold.typeface.json',f=>{fontObj=f;res(f);},undefined,rej)).catch(e=>{fontP=null;throw e;}));
}
function applyText(o){
  if(!fontObj)return;
  const u=o.userData;
  const txt=(u.text||'').trim()?u.text:'?';
  const bt=Math.min(0.02,u.depth/4);
  const geo=new TextGeometry(txt,{font:fontObj,size:u.size,height:u.depth,curveSegments:8,bevelEnabled:true,bevelThickness:bt,bevelSize:bt,bevelSegments:2});
  geo.computeBoundingBox();
  const b=geo.boundingBox;
  geo.translate(-(b.max.x+b.min.x)/2,-b.min.y,-(b.max.z+b.min.z)/2);
  o.geometry.dispose();
  o.geometry=geo;
}
async function makeText(text,size,depth){
  await loadFont();
  const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:0xcccccc,roughness:0.5,metalness:0}));
  m.castShadow=true;
  m.receiveShadow=true;
  m.userData.kind='text';
  m.userData.text=text;
  m.userData.size=size||0.8;
  m.userData.depth=depth||0.25;
  m.name=uniq('Text');
  applyText(m);
  return m;
}
async function addText(){
  try{
    const m=await makeText('Hello',0.8,0.25);
    placeFree(m,0);
    addObject(m);
    select(m);
    commit();
    setTimeout(()=>{const i=$('#x-text');i.focus();i.select();},50);
  }catch(e){toast('Could not load the text font. Check your internet connection.');}
}

function curvePath(cv){
  const P=cv.p.map(a=>new THREE.Vector3(...a)),n=P.length,path=new THREE.CurvePath();
  const k=(1-(cv.sharp||0))/6,segs=cv.closed?n:n-1;
  for(let i=0;i<segs;i++){
    const p0=P[(i-1+n)%n],p1=P[i],p2=P[(i+1)%n],p3=P[(i+2)%n];
    const h0=cv.closed||i>0?p2.clone().sub(p0).multiplyScalar(k):p2.clone().sub(p1).multiplyScalar(k);
    const h1=cv.closed||i<segs-1?p3.clone().sub(p1).multiplyScalar(k):p2.clone().sub(p1).multiplyScalar(k);
    path.add(new THREE.CubicBezierCurve3(p1,p1.clone().add(h0),p2.clone().sub(h1),p2));
  }
  return path;
}
function curveGeo(cv){
  const path=curvePath(cv),seg=Math.max(8,cv.p.length*14),sides=10,th=cv.th||0.07;
  const g=new THREE.TubeGeometry(path,seg,th,sides,!!cv.closed);
  const pt=cv.pointed||0;
  if(pt>0&&!cv.closed){
    const pos=g.attributes.position,c=new THREE.Vector3(),v=new THREE.Vector3();
    for(let i=0;i<=seg;i++){
      const t=i/seg,f=1-pt*(1-Math.pow(Math.sin(Math.PI*t),0.6));
      path.getPointAt(t,c);
      for(let j=0;j<=sides;j++){
        const idx=i*(sides+1)+j;
        v.fromBufferAttribute(pos,idx).sub(c).multiplyScalar(f).add(c);
        pos.setXYZ(idx,v.x,v.y,v.z);
      }
    }
    g.computeVertexNormals();
  }
  return g;
}
function applyCurve(o){
  o.geometry.dispose();
  o.geometry=curveGeo(o.userData.cv);
}
function makeCurve(cv){
  const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:0x34d399,roughness:0.45,metalness:0}));
  m.castShadow=true;
  m.receiveShadow=true;
  m.userData.kind='curve';
  m.userData.cv=cv||{p:[[-1.2,0,0],[-0.4,0.9,0],[0.4,-0.1,0],[1.2,0.8,0]],closed:false,th:0.07,sharp:0,pointed:0};
  m.name=uniq('Curve');
  applyCurve(m);
  return m;
}
function addCurve(){
  const m=makeCurve();
  placeFree(m,0.3);
  addObject(m);
  select(m);
  commit();
  toast('Drag the green dots to shape the curve. Add or remove points in the panel.');
}
function curveSet(fn){
  if(!sel||sel.userData.kind!=='curve')return;
  const cv=JSON.parse(JSON.stringify(sel.userData.cv));
  fn(cv);
  sel.userData.cv=cv;
  applyCurve(sel);
}
function curveAddPoint(){
  curveSet(cv=>{
    const n=cv.p.length,a=cv.p[n-1],b=cv.p[n-2]||[a[0]-1,a[1],a[2]];
    cv.p.push([a[0]+(a[0]-b[0]),a[1]+(a[1]-b[1])*0.5,a[2]+(a[2]-b[2])]);
    hActive=cv.p.length-1;
  });
  refresh();
  commit();
}
function curveRemovePoint(){
  if(!sel||sel.userData.kind!=='curve')return;
  if(sel.userData.cv.p.length<=2){toast('A curve needs at least 2 points');return;}
  curveSet(cv=>{
    const i=Math.min(hActive<0?cv.p.length-1:hActive,cv.p.length-1);
    cv.p.splice(i,1);
    hActive=-1;
  });
  refresh();
  commit();
}

const HND={group:new THREE.Group(),meshes:[],lines:null,key:'',pts:[]};
let hActive=-1,latShow=true;
scene.add(HND.group);
const hGeo=new THREE.SphereGeometry(1,14,10);
function handleSpec(){
  if(!sel||camView||sel.userData.locked)return null;
  if(sel.userData.kind==='curve'&&$('#cv-edit').checked)return{kind:'curve',pts:sel.userData.cv.p.map(a=>new THREE.Vector3(...a)),poly:sel.userData.cv.closed?'loop':'line'};
  if(sel.userData.prim&&sel.userData.lat&&latShow){
    const pts=latPoints(sel);
    if(pts)return{kind:'lat',pts,n:sel.userData.lat.n};
  }
  return null;
}
function clearHandles(){
  HND.meshes.forEach(m=>{HND.group.remove(m);m.material.dispose();});
  HND.meshes=[];
  if(HND.lines){HND.group.remove(HND.lines);HND.lines.geometry.dispose();HND.lines.material.dispose();HND.lines=null;}
  HND.key='';HND.pts=[];
}
function updateHandles(){
  const sp=handleSpec();
  if(!sp){if(HND.key)clearHandles();return;}
  const key=sp.kind+sp.pts.length+'|'+sel.uuid;
  if(key!==HND.key){
    clearHandles();
    HND.key=key;
    sp.pts.forEach(()=>{
      const m=new THREE.Mesh(hGeo,new THREE.MeshBasicMaterial({color:sp.kind==='lat'?0xfbbf24:0x34d399,depthTest:false,transparent:true}));
      m.renderOrder=999;
      HND.group.add(m);
      HND.meshes.push(m);
    });
    const lm=new THREE.LineBasicMaterial({color:sp.kind==='lat'?0xfbbf24:0x86efac,depthTest:false,transparent:true,opacity:0.7});
    HND.lines=new THREE.LineSegments(new THREE.BufferGeometry(),lm);
    HND.lines.renderOrder=998;
    HND.lines.frustumCulled=false;
    HND.group.add(HND.lines);
  }
  sel.updateWorldMatrix(true,false);
  HND.pts=sp.pts;
  const w=sp.pts.map(v=>v.clone().applyMatrix4(sel.matrixWorld));
  const orth=cam.isOrthographicCamera;
  w.forEach((v,i)=>{
    const sz=orth?(cam.top-cam.bottom)/cam.zoom*0.009:cam.position.distanceTo(v)*0.009;
    HND.meshes[i].position.copy(v);
    HND.meshes[i].scale.setScalar(sz*(i===hActive&&sp.kind==="curve"?1.6:1));
    HND.meshes[i].material.color.setHex(sp.kind==='lat'?0xfbbf24:i===hActive?0xffffff:0x34d399);
  });
  const seg=[];
  if(sp.kind==='lat'){
    const n=sp.n,at=(a,b,c)=>w[(a*n+b)*n+c];
    for(let a=0;a<n;a++)for(let b=0;b<n;b++)for(let c=0;c<n;c++){
      if(a<n-1)seg.push(at(a,b,c),at(a+1,b,c));
      if(b<n-1)seg.push(at(a,b,c),at(a,b+1,c));
      if(c<n-1)seg.push(at(a,b,c),at(a,b,c+1));
    }
  }else{
    for(let i=0;i<w.length-1;i++)seg.push(w[i],w[i+1]);
    if(sp.poly==='loop'&&w.length>2)seg.push(w[w.length-1],w[0]);
  }
  HND.lines.geometry.setFromPoints(seg);
}
const hd={on:false,i:-1,moved:false,plane:new THREE.Plane(),off:new THREE.Vector3()};
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||!HND.key||!HND.pts.length)return;
  const r=canvas.getBoundingClientRect();
  let best=-1,bd=26;
  HND.meshes.forEach((m,i)=>{
    const v=m.position.clone().project(cam);
    if(v.z>1)return;
    const d=Math.hypot(r.left+(v.x+1)/2*r.width-e.clientX,r.top+(1-v.y)/2*r.height-e.clientY);
    if(d<bd){bd=d;best=i;}
  });
  if(best<0)return;
  e.stopImmediatePropagation();
  e.preventDefault();
  hd.on=true;hd.i=best;hd.moved=false;
  hActive=best;
  controls.enabled=false;
  const dir=new THREE.Vector3();
  cam.getWorldDirection(dir);
  hd.plane.setFromNormalAndCoplanarPoint(dir,HND.meshes[best].position);
  const ndc2=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  const rc=new THREE.Raycaster();rc.setFromCamera(ndc2,cam);
  const hit=new THREE.Vector3();
  hd.off.set(0,0,0);
  if(rc.ray.intersectPlane(hd.plane,hit))hd.off.copy(HND.meshes[best].position).sub(hit);
  try{canvas.setPointerCapture(e.pointerId);}catch(err){}
},true);
addEventListener('pointermove',e=>{
  if(!hd.on)return;
  const r=canvas.getBoundingClientRect();
  const ndc2=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  const rc=new THREE.Raycaster();rc.setFromCamera(ndc2,cam);
  const hit=new THREE.Vector3();
  if(!rc.ray.intersectPlane(hd.plane,hit))return;
  hit.add(hd.off);
  sel.updateWorldMatrix(true,false);
  const l=sel.worldToLocal(hit.clone());
  hd.moved=true;
  if(sel.userData.kind==='curve'){
    const cv=sel.userData.cv;
    cv.p[hd.i]=[l.x,l.y,l.z];
    applyCurve(sel);
  }else if(sel.userData.lat){
    const lat=sel.userData.lat,lb=sel.geometry.userData.latBox,n=lat.n;
    const a=Math.floor(hd.i/(n*n)),b=Math.floor(hd.i/n)%n,c=hd.i%n,k=hd.i*3;
    lat.d[k]=l.x-(lb[0][0]+(lb[1][0]-lb[0][0])*a/(n-1));
    lat.d[k+1]=l.y-(lb[0][1]+(lb[1][1]-lb[0][1])*b/(n-1));
    lat.d[k+2]=l.z-(lb[0][2]+(lb[1][2]-lb[0][2])*c/(n-1));
    rebuildShape(sel);
  }
});
function endHandle(){
  if(!hd.on)return;
  hd.on=false;
  controls.enabled=!camView;
  if(hd.moved){refresh();commit();}
}
addEventListener('pointerup',endHandle);
addEventListener('pointercancel',endHandle);

function updLight(o){
  const u=o.userData,c=LIT.get(o);
  c.light.color.set(u.color);
  c.light.intensity=u.intensity;
  c.light.castShadow=!!u.shadow;
  c.bulb.material.color.set(u.color);
  if(u.type==='spot'){
    c.light.angle=THREE.MathUtils.degToRad(u.angle);
    c.light.penumbra=u.penumbra;
    const r=Math.tan(c.light.angle)*1.6;
    c.cone.geometry.dispose();
    c.cone.geometry=new THREE.ConeGeometry(r,1.6,24,1,true).translate(0,-0.8,0).rotateX(-Math.PI/2);
    c.cone.material.color.set(u.color);
  }
}
function makeLight(type,opts){
  const o=opts||{};
  const g=new THREE.Group();
  const u=g.userData;
  u.kind='light';
  u.type=type==='spot'?'spot':'point';
  u.color=o.color||'#ffffff';
  u.intensity=o.intensity!==undefined?o.intensity:(u.type==='spot'?90:40);
  u.angle=o.angle||30;
  u.penumbra=o.penumbra!==undefined?o.penumbra:0.4;
  u.shadow=!!o.shadow;
  const light=u.type==='spot'?new THREE.SpotLight(u.color,u.intensity,0,0.5,u.penumbra,2):new THREE.PointLight(u.color,u.intensity,0,2);
  light.shadow.mapSize.set(1024,1024);
  light.shadow.bias=-0.0005;
  g.add(light);
  if(u.type==='spot'){light.target.position.set(0,0,-1);g.add(light.target);}
  const helper=new THREE.Group();
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(0.14,16,12),new THREE.MeshBasicMaterial({color:u.color}));
  helper.add(bulb);
  let cone=null;
  if(u.type==='spot'){
    cone=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:u.color,wireframe:true,transparent:true,opacity:0.5}));
    cone.raycast=()=>{};
    helper.add(cone);
  }
  g.add(helper);
  LIT.set(g,{light,bulb,cone,helper});
  g.name=uniq(u.type==='spot'?'Spotlight':'Lamp');
  updLight(g);
  return g;
}
function addLight(type){
  const g=makeLight(type);
  if(type==='spot'){g.position.set(0,4,3);g.rotation.x=-0.9;}
  else g.position.set(0,3,0);
  addObject(g);
  select(g);
  commit();
}

const TEXN=[['Checker','checker'],['Stripes','stripes'],['Dots','dots'],['Tiles','tiles'],['Bricks','bricks'],['Wood','wood'],['Marble','marble'],['Concrete','concrete'],['Grass','grass'],['Sand','sand'],['Brushed metal','metal'],['Fabric','fabric'],['Carbon fiber','carbon'],['Camo','camo'],['Water','water'],['Rust','rust']];
const TEXC={};
function hash(ix,iy,s){
  let h=Math.imul(ix,374761393)+Math.imul(iy,668265263)+Math.imul(s,1274126177);
  h=Math.imul(h^(h>>>13),1274126177);
  h^=h>>>16;
  return (h>>>0)/4294967295;
}
function vn(x,y,nx,ny,s){
  const X=x*nx,Y=y*ny,x0=Math.floor(X),y0=Math.floor(Y),fx=X-x0,fy=Y-y0;
  const sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
  const a=hash(x0%nx,y0%ny,s),b=hash((x0+1)%nx,y0%ny,s),c=hash(x0%nx,(y0+1)%ny,s),d=hash((x0+1)%nx,(y0+1)%ny,s);
  return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy;
}
function fbm(x,y,n,m,s,o){
  let t=0,a=0.5,sum=0;
  for(let i=0;i<(o||4);i++){t+=a*vn(x,y,n<<i,m<<i,s+i);sum+=a;a/=2;}
  return t/sum;
}
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const GEN={
  checker:(u,v)=>((Math.floor(u*8)+Math.floor(v*8))&1)?[236,236,236]:[38,42,46],
  stripes:(u,v)=>mix([236,236,230],[34,110,94],sm(-0.15,0.15,Math.sin(u*16*Math.PI*2))),
  dots:(u,v)=>{const x=(u*6)%1-0.5,y=(v*6)%1-0.5;return Math.hypot(x,y)<0.27?[238,84,108]:[250,238,220];},
  tiles:(u,v)=>{
    const x=(u*4)%1,y=(v*4)%1,e=Math.min(x,y,1-x,1-y);
    if(e<0.035)return[150,152,150];
    return mix([214,230,224],[160,200,196],hash(Math.floor(u*4),Math.floor(v*4),3));
  },
  bricks:(u,v)=>{
    const row=Math.floor(v*8),off=row&1?0.5:0,bx=u*4+off,x=bx%1,y=(v*8)%1;
    if(y<0.09||x<0.05)return[196,190,180];
    const k=hash(((Math.floor(bx)%4)+4)%4,row,5),n=fbm(u,v,8,16,31,3);
    return mix([170,76,52],[118,50,40],k*0.8+n*0.4);
  },
  wood:(u,v)=>{
    const n=fbm(u,v,2,24,5,3),grain=fbm(u,v,2,96,8,2);
    const ring=0.5+0.5*Math.sin((v*14+n*4)*Math.PI*2);
    if((v*4)%1<0.012)return[60,38,22];
    return mix([112,70,38],[184,130,76],ring*0.65+grain*0.35);
  },
  marble:(u,v)=>{
    const n=fbm(u,v,4,4,7,5);
    const vein=Math.pow(1-Math.abs(Math.sin((u*2+v+n*1.4)*Math.PI)),7);
    return mix([240,240,244],[72,84,108],Math.min(1,vein*0.9+n*0.08));
  },
  concrete:(u,v)=>{
    const n=fbm(u,v,8,8,9,4),s=hash(Math.floor(u*256),Math.floor(v*256),1),g=118+n*72+(s-0.5)*26;
    return[g,g,g+3];
  },
  grass:(u,v)=>{
    const n=fbm(u,v,6,6,11,4),s=vn(u,v,128,12,12);
    return mix([36,96,32],[118,176,62],n*0.65+s*0.5);
  },
  sand:(u,v)=>{
    const n=fbm(u,v,10,10,13,4),s=hash(Math.floor(u*256),Math.floor(v*256),2);
    return mix([196,168,118],[232,210,160],n*0.8+s*0.2);
  },
  metal:(u,v)=>{
    const s=vn(u,v,2,220,14)*0.6+vn(u,v,4,70,15)*0.4,g=140+s*84;
    return[g,g,g+7];
  },
  fabric:(u,v)=>{
    const x=u*32,y=v*32,over=(Math.floor(x)+Math.floor(y))&1;
    const t=Math.sin((over?(x%1):(y%1))*Math.PI);
    return mix([58,76,138],[132,152,214],t*0.85+vn(u,v,64,64,16)*0.15);
  },
  carbon:(u,v)=>{
    const x=u*16,y=v*16,over=(Math.floor(x)+Math.floor(y))&1,t=over?(x%1):(y%1);
    const g=26+t*46;
    return[g,g,g+4];
  },
  camo:(u,v)=>{
    const n=fbm(u,v,3,3,21,4);
    return n<0.4?[60,72,46]:n<0.5?[108,116,70]:n<0.6?[142,122,82]:[46,44,36];
  },
  water:(u,v)=>{
    const n=fbm(u,v,4,4,23,3),t=Math.sin((u*6+n*2)*Math.PI*2)*Math.sin((v*6+n*2)*Math.PI*2);
    return mix([18,86,158],[118,206,234],0.5+0.5*t);
  },
  rust:(u,v)=>{
    const n=fbm(u,v,6,6,25,5),m=fbm(u,v,3,3,26,3);
    return mix(m>0.55?[124,62,32]:[176,94,42],[64,38,28],n*n);
  }
};
function procData(name){
  if(TEXC[name])return TEXC[name];
  const S=256,c=document.createElement('canvas');
  c.width=c.height=S;
  const g=c.getContext('2d'),im=g.createImageData(S,S),f=GEN[name];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const p=f(x/S,y/S),i=(y*S+x)*4;
    im.data[i]=p[0];im.data[i+1]=p[1];im.data[i+2]=p[2];im.data[i+3]=255;
  }
  g.putImageData(im,0,0);
  return TEXC[name]=c.toDataURL('image/png');
}
function syncBump(m){
  const b=m.userData.bump||0;
  const on=b>0&&!!m.map;
  const was=!!m.bumpMap;
  m.bumpMap=on?m.map:null;
  if('bumpScale' in m)m.bumpScale=b*3;
  if(was!==on)m.needsUpdate=true;
}
async function applyProcedural(m,name,rep,bump){
  await applyImage(m,procData(name),rep);
  m.userData.tex=name;
  if(bump!==undefined)m.userData.bump=bump;
  syncBump(m);
}
async function pickProc(name){
  if(!sel)return;
  const list=mats(sel).filter(m=>'map' in m&&m.color);
  const rep=+$('#i-rep').value||1;
  await Promise.all(list.map(m=>{m.color.set(0xffffff);return applyProcedural(m,name,rep);}));
  refresh();
  commit();
}
function buildTexGrid(){
  const g=$('#texgrid');
  const none=document.createElement('button');
  none.className='tx none';
  none.title='No texture';
  none.setAttribute('aria-label','No texture');
  none.dataset.tex='';
  none.innerHTML=svg('close');
  none.onclick=clearImage;
  g.append(none);
  TEXN.forEach(([label,key],i)=>{
    const b=document.createElement('button');
    b.className='tx';
    b.dataset.tex=key;
    b.title=label;
    b.setAttribute('aria-label',label);
    b.onclick=()=>pickProc(key);
    g.append(b);
    setTimeout(()=>{b.style.backgroundImage='url('+procData(key)+')';},60+i*25);
  });
}

function imgData(file){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file);
    const im=new Image();
    im.onload=()=>{
      const k=Math.min(1,1024/Math.max(im.width,im.height));
      const c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(im.width*k));
      c.height=Math.max(1,Math.round(im.height*k));
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL(/png|webp|gif/.test(file.type)?'image/png':'image/jpeg',0.9));
    };
    im.onerror=()=>rej(new Error('img'));
    im.src=url;
  });
}
function applyImage(m,data,rep){
  return new Promise(res=>{
    const im=new Image();
    im.onload=()=>{
      const t=new THREE.Texture(im);
      t.colorSpace=THREE.SRGBColorSpace;
      t.wrapS=t.wrapT=THREE.RepeatWrapping;
      t.repeat.set(rep||1,rep||1);
      t.anisotropy=4;
      t.needsUpdate=true;
      m.map=t;
      syncBump(m);
      m.needsUpdate=true;
      res();
    };
    im.onerror=()=>res();
    im.src=data;
    delete m.userData.tex;
    m.userData.img=data;
    m.userData.rep=rep||1;
  });
}
async function pickImage(f){
  if(!sel)return;
  try{
    const data=await imgData(f);
    const rep=+$('#i-rep').value||1;
    const list=mats(sel).filter(m=>'map' in m&&m.color);
    await Promise.all(list.map(m=>{m.color.set(0xffffff);return applyImage(m,data,rep);}));
    refresh();
    commit();
    toast('Picture added. Use Tiling to repeat it.');
  }catch(e){toast('Could not open that image');}
}
function clearImage(){
  if(!sel)return;
  mats(sel).forEach(m=>{if(m.map&&m.userData.img){m.map=null;m.bumpMap=null;delete m.userData.img;delete m.userData.tex;m.needsUpdate=true;}});
  refresh();
  commit();
}

function clearKeys(all){
  const list=all?objects:[sel,...multi].filter(Boolean);
  const n=list.filter(o=>o.userData.keys&&o.userData.keys.length).length;
  if(!n){toast(all?'There is no animation to clear':'This object has no animation');return;}
  list.forEach(o=>{delete o.userData.keys;});
  renderTracks();
  commit(true);
  toast('Animation cleared on '+n+(n===1?' object':' objects'));
}
function resetLook(){
  if(!sel||!sel.userData.prim)return;
  mats(sel).forEach(m=>{
    applyPreset(m,{c:'#cccccc',ro:0.5,me:0});
    m.wireframe=false;
    m.map=null;m.bumpMap=null;
    delete m.userData.img;delete m.userData.tex;
    m.needsUpdate=true;
  });
  refresh();
  commit();
  toast('Look reset');
}
function resetView(){
  if(cam===persp)cam.position.set(6,5,8);
  else cam.position.set(6,5,8);
  controls.target.set(0,0.5,0);
  controls.update();
  toast('View reset');
}
function resetWorld(){
  Object.assign(W,{mode:'solid',top:'#5aa9f0',bot:'#e4f4ea',fog:false,fogc:'#cfe6f5',fogd:0.03,ground:false,groundc:'#6fa76a'});
  applyWorldUI();
  setBg(null);
  applyWorld();
  toast('World reset');
}

function cloneOne(o){
  const c=o.clone(true);
  c.traverse(n=>{if(n.isMesh)n.material=Array.isArray(n.material)?n.material.map(m=>m.clone()):n.material.clone();});
  c.name=uniq(o.name.replace(/\.\d{3}$/,''));
  delete c.userData.keys;
  return c;
}
function flip(ax){
  if(!sel||special(sel))return;
  sel.scale[ax]*=-1;
  refresh();
  commit();
}
function mirrorCopy(){
  if(!sel||special(sel))return;
  const c=cloneOne(sel);
  c.position.x=-sel.position.x;
  c.rotation.set(sel.rotation.x,-sel.rotation.y,-sel.rotation.z);
  c.scale.x=-sel.scale.x;
  addObject(c);
  select(c);
  commit();
  toast('Mirrored copy made');
}
function makeArray(){
  if(!sel||special(sel)){toast('Select a shape first');return;}
  const n=Math.min(50,Math.max(2,Math.round(+$('#a-n').value||2)));
  const ox=+$('#a-x').value||0,oy=+$('#a-y').value||0,oz=+$('#a-z').value||0;
  const mode=$('#a-mode').value;
  const src=sel;
  const out=[];
  let cx=0,cz=0,R=Math.hypot(src.position.x,src.position.z);
  if(mode==='circle'&&R<0.01){R=Math.max(0.5,Math.abs(ox));cx=src.position.x-R;cz=src.position.z;}
  for(let i=1;i<n;i++){
    const c=cloneOne(src);
    if(mode==='circle'){
      const a=Math.PI*2*i/n,dx=src.position.x-cx,dz=src.position.z-cz;
      c.position.set(cx+dx*Math.cos(a)+dz*Math.sin(a),src.position.y,cz-dx*Math.sin(a)+dz*Math.cos(a));
      c.rotation.set(src.rotation.x,src.rotation.y+a,src.rotation.z);
    }else c.position.set(src.position.x+ox*i,src.position.y+oy*i,src.position.z+oz*i);
    addObject(c);
    out.push(c);
  }
  pickMany([src,...out],false);
  commit();
  toast((n-1)+' copies made. They are picked, so you can Join them.');
}
function worldBox(o){return new THREE.Box3().setFromObject(o);}
function alignPicked(){
  const list=[sel,...multi].filter(Boolean);
  if(list.length<2){toast('Pick two or more objects first');return;}
  const ax=$('#al-axis').value,mode=$('#al-mode').value;
  const boxes=list.map(worldBox);
  const mn=Math.min(...boxes.map(b=>b.min[ax])),mx=Math.max(...boxes.map(b=>b.max[ax]));
  const target=mode==='min'?mn:mode==='max'?mx:(mn+mx)/2;
  list.forEach((o,i)=>{
    const b=boxes[i];
    const cur=mode==='min'?b.min[ax]:mode==='max'?b.max[ax]:(b.min[ax]+b.max[ax])/2;
    o.position[ax]+=target-cur;
  });
  refresh();
  commit();
}
function distributePicked(){
  const list=[sel,...multi].filter(Boolean);
  if(list.length<3){toast('Pick three or more objects to space them evenly');return;}
  const ax=$('#al-axis').value;
  const items=list.map(o=>({o,b:worldBox(o)})).sort((a,b)=>(a.b.min[ax]+a.b.max[ax])-(b.b.min[ax]+b.b.max[ax]));
  const first=items[0].b.min[ax],last=items[items.length-1].b.max[ax];
  const sizes=items.reduce((t,i)=>t+(i.b.max[ax]-i.b.min[ax]),0);
  const gap=(last-first-sizes)/(items.length-1);
  let pos=first;
  items.forEach(i=>{
    const size=i.b.max[ax]-i.b.min[ax];
    i.o.position[ax]+=pos-i.b.min[ax];
    pos+=size+gap;
  });
  refresh();
  commit();
}

function rebuildShape(o){
  o.geometry.dispose();
  o.geometry=buildGeo(o.userData.prim,o.userData.pa,o.userData.pb,o.userData.df,o.userData.lat);
}
function swapShape(o,type){
  if(!o||!o.userData.prim||!PRIMS[type]||o.userData.prim===type)return;
  const P=PARAMS[type];
  o.userData.prim=type;
  o.userData.pa=P?P[0][4]:undefined;
  o.userData.pb=P&&P[1]?P[1][4]:undefined;
  o.material.side=DOUBLE.has(type)?THREE.DoubleSide:THREE.FrontSide;
  o.material.flatShading=FLAT.has(type);
  o.material.needsUpdate=true;
  rebuildShape(o);
}
function toggleLock(o){
  o=o||sel;
  if(!o)return;
  o.userData.locked=o.userData.locked?undefined:true;
  applyTool();
  renderOutliner();
  commit(true);
  toast(o.userData.locked?'Locked. It cannot be moved or picked in the scene.':'Unlocked');
}

const PRESETS_ANIM={
  spin:'Spin around',bounce:'Bounce',float:'Float up and down',pulse:'Pulse (grow and shrink)',swing:'Swing side to side',orbit:'Orbit around the center',shake:'Shake',grow:'Pop in',slide:'Slide there and back',fadein:'Fade in',fadeout:'Fade out',blink:'Blink',rainbow:'Rainbow colors',heartbeat:'Heartbeat',jelly:'Jelly wobble',drop:'Drop and bounce',flip:'Flip over',vanish:'Shrink away',rise:'Rise up and appear',camorbit:'Camera orbit',camdolly:'Camera move in'
};
function applyAnimPreset(){
  const name=$('#pre-sel').value;
  const list=[sel,...multi].filter(Boolean);
  if(!list.length){toast('Select an object first');return;}
  if(tlEl.hidden)openTimeline(true);
  pause();
  const D=A.dur,TAU=Math.PI*2;
  list.forEach(o=>{
    const base=capture(o,0),keys=[];
    const add=(t,fn)=>{const k=capture(o,Math.min(D,t));k.p=[...base.p];k.r=[...base.r];k.s=[...base.s];fn(k);keys.push(k);};
    const cyc=sec=>Math.max(1,Math.round(D/sec));
    if(name==='spin'){for(let i=0;i<=8;i++)add(D*i/8,k=>{k.r[1]=base.r[1]+TAU*i/8;});}
    else if(name==='bounce'){const c=cyc(1.2),n=c*10;for(let i=0;i<=n;i++)add(D*i/n,k=>{k.p[1]=base.p[1]+Math.abs(Math.sin(Math.PI*c*i/n))*1.2;});}
    else if(name==='float'){const c=cyc(3),n=c*8;for(let i=0;i<=n;i++)add(D*i/n,k=>{const a=TAU*c*i/n;k.p[1]=base.p[1]+0.3*Math.sin(a);k.r[2]=base.r[2]+0.08*Math.sin(a+1);});}
    else if(name==='pulse'){const c=cyc(1.5),n=c*8;for(let i=0;i<=n;i++)add(D*i/n,k=>{const f=1+0.25*(0.5-0.5*Math.cos(TAU*c*i/n));k.s=base.s.map(v=>v*f);});}
    else if(name==='swing'){const c=cyc(2),n=c*8;for(let i=0;i<=n;i++)add(D*i/n,k=>{k.r[2]=base.r[2]+0.5*Math.sin(TAU*c*i/n);});}
    else if(name==='orbit'){
      let R=Math.hypot(base.p[0],base.p[2]),cx=0,cz=0;
      if(R<0.01){R=2;cx=base.p[0]-R;cz=base.p[2];}
      const dx=base.p[0]-cx,dz=base.p[2]-cz,n=16;
      for(let i=0;i<=n;i++)add(D*i/n,k=>{const a=TAU*i/n;k.p[0]=cx+dx*Math.cos(a)+dz*Math.sin(a);k.p[2]=cz-dx*Math.sin(a)+dz*Math.cos(a);k.r[1]=base.r[1]+a;});
    }
    else if(name==='shake'){const n=Math.min(150,Math.round(D*14));for(let i=0;i<=n;i++)add(D*i/n,k=>{k.p[0]=base.p[0]+0.12*Math.sin(i*2.3)*(i%n?1:0);k.p[2]=base.p[2]+0.08*Math.cos(i*3.1)*(i%n?1:0);k.r[2]=base.r[2]+0.06*Math.sin(i*1.7)*(i%n?1:0);});}
    else if(name==='grow'){
      [[0,0.01],[0.3,1.18],[0.55,0.95],[0.75,1],[D,1]].forEach(([t,f])=>add(t,k=>{k.s=base.s.map(v=>v*f);}));
    }
    else if(name==='slide'){[[0,0],[D/2,3],[D,0]].forEach(([t,d])=>add(t,k=>{k.p[0]=base.p[0]+d;}));}
    else if(name==='fadein'||name==='fadeout'){
      const f=name==='fadein',has=base.o!==undefined;
      [[0,f?0:1],[Math.min(1.5,D),f?1:0]].concat(Math.min(1.5,D)<D?[[D,f?1:0]]:[]).forEach(([t,v])=>add(t,k=>{if(has)k.o=v;else k.s=base.s.map(x=>x*Math.max(0.001,v));}));
    }
    else if(name==='blink'){
      const has=base.o!==undefined,n=Math.max(2,Math.round(D*3))*2;
      for(let i=0;i<=n;i++)add(D*i/n,k=>{const v=i%2?0.05:1;if(has)k.o=v;else k.s=base.s.map(x=>x*v);});
      A.ease='step';
    }
    else if(name==='rainbow'){
      const n=12,c=new THREE.Color();
      for(let i=0;i<=n;i++)add(D*i/n,k=>{if(base.c===undefined)return;c.setHSL((i%n)/n,0.8,0.55);k.c=c.getHex();});
    }
    else if(name==='heartbeat'){
      const c=cyc(1),n=c*4;
      for(let i=0;i<=n;i++){const ph=i%4;add(D*i/n,k=>{const f=ph===1?1.25:ph===2?1.0:ph===3?1.15:1;k.s=base.s.map(v=>v*f);});}
    }
    else if(name==='jelly'){
      const n=12;
      for(let i=0;i<=n;i++)add(D*Math.min(1,i/n)*0.6,k=>{const d=Math.exp(-i/4)*Math.cos(i*1.6)*0.35;k.s=[base.s[0]*(1+d),base.s[1]*(1-d),base.s[2]*(1+d)];});
    }
    else if(name==='drop'){
      const H=4;
      [[0,H,1],[0.45,0,1],[0.6,0.8,1],[0.72,0,1],[0.8,0.25,1],[0.88,0,1],[D,0,1]].forEach(([t,h])=>add(t,k=>{k.p[1]=base.p[1]+h;}));
    }
    else if(name==='flip'){for(let i=0;i<=8;i++)add(D*i/8,k=>{k.r[0]=base.r[0]+TAU*i/8;});}
    else if(name==='vanish'){
      [[0,1],[Math.min(1.2,D),0.001]].concat(Math.min(1.2,D)<D?[[D,0.001]]:[]).forEach(([t,f])=>add(t,k=>{k.s=base.s.map(v=>v*f);k.r[1]=base.r[1]+(1-f)*TAU*0.5;}));
    }
    else if(name==='rise'){
      const has=base.o!==undefined;
      [[0,0],[Math.min(1.5,D),1]].concat(Math.min(1.5,D)<D?[[D,1]]:[]).forEach(([t,v])=>add(t,k=>{k.p[1]=base.p[1]-(1-v)*1.5;if(has)k.o=v;else k.s=base.s.map(x=>x*Math.max(0.001,v));}));
    }
    else if(name==='camorbit'||name==='camdolly'){
      const R=Math.hypot(base.p[0],base.p[2])||6,n=16;
      if(name==='camorbit'){
        for(let i=0;i<=n;i++)add(D*i/n,k=>{const a=TAU*i/n,a0=Math.atan2(base.p[0],base.p[2]);k.p[0]=Math.sin(a0+a)*R;k.p[2]=Math.cos(a0+a)*R;k.r[1]=base.r[1]+a;});
      }else{[[0,1.6],[D,0.6]].forEach(([t,f])=>add(t,k=>{k.p[0]=base.p[0]*f;k.p[1]=base.p[1];k.p[2]=base.p[2]*f;}));}
    }
    const uniq=[];
    keys.forEach(k=>{if(!uniq.length||k.t-uniq[uniq.length-1].t>1e-6)uniq.push(k);});
    o.userData.keys=uniq;
  });
  if(!['blink'].includes(name))A.ease='curve';
  $('#tl-ease').value=A.ease;
  tm=0;
  applyTime();
  commit(true);
  toast(PRESETS_ANIM[name]+' added. Press Space to play. Motion set to Curve.');
}

function pickMany(list,add){
  if(!list.length)return;
  const keepSel=add&&sel;
  const all=keepSel?[sel,...multi,...list.filter(o=>o!==sel&&!multi.has(o))]:list;
  select(all[0]);
  all.slice(1).forEach(o=>multi.add(o));
  pickBoxes();
}
function selectAll(){
  const l=objects.filter(o=>o.visible);
  if(!l.length)return;
  pickMany(l,false);
}

const mq={on:false,x:0,y:0,live:false};
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||!additive(e)||tc.axis||camView)return;
  mq.on=true;mq.live=false;mq.x=e.clientX;mq.y=e.clientY;
  controls.enabled=false;
},true);
addEventListener('pointermove',e=>{
  if(!mq.on)return;
  if(!mq.live&&Math.hypot(e.clientX-mq.x,e.clientY-mq.y)<6)return;
  mq.live=true;
  const r=view.getBoundingClientRect(),m=$('#marq');
  const x0=Math.max(r.left,Math.min(mq.x,e.clientX)),x1=Math.min(r.right,Math.max(mq.x,e.clientX));
  const y0=Math.max(r.top,Math.min(mq.y,e.clientY)),y1=Math.min(r.bottom,Math.max(mq.y,e.clientY));
  m.hidden=false;
  m.style.left=(x0-r.left)+'px';m.style.top=(y0-r.top)+'px';
  m.style.width=(x1-x0)+'px';m.style.height=(y1-y0)+'px';
});
function endMarquee(e){
  if(!mq.on)return;
  mq.on=false;
  controls.enabled=!camView;
  $('#marq').hidden=true;
  if(!mq.live||e.type==='pointercancel')return;
  const r=canvas.getBoundingClientRect();
  const ax=Math.min(mq.x,e.clientX),bx=Math.max(mq.x,e.clientX),ay=Math.min(mq.y,e.clientY),by=Math.max(mq.y,e.clientY);
  const hit=objects.filter(o=>{
    if(!o.visible)return false;
    const b=new THREE.Box3().setFromObject(o);
    if(b.isEmpty())return false;
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    const v=new THREE.Vector3();
    for(let i=0;i<8;i++){
      v.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(cam);
      if(v.z>1)return false;
      const sx=r.left+(v.x+1)/2*r.width,sy=r.top+(1-v.y)/2*r.height;
      x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy);
    }
    return x1>=ax&&x0<=bx&&y1>=ay&&y0<=by;
  });
  if(hit.length){pickMany(hit,true);toast(hit.length+(hit.length===1?' object':' objects')+' picked');}
}
addEventListener('pointerup',endMarquee);
addEventListener('pointercancel',endMarquee);

function join(){
  const list=[sel,...multi].filter(Boolean);
  if(list.length<2){toast('Pick two or more objects first: Shift+click, or press Pick more');return;}
  if(list.some(special)){toast('Cameras and videos cannot be joined into a group');return;}
  const b=new THREE.Box3();
  list.forEach(o=>b.expandByObject(o));
  const g=new THREE.Group();
  g.userData.kind='group';
  g.name=uniq('Group');
  g.position.copy(b.getCenter(new THREE.Vector3()));
  world.add(g);
  g.updateMatrixWorld(true);
  list.forEach(o=>{
    objects.splice(objects.indexOf(o),1);
    delete o.userData.keys;
    g.attach(o);
  });
  objects.push(g);
  select(g);
  commit();
  toast('Joined '+list.length+' objects');
}
function separate(){
  if(!sel||sel.userData.kind!=='group'){toast('Select a joined group first');return;}
  const g=sel;
  g.updateMatrixWorld(true);
  const kids=[...g.children];
  objects.splice(objects.indexOf(g),1);
  const at=objects.length;
  kids.forEach(c=>{
    world.attach(c);
    c.name=uniq(c.name||'Part');
    objects.push(c);
  });
  world.remove(g);
  select(kids[0]);
  kids.slice(1).forEach(c=>multi.add(c));
  pickBoxes();
  commit();
  toast('Separated into '+kids.length+' objects');
}

function tris(){
  let n=0;
  objects.forEach(o=>{
    if(!o.visible)return;
    o.traverse(c=>{
      if(c.isMesh&&c.geometry){
        const g=c.geometry;
        n+=(g.index?g.index.count:g.attributes.position.count)/3;
      }
    });
  });
  return n>=1000?(n/1000).toFixed(1)+'k':String(Math.round(n));
}

function renderOutliner(){
  const ul=$('#outliner');
  ul.textContent='';
  objects.forEach(o=>{
    const li=document.createElement('li');
    li.className=o===sel?'on':multi.has(o)?'also':'';
    li.insertAdjacentHTML('afterbegin',svg(o.userData.prim?o.userData.prim.toLowerCase():o.userData.kind==='group'?'group':o.userData.kind==='camera'?'camera':o.userData.kind==='video'?'film':o.userData.kind==='text'?'text':o.userData.kind==='curve'?'curve':o.userData.kind==='light'?'bulb':'model'));
    const nm=document.createElement('span');
    nm.textContent=o.name;
    const ey=document.createElement('button');
    ey.innerHTML=svg(o.visible?'eye':'eyeoff');
    ey.title=o.visible?'Hide':'Show';
    ey.setAttribute('aria-label',ey.title);
    const lk=document.createElement('button');
    lk.innerHTML=svg(o.userData.locked?'lock':'unlock');
    lk.title=o.userData.locked?'Unlock':'Lock so it cannot be moved or picked in the scene';
    lk.setAttribute('aria-label',lk.title);
    lk.className=o.userData.locked?'lkon':'';
    lk.onclick=e=>{e.stopPropagation();toggleLock(o);};
    ey.onclick=e=>{
      e.stopPropagation();
      o.visible=!o.visible;
      applyTool();
      renderOutliner();
      commit();
    };
    li.onclick=e=>{if(additive(e))togglePick(o);else select(o);};
    li.ondblclick=()=>{
      select(o);
      const i=$('#p-name');
      i.focus();
      i.select();
    };
    li.insertBefore(nm,null);
    li.append(lk,ey);
    ul.append(li);
  });
  if(!objects.length){
    const li=document.createElement('li');
    li.className='empty';
    li.textContent='Empty. Pick a shape on the left.';
    ul.append(li);
  }
  $('#stat').textContent=objects.length+(objects.length===1?' object':' objects')+' \u00B7 '+tris()+' tris';
}

const rnd=(v,d)=>{const k=Math.pow(10,d);return Math.round(v*k)/k;};
function setVal(i,v){
  if(document.activeElement!==i)i.value=v;
}

const UNITS={mm:{cm:0.1,mm:1},cm:{cm:1,mm:10},m:{cm:100,mm:1000},in:{cm:2.54,mm:25.4}};
const UN={unit:'m',mv:0.25,rot:15,sc:0.1,dens:1.24};
try{Object.assign(UN,JSON.parse(localStorage.getItem('rdosio3d.units')||'{}'));}catch(e){}
if(!UNITS[UN.unit])UN.unit='m';
function saveUnits(){try{localStorage.setItem('rdosio3d.units',JSON.stringify(UN));}catch(e){}}
const fmtL=v=>rnd(v,3)+' '+UN.unit;
const DENS=[['PLA plastic',1.24],['ABS plastic',1.04],['PETG plastic',1.27],['Nylon',1.14],['Resin',1.1],['Aluminum',2.7],['Steel',7.85],['Stainless steel',8],['Brass',8.5],['Copper',8.96],['Titanium',4.51],['Concrete',2.4],['Pine wood',0.5],['Glass',2.5],['Rubber',1.1],['Water',1]];
function meshStats(root){
  root.updateWorldMatrix(true,true);
  let vol=0,area=0;
  const com=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),t1=new THREE.Vector3(),t2=new THREE.Vector3();
  root.traverse(m=>{
    if(!m.isMesh||!m.geometry.attributes.position)return;
    const pos=m.geometry.attributes.position,idx=m.geometry.index,n=idx?idx.count:pos.count;
    for(let i=0;i<n;i+=3){
      const i0=idx?idx.getX(i):i,i1=idx?idx.getX(i+1):i+1,i2=idx?idx.getX(i+2):i+2;
      a.fromBufferAttribute(pos,i0).applyMatrix4(m.matrixWorld);
      b.fromBufferAttribute(pos,i1).applyMatrix4(m.matrixWorld);
      c.fromBufferAttribute(pos,i2).applyMatrix4(m.matrixWorld);
      t1.subVectors(b,a);t2.subVectors(c,a);
      area+=t1.cross(t2).length()/2;
      const v=a.dot(t1.crossVectors(b,c))/6;
      vol+=v;
      com.addScaledVector(t1.copy(a).add(b).add(c),v/4);
    }
  });
  const bb=new THREE.Box3().setFromObject(root);
  const solid=Math.abs(vol)>1e-9;
  if(solid)com.divideScalar(vol);else bb.getCenter(com);
  return{vol:Math.abs(vol),area,com,solid};
}
function fmtVol(v){
  const k=UNITS[UN.unit].cm,cm3=v*Math.pow(k,3);
  return UN.unit==='in'?rnd(v,3)+' in\u00B3':UN.unit==='m'?rnd(v,4)+' m\u00B3 ('+rnd(cm3,1)+' cm\u00B3)':rnd(v,3)+' '+UN.unit+'\u00B3';
}
function fmtArea(v){return rnd(v,3)+' '+UN.unit+'\u00B2';}
function fmtMass(g){return g>=1000?rnd(g/1000,3)+' kg':rnd(g,2)+' g';}
let engKey='';
function updEng(force){
  const box=$('#engBox');
  if(!sel||box.classList.contains('shut')||special(sel)){engKey='';return;}
  const b=new THREE.Box3().setFromObject(sel);
  if(b.isEmpty())return;
  const sz=b.getSize(new THREE.Vector3());
  [['#eng-w',sz.x],['#eng-d',sz.z],['#eng-h',sz.y]].forEach(([id,v])=>setVal($(id),rnd(v,3)));
  $$('#engBox .un').forEach(e=>{e.textContent=UN.unit;});
  let key=sel.uuid+UN.unit+UN.dens;
  sel.traverse(m=>{if(m.isMesh)key+=m.geometry.uuid+m.matrixWorld.elements.join(',');});
  if(!force&&key===engKey)return;
  engKey=key;
  const st=meshStats(sel);
  const cm3=st.vol*Math.pow(UNITS[UN.unit].cm,3);
  $('#eng-foot').textContent=fmtL(sz.x)+' \u00D7 '+fmtL(sz.z)+' = '+rnd(sz.x*sz.z,2)+' '+UN.unit+'\u00B2';
  $('#eng-vol').textContent=st.solid?fmtVol(st.vol):'not a closed solid';
  $('#eng-area').textContent=fmtArea(st.area);
  $('#eng-mass').textContent=st.solid?fmtMass(cm3*UN.dens):'-';
  $('#eng-com').textContent=[st.com.x,st.com.y,st.com.z].map(v=>rnd(v,3)).join(', ');
  $('#eng-ctr').textContent=b.getCenter(new THREE.Vector3()).toArray().map(v=>rnd(v,3)).join(', ');
}
function setSize(axis,v){
  if(!sel||!(v>0))return;
  const b=new THREE.Box3().setFromObject(sel),cur=b.getSize(new THREE.Vector3()).getComponent(axis);
  if(cur<1e-9)return;
  const f=v/cur;
  if($('#eng-lock').checked){sel.scale.multiplyScalar(f);}
  else{
    sel.updateWorldMatrix(true,false);
    const R=new THREE.Matrix4().extractRotation(sel.matrixWorld).elements;
    let best=0,bv=0;
    for(let i=0;i<3;i++){const e=Math.abs(R[i*4+axis]);if(e>bv){bv=e;best=i;}}
    sel.scale.setComponent(best,sel.scale.getComponent(best)*f);
  }
  refresh();
  commit();
}
function centerOnOrigin(){
  if(!sel)return;
  const b=new THREE.Box3().setFromObject(sel),c=b.getCenter(new THREE.Vector3());
  sel.position.x-=c.x;sel.position.z-=c.z;
  refresh();
  commit();
}

const MEAS={group:new THREE.Group(),items:[],pending:null,pendMesh:null,on:false};
scene.add(MEAS.group);
const dotGeo=new THREE.SphereGeometry(1,12,8);
function dotMat(c){return new THREE.MeshBasicMaterial({color:c,depthTest:false,transparent:true});}
function setMeasure(on){
  MEAS.on=on;
  $('#t-meas').classList.toggle('on',on);
  $('#measbar').hidden=!on;
  if(on){setTool('select');select(null);}
  if(!on&&MEAS.pendMesh){MEAS.group.remove(MEAS.pendMesh);MEAS.pendMesh=null;MEAS.pending=null;}
  $('#measmsg').textContent='Click a point on any object, then a second point.';
}
function clearMeasure(){
  MEAS.items.forEach(m=>MEAS.group.remove(m.obj));
  MEAS.items=[];
  if(MEAS.pendMesh){MEAS.group.remove(MEAS.pendMesh);MEAS.pendMesh=null;}
  MEAS.pending=null;
  $('#measmsg').textContent='Click a point on any object, then a second point.';
}
function measurePoint(e){
  const r=canvas.getBoundingClientRect();
  ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(ndc,cam);
  const hit=ray.intersectObjects(objects.filter(o=>o.visible&&!special(o)),true)[0];
  if(!hit)return null;
  const pt=hit.point.clone();
  if($('#meas-snap').checked&&hit.face&&hit.object.geometry.attributes.position){
    const pos=hit.object.geometry.attributes.position,lim=(cam.isOrthographicCamera?(cam.top-cam.bottom)/cam.zoom:cam.position.distanceTo(hit.point))*0.04;
    let bd=lim;
    [hit.face.a,hit.face.b,hit.face.c].forEach(i=>{
      const v=new THREE.Vector3().fromBufferAttribute(pos,i).applyMatrix4(hit.object.matrixWorld),d=v.distanceTo(hit.point);
      if(d<bd){bd=d;pt.copy(v);}
    });
  }
  return pt;
}
function measureClick(e){
  const pt=measurePoint(e);
  if(!pt)return;
  if(!MEAS.pending){
    MEAS.pending=pt;
    MEAS.pendMesh=new THREE.Mesh(dotGeo,dotMat(0xfbbf24));
    MEAS.pendMesh.renderOrder=999;
    MEAS.pendMesh.position.copy(pt);
    MEAS.group.add(MEAS.pendMesh);
    $('#measmsg').textContent='Now click the second point.';
    return;
  }
  const a=MEAS.pending,g=new THREE.Group();
  MEAS.group.remove(MEAS.pendMesh);
  MEAS.pendMesh=null;MEAS.pending=null;
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a,pt]),new THREE.LineBasicMaterial({color:0xfbbf24,depthTest:false,transparent:true}));
  line.renderOrder=998;
  const d1=new THREE.Mesh(dotGeo,dotMat(0xfbbf24)),d2=new THREE.Mesh(dotGeo,dotMat(0xfbbf24));
  d1.position.copy(a);d2.position.copy(pt);
  d1.renderOrder=d2.renderOrder=999;
  g.add(line,d1,d2);
  MEAS.group.add(g);
  const dd=pt.clone().sub(a);
  MEAS.items.push({obj:g,a,b:pt.clone(),d1,d2,text:fmtL(dd.length())+'   (X '+rnd(Math.abs(dd.x),3)+'  Y '+rnd(Math.abs(dd.y),3)+'  Z '+rnd(Math.abs(dd.z),3)+')'});
  $('#measmsg').textContent='Distance: '+fmtL(dd.length())+'. Click to measure again.';
}

const SEC={on:false,axis:'x',pos:0,flip:false,plane:new THREE.Plane(new THREE.Vector3(-1,0,0),0),helper:null,show:true};
SEC.helper=new THREE.PlaneHelper(SEC.plane,14,0x34d399);
SEC.helper.visible=false;
scene.add(SEC.helper);
function applySection(){
  const n=new THREE.Vector3(SEC.axis==='x'?1:0,SEC.axis==='y'?1:0,SEC.axis==='z'?1:0);
  if(!SEC.flip)n.negate();
  SEC.plane.normal.copy(n);
  SEC.plane.constant=SEC.flip?-SEC.pos:SEC.pos;
  renderer.localClippingEnabled=true;
  renderer.clippingPlanes=SEC.on?[SEC.plane]:[];
  SEC.helper.visible=SEC.on&&SEC.show&&!camView;
  $('#sec-body').hidden=!SEC.on;
}

const LB={pool:[],box:null,lines:null};
function labelSync(items){
  const host=$('#labels');
  host.hidden=camView;
  while(LB.pool.length<items.length){
    const d=document.createElement('div');
    d.className='dl';
    host.append(d);
    LB.pool.push(d);
  }
  const r=canvas.getBoundingClientRect(),vr=host.getBoundingClientRect();
  LB.pool.forEach((d,i)=>{
    const it=items[i];
    if(!it){d.style.display='none';return;}
    const v=it.pos.clone().project(cam);
    if(v.z>1||v.z<-1){d.style.display='none';return;}
    d.style.display='';
    d.textContent=it.text;
    d.style.left=(r.left-vr.left+(v.x+1)/2*r.width)+'px';
    d.style.top=(r.top-vr.top+(1-v.y)/2*r.height)+'px';
    d.classList.toggle('big',!!it.big);
  });
}
function updOverlays(){
  const items=[];
  MEAS.items.forEach(m=>{
    const sz=cam.isOrthographicCamera?(cam.top-cam.bottom)/cam.zoom*0.008:cam.position.distanceTo(m.a)*0.008;
    m.d1.scale.setScalar(sz);m.d2.scale.setScalar(sz);
    items.push({pos:m.a.clone().add(m.b).multiplyScalar(0.5),text:m.text,big:true});
  });
  if(MEAS.pendMesh){
    const sz=cam.isOrthographicCamera?(cam.top-cam.bottom)/cam.zoom*0.008:cam.position.distanceTo(MEAS.pending)*0.008;
    MEAS.pendMesh.scale.setScalar(sz);
  }
  if(DRAW.on&&DRAW.pts.length&&DRAW.cur){
    const a=DRAW.pts[DRAW.pts.length-1];
    items.push({pos:a.clone().add(DRAW.cur).multiplyScalar(0.5).setY(0.15),text:fmtL(a.distanceTo(DRAW.cur)),big:true});
  }
  const show=$('#eng-dims')&&$('#eng-dims').checked&&sel&&!special(sel)&&!camView;
  if(show){
    const b=new THREE.Box3().setFromObject(sel);
    if(!b.isEmpty()){
      const mn=b.min,mx=b.max,c=b.getCenter(new THREE.Vector3());
      const px=new THREE.Vector3(c.x,mn.y,mx.z),pz=new THREE.Vector3(mx.x,mn.y,c.z),py=new THREE.Vector3(mx.x,c.y,mx.z);
      items.push({pos:px,text:'W '+fmtL(mx.x-mn.x)},{pos:pz,text:'D '+fmtL(mx.z-mn.z)},{pos:py,text:'H '+fmtL(mx.y-mn.y)});
      if(!LB.lines){
        LB.lines=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xfbbf24,depthTest:false,transparent:true}));
        LB.lines.renderOrder=997;
        LB.lines.frustumCulled=false;
        scene.add(LB.lines);
      }
      LB.lines.visible=true;
      LB.lines.geometry.setFromPoints([
        new THREE.Vector3(mn.x,mn.y,mx.z),new THREE.Vector3(mx.x,mn.y,mx.z),
        new THREE.Vector3(mx.x,mn.y,mn.z),new THREE.Vector3(mx.x,mn.y,mx.z),
        new THREE.Vector3(mx.x,mn.y,mx.z),new THREE.Vector3(mx.x,mx.y,mx.z)
      ]);
    }
  }else if(LB.lines)LB.lines.visible=false;
  SEC.helper.visible=SEC.on&&SEC.show&&!camView;
  labelSync(items);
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
  const b=new THREE.Box3().setFromObject(sel);
  if(!b.isEmpty()){
    const s=b.getSize(new THREE.Vector3());
    $('#p-size').textContent=rnd(s.x,3)+' \u00D7 '+rnd(s.y,3)+' \u00D7 '+rnd(s.z,3)+' '+UN.unit;
  }
  updEng();
  const m=mats(sel).find(x=>x.color);
  const kind=sel.userData.kind;
  $('#matbox').hidden=!m||kind==='camera'||kind==='video'||kind==='light';
  $('#texBox').hidden=$('#matbox').hidden;
  if(!$('#texBox').hidden){
    const tm0=mats(sel).find(x=>x.color&&'map' in x);
    const cur=tm0&&tm0.map?tm0.userData.tex||'':'';
    $$('#texgrid .tx').forEach(b=>b.classList.toggle('on',b.dataset.tex===cur&&(cur!==''||!(tm0&&tm0.map))));
    if(tm0){
      setVal($('#i-rep'),tm0.userData.rep||1);$('#o-irep').textContent=tm0.userData.rep||1;
      setVal($('#i-bump'),tm0.userData.bump||0);$('#o-ibump').textContent=rnd(tm0.userData.bump||0,2);
    }
  }
  $('#camBox').hidden=kind!=='camera';
  $('#vidBox').hidden=kind!=='video';
  const SP=sel.userData.prim&&PARAMS[sel.userData.prim];
  $('#shapeBox').hidden=!SP;
  const isP=!!sel.userData.prim;
  $('#bendBox').hidden=!isP;
  if(isP){
    setVal($('#sh-type'),sel.userData.prim);
    const d=sel.userData.df||{};
    DFK.forEach(k=>{setVal($('#df-'+k),d[k]||0);$('#df-'+k+'v').textContent=rnd(d[k]||0,2);});
  }
  if(SP){
    [['a',0],['b',1]].forEach(([k,i])=>{
      const row=SP[i];
      const inp=$('#sp-'+k);
      inp.closest('.row').hidden=!row;
      if(!row)return;
      $('#sp-'+k+'l').textContent=row[0];
      inp.min=row[1];inp.max=row[2];inp.step=row[3];
      const v=sel.userData['p'+k];
      setVal(inp,v);
      $('#sp-'+k+'v').textContent=rnd(v,2);
    });
  }
  $('#curveBox').hidden=kind!=='curve';
  $('#latBox').hidden=!isP;
  if(kind==='curve'){
    const cv=sel.userData.cv;
    setVal($('#cv-th'),cv.th);$('#o-cvth').textContent=rnd(cv.th,3);
    setVal($('#cv-sharp'),cv.sharp||0);$('#o-cvsharp').textContent=rnd(cv.sharp||0,2);
    setVal($('#cv-pt'),cv.pointed||0);$('#o-cvpt').textContent=rnd(cv.pointed||0,2);
    $('#cv-closed').checked=!!cv.closed;
    $('#o-cvn').textContent=cv.p.length+' points';
  }
  if(isP){
    const lat=sel.userData.lat;
    $('#lat-on').checked=!!lat;
    $('#lat-body').hidden=!lat;
    if(lat)setVal($('#lat-n'),lat.n);
  }
  $('#textBox').hidden=kind!=='text';
  $('#litBox').hidden=kind!=='light';
  $('#toolBox').hidden=special(sel);
  $('#multiBox').hidden=multi.size===0;
  if(kind==='text'){
    setVal($('#x-text'),sel.userData.text);
    setVal($('#x-size'),sel.userData.size);
    setVal($('#x-depth'),sel.userData.depth);
    $('#o-xsize').textContent=rnd(sel.userData.size,2);
    $('#o-xdepth').textContent=rnd(sel.userData.depth,2);
  }
  if(kind==='light'){
    const u=sel.userData,sp=u.type==='spot';
    setVal($('#l-color'),u.color);
    setVal($('#l-int'),u.intensity);
    $('#o-lint').textContent=Math.round(u.intensity);
    $('#l-spot').hidden=!sp;
    setVal($('#l-ang'),u.angle);
    setVal($('#l-pen'),u.penumbra);
    $('#o-lang').textContent=Math.round(u.angle)+'\u00B0';
    $('#o-lpen').textContent=rnd(u.penumbra,2);
    $('#l-sh').checked=!!u.shadow;
  }
  if(kind==='camera'){
    setVal($('#c-fov'),sel.userData.fov);
    $('#o-fov').textContent=Math.round(sel.userData.fov)+'\u00B0';
    $('#c-ratio').value=sel.userData.ratio;
  }
  if(kind==='video'){
    const v=VID.get(sel);
    if(v){
      $('#v-name').textContent=v.name;
      $('#v-sync').checked=v.sync;
      $('#v-loop').checked=v.el.loop;
      $('#v-sound').checked=!v.el.muted;
      $('#v-play').querySelector('span').textContent=v.el.paused?'Play':'Pause';
      $('#v-play').firstElementChild.outerHTML=svg(v.el.paused?'play':'pause');
    }
  }
  if(m){
    setVal($('#p-color'),'#'+m.color.getHexString());
    setVal($('#p-rough'),m.roughness!==undefined?m.roughness:0.5);
    setVal($('#p-metal'),m.metalness!==undefined?m.metalness:0);
    setVal($('#p-op'),m.opacity);
    setVal($('#p-glow'),m.userData.glowSync?m.emissiveIntensity:0);
    $('#o-rough').textContent=rnd(+$('#p-rough').value,2);
    $('#o-metal').textContent=rnd(+$('#p-metal').value,2);
    $('#o-op').textContent=rnd(+$('#p-op').value,2);
    $('#o-glow').textContent=rnd(+$('#p-glow').value,2);
    $('#p-wire').checked=!!m.wireframe;
  }
}

$('#p-name').addEventListener('input',e=>{
  if(!sel)return;
  sel.name=e.target.value||'Object';
  renderOutliner();
  renderTracks();
});
$('#p-name').addEventListener('change',commit);
$('#p-name').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur();});

$$('[data-t]').forEach(i=>{
  i.addEventListener('input',()=>{
    if(!sel)return;
    const v=parseFloat(i.value);
    if(isNaN(v))return;
    const k=+i.dataset.i,t=i.dataset.t;
    if(t==='position')sel.position.setComponent(k,v);
    else if(t==='scale'){
      if(Math.abs(v)<0.001)return;
      const old=sel.scale.getComponent(k);
      if($('#p-uni').checked&&old!==0){
        const f=v/old;
        sel.scale.multiplyScalar(f);
        sel.scale.setComponent(k,v);
        $$('[data-t="scale"]').forEach(o=>{if(o!==i)setVal(o,rnd(sel.scale.getComponent(+o.dataset.i),3));});
      }else sel.scale.setComponent(k,v);
    }else{
      const a=[sel.rotation.x,sel.rotation.y,sel.rotation.z];
      a[k]=THREE.MathUtils.degToRad(v);
      sel.rotation.set(a[0],a[1],a[2]);
    }
  });
  i.addEventListener('change',()=>{refresh();commit();});
});

$('#p-color').addEventListener('input',e=>eachMat(m=>{if(m.color){m.color.set(e.target.value);syncGlow(m);}}));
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
$('#p-op').addEventListener('input',e=>{
  $('#o-op').textContent=rnd(+e.target.value,2);
  eachMat(m=>setOpacity(m,+e.target.value));
});
$('#p-op').addEventListener('change',commit);
$('#p-glow').addEventListener('input',e=>{
  $('#o-glow').textContent=rnd(+e.target.value,2);
  eachMat(m=>setGlow(m,+e.target.value));
});
$('#p-glow').addEventListener('change',commit);
$('#p-wire').addEventListener('change',e=>{
  eachMat(m=>{m.wireframe=e.target.checked;});
  commit();
});
$('#p-preset').addEventListener('change',e=>{
  const p=PRESETS[e.target.value];
  e.target.value='';
  if(!p||!sel)return;
  eachMat(m=>applyPreset(m,p));
  refresh();
  commit();
});

tc.addEventListener('dragging-changed',e=>{
  controls.enabled=!e.value&&!camView;
  if(e.value){dragged=true;moved=false;pause();if(sel)lastPos.copy(sel.position);}
  else{
    setTimeout(()=>{dragged=false;},0);
    if(moved){moved=false;commit();}
  }
});
tc.addEventListener('objectChange',()=>{
  moved=true;
  if(tool==='translate'&&multi.size&&sel){
    const d=sel.position.clone().sub(lastPos);
    multi.forEach(o=>o.position.add(d));
    lastPos.copy(sel.position);
  }
  refresh();
});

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
  $('#s-cam').value=cam===ortho?'ortho':'persp';
}

function setView(n){
  const D={front:[0,0,1],side:[1,0,0],top:[0,1,0.0001],iso:[0.62,0.5,0.78]}[n];
  if(!D)return;
  const t=controls.target,d=cam.position.distanceTo(t)||10;
  cam.position.copy(t).add(new THREE.Vector3(...D).normalize().multiplyScalar(d));
  controls.update();
}

function placeFree(m,y){
  const SP=[0,1.4,-1.4,2.8,-2.8];
  let placed=false;
  for(let iz=0;iz<20&&!placed;iz++){
    for(const x of SP){
      m.position.set(x,y,-iz*1.4);
      if(!objects.some(o=>Math.hypot(o.position.x-m.position.x,o.position.z-m.position.z)<0.5)){placed=true;break;}
    }
  }
}
function part(type,o){
  const m=makePrim(type,o.pa,o.pb);
  m.scale.set(o.sx||1,o.sy||1,o.sz||1);
  m.geometry.computeBoundingBox();
  m.position.set(o.x||0,(o.y||0)-m.geometry.boundingBox.min.y*m.scale.y,o.z||0);
  m.rotation.y=o.ry||0;
  if(o.color)m.material.color.set(o.color);
  if(o.ro!==undefined)m.material.roughness=o.ro;
  if(o.glass)applyPreset(m.material,PRESETS.glass);
  if(o.name)m.name=o.name;
  return m;
}
const ASM={
  door:()=>[[part('Cube',{sx:0.06,sy:2.1,sz:0.12,x:-0.47,color:'#5b3a24'}),part('Cube',{sx:0.06,sy:2.1,sz:0.12,x:0.47,color:'#5b3a24'}),part('Cube',{sx:1,sy:0.06,sz:0.12,y:2.1,color:'#5b3a24'}),part('Cube',{sx:0.88,sy:2.04,sz:0.04,color:'#8a5a3b',name:'Door panel'}),part('Sphere',{sx:0.08,sy:0.08,sz:0.08,x:0.34,y:0.96,z:0.05,color:'#d4af37',me:1})],0],
  window:()=>[[part('Cube',{sx:1.2,sy:0.06,sz:0.12,y:0,color:'#f4f1ea'}),part('Cube',{sx:1.2,sy:0.06,sz:0.12,y:1.14,color:'#f4f1ea'}),part('Cube',{sx:0.06,sy:1.2,sz:0.12,x:-0.57,color:'#f4f1ea'}),part('Cube',{sx:0.06,sy:1.2,sz:0.12,x:0.57,color:'#f4f1ea'}),part('Cube',{sx:0.04,sy:1.1,sz:0.05,y:0.04,color:'#f4f1ea'}),part('Cube',{sx:1.1,sy:1.1,sz:0.015,y:0.05,glass:true,name:'Glass'}),part('Cube',{sx:1.4,sy:0.04,sz:0.22,y:-0.04,color:'#d9d4c7'})],0.9],
  tree:()=>[[part('Cylinder',{sx:0.3,sy:1.4,sz:0.3,color:'#7a5230'}),part('Icosphere',{sx:1.8,sy:1.8,sz:1.8,y:1.0,color:'#3f9b5a',ro:0.9}),part('Icosphere',{sx:1.2,sy:1.2,sz:1.2,y:2.1,color:'#4cae68',ro:0.9})],0],
  room:()=>roomParts(5,4,0,0),
  house:()=>houseParts()
};
function wallPart(type,L,x,z,ry,pb,color,H){
  return part(type,{pa:L,pb:pb,x:x,z:z,ry:ry,color:color||'#e8e4da',ro:0.9});
}
function roomParts(W,D,ox,oz,doorSide){
  const t=0.2,c='#e8e4da',list=[];
  list.push(part('Slab',{pa:W+t,pb:D+t,y:-0.2,color:'#b08968',ro:0.8,x:ox,z:oz,name:'Floor'}));
  list.push(wallPart('Wall',W+t,ox,oz+D/2,0,undefined,c));
  list.push(wallPart('Wall',W+t,ox,oz-D/2,0,undefined,c));
  list.push(wallPart('Wall',D-t,ox-W/2,oz,Math.PI/2,undefined,c));
  list.push(wallPart('Wall',D-t,ox+W/2,oz,Math.PI/2,undefined,c));
  return[list,0];
}
function houseParts(){
  const W=8,D=6,t=0.2,c='#efe9dc',list=[];
  list.push(part('Slab',{pa:W+t,pb:D+t,y:-0.2,color:'#b9ad98',ro:0.9,name:'Floor'}));
  list.push(wallPart('WallDoor',W+t,0,D/2,0,1.1,c));
  list.push(wallPart('WallWin',W+t,0,-D/2,Math.PI,1.8,c));
  list.push(wallPart('WallWin',D-t,-W/2,0,-Math.PI/2,1.4,c));
  list.push(wallPart('WallWin',D-t,W/2,0,Math.PI/2,1.4,c));
  const roof=part('Gable',{pa:2,pb:0.4,y:2.8,color:'#a2452f',ro:0.8,name:'Roof'});
  roof.scale.set((W+0.8)/(5+0.8),1,(D+0.8)/(6+0.8));
  list.push(roof);
  return[list,0];
}
function addAsm(key){
  const make=ASM[key];
  if(!make)return;
  const [parts,y0]=make();
  const g=new THREE.Group();
  g.userData.kind='group';
  g.name=uniq(key==='house'?'House':key==='room'?'Room':key.charAt(0).toUpperCase()+key.slice(1));
  parts.forEach(m=>g.add(m));
  const big=key==='house'||key==='room';
  placeFree(g,y0);
  if(big){g.position.x=0;g.position.z=-(key==='house'?6:4);}
  addObject(g);
  select(g);
  commit();
  toast(big?'Added. Press Separate to edit each wall, floor and roof.':'Added');
}

const DRAW={on:false,pts:[],cur:null,line:null,dir:new THREE.Vector3(1,0,0)};
const gplane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
function setDraw(on){
  if(on===DRAW.on)return;
  if(on&&MEAS.on)setMeasure(false);
  DRAW.on=on;
  $('#drawbar').hidden=!on;
  if(on){setTool('select');select(null);toast('Click the ground to place the first corner.');}
  else{
    DRAW.pts=[];DRAW.cur=null;
    if(DRAW.line){scene.remove(DRAW.line);DRAW.line.geometry.dispose();DRAW.line=null;}
  }
  drawMsg();
}
function drawMsg(){
  $('#drawmsg').textContent=!DRAW.pts.length?'Click the ground to place the first corner.':'Click for the next corner. Click the last corner again or press Enter to finish.';
}
function drawPoint(e){
  const r=canvas.getBoundingClientRect();
  ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(ndc,cam);
  const hit=new THREE.Vector3();
  if(!ray.ray.intersectPlane(gplane,hit))return null;
  const g=+$('#dr-grid').value||0.25;
  hit.x=Math.round(hit.x/g)*g;hit.z=Math.round(hit.z/g)*g;hit.y=0;
  if(e.shiftKey&&DRAW.pts.length){
    const a=DRAW.pts[DRAW.pts.length-1],dx=hit.x-a.x,dz=hit.z-a.z,len=Math.hypot(dx,dz),ang=Math.round(Math.atan2(dz,dx)/(Math.PI/4))*(Math.PI/4);
    hit.x=a.x+Math.cos(ang)*Math.round(len/g)*g;hit.z=a.z+Math.sin(ang)*Math.round(len/g)*g;
  }
  return hit;
}
function wallSeg(a,b){
  const H=+$('#dr-h').value||2.8,T=+$('#dr-t').value||0.2,L=a.distanceTo(b);
  if(L<0.05)return null;
  const m=makePrim('Wall',L+T,H);
  m.scale.z=T/0.2;
  m.position.set((a.x+b.x)/2,0,(a.z+b.z)/2);
  m.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);
  addObject(m);
  return m;
}
function drawAdd(pt){
  const last=DRAW.pts[DRAW.pts.length-1];
  if(last&&last.distanceTo(pt)<0.01){drawFinish();return;}
  if(last){
    const closing=DRAW.pts.length>=3&&pt.distanceTo(DRAW.pts[0])<0.01;
    const w=wallSeg(last,pt);
    if(w){select(w);commit();}
    if(closing){drawFinish(true);return;}
  }
  DRAW.pts.push(pt.clone());
  drawMsg();
}
function drawFinish(closed){
  const pts=DRAW.pts.slice();
  if($('#dr-floor').checked&&pts.length>=3){
    const T=+$('#dr-t').value||0.2,b=new THREE.Box3().setFromPoints(pts),sz=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());
    if(sz.x>0.1&&sz.z>0.1){
      const f=makePrim('Slab',sz.x+T,sz.z+T);
      f.position.set(c.x,-0.2,c.z);
      addObject(f);
      select(f);
      commit();
    }
  }
  setDraw(false);
  if(pts.length>1)toast(closed?'Room closed':'Walls finished');
}
function drawClick(e){
  const pt=drawPoint(e);
  if(pt)drawAdd(pt);
}
function drawMove(e){
  if(!DRAW.on||!DRAW.pts.length)return;
  const pt=drawPoint(e);
  if(!pt)return;
  DRAW.cur=pt;
  const a=DRAW.pts[DRAW.pts.length-1];
  DRAW.dir.set(pt.x-a.x,0,pt.z-a.z);
  if(DRAW.dir.lengthSq()>0)DRAW.dir.normalize();
  if(!DRAW.line){
    DRAW.line=new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xfbbf24,depthTest:false,transparent:true}));
    DRAW.line.renderOrder=998;
    DRAW.line.frustumCulled=false;
    scene.add(DRAW.line);
  }
  DRAW.line.geometry.setFromPoints(DRAW.pts.concat([pt]).map(v=>v.clone().setY(0.02)));
}
function drawLength(){
  const L=+$('#dr-len').value;
  if(!(L>0)||!DRAW.pts.length)return;
  const a=DRAW.pts[DRAW.pts.length-1];
  const d=DRAW.dir.lengthSq()>0?DRAW.dir:new THREE.Vector3(1,0,0);
  drawAdd(new THREE.Vector3(a.x+d.x*L,0,a.z+d.z*L));
  $('#dr-len').value='';
}
function levelUp(){
  const list=[sel,...multi].filter(Boolean);
  if(!list.length){toast('Select something first');return;}
  const b=new THREE.Box3();
  list.forEach(o=>b.expandByObject(o));
  const h=b.max.y-b.min.y;
  const out=list.map(o=>{const c=cloneOne(o);c.position.y+=h;addObject(c);return c;});
  select(out[0]);
  out.slice(1).forEach(c=>multi.add(c));
  pickBoxes();
  commit();
  toast('Copied up by '+fmtL(h));
}

function addPrim(type){
  if(!PRIMS[type])return;
  const m=makePrim(type);
  placeFree(m,REST[type]!==undefined?REST[type]:(m.geometry.computeBoundingBox(),-m.geometry.boundingBox.min.y));
  addObject(m);
  select(m);
  commit();
}

function duplicate(){
  if(!sel)return;
  if(sel.userData.kind==='camera'){
    const c=makeCamera(sel.userData.fov,sel.userData.ratio);
    c.name=uniq('Camera');
    c.position.copy(sel.position).x+=0.6;
    c.quaternion.copy(sel.quaternion);
    addObject(c);select(c);setTool('translate');commit();
    return;
  }
  if(sel.userData.kind==='light'){
    const c=makeLight(sel.userData.type,sel.userData);
    c.position.copy(sel.position).x+=0.6;
    c.quaternion.copy(sel.quaternion);
    addObject(c);select(c);setTool('translate');commit();
    return;
  }
  const c=sel.clone(true);
  if(VID.has(sel))VID.set(c,VID.get(sel));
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
  [sel,...multi].forEach(o=>{
    const i=objects.indexOf(o);
    if(i>=0)objects.splice(i,1);
    world.remove(o);
  });
  select(null);
  commit();
}

function dropToFloor(){
  if(!sel)return;
  const b=new THREE.Box3().setFromObject(sel);
  if(b.isEmpty())return;
  sel.position.y-=b.min.y;
  refresh();
  commit();
}

function resetXf(){
  if(!sel)return;
  sel.position.set(0,sel.position.y,0);
  sel.rotation.set(0,0,0);
  sel.scale.set(1,1,1);
  refresh();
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
    cam.position.copy(c).addScaledVector(dir,Math.max(size.x,size.y,size.z,0.5)*2.4);
  }
  controls.update();
}

function panView(right,fwd,up){
  const d=cam.position.distanceTo(controls.target);
  const k=Math.max(0.2,d*0.08);
  const f=new THREE.Vector3();
  cam.getWorldDirection(f);
  f.y=0;
  if(f.lengthSq()<1e-6)f.set(0,0,-1);
  f.normalize();
  const r=new THREE.Vector3().crossVectors(f,new THREE.Vector3(0,1,0));
  const v=new THREE.Vector3().addScaledVector(r,right*k).addScaledVector(f,fwd*k);
  v.y+=up*k;
  cam.position.add(v);
  controls.target.add(v);
  controls.update();
}
canvas.addEventListener('dblclick',e=>{
  if(camView||tc.axis)return;
  const r=canvas.getBoundingClientRect();
  ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(ndc,cam);
  const hit=ray.intersectObjects(objects.filter(o=>o.visible&&!o.userData.locked),true)[0];
  let p=hit?hit.point.clone():ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),new THREE.Vector3());
  if(!p||p.length()>2000)return;
  const delta=p.clone().sub(controls.target);
  cam.position.add(delta);
  controls.target.copy(p);
  controls.update();
});
function nudge(dx,dy,dz){
  if(!sel)return;
  [sel,...multi].forEach(o=>{o.position.x+=dx;o.position.y+=dy;o.position.z+=dz;});
  refresh();
  commit();
}

function setSnap(on){
  snapOn=on;
  tc.setTranslationSnap(on?UN.mv:null);
  tc.setRotationSnap(on?THREE.MathUtils.degToRad(UN.rot):null);
  tc.setScaleSnap(on?UN.sc:null);
  $('#t-snap').classList.toggle('on',on);
}
function setSpace(local){
  localOn=local;
  tc.setSpace(local?'local':'world');
  const b=$('#t-space');
  b.querySelector('span').textContent=local?'Local':'World';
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
  if(d>5||g||dragged||camView)return;
  if(MEAS.on){measureClick(e);return;}
  if(DRAW.on){drawClick(e);return;}
  const r=canvas.getBoundingClientRect();
  ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(ndc,cam);
  const hit=ray.intersectObjects(objects.filter(o=>o.visible&&!o.userData.locked),true)[0];
  if(!hit){if(!additive(e))select(null);return;}
  let o=hit.object;
  while(o&&!objects.includes(o))o=o.parent;
  if(!o)return;
  if(additive(e))togglePick(o);else select(o);
});

const gltfLoader=new GLTFLoader();
const objLoader=new OBJLoader();
const stlLoader=new STLLoader();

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
  toast('Imported '+name);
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
    }else if(ext==='stl'){
      const geo=stlLoader.parse(await f.arrayBuffer());
      addModel(new THREE.Mesh(geo,toStd(null)),base);
    }else if(f.type.startsWith('video/')||['mp4','webm','mov','ogv','m4v'].includes(ext))await addVideoFile(f);
    else toast('Unsupported file type: .'+ext);
  }catch(err){
    toast('Could not import '+f.name+'. GLTF files must be self-contained, or use GLB.');
  }
}

function visibleGroup(){
  const g=new THREE.Group();
  objects.filter(o=>o.visible&&!special(o)).forEach(o=>g.add(o.clone(true)));
  g.updateMatrixWorld(true);
  return g;
}
function exportGLB(){
  const list=objects.filter(o=>o.visible&&!special(o));
  if(!list.length){toast('Nothing to export');return;}
  new GLTFExporter().parse(list,r=>download(new Blob([r],{type:'model/gltf-binary'}),'scene.glb'),()=>toast('Export failed'),{binary:true});
}
function exportOBJ(){
  if(!objects.some(o=>o.visible&&!special(o))){toast('Nothing to export');return;}
  try{download(new Blob([new OBJExporter().parse(visibleGroup())],{type:'text/plain'}),'scene.obj');}
  catch(e){toast('Export failed');}
}
function exportSTL(){
  if(!objects.some(o=>o.visible&&!special(o))){toast('Nothing to export');return;}
  try{
    const g=visibleGroup(),k=UNITS[UN.unit].mm;
    g.scale.setScalar(k);
    g.updateMatrixWorld(true);
    download(new Blob([new STLExporter().parse(g,{binary:true})],{type:'model/stl'}),'scene.stl');
    toast('STL saved in millimeters (1 '+UN.unit+' = '+k+' mm)');
  }
  catch(e){toast('Export failed');}
}

function snapshot(){
  const sc=+$('#r-scale').value||1,transp=$('#r-transp').checked;
  const w=canvas.clientWidth,h=canvas.clientHeight,pr=renderer.getPixelRatio();
  const hide=[tc,grid,box].filter(Boolean);
  const vis=hide.map(o=>o.visible);
  const bg=scene.background;
  hide.forEach(o=>{o.visible=false;});
  setHelpers(false);
  if(transp)scene.background=null;
  renderer.setPixelRatio(sc);
  renderer.setSize(w,h,false);
  renderer.render(scene,renderCam());
  canvas.toBlob(b=>{
    if(b)download(b,'rdosio-3d-render.png');
    else toast('Could not save the picture');
  },'image/png');
  renderer.setPixelRatio(pr);
  renderer.setSize(w,h,false);
  scene.background=bg;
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

function matData(m){
  return{color:m.color.getHex(),roughness:m.roughness,metalness:m.metalness,wireframe:!!m.wireframe,opacity:m.opacity,glow:m.userData.glowSync?m.emissiveIntensity:0,img:m.map&&!m.userData.tex?m.userData.img:undefined,tex:m.map?m.userData.tex:undefined,rep:m.userData.rep,bump:m.userData.bump};
}
function applyMat(m,d){
  if(d.color!==undefined)m.color.setHex(d.color);
  if(d.roughness!==undefined)m.roughness=d.roughness;
  if(d.metalness!==undefined)m.metalness=d.metalness;
  m.wireframe=!!d.wireframe;
  if(d.opacity!==undefined)setOpacity(m,d.opacity);
  if(d.glow>0)setGlow(m,d.glow);
  if(d.bump!==undefined)m.userData.bump=d.bump;
  if(d.tex&&GEN[d.tex])applyProcedural(m,d.tex,d.rep,d.bump);
  else if(d.img)applyImage(m,d.img,d.rep);
}
async function serialize(){
  const list=[];
  for(const o of objects){
    const base={name:o.name,visible:o.visible,position:o.position.toArray(),rotation:[o.rotation.x,o.rotation.y,o.rotation.z],scale:o.scale.toArray()};
    if(o.userData.keys&&o.userData.keys.length)base.keys=o.userData.keys;
    if(o.userData.locked)base.locked=true;
    if(o.userData.kind==='camera'){
      list.push({...base,kind:'camera',fov:o.userData.fov,ratio:o.userData.ratio});
      continue;
    }
    if(o.userData.kind==='video'){
      const v=VID.get(o);
      if(v)list.push({...base,kind:'video',video:{name:v.name,type:v.blob.type,b64:toB64(await v.blob.arrayBuffer()),loop:v.el.loop,sound:!v.el.muted,sync:v.sync}});
      continue;
    }
    if(o.userData.kind==='light'){
      const u=o.userData;
      list.push({...base,kind:'light',type:u.type,color:u.color,intensity:u.intensity,angle:u.angle,penumbra:u.penumbra,shadow:u.shadow});
      continue;
    }
    if(o.userData.kind==='curve'){
      list.push({...base,kind:'curve',cv:o.userData.cv,material:matData(o.material)});
      continue;
    }
    if(o.userData.kind==='text'){
      list.push({...base,kind:'text',text:o.userData.text,size:o.userData.size,depth:o.userData.depth,material:matData(o.material)});
      continue;
    }
    if(o.userData.prim){
      list.push({...base,prim:o.userData.prim,pa:o.userData.pa,pb:o.userData.pb,df:o.userData.df,lat:o.userData.lat,material:matData(o.material)});
    }else list.push({...base,kind:o.userData.kind,glb:toB64(await exportOne(o))});
  }
  return{
    app:'rdosio-3d',version:3,
    anim:{duration:A.dur,fps:A.fps,loop:A.loop,ease:A.ease},
    camera:{type:cam===ortho?'ortho':'persp',position:cam.position.toArray(),target:controls.target.toArray(),zoom:cam.zoom},
    lights:{dirIntensity:sun.intensity,dirColor:'#'+sun.color.getHexString(),azimuth:L.az,elevation:L.el,shadows:sun.castShadow,ambient:amb.intensity},
    env:{reflections:envOn,background:bgHex,world:{...W}},
    objects:list
  };
}

async function loadScene(d){
  if(!d||d.app!=='rdosio-3d'||!Array.isArray(d.objects))throw new Error('bad');
  const next=[];
  for(const e of d.objects){
    let o;
    if(e.kind==='camera'){
      o=makeCamera(e.fov,e.ratio);
    }else if(e.kind==='video'&&e.video){
      try{o=await makeVideoObj(new Blob([fromB64(e.video.b64)],{type:e.video.type||'video/webm'}),e.video);}catch(err){continue;}
    }else if(e.kind==='light'){
      o=makeLight(e.type,e);
    }else if(e.kind==='curve'&&e.cv&&Array.isArray(e.cv.p)&&e.cv.p.length>=2){
      o=makeCurve(e.cv);
      applyMat(o.material,e.material||{});
    }else if(e.kind==='text'){
      try{o=await makeText(e.text||'Text',e.size,e.depth);}catch(err){continue;}
      applyMat(o.material,e.material||{});
    }else if(e.prim&&PRIMS[e.prim]){
      o=makePrim(e.prim,e.pa,e.pb,e.df,e.lat);
      applyMat(o.material,e.material||{});
    }else if(e.glb){
      const g=await new Promise((res,rej)=>gltfLoader.parse(fromB64(e.glb),'',res,rej));
      o=g.scene.children.length===1?g.scene.children[0]:g.scene;
      if(o.parent)o.parent.remove(o);
      o.userData.kind=e.kind==='group'?'group':'model';
      prep(o);
    }else continue;
    o.name=e.name||'Object';
    o.visible=e.visible!==false;
    o.position.fromArray(e.position);
    o.rotation.set(e.rotation[0],e.rotation[1],e.rotation[2]);
    o.scale.fromArray(e.scale);
    if(Array.isArray(e.keys)&&e.keys.length)o.userData.keys=e.keys;
    if(e.locked)o.userData.locked=true;
    next.push(o);
  }
  objects.forEach(o=>world.remove(o));
  objects.length=0;
  next.forEach(addObject);
  const l=d.lights;
  if(l)setLights(l.dirIntensity,l.azimuth,l.elevation,l.dirColor,l.shadows,l.ambient);
  if(d.env){
    setEnv(d.env.reflections!==false);
    if(d.env.world)Object.assign(W,d.env.world);
    setBg(d.env.background||null);
    if(d.env.world){W.mode=d.env.world.mode;applyWorldUI();applyWorld();}
  }
  if(d.camera){
    setCamera(d.camera.type);
    cam.position.fromArray(d.camera.position);
    controls.target.fromArray(d.camera.target);
    if(d.camera.zoom&&cam===ortho)cam.zoom=d.camera.zoom;
    cam.updateProjectionMatrix();
    controls.update();
  }
  if(d.anim)setAnimCfg(d.anim);
  tm=0;
  hist=[];hi=-1;
  select(null);
  commit(true);
  applyTime();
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
$('#s-env').addEventListener('change',e=>setEnv(e.target.checked));
$('#s-cam').addEventListener('change',e=>setCamera(e.target.value));
$('#s-grid').addEventListener('change',e=>{grid.visible=e.target.checked;});
$('#s-bg').addEventListener('input',e=>setBg(e.target.value));
$('#w-mode').addEventListener('change',e=>{W.mode=e.target.value;applyWorldUI();applyWorld();});
$('#w-top').addEventListener('input',e=>{W.top=e.target.value;applyWorld();});
$('#w-bot').addEventListener('input',e=>{W.bot=e.target.value;applyWorld();});
$('#w-fog').addEventListener('change',e=>{W.fog=e.target.checked;applyWorld();});
$('#w-fogc').addEventListener('input',e=>{W.fogc=e.target.value;applyWorld();});
$('#w-fogd').addEventListener('input',e=>{W.fogd=+e.target.value;$('#o-fogd').textContent=rnd(W.fogd,3);applyWorld();});
$('#w-ground').addEventListener('change',e=>{W.ground=e.target.checked;applyWorld();});
$('#w-groundc').addEventListener('input',e=>{W.groundc=e.target.value;applyWorld();});

async function saveJSON(){
  try{
    const d=await serialize();
    download(new Blob([JSON.stringify(d)],{type:'application/json'}),'scene.rdosio3d.json');
  }catch(e){toast('Could not save the scene');}
}
async function saveLocal(){
  try{
    if(store.set(KEY,JSON.stringify(await serialize())))toast('Scene saved in this browser');
    else toast('Browser storage is full or blocked. Use Save scene file instead.');
  }catch(e){toast('Could not save the scene');}
}
async function loadLocal(){
  const s=store.get(KEY);
  if(!s){toast('No scene saved in this browser yet');return;}
  try{await loadScene(JSON.parse(s));toast('Scene opened');}
  catch(e){toast('The saved scene is not valid');}
}
async function autosave(){
  try{
    const s=JSON.stringify(await serialize());
    if(s.length<4500000)store.set(AUTO,s);
  }catch(e){}
}

function showHelp(on){
  $('#help').hidden=!on;
  if(!on)store.set(SEEN,'1');
}

const A={dur:5,fps:30,loop:true,ease:'smooth',auto:true};
let tm=0,playing=false,lastT=0,recorder=null,recChunks=[],recHidden=null,lastRefresh=0;
const tlEl=$('#timeline');

function setAnimCfg(c){
  if(c.duration>0)A.dur=Math.min(120,c.duration);
  if([24,30,60].includes(c.fps))A.fps=c.fps;
  A.loop=c.loop!==false;
  if(['smooth','linear','step','curve'].includes(c.ease))A.ease=c.ease;
  $('#tl-dur').value=A.dur;
  $('#tl-fps').value=A.fps;
  $('#tl-loop').checked=A.loop;
  $('#tl-ease').value=A.ease;
  drawRuler();
}

function hasKeys(o){return !!(o&&o.userData.keys&&o.userData.keys.length);}
function capture(o,t){
  const k={t,p:o.position.toArray(),r:[o.rotation.x,o.rotation.y,o.rotation.z],s:o.scale.toArray()};
  const m=o.userData.prim?o.material:null;
  if(m){k.c=m.color.getHex();k.o=m.opacity;}
  return k;
}
function keyAt(o,t){
  const h=0.5/A.fps;
  return (o.userData.keys||[]).find(k=>Math.abs(k.t-t)<h);
}
function putKey(o,k){
  const ks=o.userData.keys||(o.userData.keys=[]);
  const i=ks.findIndex(x=>Math.abs(x.t-k.t)<0.5/A.fps);
  if(i>=0)ks[i]=k;else ks.push(k);
  ks.sort((a,b)=>a.t-b.t);
}
function addKey(o,t){putKey(o,capture(o,t));}

function easeU(u){
  if(A.ease==='linear')return u;
  if(A.ease==='step')return u<1?0:1;
  return u*u*(3-2*u);
}
const _c1=new THREE.Color(),_c2=new THREE.Color();
function evalObj(o,t){
  const ks=o.userData.keys,n=ks.length;
  let a,b,u=0,i=0,dt=1;
  if(t<=ks[0].t){a=b=ks[0];}
  else if(t>=ks[n-1].t){a=b=ks[n-1];}
  else{
    while(ks[i+1].t<t)i++;
    a=ks[i];b=ks[i+1];
    dt=b.t-a.t;
    u=(t-a.t)/dt;
  }
  const curve=A.ease==='curve'&&a!==b&&n>2;
  const ue=curve?u:easeU(u);
  const L=(x,y)=>x+(y-x)*ue;
  const val=g=>{
    if(!curve)return L(g(a),g(b));
    const tan=j=>{const p=Math.max(0,j-1),q=Math.min(n-1,j+1);return (g(ks[q])-g(ks[p]))/(ks[q].t-ks[p].t);};
    const s2=u*u,s3=s2*u;
    return (2*s3-3*s2+1)*g(a)+(s3-2*s2+u)*dt*tan(i)+(3*s2-2*s3)*g(b)+(s3-s2)*dt*tan(i+1);
  };
  o.position.set(val(k=>k.p[0]),val(k=>k.p[1]),val(k=>k.p[2]));
  o.rotation.set(val(k=>k.r[0]),val(k=>k.r[1]),val(k=>k.r[2]));
  const cl=v=>Math.abs(v)<0.001?0.001:v;
  o.scale.set(cl(val(k=>k.s[0])),cl(val(k=>k.s[1])),cl(val(k=>k.s[2])));
  const m=o.userData.prim?o.material:null;
  if(m&&a.c!==undefined&&b.c!==undefined){
    m.color.copy(_c1.setHex(a.c).lerp(_c2.setHex(b.c),ue));
    syncGlow(m);
    if(a.o!==undefined&&b.o!==undefined)setOpacity(m,L(a.o,b.o));
  }
}
function applyTime(){
  objects.forEach(o=>{if(hasKeys(o))evalObj(o,tm);});
}

function fmt(t){return t.toFixed(2)+'s';}
function pct(t){return (A.dur?t/A.dur*100:0)+'%';}
function updatePlayhead(){
  const lane=$('#tl-ruler');
  const body=$('#tl-body');
  const lr=lane.getBoundingClientRect(),br=body.getBoundingClientRect();
  $('#tl-head').style.left=(lr.left-br.left+body.scrollLeft+lr.width*(A.dur?tm/A.dur:0))+'px';
  $('#tl-time').textContent=fmt(tm)+' \u00B7 f'+(Math.round(tm*A.fps)+1);
  const on=sel&&keyAt(sel,tm);
  $$('.kf').forEach(k=>k.classList.toggle('on',!!on&&k.dataset.o===String(objects.indexOf(sel))&&Math.abs(+k.dataset.t-tm)<0.5/A.fps));
  $('#tl-delkey').disabled=!on;
  $('#tl-key').disabled=!sel;
}

function drawRuler(){
  const r=$('#tl-ruler');
  r.textContent='';
  const step=A.dur<=6?0.5:A.dur<=20?1:A.dur<=60?5:10;
  const minor=step/(step>=5?5:2);
  for(let t=0;t<=A.dur+1e-6;t+=minor){
    const major=Math.abs(t/step-Math.round(t/step))<1e-6;
    const d=document.createElement('div');
    d.className='tl-tick'+(major?'':' minor');
    d.style.left=pct(t);
    if(major){const b=document.createElement('b');b.textContent=Math.round(t*10)/10+'s';d.append(b);}
    r.append(d);
  }
  renderTracks();
}

function renderTracks(){
  const box=$('#tl-tracks');
  box.textContent='';
  const rows=objects.filter(o=>hasKeys(o)||o===sel);
  $('#tl-empty').hidden=rows.some(hasKeys);
  rows.forEach(o=>{
    const row=document.createElement('div');
    row.className='tl-row'+(o===sel?' on':'');
    const lb=document.createElement('div');
    lb.className='tl-label';
    lb.textContent=o.name;
    lb.title=o.name;
    lb.onclick=()=>select(o);
    const lane=document.createElement('div');
    lane.className='tl-lane';
    (o.userData.keys||[]).forEach(k=>{
      const kf=document.createElement('i');
      kf.className='kf';
      kf.style.left=pct(k.t);
      kf.dataset.t=k.t;
      kf.dataset.o=objects.indexOf(o);
      kf.title='Key at '+fmt(k.t)+'. Drag to move it.';
      kf.addEventListener('pointerdown',e=>startKeyDrag(e,o,k,lane));
      lane.append(kf);
    });
    lane.addEventListener('pointerdown',e=>{
      if(e.target.classList.contains('kf'))return;
      if(o!==sel)select(o);
      scrubFrom(e,lane);
    });
    row.append(lb,lane);
    box.append(row);
  });
  updatePlayhead();
}

function timeFromEvent(e,lane){
  const r=lane.getBoundingClientRect();
  const t=(e.clientX-r.left)/r.width*A.dur;
  return Math.min(A.dur,Math.max(0,Math.round(t*A.fps)/A.fps));
}
function scrubFrom(e,lane){
  pause();
  const go=ev=>setTime(timeFromEvent(ev,lane));
  go(e);
  const up=()=>{removeEventListener('pointermove',go);removeEventListener('pointerup',up);};
  addEventListener('pointermove',go);
  addEventListener('pointerup',up);
}
$('#tl-ruler').addEventListener('pointerdown',e=>scrubFrom(e,$('#tl-ruler')));

function startKeyDrag(e,o,k,lane){
  e.preventDefault();
  e.stopPropagation();
  pause();
  if(o!==sel)select(o);
  let changed=false;
  const move=ev=>{
    const t=timeFromEvent(ev,lane);
    if(Math.abs(t-k.t)<1e-9)return;
    if(o.userData.keys.some(x=>x!==k&&Math.abs(x.t-t)<0.5/A.fps))return;
    k.t=t;
    o.userData.keys.sort((a,b)=>a.t-b.t);
    changed=true;
    setTime(t);
    const kf=e.target;
    kf.style.left=pct(t);
    kf.dataset.t=t;
  };
  const up=()=>{
    removeEventListener('pointermove',move);
    removeEventListener('pointerup',up);
    if(changed){commit(true);}
    else setTime(k.t);
    renderTracks();
  };
  addEventListener('pointermove',move);
  addEventListener('pointerup',up);
}

function syncBase(){
  if(hi<0)return;
  hist[hi].list.forEach(e=>{
    const o=e.o;
    if(!hasKeys(o))return;
    e.p=o.position.toArray();
    e.r=[o.rotation.x,o.rotation.y,o.rotation.z];
    e.s=o.scale.toArray();
    if(o.userData.prim&&e.m[0]){e.m[0].c=o.material.color.getHex();e.m[0].op=o.material.opacity;e.m[0].tr=o.material.transparent;}
  });
}
function setTime(t){
  tm=Math.min(A.dur,Math.max(0,t));
  applyTime();
  if(!playing)vidSeek();
  syncBase();
  if(box)box.update();
  updatePlayhead();
  if(sel)refresh();
}

function play(){
  if(!objects.some(hasKeys)){toast('Add at least two keys first. Press Add key at different times.');return;}
  if(tm>=A.dur-1e-6)tm=0;
  playing=true;
  lastT=performance.now();
  setPlayUI();
}
function pause(){
  if(!playing)return;
  playing=false;
  syncBase();
  setPlayUI();
  if(recorder)stopRecording();
}
function setPlayUI(){
  const b=$('#tl-play');
  b.innerHTML=svg(playing?'pause':'play');
  b.setAttribute('aria-label',playing?'Pause':'Play');
  if(playing){vidSeek();eachVideo(el=>{el.play().catch(()=>{});});}
  else eachVideo(el=>el.pause());
}
function stepPlay(now){
  if(!playing)return;
  tm+=(now-lastT)/1000;
  lastT=now;
  if(tm>=A.dur){
    if(A.loop&&!recorder){tm%=A.dur;vidSeek();}
    else{
      tm=A.dur;
      applyTime();
      playing=false;
      setPlayUI();
      updatePlayhead();
      if(recorder)setTimeout(stopRecording,250);
      return;
    }
  }
  applyTime();
  updatePlayhead();
  if(sel&&now-lastRefresh>120){lastRefresh=now;refresh();}
}

function openTimeline(on){
  tlEl.hidden=!on;
  $('#app').classList.toggle('anim',on);
  $('#b-anim').classList.toggle('on',on);
  if(!on)pause();
  setTimeout(()=>{resize();drawRuler();},0);
}
function toggleTimeline(){openTimeline(tlEl.hidden);}

function manualKey(){
  if(!sel){toast('Select an object first');return;}
  if(tlEl.hidden)openTimeline(true);
  addKey(sel,tm);
  commit(true);
  toast('Key saved at '+fmt(tm));
}
function delKey(){
  if(!sel)return;
  const k=keyAt(sel,tm);
  if(!k)return;
  sel.userData.keys=sel.userData.keys.filter(x=>x!==k);
  if(!sel.userData.keys.length)delete sel.userData.keys;
  commit(true);
}

function sameState(e,o){
  const eq=(a,b)=>a.every((v,i)=>Math.abs(v-b[i])<1e-5);
  if(!eq(e.p,o.position.toArray())||!eq(e.s,o.scale.toArray())||!eq(e.r,[o.rotation.x,o.rotation.y,o.rotation.z]))return false;
  if(o.userData.prim&&e.m[0]){
    const m=o.material;
    if(e.m[0].c!==m.color.getHex()||Math.abs(e.m[0].op-m.opacity)>1e-5)return false;
  }
  return true;
}
let warned=false;
function autoKey(){
  if(tlEl.hidden||!sel||playing||hi<0)return;
  [sel,...multi].forEach(autoKeyOne);
}
function autoKeyOne(sel){
  const e=hist[hi].list.find(x=>x.o===sel);
  if(!e||sameState(e,sel))return;
  if(!A.auto){
    if(hasKeys(sel)&&!warned){warned=true;toast('Press Add key to save this pose, or turn on Auto-key');}
    return;
  }
  if(!hasKeys(sel)&&tm>0.5/A.fps){
    const cur=capture(sel,tm);
    sel.position.fromArray(e.p);
    sel.rotation.set(e.r[0],e.r[1],e.r[2]);
    sel.scale.fromArray(e.s);
    if(sel.userData.prim&&e.m[0]){sel.material.color.setHex(e.m[0].c);sel.material.opacity=e.m[0].op;}
    putKey(sel,capture(sel,0));
    sel.position.fromArray(cur.p);
    sel.rotation.set(cur.r[0],cur.r[1],cur.r[2]);
    sel.scale.fromArray(cur.s);
    if(cur.c!==undefined){sel.material.color.setHex(cur.c);sel.material.opacity=cur.o;}
    putKey(sel,cur);
  }else addKey(sel,tm);
}


function exportAnim(){
  const list=objects.filter(o=>o.visible&&!special(o));
  if(!list.length){toast('Nothing to export');return;}
  if(!objects.some(hasKeys)){toast('No animation yet. Add keys first.');return;}
  pause();
  const g=new THREE.Group();
  const pairs=list.map(o=>{const c=o.clone(true);g.add(c);return{o,c,anim:hasKeys(o),p:[],q:[],s:[]};});
  const n=Math.max(2,Math.round(A.dur*A.fps)+1);
  const times=[];
  const q=new THREE.Quaternion(),prev=pairs.map(()=>new THREE.Quaternion());
  for(let i=0;i<n;i++){
    const t=Math.min(A.dur,i/A.fps);
    times.push(t);
    pairs.forEach((x,j)=>{
      if(!x.anim)return;
      evalObj(x.o,t);
      x.p.push(...x.o.position.toArray());
      x.s.push(...x.o.scale.toArray());
      q.setFromEuler(x.o.rotation);
      if(i>0&&q.dot(prev[j])<0)q.set(-q.x,-q.y,-q.z,-q.w);
      prev[j].copy(q);
      x.q.push(q.x,q.y,q.z,q.w);
      if(i===0){
        x.c.position.copy(x.o.position);
        x.c.quaternion.copy(q);
        x.c.scale.copy(x.o.scale);
      }
    });
  }
  applyTime();
  const tracks=[];
  pairs.forEach(x=>{
    if(!x.anim)return;
    tracks.push(new THREE.VectorKeyframeTrack(x.c.uuid+'.position',times,x.p));
    tracks.push(new THREE.QuaternionKeyframeTrack(x.c.uuid+'.quaternion',times,x.q));
    tracks.push(new THREE.VectorKeyframeTrack(x.c.uuid+'.scale',times,x.s));
  });
  const clip=new THREE.AnimationClip('Animation',A.dur,tracks);
  new GLTFExporter().parse(g,r=>download(new Blob([r],{type:'model/gltf-binary'}),'animation.glb'),()=>toast('Export failed'),{binary:true,animations:[clip]});
  toast('Animated GLB saved. Color changes are not included in GLB files.');
}

function stopRecording(cancel){
  const r=recorder;
  if(!r)return;
  recorder=null;
  r.cancel=!!cancel;
  if(r.state!=='inactive')r.stop();
  recHidden.forEach(([o,v])=>{o.visible=v;});
  recHidden=null;
  playing=false;
  setPlayUI();
  $('#tl-rec').classList.remove('rec');
  $('#tl-rec span').textContent='Record video';
}
function startRecording(){
  if(recorder){stopRecording(true);toast('Recording canceled');return;}
  if(!objects.some(hasKeys)){toast('No animation yet. Add keys first.');return;}
  if(typeof MediaRecorder==='undefined'||!canvas.captureStream){toast('This browser cannot record video. Try Chrome, Edge or Firefox.');return;}
  const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'].find(m=>MediaRecorder.isTypeSupported(m));
  if(!mime){toast('This browser cannot record video. Try Chrome, Edge or Firefox.');return;}
  if(tlEl.hidden)openTimeline(true);
  const rec=new MediaRecorder(canvas.captureStream(A.fps),{mimeType:mime,videoBitsPerSecond:10000000});
  const chunks=[];
  rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  rec.onstop=()=>{
    if(rec.cancel||!chunks.length)return;
    download(new Blob(chunks,{type:mime.split(';')[0]}),'animation.'+(mime.startsWith('video/mp4')?'mp4':'webm'));
    toast('Video saved');
  };
  recHidden=[tc,grid].map(o=>[o,o.visible]);
  tc.visible=false;
  recHidden.push([sun,sun.visible]);
  grid.visible=false;
  recorder=rec;
  rec.start();
  tm=0;
  applyTime();
  playing=true;
  lastT=performance.now();
  setPlayUI();
  $('#tl-rec').classList.add('rec');
  $('#tl-rec span').textContent='Stop recording';
}

$('#tl-play').addEventListener('click',()=>playing?pause():play());
$('#tl-start').addEventListener('click',()=>{pause();setTime(0);});
$('#tl-end').addEventListener('click',()=>{pause();setTime(A.dur);});
$('#tl-key').addEventListener('click',manualKey);
$('#tl-delkey').addEventListener('click',delKey);
$('#tl-close').addEventListener('click',()=>openTimeline(false));
$('#tl-rec').addEventListener('click',startRecording);
$('#tl-auto').addEventListener('change',e=>{A.auto=e.target.checked;});
$('#tl-loop').addEventListener('change',e=>{A.loop=e.target.checked;});
$('#tl-fps').addEventListener('change',e=>{A.fps=+e.target.value;setTime(tm);});
$('#tl-ease').addEventListener('change',e=>{A.ease=e.target.value;setTime(tm);});
$('#tl-dur').addEventListener('change',e=>{
  A.dur=Math.min(120,Math.max(1,parseFloat(e.target.value)||5));
  e.target.value=A.dur;
  tm=Math.min(tm,A.dur);
  drawRuler();
  setTime(tm);
});
new ResizeObserver(updatePlayhead).observe($('#tl-body'));
setPlayUI();

const ACT={
  new:newScene,
  savejson:saveJSON,
  loadjson:()=>$('#fj').click(),
  savelocal:saveLocal,
  loadlocal:loadLocal,
  import:()=>$('#fi').click(),
  exportglb:exportGLB,
  exportobj:exportOBJ,
  exportstl:exportSTL,
  snapshot,
  undo,redo,
  dup:duplicate,
  del,
  floor:dropToFloor,
  resetxf:resetXf,
  drawwalls:()=>setDraw(!DRAW.on),
  drawdone:()=>drawFinish(),
  drawundo:()=>{if(DRAW.on){undo();DRAW.pts.pop();drawMsg();}},
  levelup:levelUp,
  measure:()=>setMeasure(!MEAS.on),
  measclear:clearMeasure,
  measdone:()=>setMeasure(false),
  dropfloor:dropToFloor,
  centerorigin:centerOnOrigin,
  addcurve:addCurve,
  cvadd:curveAddPoint,
  cvdel:curveRemovePoint,
  latreset:()=>{if(sel&&sel.userData.lat){sel.userData.lat=newLat(sel.userData.lat.n);rebuildShape(sel);refresh();commit();toast('Cage reset');}},
  resetdeform:resetDeform,
  clearkeys:()=>clearKeys(false),
  clearallkeys:()=>clearKeys(true),
  resetlook:resetLook,
  resetview:resetView,
  resetworld:resetWorld,
  deselect:()=>select(null),
  camtoggle:()=>setCamera(cam===ortho?'persp':'ortho'),
  frame,
  grid:()=>{grid.visible=!grid.visible;$('#s-grid').checked=grid.visible;},
  theme:()=>setTheme(theme==='dark'?'light':'dark'),
  snap:()=>setSnap(!snapOn),
  space:()=>setSpace(!localOn),
  help:()=>showHelp(true),
  preset:applyAnimPreset,
  lock:()=>toggleLock(),
  addtext:addText,
  addpoint:()=>addLight('point'),
  addspot:()=>addLight('spot'),
  mirror:mirrorCopy,
  array:makeArray,
  align:alignPicked,
  distribute:distributePicked,
  imgpick:()=>{if(sel)$('#fimg').click();},
  imgclear:clearImage,
  addcam:()=>addCamera(false),
  addvideo:()=>{vidTarget=null;$('#fv').click();},
  vidchange:()=>{if(sel&&VID.has(sel)){vidTarget=sel;$('#fv').click();}},
  vidplay:vidToggle,
  camview:()=>setCamView(!camView),
  camset:matchCam,
  join,separate,selall:selectAll,
  multi:()=>{multiOn=!multiOn;$('#t-multi').classList.toggle('on',multiOn);},
  anim:toggleTimeline,
  record:startRecording,
  exportanim:exportAnim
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
$$('[data-asm]').forEach(b=>b.addEventListener('click',()=>addAsm(b.dataset.asm)));
canvas.addEventListener('pointermove',drawMove);
$$('[data-tool]').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.tool)));
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
$$('[data-tab]').forEach(b=>b.addEventListener('click',()=>switchTab(b.dataset.tab)));
$('#helpClose').addEventListener('click',()=>showHelp(false));
$('#help').addEventListener('click',e=>{if(e.target.id==='help')showHelp(false);});

$('#fi').addEventListener('change',async e=>{
  for(const f of e.target.files)await importFile(f);
  e.target.value='';
});
$('#fj').addEventListener('change',async e=>{
  const f=e.target.files[0];
  e.target.value='';
  if(!f)return;
  try{await loadScene(JSON.parse(await f.text()));toast('Scene opened');}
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
  if(!$('#help').hidden){
    if(e.key==='Escape'||e.key==='Enter')showHelp(false);
    return;
  }
  if(e.target.matches('input:not([type=range]):not([type=checkbox]),textarea,select'))return;
  const k=e.key.toLowerCase();
  const mod=e.ctrlKey||e.metaKey;
  if(mod&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return;}
  if(mod&&k==='y'){e.preventDefault();redo();return;}
  if(mod&&k==='s'){e.preventDefault();saveJSON();return;}
  if(mod&&k==='a'){e.preventDefault();selectAll();return;}
  if(mod&&k==='g'){e.preventDefault();e.shiftKey?separate():join();return;}
  if(mod||e.altKey)return;
  if(e.target.matches('input[type=range]')&&k.startsWith('arrow'))return;
  if(e.shiftKey&&k==='d'){e.preventDefault();duplicate();return;}
  if(k==='n'){toggleTimeline();return;}
  if(!tlEl.hidden){
    if(k===' '){e.preventDefault();playing?pause():play();return;}
    if(k==='k'){manualKey();return;}
    if(k===','||k==='.'){pause();setTime(tm+(k==='.'?1:-1)/A.fps);return;}
    if(k==='home'){pause();setTime(0);return;}
    if(k==='end'){pause();setTime(A.dur);return;}
  }
  const st=e.shiftKey?1:0.25;
  if(k==='g'||k==='w')setTool('translate');
  else if(k==='r'||k==='e')setTool('rotate');
  else if(k==='s')setTool('scale');
  else if(k==='q')setTool('select');
  else if(k==='escape'){if(camView)setCamView(false);else select(null);}
  else if(k==='x'||k==='delete'||k==='backspace'){e.preventDefault();del();}
  else if(k==='f')frame();
  else if(k==='?')showHelp(true);
  else if(k==='1')setView('front');
  else if(k==='3')setView('side');
  else if(k==='7')setView('top');
  else if(k==='0')setView('iso');
  else if(k==='5')ACT.camtoggle();
  else if(!sel&&k==='arrowleft'){e.preventDefault();panView(-(e.shiftKey?3:1),0,0);}
  else if(!sel&&k==='arrowright'){e.preventDefault();panView(e.shiftKey?3:1,0,0);}
  else if(!sel&&k==='arrowup'){e.preventDefault();panView(0,e.shiftKey?3:1,0);}
  else if(!sel&&k==='arrowdown'){e.preventDefault();panView(0,-(e.shiftKey?3:1),0);}
  else if(!sel&&k==='pageup'){e.preventDefault();panView(0,0,1);}
  else if(!sel&&k==='pagedown'){e.preventDefault();panView(0,0,-1);}
  else if(sel&&k==='arrowleft'){e.preventDefault();nudge(-st,0,0);}
  else if(sel&&k==='arrowright'){e.preventDefault();nudge(st,0,0);}
  else if(sel&&k==='arrowup'){e.preventDefault();nudge(0,0,-st);}
  else if(sel&&k==='arrowdown'){e.preventDefault();nudge(0,0,st);}
  else if(sel&&k==='pageup'){e.preventDefault();nudge(0,st,0);}
  else if(sel&&k==='pagedown'){e.preventDefault();nudge(0,-st,0);}
});

renderer.setAnimationLoop(now=>{
  stepPlay(now);
  updateHandles();
  updOverlays();
  controls.update();
  const tx=Math.round(controls.target.x),tz=Math.round(controls.target.z);
  if(tx!==fx||tz!==fz){
    fx=tx;fz=tz;
    if(gridMesh)gridMesh.position.set(fx,0,fz);
    floor.position.x=fx;
    floor.position.z=fz;
    ground.position.x=fx;
    ground.position.z=fz;
    placeSun();
  }
  if(box){box.visible=!!sel&&sel.visible&&!recorder&&!camView;box.update();}
  mboxes.forEach(b=>{b.visible=!recorder&&!camView;b.update();});
  if(camView&&(!camObj||!objects.includes(camObj)))setCamView(false);
  setHelpers(!camView&&!recorder);
  renderer.render(scene,renderCam());
});

resize();
setTheme(store.get(THEME)==='light'?'light':'dark',false);
setEnv(true);
setLights();
syncCamUI();
setSnap(false);
setSpace(false);
histUI();

[['#eng-w',0],['#eng-h',1],['#eng-d',2]].forEach(([id,ax])=>{
  $(id).addEventListener('change',e=>setSize(ax,+e.target.value));
  $(id).addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur();});
});
$('#eng-dims').addEventListener('change',()=>{});
const matSel=$('#eng-mat');
DENS.forEach(([n,v])=>{const o=document.createElement('option');o.value=v;o.textContent=n+' ('+v+' g/cm\u00B3)';matSel.append(o);});
matSel.insertAdjacentHTML('afterbegin','<option value="">Custom</option>');
function syncDens(){
  const hit=DENS.find(d=>d[1]===UN.dens);
  matSel.value=hit?String(hit[1]):'';
  setVal($('#eng-dens'),UN.dens);
}
matSel.addEventListener('change',e=>{if(e.target.value==='')return;UN.dens=+e.target.value;saveUnits();syncDens();updEng(true);});
$('#eng-dens').addEventListener('input',e=>{const v=+e.target.value;if(v>0){UN.dens=v;saveUnits();matSel.value='';updEng(true);}});
syncDens();
function syncUnitsUI(){
  $('#u-unit').value=UN.unit;
  setVal($('#u-mv'),UN.mv);setVal($('#u-rot'),UN.rot);setVal($('#u-sc'),UN.sc);
}
syncUnitsUI();
$('#u-unit').addEventListener('change',e=>{UN.unit=e.target.value;saveUnits();refresh();updEng(true);});
[['#u-mv','mv'],['#u-rot','rot'],['#u-sc','sc']].forEach(([id,k])=>$(id).addEventListener('change',e=>{const v=+e.target.value;if(v>0){UN[k]=v;saveUnits();setSnap(snapOn);}}));
$('#sec-on').addEventListener('change',e=>{SEC.on=e.target.checked;applySection();});
$('#sec-axis').addEventListener('change',e=>{SEC.axis=e.target.value;applySection();});
$('#sec-pos').addEventListener('input',e=>{SEC.pos=+e.target.value;$('#o-secpos').textContent=rnd(SEC.pos,2);applySection();});
$('#sec-flip').addEventListener('change',e=>{SEC.flip=e.target.checked;applySection();});
$('#sec-show').addEventListener('change',e=>{SEC.show=e.target.checked;applySection();});
addEventListener('keydown',e=>{
  if(!DRAW.on||/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||''))return;
  if(e.key==='Escape'){setDraw(false);e.stopImmediatePropagation();}
  if(e.key==='Enter'){drawFinish();e.stopImmediatePropagation();}
},true);
$('#dr-len').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();drawLength();}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&MEAS.on&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||''))setMeasure(false);});
function curveInput(id,fn){
  const el=$(id);
  el.addEventListener('input',e=>{curveSet(cv=>fn(cv,e.target));refresh();});
  el.addEventListener('change',commit);
}
curveInput('#cv-th',(cv,t)=>{cv.th=+t.value;});
curveInput('#cv-sharp',(cv,t)=>{cv.sharp=+t.value;});
curveInput('#cv-pt',(cv,t)=>{cv.pointed=+t.value;});
$('#cv-closed').addEventListener('change',e=>{curveSet(cv=>{cv.closed=e.target.checked;});refresh();commit();});
$('#cv-edit').addEventListener('change',()=>{hActive=-1;});
$('#lat-on').addEventListener('change',e=>{
  if(!sel||!sel.userData.prim)return;
  sel.userData.lat=e.target.checked?newLat(+$('#lat-n').value||3):undefined;
  latShow=true;$('#lat-show').checked=true;
  rebuildShape(sel);
  refresh();
  commit();
  if(e.target.checked)toast('Drag the yellow dots to bend the shape.');
});
$('#lat-n').addEventListener('change',e=>{
  if(!sel||!sel.userData.lat)return;
  sel.userData.lat=newLat(+e.target.value);
  rebuildShape(sel);
  refresh();
  commit();
});
$('#lat-show').addEventListener('change',e=>{latShow=e.target.checked;});
$('#sh-type').addEventListener('change',e=>{
  if(!sel||!sel.userData.prim)return;
  swapShape(sel,e.target.value);
  refresh();
  commit();
  toast('Changed into '+e.target.value);
});
DFK.forEach(k=>{
  const inp=$('#df-'+k);
  inp.addEventListener('input',e=>{
    if(!sel||!sel.userData.prim)return;
    const d={...(sel.userData.df||{}),[k]:+e.target.value};
    sel.userData.df=cleanDf(d);
    $('#df-'+k+'v').textContent=rnd(+e.target.value,2);
    rebuildShape(sel);
  });
  inp.addEventListener('change',commit);
});
function resetDeform(){
  if(!sel||!sel.userData.prim||!sel.userData.df)return;
  sel.userData.df=undefined;
  rebuildShape(sel);
  refresh();
  commit();
  toast('Shape straightened');
}
['a','b'].forEach(k=>{
  const inp=$('#sp-'+k);
  inp.addEventListener('input',e=>{
    if(!sel||!sel.userData.prim)return;
    sel.userData['p'+k]=+e.target.value;
    $('#sp-'+k+'v').textContent=rnd(+e.target.value,2);
    rebuildShape(sel);
  });
  inp.addEventListener('change',commit);
});
$('#fimg').addEventListener('change',async e=>{
  const f=e.target.files[0];
  e.target.value='';
  if(f)await pickImage(f);
});
$('#i-rep').addEventListener('input',e=>{
  const v=+e.target.value;
  $('#o-irep').textContent=v;
  if(!sel)return;
  mats(sel).forEach(m=>{if(m.map){m.map.repeat.set(v,v);m.userData.rep=v;}});
});
$('#i-rep').addEventListener('change',commit);
$('#i-bump').addEventListener('input',e=>{
  const v=+e.target.value;
  $('#o-ibump').textContent=rnd(v,2);
  if(!sel)return;
  mats(sel).forEach(m=>{if(m.map){m.userData.bump=v;syncBump(m);}});
});
$('#i-bump').addEventListener('change',commit);
buildTexGrid();
$$('[data-flip]').forEach(b=>b.addEventListener('click',()=>flip(b.dataset.flip)));
$('#x-text').addEventListener('input',e=>{
  if(!sel||sel.userData.kind!=='text')return;
  sel.userData.text=e.target.value;
  applyText(sel);
});
$('#x-text').addEventListener('change',commit);
$('#x-size').addEventListener('input',e=>{if(!sel||sel.userData.kind!=='text')return;sel.userData.size=+e.target.value;$('#o-xsize').textContent=rnd(+e.target.value,2);applyText(sel);});
$('#x-size').addEventListener('change',commit);
$('#x-depth').addEventListener('input',e=>{if(!sel||sel.userData.kind!=='text')return;sel.userData.depth=+e.target.value;$('#o-xdepth').textContent=rnd(+e.target.value,2);applyText(sel);});
$('#x-depth').addEventListener('change',commit);
const litSet=(k,v)=>{if(!sel||sel.userData.kind!=='light')return;sel.userData[k]=v;updLight(sel);refresh();};
$('#l-color').addEventListener('input',e=>litSet('color',e.target.value));
$('#l-int').addEventListener('input',e=>litSet('intensity',+e.target.value));
$('#l-ang').addEventListener('input',e=>litSet('angle',+e.target.value));
$('#l-pen').addEventListener('input',e=>litSet('penumbra',+e.target.value));
$('#l-sh').addEventListener('change',e=>{litSet('shadow',e.target.checked);commit();});
['#l-color','#l-int','#l-ang','#l-pen'].forEach(q=>$(q).addEventListener('change',commit));

$('#fv').addEventListener('change',async e=>{
  const f=e.target.files[0];
  e.target.value='';
  if(f)await addVideoFile(f);
});
$('#c-fov').addEventListener('input',e=>{
  if(!sel||sel.userData.kind!=='camera')return;
  sel.userData.fov=+e.target.value;
  $('#o-fov').textContent=Math.round(sel.userData.fov)+'\u00B0';
  updFrustum(sel);
});
$('#c-fov').addEventListener('change',commit);
$('#c-ratio').addEventListener('change',e=>{
  if(!sel||sel.userData.kind!=='camera')return;
  sel.userData.ratio=e.target.value;
  updFrustum(sel);
  if(camView&&camObj===sel)resize();
});
$('#v-sync').addEventListener('change',e=>{const v=sel&&VID.get(sel);if(v)v.sync=e.target.checked;});
$('#v-loop').addEventListener('change',e=>{const v=sel&&VID.get(sel);if(v)v.el.loop=e.target.checked;});
$('#v-sound').addEventListener('change',e=>{const v=sel&&VID.get(sel);if(v)v.el.muted=!e.target.checked;});

async function boot(){
  const saved=store.get(AUTO);
  if(saved){
    try{
      await loadScene(JSON.parse(saved));
      toast('Restored your last session');
      return;
    }catch(e){}
  }
  const first=makePrim('Cube');
  first.position.set(0,0.5,0);
  addObject(first);
  select(first);
  commit();
}
await boot();
if(!store.get(SEEN))showHelp(true);

const SHUT_KEY='rdosio3d.shut';
let shut={};
try{shut=JSON.parse(localStorage.getItem(SHUT_KEY)||'{}');}catch(e){shut={};}
$$('#side .grp').forEach(g=>{
  const h=g.querySelector(':scope>h3');
  if(!h)return;
  const name=(g.closest('.pane')?g.closest('.pane').id:'')+':'+h.firstChild.textContent.trim();
  const closed=name in shut?shut[name]:g.classList.contains('fold');
  g.classList.toggle('shut',closed);
  h.setAttribute('role','button');
  h.tabIndex=0;
  h.setAttribute('aria-expanded',String(!closed));
  const flip=()=>{
    const c=!g.classList.contains('shut');
    g.classList.toggle('shut',c);
    h.setAttribute('aria-expanded',String(!c));
    shut[name]=c;
    try{localStorage.setItem(SHUT_KEY,JSON.stringify(shut));}catch(e){}
  };
  h.addEventListener('click',flip);
  h.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flip();}});
});
