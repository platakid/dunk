const fs=require('fs'),vm=require('vm'),assert=require('assert');
const root="Skyjam/Game/";
let elms={},storage={},count=0;
const ctx=new Proxy({},{get(t,k){return (...args)=>{count++;if(args.some(v=>typeof v==='number'&&!Number.isFinite(v)))throw Error('bad arg in '+k);if(k.startsWith("create"))return{addColorStop(){}}}}});
function node(id){return elms[id]??={animate(){},getContext:()=>ctx,focus(){},setPointerCapture(){},querySelector:node,querySelectorAll:()=>[],classList:{toggle(){},remove(){},add(){}},innerHTML:'',setAttribute(){}}}
let box={assert,console,localStorage:{getItem:k=>storage[k],setItem:(k,x)=>storage[k]=x},innerWidth:1440,innerHeight:900,devicePixelRatio:1,Image:class {naturalWidth=1672;width=1672;height=941},window:{addEventListener(){}},document:{getElementById:node,addEventListener(){},activeElement:null},requestAnimationFrame(){},setTimeout(){},clearTimeout(){},performance};
vm.createContext(box);
vm.runInContext("let seed=20261212; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)",box);
for(let n of ['art','game','ui'])vm.runInContext(fs.readFileSync(root+n+'.js','utf8'),box,{filename:n});
vm.runInContext(`
assert.equal(balls.length,44);
assert.equal(worlds.length,6);
for (const [w,h] of [[375,667],[390,844],[393,852],[430,932]]) {
 innerWidth=w;innerHeight=h;size();start();
 for(let shot=0;shot<3;shot++){
  const y=198,vy=5.7*y;
  const distance=source.y+.18*R+R*1.04*vy/1330-target.y;
  const t=(vy+Math.sqrt(vy*vy-2*G*distance))/G;
  const x=(target.x-source.x)/(5.7*(t-R*.91/1330));
  const e={pointerId:1,button:0,clientX:w/2,clientY:h*.48};
  court.onpointerdown(e);
  e.clientX=Math.round(e.clientX-x/sy);e.clientY=Math.round(e.clientY+y/sy);
  court.onpointermove(e);court.onpointerup(e);
  for(let n=0;n<600&&phase!=='idle';n++)update(.005);
  assert.equal(streak,shot+1);assert.equal(phase,'idle');
 }
 assert.equal(score,9);console.log('Portrait drag streak OK',w,h)
}
for(let i=0;i<36;i++){
 start();const angle=i*Math.PI/18,dx=100*Math.cos(angle),dy=100*Math.sin(angle);
 const e={pointerId:7,button:0,clientX:200,clientY:400};court.onpointerdown(e);
 e.clientX-=dx;e.clientY-=dy;court.onpointermove(e);draw();
 const vx=drag.vx,vy=-drag.vy;
 assert(Math.abs(vx*dy-vy*dx)<.000001);
 court.onpointerup(e);assert.equal(phase,'flight');assert(vx*dx+vy*dy>0);assert.equal(ball.vx,vx);assert.equal(ball.vy,vy)
}
console.log('36 directions and release match OK');
innerHeight=900;
for(let w of [390,1440,1024,1920]){
 innerWidth=w;size();start();draw();
 for(let j=0;j<12;j++){
  let dy=ball.y-target.y,vy=-Math.sqrt(2*G*(dy+120)),dur=(-vy+Math.sqrt(vy*vy-2*G*dy))/G;launch((target.x-ball.x)/dur,vy);
  for(let i=0;i<560&&phase!=='idle';i++){update(1/200);if(i%27===0){effects(.016);draw()}}
  assert.equal(phase,'idle');assert.equal(streak,j+1);if(j===2)assert.equal(score,9)
 }
 console.log('12 clean shots, multiplier cap, width',w,score);
}
for(let n=0;n<44;n++){data.ball=n;data.world=n%6;draw()}
let testStreak=streak,points=score;
ball.x=target.x+B-R*.88;ball.y=target.y-R*1.8;launch(-15,450);
for(let i=0;i<500&&phase==='flight';i++)update(.005);
console.log('Rim test',phase,clean,score,streak);assert(!clean);if(phase==='rise'){assert.equal(score,points+1);assert.equal(streak,0)}
start();launch(0,-500);for(let i=0;i<500&&phase==='flight';i++)update(.005);assert.equal(phase,'over');closePanel();
start();let found=0;for(let x=50;x<120;x++){for(let y=135;y<179;y++){start();drag={x:0,y:0,id:1};court.onpointerup({pointerId:1,clientX:-x,clientY:y});for(let n=0;n<450&&phase==='flight';n++)update(.005);if(phase==='rise'&&clean)found++}}
console.log('Clean input pairs',found);assert(found>0);start();closePanel();
data.coins=250;data.owned=[0];openPanel('wheel');startSpin({});interfaceFrame(performance.now()+3800);assert.equal(data.coins,50);assert.equal(data.owned.length,2);assert.equal(menu,'win');closePanel();
openPanel('balls');selected=1;openPanel('item');equip();assert.equal(data.ball,1);openPanel('settings');$('code').value='invalid';unlock({preventDefault(){}});assert(!data.all);$('code').value='2plata12';unlock({preventDefault(){}});assert(data.all);assert.equal(data.places.length,6);assert.equal(data.owned.length,44);
console.log("Unlock, shop and wheel OK");`,box);console.log("Canvas calls verified",count);


