"use strict";
const $=id=>document.getElementById(id), PI=Math.PI,T=PI*2, {sin,cos,sqrt,abs,min,max}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,rand=(l,h)=>lerp(l,h,Math.random());
const worlds=[["Moon Bay",0,"#50caff"],["Sunset Strip",500,"#ffbb51"],["Violet Orbit",1350,"#d278ff"],["Boreal Lights",2400,"#44ffc2"],["Inferno Peak",4900,"#ff794a"]];
const tiers=["Classic","Rare","Epic","Legendary","Mythic"],tints=["#b3d1ff","#4ceaff","#dd8bff","#ffcb40","#ff6396"];
const sets=[
"Court King:ff8426:e13708|Pink Pop:ff75af:d31b72|Glacier:64f4ff:036de5|Sour Lime:c8ff30:389800|Grape Soda:cd84ff:7211d3|Buttercup:fff24c:ed7a00|Moonstone:f7fcff:8093be|Redline:ff503f:a20924|Blue Chip:448fff:232bb7|Blacktop:535c84:070c26",
"Beach Day:ffe94b:fc336b|8 Ball:54617d:01041c|Smiley:ffea46:ff820a|Sugar Rush:ff81d2:7ddafa|Watermelon:ff6074:298733|Goal Rush:ffffff:242641|Star Player:40d0ff:142bce|Strawberry:ff5e9d:9e0639|Lemon Zest:f6ff54:75ca11|Panda Pop:ffffff:151726",
"Neon Grid:38ffef:261c90|Disco Fever:ff81fe:4054ed|Koi Pond:ff704e:f4f0d5|Cyclops:9bff6a:41137c|Night Bat:bb7bff:130e4a|Prism:d4ffff:365eff|Candy Coil:ff497d:fff5ca|Toxic Slime:aaff3b:075941|Starfall:ffdc65:482896|Polaris:62eaff:14388f",
"Solar Flare:ffde3b:f32400|Rift Walker:f245ff:320078|Neptune:4cf6ff:1424d7|Midas:fff185:b65b01|Hyperdrive:32ffdc:005087|Thunderhead:bbafff:360bd5|Blood Moon:ff3866:380326|Supernova:ffdba1:ff1b83",
"Event Horizon:e999ff:5800ff|Dragon Heart:ffda43:ff1a00|Seraph:fff9b1:f79d04|World Eater:37ffce:007d91|Singularity:ffa9fc:1239fa|Zero Kelvin:e8ffff:00a0ff"
];
const balls=sets.flatMap((s,t)=>s.split("|").map((v,j)=>{let [name,a,b]=v.split(':');return {name,a:'#'+a,b:'#'+b,t,j,cost:[j*40,250+40*j,800+100*j,2700+j*300,7500+j*1500][t],special:(j===9&&t>0)||(t===3&&j===7)||(t===4&&j===5)}}));
function circle(c,x,y,r,col,sw=0){c.beginPath();c.arc(x,y,max(0,r),0,T);paint(c,col,sw)}
function paint(c,col,sw=0){if(sw){c.strokeStyle=col;c.lineWidth=sw;c.stroke()}else{c.fillStyle=col;c.fill()}}
function path(c,pts,col,sw=0){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);paint(c,col,sw)}
function star(c,x,y,r,n,col,ratio=.47,angle=-PI/2){let pts=[];for(let j=0;j<2*n;j++){let s=j%2?r*ratio:r,a=angle+j*PI/n;pts.push(x+cos(a)*s,y+sin(a)*s)}path(c,pts,col)}
function grad(g,...cols){cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
function glow(c,x,y,r,col){circle(c,x,y,r,grad(c.createRadialGradient(x,y,0,x,y,r),col,col.slice(0,7)+'00'))}
function label(c,v,x,y,size,col='#fff'){c.textAlign='center';c.textBaseline='middle';c.font='1000 '+size+'px Arial, sans-serif';c.fillStyle=col;c.fillText(v,x,y)}
function coin(c,x,y,r,tm){
 c.save();c.translate(x,y);c.scale(.94+.06*cos(tm*4),1);
 glow(c,0,0,2*r,'#ffd60080');circle(c,0,2,r,'#ba5103');
 circle(c,0,0,r,grad(c.createLinearGradient(0,-r,0,r),'#ffffb4','#ffd700','#ff9700'));
 circle(c,0,0,.78*r,'#ff9e00');circle(c,0,1,.7*r,'#ffc509');circle(c,0,0,.93*r,'#fff47e',r*.07);star(c,0,1.2,r*.63,5,'#e98100');star(c,0,-1,r*.63,5,'#fff8ab');
 star(c,.67*r,-.66*r,r*(.27+.16*sin(tm*5)),4,'#ffffff',.2);c.restore()
}
const images=['night.png','atlas.png'].map(src=>{let i=new Image();i.src=src;return i});
function scene(c,w,h,id,t,offset=0){
 if(id===5)return quietSky(c,w,h,t);
 let img=images[+!!id];if(!img.naturalWidth)return;
 c.save();let k=id?2:1,sx=id?(id-1)%2:0,sy=id?Math.floor((id-1)/2):0;
 let iw=img.width/k,ih=img.height/k;
 let dh=h*1.035,dw=max(w*1.02,dh*1.73),x=(w-dw)*(w/h<1.18?[.174,.82,.19,.76,.81][id]:.5),y=-h*.023+offset*h*.009;
 let dx=dw*.004*sin(t*.13);x+=dx;
 c.drawImage(img,iw*sx+2,ih*sy+3,iw-4,ih-6,x,y,dw,dh);
 c.globalCompositeOperation='lighter';
 let hue=worlds[id][2];
 if(id===0||id===1||id===3){
  let start=[.818,.845,0,.866][id],a=(start*dh+y),bottom=min(h,y+dh-1);
  for(let i=0;i<58;i++){
   let f=i/58,yy=lerp(a,bottom,f),amp=(.001+.003*f)*dw*sin(t*2.2+i*24.53),hh=(bottom-a)/58+.45;
   c.globalCompositeOperation="source-over";
   c.drawImage(img,iw*sx+2,ih*sy+3+(yy-y)*(ih-6)/dh,iw-4,hh*(ih-6)/dh,x+amp,yy,dw,hh);
   c.globalCompositeOperation="lighter";
   let xx=w*(.07+.85*((i*.645)%1))+.025*w*sin(t*.7+i);c.globalAlpha=.16*(1+sin(i*142+t*2));
   c.fillStyle=id===1?'#ffe48f':'#8adbff';c.fillRect(xx,yy,w*(.003+f*.02),1.1);c.globalAlpha=1
  }
 }
 if(id===0){
  glow(c,x+.16*dw,y+.245*dh,dh*(.17+.025*sin(t*1.4)),'#32caff3a');
  for(let i=0;i<42;i++){
   let px=(.12+(i*.5191)% .8)*dw+x,py=(.766+(i*.341)% .051)*dh+y;
   glow(c,px,py,(.002+.006*(1+sin(i*15+t*2)))*h,i%2?'#23ccff8a':'#ff76da99')
  }
  for(let j=0;j<2;j++){
   let p=(t*.13+j*.49)%1;if(p>.31)continue;
   let px=w*(.9-p*2),py=h*(.035+j*.18+p*.9),l=h*.19;
   c.globalAlpha=sin(p/.31*PI);path(c,[px,py,px+l,py-l*.6],grad(c.createLinearGradient(px,py,px+l,py-l*.6),'#c9faff','#34cdff00'),h*.0017);glow(c,px,py,.012*h,'#32c8ff');star(c,px,py,h*.006,4,'#fff',.17);c.globalAlpha=1
  }
 }else if(id===1){
  glow(c,x+.756*dw,y+.71*dh,dh*(.24+.024*sin(t*1.9)),'#ff932760');
  c.globalCompositeOperation="source-over";
  for(let j=0;j<8;j++){let px=((t*.033+.04*j+sin(j)*.06)%1.35-.15)*w,py=(.36+sin(j)*.06+sin(t+j)*.01)*h,dy=sin(t*5+j)*.009*h;path(c,[px-.012*h,py+dy,px,py,px+.012*h,py+dy],'#411444',h*.0024)}
  c.globalCompositeOperation='lighter'
 }else if(id===2){
  for(let j=0;j<3;j++){
   let u=t*(.08+j*.07)+j*2.4,r=h*(.047-j*.013),px=w*(.55+.4*cos(u)),py=h*(.22+.127*sin(u))+j*.078*h;
   glow(c,px,py,2*r,'#ed4aff55');c.globalCompositeOperation='source-over';circle(c,px,py,r,grad(c.createRadialGradient(px-.6*r,py-.68*r,0,px,py,r),'#ffe1fa','#b342e5','#2a083d','#120222'));c.globalCompositeOperation='lighter'
  }
 }else if(id===3){
  for(let i=0;i<120;i++){let u=i/120,yy=h*(.36+sin(u*5+t*.73)*.07+cos(u*10-t*.5)*.04),xx=w*u;let g=grad(c.createLinearGradient(0,yy-h*.27,0,yy+h*.18),'#309cfe00','#25ffa63d','#53ffc600');c.globalAlpha=.72+sin(i*.72+t)*.25;c.fillStyle=g;c.fillRect(xx,yy-h*.27,w/120+.2,h*.45)}
  c.globalAlpha=1
 }else{
  let px=x+.748*dw,py=y+.59*dh;
  glow(c,px,py,h*(.2+.12*sin(t*3)),'#ff50149b');
  for(let i=0;i<70;i++){let v=(t*.7+i*.312)%1,xx=px+sin(i*35)*v*h*.19,yy=py+h*(.78*v*v-(.45+.35*sin(i*1.4))*v);glow(c,xx,yy,.011*h,'#ff4400ac');circle(c,xx,yy,h*.0026,'#ffcc63')}
 }
 for(let i=0;i<(w>500?86:45);i++){
  let v=(i*.819+t*(id===3?.035:id===4?.09:.004))%1,u=(i*.43852+.014*sin(t*.6+i*.13)+1)%1;
  let yy=h*(id===3?v:id===4?1-v*.87:.68*(1-v)),r=h*(.0009+.0008*(i%4));
  c.globalAlpha=(.45+.42*sin(t*(1+i%4*.43)+i*12))*(id===0?.7:1);
  if(i%6===0&&id!==3)star(c,w*u,yy,r*2,4,'#cbeaff',.16);else circle(c,w*u,yy,r*.72,id===4?'#ff8c35':'#fff')
 }
 c.restore()
}
let leatherDots;
function basketball(c,a,b){
 let ink='#281225';c.lineCap='round';
 if(typeof Path2D!=='undefined'){
  if(!leatherDots){
   leatherDots=new Path2D();
   for(let i=-14;i<=14;i++)for(let j=-14;j<=14;j++)if(i*i+j*j<190){
    const x=i*7+(j%2)*3,y=j*7;
    leatherDots.moveTo(x+1.55,y);leatherDots.arc(x,y,1.55,0,T)
   }
  }
  c.fillStyle='#631b1335';c.fill(leatherDots)
 }
 c.beginPath();c.moveTo(-104,3);c.quadraticCurveTo(-20,-19,104,-7);c.moveTo(-16,-103);c.quadraticCurveTo(7,0,-16,103);
 c.moveTo(-81,-70);c.bezierCurveTo(-35,-50,-44,48,-82,68);c.moveTo(68,-83);c.bezierCurveTo(16,-59,16,59,70,83);paint(c,ink,8.4)
}
function orb(c,id,x,y,r,time,spin=0,fx=true){
 let {a,b,t,j}=balls[id],tm=time*(1+j*.025),dark='#110d28';
 c.save();c.translate(x,y);c.scale(r/100,r/100);c.lineJoin=c.lineCap='round';
 if(fx&&t>1){
  glow(c,0,0,165+12*sin(tm*4),a+'90');
  if(t>=3)for(let i=0;i<10+t*2;i++){let u=i*2.39+tm*(i%2?1.3:-1.1),d=116+sin(tm*3+i)*11;star(c,d*cos(u),d*sin(u),4+4*sin(i+tm*3),4,i%3?a:'#fff',.26,u)}
  if(t===4){
   c.save();c.rotate(tm*.53);for(let n=0;n<12;n++){c.rotate(T/12);let l=131+sin(tm*4+n)*14;path(c,[-7,-94,0,-l,11,-98,0,-110],n%2?b:a);star(c,0,-l,5,4,'#fff',.4)}c.restore()
  }
 }
 c.rotate(spin);circle(c,0,2,104,'#0b1035');circle(c,0,0,100,grad(c.createRadialGradient(-37,-48,3,-6,-4,118),t>=3?a:a,t>=3?b:a,t>=3?'#120825':b));
 c.save();c.beginPath();c.arc(0,0,99,0,T);c.clip();
 if(t===0)basketball(c,a,b);
 if(t===1){
  if(j===0||j===3||j===8){let n=[12,0,0,20,0,0,0,0,9][j];for(let i=0;i<n;i++){c.rotate(T/n);path(c,[0,0,0,-115,115*sin(T/n),-115*cos(T/n)],i%3===0?'#fff':i%3===1?a:b)}
   circle(c,0,0,18,'#fff8dd');if(j===8)circle(c,0,0,92,'#baf31c',14)
  }else if(j===1){circle(c,-3,-5,55,'#fff');label(c,'8',-4,0,88,'#161732')}
  else if(j===2||j===9){for(let s of [-1,1]){c.save();c.translate(35*s,-20);c.scale(1,j===2?2:1.3);circle(c,0,0,j===2?11:26,dark);circle(c,-3,-4,5,'white');c.restore();if(j===9)circle(c,s*48,18,12,'#ff96aa')}c.beginPath();c.arc(0,5,47,.33,2.82);paint(c,dark,10)}
  else if(j===4||j===7){circle(c,0,0,96,j===4?'#62f19c':'#ff2657',18);for(let i=0;i<18;i++){let u=i*2.4,d=sqrt(i)*18;circle(c,d*cos(u),d*sin(u),5,j===4?dark:'#ffde78')}if(j===7)star(c,0,-84,50,6,'#6dde32')}
  else if(j===5){circle(c,0,0,98,'#eeeef8');star(c,0,0,39,5,dark,1);for(let i=0;i<5;i++){c.rotate(T/5);star(c,0,-93,34,5,dark,1);path(c,[0,-35,0,-75],dark,5)}}
  else {basketball(c,a,b);star(c,0,0,66,5,'#fff');star(c,0,0,48,5,'#ffcb22')}
 }
 if(t===2){
  if(j<2){circle(c,0,0,100,b);for(let i=-6;i<6;i++)for(let k=-5;k<5;k++){let u=tm*2+k*.56+i*.75;c.fillStyle=j?'hsl('+((i*26+tm*58+k*18)%360)+' 98% '+(58+15*sin(u))+'%)':a;c.globalAlpha=j?.89:.15+.5*(1+cos(u))*.5;c.fillRect(19*i,21*k,j?17:2,j?19:19);if(!j)c.fillRect(19*i,21*k,19,2)}c.globalAlpha=1}
  if(j===2||j===6){c.rotate(tm);for(let i=0;i<12;i++){c.rotate(PI/6);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-40,46,0,113);c.lineTo(58,99);c.quadraticCurveTo(-11,60,0,0);paint(c,i%2?b:a)}if(j===2)circle(c,0,0,32,'#ffbc49')}
  if(j===3||j===4){circle(c,0,0,98,b);for(let s of j===3?[0]:[-1,1]){c.save();c.translate(s*42,0);if(s)c.rotate(-s*.36);c.scale(1,(.89+.11*cos(tm*4))*(s?.55:1));circle(c,0,0,s?38:72,'#fff');circle(c,6*sin(tm*2),3,s?29:56,a);circle(c,6*sin(tm*2),3,s?13:30,dark);circle(c,-6,-13,s?6:12,'#fff');c.restore()}}
  if(j===5){for(let i=0;i<12;i++){c.rotate(PI/6);path(c,[0,0,0,-110,58,-96],'hsl('+(i*30+tm*60)+' 94% 67%)');path(c,[0,-110,0,-52,58,-96],'#fff7')}}
  if(j===7){circle(c,0,0,100,b);for(let i=0;i<20;i++){let x=85*sin(i*35),y=125-((tm*45+i*56)%250);circle(c,x,y,7+i%6*3,a+'99');circle(c,x-3,y-3,3,'#fff')}}
  if(j>=8){circle(c,0,0,100,b);c.rotate(tm*.6);for(let i=0;i<8;i++){c.rotate(PI/4);star(c,0,-72,17,4,'#fff',.29);if(j===9)path(c,[0,0,0,-95,-18,-60,0,-79,18,-60],a,6)}star(c,0,0,48,5,a)}
 }
 if(t>=3){
  circle(c,0,0,100,'#170b38');c.rotate(tm*(j%2?-1:1));
  for(let i=0;i<22;i++){
   let u=T*i/22,amp=sin(i*1.71+tm*3)*15;
   c.rotate(T/22);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(18,40+amp,80,20,8,113);c.lineTo(25,110);c.quadraticCurveTo(71,24,0,0);paint(c,i%3===0?a:i%3===1?b:a+'65')
  }
  circle(c,0,0,84,a,3);circle(c,0,0,77,b+'aa');circle(c,0,0,61,'#0a0328');
  if(t===4){
   for(let i=0;i<3;i++){c.rotate(T/3);c.beginPath();c.ellipse(0,0,73,30+sin(tm*4)*12,0,0,T);paint(c,'#fff6dd',3);circle(c,73,0,6,'#fff')}
   glow(c,0,0,65,a);circle(c,0,0,34+4*sin(tm*6),j===0?'#010014':a);circle(c,0,0,34+4*sin(tm*6),'#fff',4);
   if(j!==0)star(c,0,0,46,4+j,b,.35)
  }else if(j===0||j===3||j===7){star(c,0,0,61,8,a);circle(c,0,0,35,b);star(c,0,0,29,4,'#fff',.35)}
  else if(j===1||j===2||j===6){for(let i=0;i<3;i++){c.rotate(T/3);c.beginPath();c.arc(0,26,28,0,T);paint(c,a,6)}circle(c,0,0,18,'white')}
  else {for(let i=0;i<6;i++){c.rotate(T/6);path(c,[0,0,-13,-25,8*sin(tm*23),-39,-11,-70],a,7);path(c,[0,0,-13,-25,8*sin(tm*23),-39,-11,-70],'#fff',2)}}
 }
 c.restore();
 circle(c,0,0,99,grad(c.createRadialGradient(-32,-35,9,0,0,102),'#ffffff0e','#ffffff00','#13052006','#17022355'));
 circle(c,0,0,98,t>2?a:'#ffffff6b',4);
 c.beginPath();c.arc(-3,-2,90,3.69,4.43);paint(c,'#ffffff7a',5);c.restore()
}
worlds.push(["Dusk Valley",0,"#b9a9ec"]);
function quietSky(q,w,h,t,progress=0){
 q.save();
 q.fillStyle=grad(q.createLinearGradient(0,0,0,h),'#30305f','#59578d','#7975ac','#bb88ac','#725987');
 q.fillRect(0,0,w,h);
 const z=Math.min(w,h*.68);
 const px=w*.21,py=h*.224+sin(.002*progress)*h*.014;
 glow(q,px,py,z*.32,'#ffccae26');
 q.save();q.translate(px,py);q.rotate(-.34);
 const r=.074*z;
 q.beginPath();q.ellipse(0,0,1.69*r,.34*r,0,PI,T);paint(q,'#f0ced4aa',r*.12);
 circle(q,0,0,r,grad(q.createLinearGradient(0,-r,0,r),'#ffe2bd','#eab2be','#ad8fbc'));
 q.beginPath();q.ellipse(0,0,1.69*r,.34*r,0,0,PI);paint(q,'#fff0cecc',r*.12);q.restore();
 for(let i=0;i<42;i++){
  let fx=(i*.618+.023*sin(t*.16+i)+1)%1,fy=((i*.374-t*.007+progress*.00012)%1+1)%1;
  q.globalAlpha=(.36+.23*sin(i*1.72+t*.91))*(1-fy*.62);
  if(i%7===0)star(q,fx*w,fy*h,z*.008,4,'#fff1da',.21);else circle(q,fx*w,fy*h,z*(.0015+i%3*.0008),'#fff4e4')
 }
 q.globalAlpha=1;
 for(let layer=0;layer<3;layer++){
  const y=h*(.76+.075*layer+.018*sin(progress*.0019+layer));
  const ridge=x=>y-h*(.043*sin(7*x+layer*2)+.023*cos(13*x-layer*1.65)+.011*sin(22*x+layer)+.093*(x-.5)**2);
  q.beginPath();q.moveTo(0,h);
  for(let i=0;i<=90;i++)q.lineTo(w*i/90,ridge(i/90));
  q.lineTo(w,h);q.closePath();paint(q,grad(q.createLinearGradient(0,y-.08*h,0,h),['#82669a','#584e83','#373662'][layer],['#c18aa8','#79659a','#242347'][layer]));
  if(layer)for(let i=0;i<72;i++){
   let x=i/71,base=ridge(x)+2,height=(.01+.032*(.5+.5*sin(45*i+layer)))*h*layer;
   path(q,[x*w-height*.21,base,x*w,base-height,x*w+height*.21,base],layer===1?'#645686':'#3e3969')
  }
 }
 for(let i=0;i<9;i++){
  const side=i%2,xx=(side?w:0)+z*.08*sin(t*.105+i*29),yy=h*(.12+i*.1+.024*sin(i+progress*.002)+.009*cos(t*.15+i));
  q.save();q.translate(xx,yy);q.scale(z*(side?-1:1),z);
  q.globalAlpha=.17;q.beginPath();q.moveTo(-.18,.035);q.lineTo(-.18,-.1);
  q.bezierCurveTo(-.08,-.11,.01,-.14,.05,-.049);q.bezierCurveTo(.09,-.059,.13,-.036,.14,-.012);
  q.bezierCurveTo(.22,-.018,.21,.04,.29,.04);q.closePath();paint(q,'#efc7dc');q.restore()
 }
 q.fillStyle=grad(q.createLinearGradient(0,h*.68,0,h),'#15163700','#1717358a');q.fillRect(0,h*.68,w,h*.32);
 q.restore()
}
