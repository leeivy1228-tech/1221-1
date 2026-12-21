// 載入 Three.js；固定版本以便部署。
import {sound, music, toggleAudio} from './audio.js';
import {createTown} from './town.js';
import {createOrbit,bindOrbitInput,resolveCamera} from './orbit.js';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const $=id=>document.getElementById(id), scene=new T.Scene();
scene.background=new T.Color(0xb7d8e5);scene.fog=new T.Fog(0xb7d8e5,65,140);
const camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.1,200);
const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;document.body.prepend(renderer.domElement);
const hemi=new T.HemisphereLight(0xfff5df,0x8ba3a8,2.2);scene.add(hemi);const sun=new T.DirectionalLight(0xffe1b0,3);sun.position.set(-25,45,20);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,far:120});sun.shadow.mapSize.set(2048,2048);scene.add(sun);
// 共用幾何模型與材質。
const mats=new Map();function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.75}));return mats.get(c)}
function mesh(g,c,x,y,z,p=scene){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m}
const geoCache=new Map();function box(w,h,d,c,x,y,z,p){const key=[w,h,d].join(',');if(!geoCache.has(key))geoCache.set(key,new T.BoxGeometry(w,h,d));const m=mesh(geoCache.get(key),c,x,y,z,p);if(h<.12)m.castShadow=false;return m}
function ball(r,c,x,y,z,p,s=[1,1,1]){const key='sphere:'+r;if(!geoCache.has(key))geoCache.set(key,new T.SphereGeometry(r,24,16));const m=mesh(geoCache.get(key),c,x,y,z,p);m.scale.set(...s);return m}
function cyl(r,h,c,x,y,z,p,r2=r){const key='cylinder:'+r+','+r2+','+h;if(!geoCache.has(key))geoCache.set(key,new T.CylinderGeometry(r,r2,h,16));return mesh(geoCache.get(key),c,x,y,z,p)}
box(90,.3,90,0x91aa78,0,-.2,0);for(const x of [-14,14])box(7,.04,82,0x454d59,x,.01,0);for(const z of [-25,0,25])box(82,.04,7,0x454d59,0,.02,z);
for(const x of [-14,14])for(let z=-39;z<40;z+=4)box(.12,.02,1.8,0xf4d68e,x,.05,z);for(const z of [-25,0,25])for(let x=-39;x<40;x+=4)box(1.8,.02,.12,0xf4d68e,x,.05,z);
function sign(text,w,p,x,y,z){const c=document.createElement('canvas');c.width=1024;c.height=256;const a=c.getContext('2d');a.fillStyle='#20344e';a.fillRect(0,0,1024,256);a.strokeStyle='#e8bd65';a.lineWidth=12;a.strokeRect(8,8,1008,240);a.fillStyle='#fff1cc';a.font='bold 105px sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText(text,512,128,950);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);p.add(m)}
const sites=[['偵探事務所',-28,-13,0xb8a18c],['便利商店',0,-13,0xc9dfd4],['購物中心',28,-13,0xe1b8b4],['住宅區',-28,13,0xe5cda6],['咖啡廳',0,13,0xc49b7b],['銀行',28,13,0xb3c7d9],['警察局',-28,34,0x9cb5cd],['神祕大樓',28,34,0x59647d]];
// 每棟建築使用窗框、屋簷、門與招牌建立辨識度。
for(const [i,s] of sites.entries()){const [name,x,z,c]=s,h=i===7?10:5+i%3;const p=new T.Group();p.position.set(x,0,z);scene.add(p);box(13,.18,13,0xd6d1c4,0,.08,0,p);box(10,h,8,c,0,h/2,0,p);box(10.7,.35,8.7,0x37465a,0,h+.15,0,p);box(10.5,.2,8.5,0xf0e6d5,0,2.7,0,p);box(2.2,2.4,.12,0x304b60,0,1.2,4.08,p);for(const xx of [-3.5,3.5]){box(2.3,1.8,.15,0xf5e7ce,xx,1.5,4.08,p);box(2.05,1.55,.17,0x577e91,xx,1.5,4.18,p);box(.08,1.55,.19,0xe7e2d5,xx,1.5,4.2,p)}for(let yy=3.8;yy<h-.3;yy+=1.7)for(const xx of [-3.5,0,3.5]){box(1.7,1.2,.12,0xf4e6d1,xx,yy,4.08,p);box(1.45,.95,.15,0x658c9f,xx,yy,4.17,p)}sign(name,7,p,0,3.05,4.25);box(4,.15,2,0xc5b49c,0,.12,5,p);if(i===1||i===4){for(let j=0;j<8;j++)box(1.25,.18,1.5,j%2?0xf8e8cb:0xb85c55,-4.375+j*1.25,2.65,4.7,p)}}
// 街道細節：樹木、路燈、長椅。
for(let i=0;i<24;i++){const x=[-38,-20,-8,8,20,38][i%6],z=-36+Math.floor(i/6)*23; cyl(.22,2.5,0x8b6849,x,1.25,z);ball(1.3,0x588c62,x,2.8,z,scene,[1,1.2,1]);ball(.9,0x79a96a,x+.6,3.2,z+.2)}for(const x of [-19,-9,9,19])for(const z of [-30,-5,20,39]){cyl(.09,3.6,0x394654,x,1.8,z);box(.8,.15,.5,0x394654,x,3.6,z);box(.55,.1,.35,0xffe7a1,x,3.48,z)}
// 原創 Q 版偵探貓：大頭、耳朵、眼鏡、尾巴與可動四肢。
function cat(fur=0xe7b77f,coat=0x27646b){const p=new T.Group();ball(.48,coat,0,.85,0,p,[.85,1.15,.7]);ball(.69,fur,0,1.75,0,p,[1.08,.94,.9]);for(const x of [-.47,.47]){const ear=mesh(new T.ConeGeometry(.3,.65,3),fur,x,2.35,0,p);ear.rotation.z=-x*.4;const inner=mesh(new T.ConeGeometry(.16,.38,3),0xe59a96,x,2.36,.13,p);inner.rotation.z=-x*.4;ball(.22,0xffe7c7,x*.5,1.54,.53,p,[1,.75,.5]);ball(.105,0x253047,x*.65,1.84,.59,p,[.8,1.2,.5]);ball(.13,0x684b35,x*.65,1.84,.58,p,[.95,1.05,.52]);ball(.081,0x14252b,x*.65,1.855,.65,p,[.85,1.12,.45]);const ring=mesh(new T.TorusGeometry(.24,.035,8,28),0x263447,x*.65,1.84,.64,p);ring.scale.y=.9}box(.16,.045,.04,0x263447,0,1.84,.65,p);ball(.08,0x9b605b,0,1.62,.69,p,[1,.65,.6]);for(const x of [-.13,.13]){const b=box(.23,.17,.12,0xdba44d,x,1.19,.36,p);b.rotation.z=x*2}for(const side of [-1,1]){for(let j=0;j<3;j++){const whisk=box(.32,.025,.025,0x735447,side*.49,1.49+j*.075,.57,p);whisk.rotation.z=side*(j-1)*.15;}ball(.035,0xffffff,side*.31+.025,1.88,.65,p);const lap=box(.13,.35,.08,0xf7f0df,side*.12,1.03,.38,p);lap.rotation.z=side*.4;}for(let j=0;j<3;j++)ball(.035,0xe8bd65,0,.7+j*.13,.36,p);// 毛色紋路、偵探肩包與金色圍巾。
for(const side of [-1,1])for(let k=0;k<2;k++){const stripe=ball(.12,0xb77c48,side*(.47+k*.055),1.98-k*.17,.45,p,[.95,.25,.55]);stripe.rotation.z=side*.35}
ball(.2,0xdba44d,0,1.16,.35,p,[1.15,.6,.5]);box(.22,.46,.11,0xdba44d,.1,.94,.37,p);
const legs=[],arms=[];for(const x of [-.22,.22]){const l=new T.Group();l.position.set(x,.48,0);p.add(l);ball(.16,0x33475d,0,-.13,0,l,[.8,1.5,.8]);ball(.18,0xf5efe4,0,-.35,.07,l,[1,.6,1.4]);legs.push(l)}for(const x of [-.48,.48]){const a=new T.Group();a.position.set(x,1.02,0);p.add(a);ball(.15,coat,0,-.17,0,a,[.85,1.6,.85]);ball(.13,fur,0,-.37,0,a);arms.push(a)}const tail=ball(.18,fur,0,.72,-.58,p,[.8,1,2.6]);tail.rotation.x=.5;return {p,legs,arms,tail}}
const hero=cat();scene.add(hero.p);hero.p.position.set(-28,0,-5);
// 鍵盤、觸控方向鍵與攝影機拖曳。
const keys=new Set();let started=false,elapsed=0;const cv=renderer.domElement;
const orbit=createOrbit();bindOrbitInput(cv,orbit);
window.addEventListener('keydown',e=>{keys.add(e.key.toLowerCase());if(e.key.toLowerCase()==='e'&&!e.repeat)interact();if(e.key.startsWith('Arrow'))e.preventDefault()});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
for(const b of document.querySelectorAll('[data-k]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.k)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(b.dataset.k)}

function nearest(){if(room)return {s:sites[roomIndex],d:0};return sites.map(s=>({s,d:Math.hypot(hero.p.position.x-s[1],hero.p.position.z-s[2]-5)})).sort((a,b)=>a.d-b.d)[0]}
// 室內場景與第一個案件：獨立場景、證據、答題及提示。
// 街道與立面細節，使用原創幾何素材。
for(const [i,s] of sites.entries()){const [name,x,z,c]=s,h=i===7?10:5+i%3;for(const dx of [-4.5,4.5]){cyl(.4,.55,0xb77959,x+dx,.28,z+5.3);ball(.55,0x53875c,x+dx,.85,z+5.3);for(let j=0;j<3;j++)ball(.13,[0xe9b05f,0xe58a96,0xf8e5b6][j],x+dx+(j-1)*.22,1.18,z+5.3)}for(let j=0;j<10;j++)box(.8,.08,.12,0xe3d4bf,x-4.5+j, .12,z+6);for(let j=0;j<8;j++)box(.07,.18,8.5,0x536176,x-4.5+j*1.25,h+.4,z);for(const dx of [-1.4,1.4]){box(.22,.45,.24,0x3b4653,x+dx,2.15,z+4.2);ball(.16,0xffd894,x+dx,2.1,z+4.38)}if(i===0){box(6,.18,1.4,0x56657a,x,3.5,z+4.5);for(let j=0;j<9;j++)box(.07,.7,.07,0x344357,x-2.8+j*.7,3.9,z+5.1);box(6,.08,.08,0x344357,x,4.25,z+5.1)}}for(const z of [-25,0,25])for(const x of [-14,14])for(let j=0;j<6;j++)box(.55,.025,2.1,0xf1eee4,x-1.5+j*.6,.065,z+4.1);for(const z of [-25,0,25])for(const side of [-1,1])box(82,.12,.65,0xd5cfc2,0,.07,z+side*3.8);for(const x of [-21,21])for(const z of [-10,10,32]){box(2,.12,.65,0x9b7455,x,.65,z);box(2,.55,.12,0x9b7455,x,1,z-.3);for(const d of [-.7,.7])box(.12,.65,.45,0x46545a,x+d,.32,z)}
// 城市與案件狀態
// 額外街景：花壇、窗戶分格與立面裝飾。
for(const [i,s] of sites.entries()){const [,x,z,c]=s;for(const side of [-1,1]){for(let j=0;j<4;j++){box(.12,1.5,.2,0xf0e5d2,x+side*(2.7+j*.48),1.5,z+4.29);box(.18,.25,.18,0x34465b,x+side*4.7,2.5+j*.48,z+4.3)}box(2.1,.35,.65,0x96765c,x+side*3.5,.22,z+6.1);for(let j=0;j<5;j++){ball(.22,0x628b55,x+side*3.5+(j-2)*.35,.55,z+6.1);ball(.13,[0xf0b4b4,0xffd68a,0xf6e6c9][j%3],x+side*3.5+(j-2)*.35,.77,z+6.1)}}}
// 原創街區細節：鋪面、屋瓦、窗台、街道家具及植栽。
for(const [i,site] of sites.entries()){
 const [,x,z,c]=site,h=i===7?10:5+i%3;
 for(let j=0;j<12;j++)for(let k=0;k<2;k++)box(.94,.045,.85, (j+k)%2?0xd8cbb6:0xe8dcc7,x-5.5+j,.19,z+4.7+k*.9);
 for(const side of [-1,1]){for(let j=0;j<5;j++){const zz=z-3+j*1.5;box(.13,1.3,1.05,0xf0dfc5,x+side*5.04,1.65,zz);box(.16,1.05,.8,0x507789,x+side*5.13,1.65,zz);box(.22,.12,1.25,0xd9c6a7,x+side*5.17,1.02,zz);}
 for(let j=0;j<5;j++)box(.22,.18,8.8,0xe2d2bb,x+side*4.8,.45+j*.42,z);
 }
 if([0,3,4].includes(i)){for(let side of [-1,1]){const roof=box(5.8,.28,9.1,[0x35485d,0x8a5550,0x526a68][[0,3,4].indexOf(i)],x+side*2.55,h+1.15,z);roof.rotation.z=-side*.30;for(let k=0;k<10;k++){const tile=box(5.8,.10,.10,0x526476,x+side*2.55,h+1.33,z-4.2+k*.92);tile.rotation.z=-side*.30;}}box(.25,.28,9.3,0x344657,x,h+2,z);}
 else {box(9.8,.55,.23,0x46576a,x,h+.55,z+4.1);box(9.8,.55,.23,0x46576a,x,h+.55,z-4.1);box(2.2,.7,1.7,0x87939b,x+2,h+.55,z-1);for(let j=0;j<6;j++)box(.05,.5,1.4,0x53616b,x+1.2+j*.3,h+.6,z-1);}
 for(const side of [-1,1]){box(.1,2.2,.1,0xb5a17e,x+side*.95,1.2,z+4.25);box(.12,.3,.1,0xe8c27a,x+side*.2,1.2,z+4.28);}
 if(i===1||i===4){for(let j=0;j<8;j++){const aw=box(1.25,.12,1.8,j%2?0xf5e4c4:i===1?0x388b78:0xb25b50,x-4.375+j*1.25,2.8,z+4.9);aw.rotation.x=.18;}}
}
for(const z of [-25,0,25])for(const side of [-1,1])for(let j=0;j<40;j++)box(1.95,.05,.7,j%2?0xc5c1b6:0xd8d2c4,-39+j*2,.15,z+side*4.2);
for(const x of [-36,-22,-7,7,22,36])for(const z of [-19,6,31]){box(2.2,.18,1.4,0x8b7965,x,.1,z);for(let j=0;j<5;j++){ball(.35,0x527d52,x+(j-2)*.36,.4,z);ball(.13,[0xf1b5a0,0xf2d17d,0xe9e5cf][j%3],x+(j-2)*.36,.72,z);}}
for(const x of [-19,19])for(const z of [-25,25]){box(.75,1.6,.55,0xb95149,x,.8,z+5);box(.55,.8,.06,0x91bac5,x,1.05,z+5.3);for(let j=0;j<3;j++)box(.4,.06,.07,0xf2e3c7,x,.8+j*.22,z+5.35);}
// 中央公園與街區視覺焦點：噴泉、石板、花樹。
for(const x of [-5,5])for(const z of [-36,36]){cyl(2.1,.25,0xd9c8a9,x,.13,z);cyl(1.75,.22,0x77b8c9,x,.28,z);cyl(.3,1.2,0xe9d9ba,x,.8,z);ball(.42,0x8bcddd,x,1.45,z);}
for(const x of [-36,36])for(const z of [-5,5]){cyl(.2,2.4,0x86654e,x,1.2,z);for(let j=0;j<5;j++)ball(.85,0xe8a8b4,x+Math.cos(j*1.26)*.7,2.8+Math.sin(j)*.3,z+Math.sin(j*1.26)*.7);}
// 城市、題庫與案件狀態。保留 V0.6 的本機進度格式。
// 靜態城市批次渲染：相同幾何與材質合併成 InstancedMesh。
function batchCity(){scene.updateMatrixWorld(true);const roots=scene.children.filter(o=>o!==hero.p&&!o.isLight),groups=new Map();for(const root of roots)root.traverse(m=>{if(!m.isMesh)return;const key=m.geometry.uuid+'|'+m.material.uuid+'|'+m.castShadow;let g=groups.get(key);if(!g)groups.set(key,g=[]);g.push(m)});for(const root of roots)scene.remove(root);const container=new T.Group();for(const group of groups.values()){const m=group[0];if(group.length===1){const c=m.clone(false);c.matrix.copy(m.matrixWorld);c.matrixAutoUpdate=false;container.add(c)}else{const inst=new T.InstancedMesh(m.geometry,m.material,group.length);group.forEach((v,i)=>inst.setMatrixAt(i,v.matrixWorld));inst.castShadow=m.castShadow;inst.receiveShadow=true;inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();container.add(inst)}}scene.add(container);return [container]}
const city=batchCity();
const cases=await fetch('./data/cases.json').then(r=>{if(!r.ok)throw Error('案件資料讀取失敗');return r.json()});
const csv=await fetch('./data/questions.csv').then(r=>{if(!r.ok)throw Error('題庫讀取失敗');return r.text()});
// 支援 CSV 引號、逗號及換行。
function parseCSV(input){let rows=[],row=[],field='',quoted=false;for(let i=0;i<input.length;i++){const c=input[i];if(c==='"'){if(quoted&&input[i+1]==='"'){field+='"';i++}else quoted=!quoted}else if(c===','&&!quoted){row.push(field);field=''}else if(c==='\n'&&!quoted){row.push(field.replace(/\r$/,''));rows.push(row);row=[];field=''}else field+=c}if(field||row.length){row.push(field.replace(/\r$/,''));rows.push(row)}return rows}
const allQ=parseCSV(csv).slice(1).filter(r=>r.length>=8);
if(cases.length!==6||allQ.length!==15)throw Error('案件或題庫數量不正確');
// 本版為可重複體驗的課堂遊戲；每次開啟都使用全新的記憶體狀態。
let progress=0,total=0,imperfect=false,review=[],officeVisited=false;
const current=()=>cases[progress], nextSite=()=>officeVisited?(current()?.site??6):0;
let room=null,roomIndex=0,returnPos,found=new Set(),hearts=3,score=0,deadline=Infinity,hints=2,question=0,active=false,markers=[],furniture=[],currentPositions=[],deduced=false,typing=0,fullLine='',phase='explore',selected=new Set(),toastTimer=0,transitioning=false,staffModel=null;
const roomLayouts={1:[[-4.5,2],[3.8,-1],[.2,-4]],2:[[-4.3,-1],[3.9,2],[-.4,-4]],3:[[3.9,2],[-4.4,-.5],[.2,-4]],4:[[-4.2,2],[3.8,-1],[0,-4]],5:[[3.8,-1],[-4.2,2],[0,-4]]};
const staffNames=['資深偵探','店員貓咪','購物者貓咪','居民貓咪','警官貓咪','金融專家貓咪','警長貓咪','黑影貓咪'];
const furColors=[0xf4eee4,0xb98a62,0xe2b66d,0x777780,0x666d78,0x9a6850,0xc3a37b,0x33343d],coatColors=[0xa38d68,0x488b78,0xb85c86,0x6e7886,0x234b78,0x604d68,0x8b704a,0x303340];
function toast(message){clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,2600)}
function transition(fn){if(transitioning)return;transitioning=true;keys.clear();$('fade').classList.add('on');setTimeout(()=>{fn();$('fade').classList.remove('on');transitioning=false},220)}
function setLighting(){const t=progress/5;scene.background.setHex(progress>=5?0x34475e:progress>=3?0xc1a18e:0xb7d8e5);scene.fog.color.copy(scene.background);sun.color.setHex(progress>=5?0xa7c7ff:progress>=3?0xffc78b:0xffe1b0);sun.intensity=room?2.6:Math.max(1.05,3-t*1.65);hemi.intensity=room?2.4:Math.max(1.3,2.2-t*.7)}
// 道具使用真實物件造型，不使用發光圓球或永久標記。
function desk(x,z,w=1.8,d=1.35,col=0xb58b62){box(w,.14,d,col,x,.75,z,room);for(const a of [-w*.4,w*.4])for(const b of [-d*.36,d*.36])box(.11,.72,.11,0x695544,x+a,.36,z+b,room);furniture.push([x,z,w/2+.38,d/2+.36])}
function evidenceModel(kind,x,z){const g=new T.Group();g.position.set(x,.83,z);room.add(g);desk(x,z,1.85,1.35,roomIndex===4?0x976b4e:0xb59066);
 if(kind==='phone'||kind==='tablet'){const w=kind==='phone'?.46:.85,d=kind==='phone'?.85:1.1;box(w,.09,d,0x20343e,0,.05,0,g);box(w*.85,.012,d*.84,0xdce9e8,0,.103,0,g);for(let k=0;k<4;k++)box(w*.65,.014,.065,k%2?0x85b9a6:0xaabbd0,0,.114,-d*.25+k*d*.16,g);box(.16,.015,.025,0x53616b,0,.115,d*.39,g)}
 else if(kind==='computer'){box(.95,.08,.42,0x394754,0,.04,.22,g);box(.15,.32,.15,0x53616b,0,.19,-.2,g);box(1.15,.73,.12,0x263447,0,.62,-.2,g);box(1.02,.60,.025,0xb9d8d7,0,.62,-.13,g);for(let k=0;k<4;k++)box(.8,.035,.02,0x607e8b,0,.43+k*.12,-.115,g)}
 else{box(.82,.07,1.02,kind==='notebook'?0x536b88:0xf5e8d0,0,.04,0,g);box(.73,.015,.91,0xfff8e9,0,.085,0,g);for(let k=0;k<6;k++)box(.56,.012,.025,k===0?0xa85b52:0x9d9b91,0,.099,-.33+k*.12,g);if(kind==='notebook')box(.05,.04,.94,0x9b795f,-.34,.11,0,g)}
 return g;
}
function nearbyEvidence(){if(!room||!active||!current())return -1;let best=-1,dist=2.2;currentPositions.forEach(([x,z],j)=>{if(found.has(j))return;const d=Math.hypot(hero.p.position.x-x,hero.p.position.z-z);if(d<dist){dist=d;best=j}});return best}
function plant(x,z){cyl(.37,.5,0xc48865,x,.25,z,room,.3);for(let i=0;i<5;i++)ball(.3,0x638b65,x+Math.cos(i*1.2)*.19,.75+Math.sin(i)*.16,z+Math.sin(i*1.2)*.19,room,[.8,1.3,.8]);furniture.push([x,z,.65,.65])}
function shelf(x,z,w=2,d=1.2){box(w,2.6,d,0x886a53,x,1.3,z,room);for(let y=.5;y<2.5;y+=.5){box(w,.08,d+.05,0xc3a67e,x,y,z,room);for(let k=0;k<4;k++)box(.28,.34,.4,[0x638b9c,0xe4b76d,0x9d6667,0x91ab84][k],x-w*.35+k*w*.23,y+.22,z+d*.47+.08,room)}furniture.push([x,z,w/2+.4,d/2+.5])}
function roomDecor(i){
 const floor=[0xbca78d,0xcdd5ca,0xe0cfc4,0xd4b991,0xbca17d,0xc2c8c5,0xb2bdc5,0x69778b][i];
 const wall=[0xd5c3a1,0xb6cebf,0xd8b8be,0xe1d0af,0xb9a78f,0xc2d1da,0xadc5d6,0x475b70][i];
 box(18,.35,18,floor,0,-.2,0,room);box(18,4.4,.25,wall,0,2.2,-9,room);box(.25,4.4,18,wall,-9,2.2,0,room);
 for(let x=-8;x<9;x+=2)for(let z=-8;z<9;z+=2)box(1.97,.028,1.97,(x+z)%4?floor:[0xd1c1a9,0xe6e6dc,0xf0dfd3,0xe4cdaa,0xd8be9b,0xdce1df,0xd5dce0,0x76869b][i],x,.015,z,room);
 // 牆面造型及地毯。
 box(18,.18,.15,0x6c655b,0,.17,-8.8,room);box(.15,.18,18,0x6c655b,-8.8,.17,0,room);
 if([0,3,4,6].includes(i)){box(4.5,.035,3.2,[0x718f89,0,0,0xb56e61,0x597b73,0,0x6c8b9c][i],0,.05,2.8,room);box(4.2,.036,2.9,0xc7aa7b,0,.058,2.8,room);box(3.95,.037,2.65,[0x718f89,0,0,0xb56e61,0x597b73,0,0x6c8b9c][i],0,.07,2.8,room)}
 for(const x of [-5.7,5.7]){box(2.8,1.65,.11,0xf6e7ce,x,2.9,-8.81,room);box(2.58,1.42,.12,i===7?0x21405b:0x829fa8,x,2.9,-8.73,room);box(.075,1.42,.14,0xe8d9c1,x,2.9,-8.65,room);box(2.58,.07,.14,0xe8d9c1,x,2.9,-8.65,room)}
 sign(sites[i][0],6.8,room,0,3.6,-8.8);plant(-7.5,6.5);plant(7.5,6.5);
 // 櫃台及 NPC 位於室內後方；走道保留空間。
 box(5.2,1.08,1.15,i===1?0x71958c:i===5?0x64828f:0x927451,0,.54,-7.4,room);box(5.4,.11,1.3,0xd3bd94,0,1.11,-7.4,room);furniture.push([0,-7.4,3,.95]);staffModel=cat(furColors[i],coatColors[i]);staffModel.p.position.set(0,0,-5.85);room.add(staffModel.p);furniture.push([0,-5.85,.72,.72]);
 if(i===1||i===2){shelf(-7,-3,1.35,3.5);shelf(7,-3,1.35,3.5);for(const x of [-7,7]){box(1.15,1.8,1.3,0x7894a0,x,.9,4,room);box(.9,1.5,.09,0xaac4c9,x,.95,4.7,room);furniture.push([x,4,.95,1])}}
 else if(i===4){for(const x of [-6.7,6.7]){cyl(.73,.15,0x9b7151,x,.88,-3,room);cyl(.15,.7,0x67544b,x,.42,-3,room);furniture.push([x,-3,1.05,1.05]);for(const z of [-1.8,-4.2]){box(.72,.78,.72,0xc48e64,x,.39,z,room);box(.72,.45,.12,0x96694f,x,.91,z+.28,room);furniture.push([x,z,.68,.65])}}}
 else if(i===5||i===7){for(const x of [-6.8,6.8]){box(1.5,1.75,1.1,0x536879,x,.875,-4,room);box(1.12,.65,.08,0x93b5be,x,1.25,-3.4,room);furniture.push([x,-4,1.05,.9])}}
 else{shelf(-6.8,-4,1.5,2);shelf(6.8,-4,1.5,2);for(const x of [-6.8,6.8]){box(1.35,.55,2.7,0x78918d,x,.35,0,room);box(1.35,.7,.26,0x56706f,x,.85,-1.2,room);furniture.push([x,0,1,1.7])}}
}
// 同一套原創 3D 模型渲染角色肖像，取代 emoji。
const portraits=new Map();
function portraitFor(name){if(portraits.has(name))return portraits.get(name);let i=staffNames.indexOf(name);const resident=town.profiles[name];if(i<0&&name!=='偵探小貓'&&!resident)return '';const ps=new T.Scene(),m=i<0?cat(...(resident||[])):cat(furColors[i],coatColors[i]);ps.add(m.p);m.p.rotation.y=-.18;ps.add(new T.HemisphereLight(0xfff3da,0x839aa4,2.8));const l=new T.DirectionalLight(0xffdcaa,3);l.position.set(2,4,5);ps.add(l);const cam=new T.PerspectiveCamera(34,1,.1,30);cam.position.set(0,1.55,5.5);cam.lookAt(0,1.45,0);
 const old=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio();renderer.setPixelRatio(1);renderer.setSize(320,320,false);ps.background=new T.Color(0x233d45);renderer.render(ps,cam);let url='';try{url=renderer.domElement.toDataURL('image/png')}catch{}renderer.setPixelRatio(ratio);renderer.setSize(old.x,old.y,false);portraits.set(name,url);return url
}
function modal(title,line,buttons,{label='案件紀錄',type=false,tools=false}={}){clearInterval(typing);$('dialog').hidden=false;$('journal').hidden=true;$('evidencePreview').hidden=true;$('dialogTools').hidden=!tools;$('dialogLabel').textContent=label;$('speaker').textContent=title;fullLine=line;$('line').textContent=type?'':line;$('portrait').replaceChildren();const url=portraitFor(title);$('portrait').hidden=!url;if(url){const img=document.createElement('img');img.src=url;img.alt=title;$('portrait').append(img)}const a=$('actions');a.replaceChildren();buttons.forEach(([title,fn])=>{const b=document.createElement('button');b.textContent=title;b.onclick=()=>{sound('click');fn()};a.append(b)});keys.clear();if(type){let i=0;typing=setInterval(()=>{i++;$('line').textContent=line.slice(0,i);if(i%4===0)sound('talk');if(i>=line.length)clearInterval(typing)},23)}$('line').onclick=()=>{clearInterval(typing);$('line').textContent=fullLine}}
function close(){clearInterval(typing);$('dialog').hidden=true;$('journal').hidden=true;keys.clear();phase='explore'}
function story(lines,done){phase='story';let i=0;function next(){if(i>=lines.length){done();return}const [who,text]=lines[i++];modal(who,text,[[i===lines.length?'繼續 →':'下一句 →',next]],{label:'劇情對話',type:true})}next()}
function enter(i){roomIndex=i;returnPos=hero.p.position.clone();city.forEach(o=>o.visible=false);room=new T.Group();scene.add(room);furniture=[];markers=[];currentPositions=[];roomDecor(i);hero.p.position.set(0,0,6);orbit.reset(true);orbit.snap();setLighting();sound('door');
 if(i===0){story([['資深偵探','昨晚有人把一封沒有署名的信放在門口。城市裡接連出現奇怪的詐騙事件。'],['偵探小貓','這不是普通的惡作劇。我要找出背後的真相！'],['資深偵探','觀察實體物品，靠近時按 E 調查，按 B 可以打開手帳。遇到疑似詐騙，可透過 165 反詐騙諮詢管道求助。'],['資深偵探','第一站是便利商店。調查時，不要只看單一資料，要比對證據。']],()=>{officeVisited=true;close()});return}
 if(i===6){ending();return}
 const c=current();if(!c||c.site!==i){exitRoom();return}
 found.clear();hearts=3;score=0;hints=2;question=0;active=true;deduced=false;selected.clear();deadline=Infinity;currentPositions=roomLayouts[i]||[];
 for(let j=0;j<c.evidence.length;j++){const [x,z]=currentPositions[j];markers.push(evidenceModel(c.evidence[j][2],x,z))}
 music(progress===5?'danger':'investigate');story(c.dialogue,()=>{deadline=Date.now()+300000;if(c.evidence.length===0){phase='quiz';quiz()}else close()})
}
function exitRoom(){if(room){scene.remove(room);room.traverse(o=>{if(o.isMesh){if(![...geoCache.values()].includes(o.geometry))o.geometry.dispose();if(o.material.map&&!mats.has(o.material.color?.getHex()))o.material.map.dispose()}});room=null;staffModel=null;city.forEach(o=>o.visible=true);hero.p.position.copy(returnPos);orbit.reset(false);orbit.snap()}currentPositions=[];markers=[];active=false;setLighting();music('city');close()}
function showEvidence(e){const panel=$('evidencePreview');panel.hidden=false;panel.dataset.kind=e[2];panel.replaceChildren();const title=document.createElement('strong');title.textContent=({phone:'手機訊息',tablet:'平板資料',computer:'電腦紀錄',poster:'商品／投資廣告',receipt:'交易文件',notebook:'調查筆記'})[e[2]]+' · 虛構資料';panel.append(title,document.createTextNode(e[1]))}
function inspectEvidence(j){if(found.has(j)||!active)return;const c=current(),e=c.evidence[j];phase='evidence';sound('evidence');modal(e[0],'請閱讀內容，判斷資訊是否可信。',[['收錄證據 ＋50',()=>{if(found.has(j))return;found.add(j);score+=50;toast('已收錄：'+e[0]);if(found.size===c.evidence.length){selected.clear();deduction()}else close()}],['稍後再看',close]],{label:'物品調查'});showEvidence(e)}
function deduction(message=''){phase='deduction';const c=current();modal('證據比對',c.deduction.question+(message?'\n'+message:''),[],{label:'推理板',tools:true});const a=$('actions');c.evidence.forEach((e,j)=>{const b=document.createElement('button');b.textContent=(selected.has(j)?'✓ ':'□ ')+e[0];b.classList.toggle('selected',selected.has(j));b.onclick=()=>{if(selected.has(j))selected.delete(j);else if(selected.size<2)selected.add(j);else{toast('先取消一份已選證據');return}sound('click');deduction()};a.append(b)});const confirm=document.createElement('button');confirm.textContent='確認證據組合';confirm.disabled=selected.size!==2;confirm.onclick=()=>{if(c.deduction.pair.every(j=>selected.has(j))){sound('correct');deduced=true;modal('推理成立',c.deduction.explanation,[['進入案件問答',quiz]],{label:'證據連結成功',tools:true})}else{sound('wrong');imperfect=true;deduction('這兩份資料還不足以支持判斷，重新比較手帳中的內容。')}};a.append(confirm)}
function fail(){if(!active)return;sound('fail');active=false;imperfect=true;phase='result';modal('案件失敗',hearts<=0?'愛心已耗盡，整理證據再試一次。':'調查時間已結束，再試一次。',[['重新挑戰',()=>{const i=roomIndex;transition(()=>{exitRoom();enter(i)})}]],{label:'調查中止'})}
function quiz(){phase='quiz';const qs=allQ.filter(q=>Number(q[0])===progress+1);if(question>=qs.length){completeCase();return}const q=qs[question];modal('案件問答 '+(question+1)+' / '+qs.length,q[1],q.slice(2,6).map((v,j)=>[String.fromCharCode(65+j)+'  '+v,()=>answer(j,q)]),{label:'推理判斷 · '+(q[8]||''),tools:true})}
function answer(j,q){if(!active||phase!=='quiz')return;phase='feedback';const ok=j===Number(q[6]);sound(ok?'correct':'wrong');if(ok){score+=100;modal('推理正確 ＋100',q[7],[['繼續推理',()=>{question++;quiz()}]],{label:'答案解析',tools:true})}else{hearts--;imperfect=true;const missed=q[1]+'：'+q[7];if(!review.includes(missed))review.push(missed);if(hearts<=0){fail();return}modal('再想一想',q[7]+'\n已扣除 1 顆愛心，請重新選擇。',[['重新作答',quiz]],{label:'答案解析',tools:true})}}
function completeCase(){const c=current();sound('win');active=false;total+=score;progress++;phase='result';const msg='獲得「'+c.badge+'」徽章！\n本關 '+score+' 分・累積 '+total+' / 2250'+(c.fragment?'\n案件線索：'+c.fragment:'');modal('案件破解！',msg,[['查看手帳',()=>openJournal(progress-1)],['返回城市',()=>transition(exitRoom)]],{label:'案件完成'})}
function ending(){phase='result';sound('win');modal(imperfect?'正義的名偵探':'城市的守護者','通關證書｜名偵探小貓\n完成全部 6 個案件、15 道題目及 6 枚徽章。\n總積分 '+total+' / 2250。\n'+(imperfect?'每一次錯誤都是學習的機會。':'你成功識別了所有詐騙警訊！'),[['查看案件與錯題',()=>openJournal(6)],['重新開始遊戲',restartGame],['返回城市',()=>transition(exitRoom)]],{label:'反詐騙通關證書'})}
// 手帳可查閱已通關案件與本關已收錄證據；問答期間也能查看。
function openJournal(tab=active?progress:Math.max(0,progress-1)){if(!started)return;keys.clear();$('journal').hidden=false;renderJournal(tab);sound('click')}
function renderJournal(tab){const tabs=$('journalTabs');tabs.replaceChildren();cases.forEach((c,i)=>{const b=document.createElement('button');b.textContent=(i===tab?'✓ ':'')+(i+1)+'. '+c.title;b.classList.toggle('selected',i===tab);b.disabled=i>progress||i===progress&&!active;b.onclick=()=>renderJournal(i);tabs.append(b)});const rb=document.createElement('button');rb.textContent='錯題複習';rb.classList.toggle('selected',tab===6);rb.onclick=()=>renderJournal(6);tabs.append(rb);const lb=document.createElement('button');lb.textContent='城市生活';lb.classList.toggle('selected',tab===7);lb.onclick=()=>renderJournal(7);tabs.append(lb);
 const content=$('journalContent');content.replaceChildren();const intro=document.createElement('p');intro.textContent=tab===7?'城市生活收藏 '+town.journal().count+' / '+town.journal().total+'｜不影響案件成績':tab===6?(review.length?'記下這些曾經答錯的題目。':'目前沒有錯題。'):'已完成 '+progress+' / 6 案件｜累積 '+total+' 分';content.append(intro);const grid=document.createElement('div');grid.className='evidence-grid';content.append(grid);
 function card(title,body,label){const a=document.createElement('article');a.className='evidence-card';const h=document.createElement('h3');h.textContent=title;const t=document.createElement('span');t.textContent=label;a.append(t,h,document.createTextNode(body));grid.append(a)}
 if(tab===7){const life=town.journal();card('支線：找回小葵的手帳',['偵探事務所右側有位居民需要幫忙，靠近她聊聊。','尋找地圖上方噴泉公園左側草地上的藍色手帳。','已找到手帳，回偵探事務所右側交給小葵。','已歸還旅行手帳，完成支線！'][life.quest],life.quest===3?'已完成':life.quest===0?'未接受':'進行中');life.cards.forEach(c=>card(c.title,c.desc,c.done?'已收藏':'尚未收藏'));}
 else if(tab===6)review.forEach((r,j)=>card('複習 '+(j+1),r,'錯題'));
 else if(tab<5){const c=cases[tab];c.evidence.forEach((e,j)=>{const known=tab<progress||tab===progress&&found.has(j);card(known?e[0]:'尚未發現的資料',known?e[1]:'請回到現場調查。',known?'已收錄':'未取得')});if(tab<progress)card('關鍵線索',c.fragment,'已破案')}
 else if(tab===5)cases.slice(0,5).forEach((c,j)=>card(c.title,j<progress?c.fragment:'尚未取得','案件 '+(j+1)))
}
function requestHint(){if(!active||hints<=0){toast(active?'本關提示已用完':'開始案件後才能聯絡偵探');return}if(phase==='story'){toast('請先看完案件對話');return}const qs=allQ.filter(q=>Number(q[0])===progress+1);const text=(phase==='quiz'||phase==='feedback')?qs[question]?.[9]:current().hints[2-hints];hints--;sound('radio');toast('資深偵探：'+(text||current().hints[0]))}
const town=createTown({T,scene,city,hero,box,ball,cyl,cat,sign,sound,toast,modal,close});
function interact(){if(!started||!$('dialog').hidden||!$('journal').hidden||transitioning)return;if(room){if(active){const j=nearbyEvidence();if(j>=0){inspectEvidence(j);return}if(found.size===current().evidence.length){if(current().deduction&&!deduced)deduction();else quiz();return}toast('靠近桌上的可疑物品再調查。');return}transition(exitRoom);return}if(town.interact(town.near()))return;const n=nearest();if(n.d>4){toast('下一站：'+sites[nextSite()][0]+'，請走到正門。');return}const i=sites.indexOf(n.s);if(i===0||i===nextSite())transition(()=>enter(i));else toast('尚未解鎖。下一站：'+sites[nextSite()][0])}
function blocked(x,z){if(room)return Math.abs(x)>8.3||Math.abs(z)>8.3||furniture.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d);return Math.abs(x)>42||Math.abs(z)>42||sites.some(s=>Math.abs(x-s[1])<5.7&&Math.abs(z-s[2])<4.7)||town.blocked(x,z)}
$('interact').onclick=interact;$('objectTip').onclick=interact;$('notebook').onclick=()=>openJournal();$('lifeJournal').onclick=()=>openJournal(7);$('quizNotebook').onclick=()=>openJournal(progress);$('journalClose').onclick=()=>{$('journal').hidden=true;keys.clear()};$('help').onclick=requestHint;$('quizHint').onclick=requestHint;
$('audio').onclick=()=>{$('audio').textContent=toggleAudio()?'音效 ON':'音效 OFF'};
window.addEventListener('keydown',e=>{if(e.repeat)return;if(e.key.toLowerCase()==='b'){if($('journal').hidden)openJournal();else $('journal').hidden=true;keys.clear()}if(e.key.toLowerCase()==='h')requestHint();if(e.key==='Escape'&&!$('journal').hidden)$('journal').hidden=true});
// 重玩一律重新載入整個遊戲頁，完全清除本次場景、角色、計時及所有學習紀錄。
function restartGame(){if(window.confirm('確定要重新開始遊戲？本次案件及城市生活紀錄都會清除。'))window.location.reload()}
for(const id of ['resetGame','dialogReset','journalReset'])$(id).onclick=restartGame;
$('play').disabled=false;$('play').textContent='開始調查 →';
$('play').onclick=()=>{if(started)return;started=true;music('city');$('start').hidden=true;$('resetGame').hidden=false;setLighting();story([['偵探小貓','城市裡出現了一連串奇怪的詐騙事件。今晚，一封神祕信件讓我踏上調查之路。']],close)};
// 轉向按鈕與鍵盤捷徑；也可直接在 3D 畫面上拖曳。
$('camLeft').onclick=()=>orbit.rotate(-Math.PI/4,0);
$('camRight').onclick=()=>orbit.rotate(Math.PI/4,0);
$('camReset').onclick=()=>orbit.reset(!!room);
window.addEventListener('keydown',e=>{if(!e.repeat&&e.key.toLowerCase()==='r'&&started&&$('dialog').hidden&&$('journal').hidden)orbit.reset(!!room)});
const cityCameraBounds=sites.map((s,i)=>[s[1]-5.42,0,s[2]-4.4,s[1]+5.42,(i===7?10:5+i%3)+([0,3,4].includes(i)?2.15:.85),s[2]+4.4]);
const roomCameraBounds=[[-9.15,0,-9.15,9.15,4.55,-8.85],[-9.15,0,-9.15,-8.85,4.55,9.15]];
let cameraDistance=15.5;
// 小地圖以實際建築與道路座標繪製；金色方框是目前任務地點。
const mapCtx=$('mapCanvas').getContext('2d');function drawMap(){const a=mapCtx,mp=v=>(v+45)*2;a.fillStyle='#789678';a.fillRect(0,0,180,180);a.fillStyle='#4b5c60';for(const x of [-14,14])a.fillRect(mp(x)-7,8,14,164);for(const z of [-25,0,25])a.fillRect(8,mp(z)-7,164,14);for(const [i,s] of sites.entries()){a.fillStyle=i===nextSite()?'#f1d28b':'#b3bfb5';a.fillRect(mp(s[1])-10,mp(s[2])-8,20,16);if(i===nextSite()){a.strokeStyle='#fff4b8';a.lineWidth=2;a.strokeRect(mp(s[1])-11,mp(s[2])-9,22,18)}}a.fillStyle='#b6dedb';a.fillRect(mp(-5)-3,mp(-36)-3,6,6);a.fillStyle='#c9a17a';a.fillRect(mp(8)-2,mp(18)-2,4,4);a.fillStyle='#fff';a.beginPath();a.arc(mp(hero.p.position.x),mp(hero.p.position.z),3.5,0,Math.PI*2);a.fill()}
let stepAt=0,prevHUD='',lastMap=0;const clock=new T.Clock();camera.position.set(-4,25,22);setLighting();
function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.05);elapsed+=dt;if(started&&$('dialog').hidden&&$('journal').hidden&&!transitioning){const h=Number(keys.has('l'))-Number(keys.has('j')),v=Number(keys.has('i'))-Number(keys.has('k'));if(h||v)orbit.rotate(h*dt*1.8,v*dt*1.25)}orbit.step(dt);let x=0,z=0;if(started&&$('dialog').hidden&&$('journal').hidden&&!transitioning&&!town.busy){x=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));z=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))}let moving=false;if(x||z){const v=new T.Vector3(x,0,z).normalize().applyAxisAngle(new T.Vector3(0,1,0),orbit.yaw),p=hero.p.position,dx=v.x*dt*5.7,dz=v.z*dt*5.7;const oldX=p.x,oldZ=p.z;if(!blocked(p.x+dx,p.z))p.x+=dx;if(!blocked(p.x,p.z+dz))p.z+=dz;moving=Math.hypot(p.x-oldX,p.z-oldZ)>.0001;const angle=Math.atan2(v.x,v.z);hero.p.rotation.y+=Math.atan2(Math.sin(angle-hero.p.rotation.y),Math.cos(angle-hero.p.rotation.y))*.25;if(moving&&elapsed>stepAt){sound('step');stepAt=elapsed+.32}}hero.legs.forEach((l,i)=>l.rotation.x=moving?Math.sin(elapsed*13+i*Math.PI)*.75:0);hero.arms.forEach((l,i)=>l.rotation.x=moving?Math.sin(elapsed*13+i*Math.PI+Math.PI)*.48:0);hero.tail.rotation.y=Math.sin(elapsed*4)*.45;hero.p.position.y=moving?Math.abs(Math.sin(elapsed*13))*.10:0;if(staffModel)staffModel.tail.rotation.y=Math.sin(elapsed*2)*.25;town.update(dt,elapsed,!room);
 // 以角色為中心計算鏡頭，而不是在線性插值時穿過角色。
 const target=hero.p.position.clone().add(new T.Vector3(0,1.25,0));
 const camYaw=started?orbit.yaw:orbit.yaw+Math.sin(elapsed*.20)*.28,camZoom=started?orbit.distance:23;
 const view=resolveCamera([target.x,target.y,target.z],camYaw,orbit.pitch,camZoom,room?roomCameraBounds:cityCameraBounds);
 cameraDistance=Math.min(view.distance,cameraDistance+(view.distance-cameraDistance)*(1-Math.exp(-dt*8)));
 camera.position.copy(target).add(new T.Vector3(...view.direction).multiplyScalar(cameraDistance));camera.lookAt(target);camera.updateMatrixWorld();

 if(active&&Date.now()>=deadline)fail();
 const n=nearest(),j=nearbyEvidence(),spot=!room?town.near():null,tip=$('objectTip');const hint=room?(active?(j>=0?'按 E 調查附近物品':found.size===current()?.evidence.length?'整理證據，完成推理':'觀察室內物品，尋找線索'):'按 E 返回城市'):(town.seated?'悠閒休息中 · 按 E 起身':spot?'E '+town.label(spot)+'：'+spot.name:n.d<4?'E 進入：'+n.s[0]:'下一站：'+sites[nextSite()][0]);$('near').textContent=hint;const action=town.seated?'起身':spot?town.label(spot):room?(active?'調查':'返回'):n.d<4?'進入':'互動';if(action!==prevHUD){$('interact').firstChild.textContent=action+' ';prevHUD=action;}
 $('chapter').textContent='案件 '+Math.min(progress+1,6)+' / 6';$('caseTitle').textContent=active?current().title:room?sites[roomIndex][0]:sites[nextSite()][0];$('hearts').textContent='♥ '.repeat(hearts)+'♡ '.repeat(3-hearts);const secs=Number.isFinite(deadline)?Math.max(0,Math.ceil((deadline-Date.now())/1000)):300;$('timer').textContent=active?String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0'):'探索中';$('progressBar').style.width=(active&&current().evidence.length?found.size/current().evidence.length:progress/6)*100+'%';$('stats').textContent=(active?'證據 '+found.size+'/'+current().evidence.length+'　':'完成 '+progress+'/6　')+(total+(active?score:0))+' 分';$('hintCount').textContent=active?hints:'—';$('map').hidden=!!room;$('lifeJournal').hidden=!!room;if(!room&&elapsed-lastMap>.12){drawMap();lastMap=elapsed}tip.hidden=(j<0&&(!spot||town.seated||town.busy))||!$('dialog').hidden||!$('journal').hidden||transitioning||!started;if(!tip.hidden){tip.firstChild.textContent=(j>=0?'調查物品':town.label(spot))+' ';const v=(j>=0?markers[j].position.clone().add(new T.Vector3(0,1.05,0)):new T.Vector3(spot.x,spot.model?2.85:spot.kind==='lost'?.9:1.8,spot.z)).project(camera);const tx=(v.x+1)*innerWidth/2,ty=(1-v.y)*innerHeight/2;tip.hidden=v.z>1||tx<65||tx>innerWidth-65||ty<35||ty>innerHeight-55;if(!tip.hidden){tip.style.left=tx+'px';tip.style.top=ty+'px'}}renderer.render(scene,camera)}
frame();window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
