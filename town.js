// V0.8 城市生活：與主線分離的自由探索、互動、收藏及支線。
export function createTown({T,scene,city,hero,box,ball,cyl,cat,sign,sound,toast,modal,close}){
 const memories=[
  ['bench','街角小憩','在城市任何一張長椅坐下。'],
  ['drink','今日飲品','使用路邊販賣機取得一杯飲料。'],
  ['cafe','午後咖啡','體驗咖啡廳戶外座位。'],
  ['park','公園散步','在北方噴泉旁欣賞風景。'],
  ['chat','城市居民','和一位居民聊聊。'],
  ['quest','熱心小偵探','幫小葵尋回她的旅行手帳。']
 ];
 // 收藏與支線保留至本次遊戲結束，不讀取或寫入瀏覽器存檔。
 let state={stamps:[],quest:0};
 function stamp(id){if(state.stamps.includes(id))return false;state.stamps.push(id);sound('stamp');toast('城市手帳新收藏：'+memories.find(m=>m[0]===id)[1]);return true}
 const spots=[],obstacles=[],root=new T.Group();scene.add(root);city.push(root);
 const profiles={
  '小葵':[0xf6ede2,0xb87764],
  '米米':[0xbba18c,0x8b6d9f],
  '阿澄':[0xd8a368,0x71917a]
 };
 function addSpot(kind,name,x,z,ax,az,range=1.9,extra={}){const s={kind,name,x,z,ax,az,range,...extra};spots.push(s);return s}
 // 舊有街道家具不再只是裝飾：接近正面可坐下或使用。
 for(const x of [-21,21])for(const z of [-10,10,32]){addSpot('bench','街角長椅',x,z,x,z+1.15,1.35,{sitY:.25});obstacles.push([x,z,1.2,.55]);for(const dx of [-.92,.92]){box(.075,.34,.08,0x485555,x+dx,.85,z+.13,root);box(.09,.09,.6,0x485555,x+dx,1.01,z-.05,root)}for(const dy of [.86,1.11])box(1.98,.025,.025,0x74553c,x,dy,z-.23,root)}
 for(const x of [-19,19])for(const z of [-20,30]){addSpot('vending','飲料販賣機',x,z,x,z+1.1,1.55);obstacles.push([x,z,.65,.55]);box(.15,.12,.1,0xf9d47f,x+.26,.55,z+.33,root);box(.5,.23,.06,0x30404b,x,.25,z+.33,root)}
 // 咖啡館旁的小露台，無需先解鎖咖啡案。
 const patio=new T.Group();root.add(patio);
 for(let i=0;i<6;i++)for(let j=0;j<6;j++)box(.68,.045,.68,(i+j)%2?0xcbb79d:0xe3d3bb,6.3+i*.7,.07,16+j*.7,patio);
 cyl(.86,.12,0xa47957,8.05,.99,17.55,patio);cyl(.16,.88,0x4a5755,8.05,.48,17.55,patio);
 cyl(.22,.08,0xf8e5c7,8.28,1.08,17.4,patio);cyl(.14,.23,0xead5a9,8.28,1.22,17.4,patio);
 cyl(.045,2.55,0x75644c,8.05,1.33,17.55,patio);const parasol=new T.Mesh(new T.ConeGeometry(1.55,.38,12),new T.MeshStandardMaterial({color:0xb96558,roughness:.9}));parasol.position.set(8.05,2.72,17.55);parasol.castShadow=true;patio.add(parasol);
 obstacles.push([8.05,17.55,1.05,1.05]);
 for(const x of [6.9,9.25]){const z=19.45;box(.95,.13,.8,0xb78a61,x,.65,z,patio);box(.95,.65,.12,0x96694f,x,.99,z-.36,patio);for(const dx of [-.32,.32])for(const dz of [-.26,.26])box(.09,.65,.09,0x66574b,x+dx,.32,z+dz,patio);addSpot('cafe','咖啡廳露台',x,z,x,z+1.16,1.2,{sitY:.25});obstacles.push([x,z,.67,.6])}
 // 可觀賞的南方公園及噴泉。水紋是小型動畫而非提示光圈。
 const parkX=-5,parkZ=-36;
 addSpot('park','北方噴泉公園',parkX,parkZ,parkX,-33.25,1.7);
 for(const x of [-5,5])for(const z of [-36,36])obstacles.push([x,z,2.15,2.15]);
 const water=[];for(let i=0;i<7;i++){const a=i*2*Math.PI/7;const m=ball(.065,0xc5edf0,parkX,1.55,parkZ,root);water.push({m,a,i})}
 // 居民由同一套 Q 版骨架產生；各自有衣服及獨立對話。
 const npcs=[];
 function resident(name,x,z,kind,path=null){const m=cat(...profiles[name]);root.add(m.p);m.p.position.set(x,0,z);m.p.rotation.y=.4;const s=addSpot(kind,name,x,z,x,z,2.1,{model:m,path,origin:[x,z]});npcs.push(s);return s}
 resident('小葵',-24.1,-4.6,'questNPC');
 resident('米米',7.5,6.5,'chatNPC',[[6.2,6.5],[10.5,6.5]]);
 resident('阿澄',24.6,5.3,'chatNPC',[[24.6,5.3],[25.8,5.3]]);
 // 遺失手帳是真實可拾取道具，不使用發光指示。
 const lost=new T.Group();root.add(lost);lost.position.set(-9.3,.12,-32.2);
 box(.88,.12,1.12,0x375e7a,0,.06,0,lost);box(.75,.035,1.02,0xf9e7c8,0,.135,0,lost);box(.08,.06,1.05,0xbb8b5c,-.35,.15,0,lost);for(let i=0;i<4;i++)box(.45,.012,.04,0xa5a098,0,.16,-.32+i*.17,lost);
 addSpot('lost','旅行手帳',-9.3,-32.2,-9.3,-32.2,1.65,{available:()=>state.quest===1});
 lost.visible=state.quest===1;
 // 道具／飲品獨立於案件積分、愛心與倒數。
 const cup=new T.Group();hero.p.add(cup);cup.visible=false;cyl(.12,.29,0xf3d99b,0,0,0,cup,.095);cyl(.126,.04,0xfcf5dc,0,.16,0,cup);cyl(.018,.18,0xb65d52,.04,.24,0,cup);
 let seated=null,sitBlend=0,drinkTimer=0;
 function near(){const p=hero.p.position;let best=null,dist=Infinity;for(const s of spots){if(s.available&&!s.available())continue;const d=Math.hypot(p.x-s.ax,p.z-s.az);if(d<=s.range&&d<dist){best=s;dist=d}}return best}
 function stand(){if(!seated)return;hero.p.position.set(seated.ax,0,seated.az+.18);seated=null;sitBlend=0;hero.legs.forEach(l=>l.rotation.x=0);sound('step');toast('繼續在城市探索吧！')}
 function sit(s){if(seated)return;seated=s;sitBlend=0;hero.p.rotation.y=0;hero.p.position.set(s.x,0,s.z+.08);sound('sit');stamp(s.kind==='cafe'?'cafe':'bench');}
 function drink(name){close();drinkTimer=1.65;cup.visible=true;sound('drink');stamp('drink');toast('拿到'+name+'！')}
 function talk(s){
  stamp('chat');
  if(s.kind==='questNPC'){
   if(state.quest===0)modal('小葵','咦，是偵探小貓！我的旅行手帳不見了。剛剛在地圖上方的噴泉公園散步，好像掉在左側草地上。可以幫我找找嗎？',[['好，我來找找',()=>{state.quest=1;lost.visible=true;close();toast('支線已接受：找回小葵的手帳')}],['晚點再說',close]],{label:'城市支線'});
   else if(state.quest===1)modal('小葵','我最後一次看到手帳，是在地圖上方的噴泉公園左側草地。那本是藍色的，裡面有好多旅行回憶。',[['我會留意',close]],{label:'城市支線'});
   else if(state.quest===2)modal('小葵','是我的旅行手帳！太謝謝你了。原來偵探不只會破案，還會幫人找回珍貴的回憶！',[['歸還手帳',()=>{state.quest=3;close();stamp('quest')}]],{label:'支線完成'});
   else modal('小葵','今天的心情好多了！謝謝你找回我的手帳。下次一起去公園散步吧。',[['再見',close]],{label:'居民對話'});
  }else{
   const line=s.name==='米米'?'我最喜歡下午到咖啡廳的露台坐一坐。偵探也要記得休息喔！':'剛才買飲料時收到奇怪的優惠簡訊，我先去官方管道確認了。城市裡的生活也需要一點警覺！';
   modal(s.name,line,[['跟你聊得很開心',close]],{label:'居民對話',type:true});
  }
 }
 function interact(s){
  if(seated){stand();return true}if(drinkTimer>0)return true;if(!s)return false;
  if(s.kind==='bench'||s.kind==='cafe'){sit(s);return true}
  if(s.kind==='vending'){modal('街角販賣機','想喝點什麼？在忙碌的調查之外，也可以享受一下城市生活。',[['薄荷茶',()=>drink('薄荷茶')],['鮮奶',()=>drink('鮮奶')],['蘋果汁',()=>drink('蘋果汁')],['先不喝',close]],{label:'城市生活 · 免費飲品'});return true}
  if(s.kind==='park'){stamp('park');modal('北方噴泉公園','微風吹動樹葉，噴泉的水珠映著天空。這裡是城市居民休息的地方。慢慢來，案件之外也有值得觀察的小事。',[['欣賞完畢',close]],{label:'城市散步'});sound('water');return true}
  if(s.kind==='lost'){modal('拾獲旅行手帳','藍色封面上寫著「小葵的旅行紀錄」。這正是她遺失的手帳！',[['拾起手帳',()=>{state.quest=2;lost.visible=false;close();sound('evidence');toast('把手帳帶回偵探事務所附近交給小葵。')}],['先不拿',close]],{label:'支線物品'});return true}
  talk(s);return true
 }
 function label(s){return s?.kind==='bench'||s?.kind==='cafe'?'坐下':s?.kind==='vending'?'領取飲料':s?.kind==='park'?'欣賞風景':s?.kind==='lost'?'拾取手帳':'聊天'}
 function update(dt,elapsed,outside){
  if(!outside){cup.visible=false;drinkTimer=0;return}
  water.forEach(({m,a,i})=>{const t=(elapsed*.75+i*.16)%1;const r=t*.73;m.position.set(parkX+Math.cos(a)*r,1.45+Math.sin(t*Math.PI)*.48-t*.9,parkZ+Math.sin(a)*r)});
  for(const s of npcs){const m=s.model;if(s.path){const [[x0,z0],[x1,z1]]=s.path,t=(Math.sin(elapsed*.33+.8)+1)/2;const nx=x0+(x1-x0)*t,nz=z0+(z1-z0)*t,dx=nx-m.p.position.x;const closeBy=Math.hypot(hero.p.position.x-s.x,hero.p.position.z-s.z)<2.6;if(!closeBy){m.p.position.x=nx;m.p.position.z=nz;m.p.rotation.y=dx>0?Math.PI/2:-Math.PI/2;m.legs.forEach((l,i)=>l.rotation.x=Math.sin(elapsed*6+i*Math.PI)*.38);m.arms.forEach((a,i)=>a.rotation.x=Math.sin(elapsed*6+i*Math.PI+Math.PI)*.25)}else{m.legs.forEach(l=>l.rotation.x=0);m.arms.forEach(a=>a.rotation.x=0);m.p.rotation.y=Math.atan2(hero.p.position.x-s.x,hero.p.position.z-s.z)}s.x=s.ax=m.p.position.x;s.z=s.az=m.p.position.z}
   else if(Math.hypot(hero.p.position.x-s.x,hero.p.position.z-s.z)<3)m.p.rotation.y=Math.atan2(hero.p.position.x-s.x,hero.p.position.z-s.z);
   m.tail.rotation.y=Math.sin(elapsed*2+s.x)*.3
  }
  if(seated){sitBlend=Math.min(1,sitBlend+dt*4);const e=sitBlend*sitBlend*(3-2*sitBlend);hero.p.position.y=seated.sitY*e;hero.legs.forEach((l,i)=>l.rotation.x=(-1.45+Math.sin(elapsed*2+i)*.06)*e);hero.arms.forEach(a=>a.rotation.x=-.18*e);hero.tail.rotation.y*=.5}
  if(drinkTimer>0){drinkTimer=Math.max(0,drinkTimer-dt);const a=Math.min(1,(1.65-drinkTimer)*5,drinkTimer*5);cup.visible=true;cup.position.set(.34,.75+a*.78,.45+a*.36);hero.arms[1].rotation.x=-1.65*a;if(drinkTimer===0)cup.visible=false}
 }
 function reset(){state={stamps:[],quest:0};lost.visible=false;seated=null;drinkTimer=0;cup.visible=false;hero.p.position.y=0}
 function journal(){return {count:state.stamps.length,total:memories.length,quest:state.quest,cards:memories.map(([id,title,desc])=>({title,desc,done:state.stamps.includes(id)}))}}
 return {near,interact,label,update,reset,journal,profiles,blocked:(x,z)=>obstacles.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d),get seated(){return seated},get busy(){return !!seated||drinkTimer>0}};
}
