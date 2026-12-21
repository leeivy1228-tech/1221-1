// 使用球面座標環繞角色，水平方向無限旋轉；垂直方向保持在地面上。
const PI=Math.PI, TAU=2*PI;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrap=a=>((a+PI)%TAU+TAU)%TAU-PI;
export const ORBIT_LIMITS={minPitch:13*PI/180,maxPitch:85*PI/180,minDistance:5.5,maxDistance:36};
const DEFAULT_PITCH=Math.atan(.82);
export function createOrbit(){
 let yaw=.65,pitch=DEFAULT_PITCH,distance=15.5,viewYaw=yaw,viewPitch=pitch,viewDistance=distance;
 function rotate(dx,dy){yaw=wrap(yaw+dx);pitch=clamp(pitch+dy,ORBIT_LIMITS.minPitch,ORBIT_LIMITS.maxPitch)}
 function drag(dx,dy){rotate(-dx*.009,dy*.007)}
 function zoom(delta){distance=clamp(distance*Math.exp(delta),ORBIT_LIMITS.minDistance,ORBIT_LIMITS.maxDistance)}
 function reset(room=false){yaw=room?.2:.65;pitch=DEFAULT_PITCH;distance=room?14.2:15.5}
 function step(dt){
  const t=1-Math.exp(-Math.max(0,dt)*17);
  viewYaw=wrap(viewYaw+wrap(yaw-viewYaw)*t);
  viewPitch+=(pitch-viewPitch)*t;viewDistance+=(distance-viewDistance)*t
 }
 function snap(){viewYaw=yaw;viewPitch=pitch;viewDistance=distance}
 return {rotate,drag,zoom,reset,step,snap,get yaw(){return viewYaw},get pitch(){return viewPitch},get distance(){return viewDistance},get targetYaw(){return yaw},get targetPitch(){return pitch},get targetDistance(){return distance}};
}
// 根據角度取得從主角指向攝影機的單位向量。
export function orbitDirection(yaw,pitch){const h=Math.cos(pitch);return [Math.sin(yaw)*h,Math.sin(pitch),Math.cos(yaw)*h]}
// 軸對齊鉛直建築範圍與視線交點：避免攝影機直接鑽進牆體。
export function clearDistance(origin,direction,max,boxes){
 let nearest=max;
 for(const b of boxes){
  let enter=0,exit=nearest,hit=true;
  for(let axis=0;axis<3;axis++){
   const d=direction[axis],p=origin[axis],low=b[axis],high=b[axis+3];
   if(Math.abs(d)<1e-8){if(p<low||p>high){hit=false;break}continue}
   let a=(low-p)/d,c=(high-p)/d;if(a>c)[a,c]=[c,a];enter=Math.max(enter,a);exit=Math.min(exit,c);
   if(exit<enter){hit=false;break}
  }
  if(hit&&exit>=0&&enter<=nearest)nearest=Math.min(nearest,Math.max(.22,enter-.17));
 }
 return nearest
}
// 視線遇到建築時，優先嘗試稍高的視角；仍受阻就拉近，而不是穿牆。
export function resolveCamera(origin,yaw,pitch,distance,boxes){
 let direction=orbitDirection(yaw,pitch),clear=clearDistance(origin,direction,distance,boxes),actualPitch=pitch;
 if(clear<Math.min(distance,6)){
  for(let p=pitch+.12;p<=ORBIT_LIMITS.maxPitch+.001;p+=.12){
   const dir=orbitDirection(yaw,p),avail=clearDistance(origin,dir,distance,boxes);
   if(avail>clear+.25){direction=dir;clear=avail;actualPitch=p}
   if(clear>=Math.min(distance,6))break
  }
 }
 return {direction,distance:clear,pitch:actualPitch};
}
// 統一滑鼠與觸控：雙指縮放後剩一指時，可立即繼續環繞。
export function bindOrbitInput(canvas,orbit){
 const pointers=new Map();
 const gap=()=>{const [a,b]=[...pointers.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0};
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0&&e.button!==2)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  const old=pointers.get(e.pointerId);if(!old)return;
  const before=gap();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===1)orbit.drag(e.clientX-old.x,e.clientY-old.y);
  else if(pointers.size===2){const after=gap();if(before>0&&after>0)orbit.zoom(Math.log(before/after))}
 });
 const release=e=>pointers.delete(e.pointerId);
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,release);
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('wheel',e=>{
  e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?800:1);
  orbit.zoom(clamp(delta,-300,300)*.0014)
 },{passive:false});
}
