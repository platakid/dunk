"use strict";
const court=$('court'),c=court.getContext('2d',{alpha:false}),G=1850;
let data={coins:250,record:0,owned:[0],places:[0],ball:0,world:0,sound:true,shake:true,played:0,perfect:0,combo:0,bonus:0,all:false,seen:false};
try{Object.assign(data,JSON.parse(window.skyjamSave||localStorage.getItem('skyjam.save.1')||'{}'))}catch{}
let saved=true;
function persist(){
 const json=JSON.stringify(data);saved=false;
 try{localStorage.setItem('skyjam.save.1',json);saved=true}catch{}
 const bridge=window.webkit?.messageHandlers?.progress;
 if(bridge){bridge.postMessage(json);saved=true}
}
function save(){persist()
 $('cash').textContent=data.coins.toLocaleString('en-US');$('record').textContent=data.record;$('notice').hidden=data.seen||data.coins<200||data.all;
 $('smallCash').innerHTML='<i class="coin"></i>'+data.coins.toLocaleString('en-US')
}
let ac;
function audioOn(){
 if(!data.sound)return;
 try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{}
}
function beep(freq,len=.12,vol=.09,type='sine',target=freq,delay=0){
 if(!ac||!data.sound)return;
 const at=ac.currentTime+delay,o=ac.createOscillator(),gain=ac.createGain();o.type=type;o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(target,at+len);
 gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(vol,at+.009);gain.gain.exponentialRampToValueAtTime(.0001,at+len);
 o.connect(gain);gain.connect(ac.destination);o.start(at);o.stop(at+len+.005)
}
function chime(f=440){[1,1.25,1.5,2].forEach((k,i)=>beep(k*f,.33,.088,'sine',k*f,.08*i))}
let W,H=900,R,B,px,sy,old=0,clock=0,phase='idle',menu='',shots=0,score=0,streak=0,bank=0,career=0;
let ball,source,target,drag,clean,air,flash=0,swish=0,hit=0,shake=0,particles=[],trail=[],callout,transition,hold=0;
function size(){
 let w=innerWidth,h=innerHeight,d=min(2,devicePixelRatio||1,2300/max(w,h));
 court.width=Math.round(w*d);court.height=Math.round(h*d);
 let last=W,r0=R;
 W=w/h*H;sy=H/h;px=court.height/H;R=clamp(W*.052,21,34);B=R*2.12;
 if(last&&last!==W){
  let k=W/last;for(let obj of [source,target,ball,...trail,...particles,callout,transition?.prior,transition?.from,transition?.next,transition?.last])if(obj)obj.x*=k;
  ball.vx*=k;if(drag)cancelDrag();if(phase==='idle')rest()
 }
}
function start(){
 source={x:W/2-min(W*.224,285),y:537};
 target={x:W-source.x,y:W<690?362:339};
 shots=score=streak=bank=0;career=data.record;phase='idle';drag=transition=callout=null;flash=shake=hit=swish=0;trail=[];particles=[];rest();hud();$('game').className='';
}
function rest(){ball={x:source.x,y:source.y+R*.18,vx:0,vy:0,angle:-.49}}
function hud(){
 $('score').textContent=score;$('record').textContent=data.record;$('chain').textContent=streak?(streak>=3?'ON FIRE  ':'PERFECT  ')+ '×'+min(streak+1,10):'';
 $('chain').className=streak>=3?'fire':''
}
function hoop(c,p,front,loaded,tension,bend=0){
 c.save();c.translate(p.x,p.y);
 let r=B,dh=.13*r,sw=r*.145,netH=r*(loaded?.98:.89)+tension,offset=loaded?(ball.x-p.x)*.76:bend;
 c.lineJoin=c.lineCap='round';
 if(!front){glow(c,0,8,r*1.7,loaded?'#499cfa36':'#ffd18130')}
 let y0=front?dh:-dh;
 function knot(i,f){
  let u=i/6,a=u*PI,rr=r*(.97-.36*f-.065*sin(f*PI));
  return [-cos(a)*rr+offset*f,2+netH*f+y0*sin(a)*(1-f*.48)+sin(PI*f)*bend]
 }
 for(let edge=0;edge<2;edge++){
  c.beginPath();for(let row=0;row<5;row++)for(let n=row%2;n<=6;n+=2){
   let z=knot(n,row/5);
   for(let k of [-1,1])if(n+k>=0&&n+k<=6){c.moveTo(...z);c.lineTo(...knot(n+k,(row+1)/5))}
  }
  for(let n of [0,6]){c.moveTo(...knot(n,0));for(let row=1;row<=5;row++)c.lineTo(...knot(n,row/5))}
  c.moveTo(...knot(0,1));for(let n=1;n<=6;n++)c.lineTo(...knot(n,1));
  paint(c,edge?(front?'#f6fcff':'#95bedbea'):'#152b61aa',r*(edge?.041:.085))
 }
 if(front)for(let row=1;row<=5;row++)for(let n=row%2;n<=6;n+=2)circle(c,...knot(n,row/5),r*.028,'#fff');
 function lip(col,line,dy=0){c.beginPath();c.ellipse(0,dy,r,dh,0,front?0:PI,front?PI:T);paint(c,col,line)}
 lip('#251131',sw+5,1.4);lip(front?'#b8270c':'#b71817',sw+1,1.5);lip(front?'#ff540d':'#fe420b',sw,-.8);lip(front?'#ffae38':'#ff8542',sw*.35,-sw*.29);
 if(front){
  for(let j of [-1,1]){
   circle(c,j*r,0,sw*.55,'#ff6b15');circle(c,j*r,-sw*.24,sw*.25,'#ffe782')
  }
  c.beginPath();c.ellipse(0,-sw*.3,r,dh,0,1.95,2.48);paint(c,'#ffefae',sw*.22)
 }
 c.restore()
}
function dots(vx,vy,end,tutorial){
 let l=0,space=R*.7,n=0,dist=R*(1.35+.65*((clock*1.35)%1));
 for(let t=0;t<end;t+=.004){
  l+=Math.hypot(vx,vy+G*t)*.004;
  if(l<dist)continue;dist+=space;
  let x=ball.x+vx*t,y=ball.y+vy*t+.5*G*t*t;
  if(x<R||x>W-R||y>H)break;
  let f=t/end;let rr=R*(.158-.056*f);
  c.globalAlpha=tutorial?.98-.67*f:.95-.28*f;
  circle(c,x,y,rr+1.7,'#15257960');circle(c,x,y,rr,'#fff');n++
 }
 c.globalAlpha=1
}
function guide(){
 let dy=ball.y-target.y,vy=-sqrt(2*G*(dy+(W<640?73:104))),end=(-vy+sqrt(vy*vy-2*G*dy))/G;
 dots((target.x-ball.x)/end,vy,end*.95,true)
}
function cancelDrag(){drag=null;rest();$('game').classList.remove('aim')}
function pull(e){
 let x=(drag.x-e.clientX)*sy,y=(e.clientY-drag.y)*sy;
 let k=min(1,218/Math.hypot(x,y));x*=k;y*=k;
 drag.vx=clamp(x*clamp(W*.006,2.8,6.35),-1110,1110);drag.vy=clamp(y*7.45,-470,1330);
 ball.x=source.x-clamp(x*.28,-R*1.1,R*1.1);ball.y=source.y+.18*R+clamp(y*.41,-R*.42,R*2.9);
 ball.angle=-.49-x*.003
}
court.onpointerdown=e=>{
 if(phase!=='idle'||menu||drag||e.button!==0)return;audioOn();court.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,vx:0,vy:0};$('game').classList.add('aim');beep(270,.08,.035,'sine',350)
};
court.onpointermove=e=>{if(drag&&drag.id===e.pointerId)pull(e)};
court.onpointercancel=court.onlostpointercapture=e=>{if(drag&&drag.id===e.pointerId)cancelDrag()};
court.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 pull(e);if(drag.vy<130){cancelDrag();return}
 let vx=drag.vx,vy=-drag.vy;
 drag=null;launch(vx,vy)
};
function launch(vx,vy){
 ball.vx=vx;ball.vy=vy;clean=true;air=0;phase='flight';swish=.39;
 $('game').className='playing';beep(185,.26,.08,'triangle',850);if(streak>=3)beep(155,.45,.12,'sawtooth',38);
 burst(ball.x,ball.y,9,'#fff',180)
}
function particle(x,y,vx,vy,size,life,col,type=0,grav=180){particles.push({x,y,vx,vy,size,life,max:life,col,type,grav})}
function burst(x,y,n,col,speed){
 for(let j=0;j<n;j++){let u=rand(0,T),v=rand(speed*.12,speed);particle(x,y,cos(u)*v,sin(u)*v-50,rand(2,8),rand(.26,.85),j%3?col:'#fff',j%4,380)}
}
function basket(){
 // Check the trailing half of the ball as it clears the far lip.
 const rimRadius=R+B*.082;
 for(let t=0;t<.24&&clean;t+=1/500){
  const dy=ball.y-target.y+t*ball.vy+.5*G*t*t;
  if(dy>rimRadius)break;
  if(Math.hypot(B-abs(ball.x-target.x+t*ball.vx),dy)<rimRadius)clean=false
 }
 if(data.shake)window.webkit?.messageHandlers?.feedback?.postMessage(clean?'perfect':'basket');
 let bonus=clean?min(10,streak+2):1;
 streak=clean?streak+1:0;score+=bonus;shots++;
 let prize=clean?10+5*bonus:10;
 bank+=prize;data.coins+=prize;data.played++;
 if(clean)data.perfect++;data.combo=max(data.combo,streak);data.record=max(data.record,score);hud();save();
 $('score').animate([{transform:'scale(.9,1)'},{transform:'scale(1.2,1.35)'},{transform:'scale(.9,1)'}],{duration:300});
 if(clean){chime(450+min(10,streak)*48)}else beep(480,.22,.13,'sine',660);
 if(streak===3){beep(62,.8,.14,'triangle',290);flash=.5}
 shake=data.shake?(streak>=3?6:2):0;
 hit=.55;phase='rise';hold=0;
 let prev={...target},end={x:target.x,y:537};
 let X=W/2+(target.x>W/2?-1:1)*rand(min(.135*W,160),min(.319*W,363,W/2-B-13));
 let next={x:X,y:rand(W<670?325:270,432)};
 transition={last:{...source},prior:prev,from:{...ball},next,endY:end.y};
 callout={x:clamp(target.x,118,W-118),y:target.y-2.25*R,life:1.08,title:clean?(streak===3?'ON FIRE!':'PERFECT!'):'BUCKET!',bonus,prize,clean};
 burst(target.x,target.y,clean?52:24,clean?'#fff04c':'#5edfff',335)
}
function update(dt){
 if(phase==='flight'){
  air+=dt;let b=ball,yp=b.y;
  b.x+=b.vx*dt;b.y+=b.vy*dt+G*dt*dt/2;b.vy+=G*dt;b.angle+=b.vx/R*dt*.54;
  if(b.x<R||b.x>W-R){b.x=clamp(b.x,R,W-R);b.vx*=-.84;beep(152,.17,.11,'triangle',54);burst(b.x,b.y,7,'#bcfdff',115)}
  for(let sign of [-1,1]){
   let dx=b.x-(target.x+sign*B),dy=b.y-target.y,dist=Math.hypot(dx,dy),lim=R+B*.082;
   if(dist<lim&&dist>0){
    let nx=dx/dist,ny=dy/dist,dp=b.vx*nx+b.vy*ny;
    clean=false;
    b.x+=nx*(lim-dist+.01);b.y+=ny*(lim-dist+.01);
    if(dp<0){b.vx-=1.56*dp*nx;b.vy-=1.56*dp*ny;
     if(dp<-55){burst(b.x-R*nx,b.y-R*ny,7,'#ff9b38',210);beep(220,.18,.12,'triangle',90);hit=.29}
    }
   }
  }
  if(yp<target.y&&b.y>=target.y&&b.vy>0&&abs(b.x-target.x)<B){basket();return}
  if(b.y>H+R||air>5){phase='over';beep(260,.37,.1,'triangle',75);openPanel('over')}
 }else if(phase==='rise'){
  hold+=dt;let {last,prior,from,next,endY}=transition;
  let u=clamp((hold-.18)/.58,0,1),f=u*u*(3-2*u),fall=(endY-prior.y)*f;
  source.y=last.y+fall+f*340;target.y=prior.y+fall;
  let d=clamp(hold/.32,0,1);
  ball.y=target.y+R*(.18+sin(d*PI)*(1-d)*1.64);
  ball.x=lerp(from.x,target.x,d);ball.angle=lerp(from.angle,-.49,d);
  if(u>=1){source=target;target=next;transition=null;phase='idle';rest()}
 }
}
function effects(dt){
 let hot=streak>=3,p=balls[data.ball];
 if(phase==='flight'){
  let sp=Math.hypot(ball.vx,ball.vy);
  if(!trail.length||Math.hypot(ball.x-trail[0].x,ball.y-trail[0].y)>2)trail.unshift({x:ball.x,y:ball.y,life:1});
  for(let j=0;j<(hot?7:2+p.t);j++){
   let a=rand(0,T),r=R*rand(.19,1);
   particle(ball.x+cos(a)*r,ball.y+sin(a)*r,rand(-87,87)-ball.vx*.12,rand(-65,78)-ball.vy*.1,rand(1.4,hot?10:5),rand(.18,.55),hot?['#ff4e14','#ffbd00','#fff786'][j%3]:[p.a,p.b,'#fff'][j%3],j%4,120)
  }
 }else if(hot&&phase!=='over'){
  for(let i=0;i<2;i++)particle(ball.x+rand(-R,R),ball.y,rand(-48,48),rand(-230,-100),rand(3,12),rand(.22,.55),i?'#ff8714':'#ffe85f',i,0)
 }
 for(let n of trail)n.life-=dt*(hot?2:3.3);
 trail=trail.filter(n=>n.life>0).slice(0,55);
 if(particles.length>440)particles.splice(0,particles.length-440);
 for(let n of particles){n.x+=n.vx*dt;n.y+=n.vy*dt;n.vy+=dt*n.grav;n.life-=dt}
 particles=particles.filter(n=>n.life>0);
 if(callout&&(callout.life-=dt)<=0)callout=null;
 swish=max(0,swish-dt);hit=max(0,hit-dt);flash=max(0,flash-dt);shake*=Math.exp(-9*dt)
}
function paintFX(){
 let p=balls[data.ball],hot=streak>=3;
 c.save();c.lineCap='round';c.globalCompositeOperation='lighter';
 if(hot){glow(c,ball.x,ball.y,R*(2.8+.22*sin(clock*21)),'#ff6914df');for(let i=0;i<9;i++){let a=i*T/9+clock*4;star(c,ball.x+R*cos(a),ball.y+R*sin(a),R*(.23+.16*cos(i+clock*13)),4,'#ffd600',.3,a)}}
 for(let k=0;k<3;k++)for(let i=1;i<trail.length;i++){
  let v=trail[i],u=trail[i-1],f=v.life;
  c.globalAlpha=[.22,.65,.9][k]*f;
  let off=(p.t>=3&&k===2)?R*.48*sin(clock*23+i*.58)*f:0;
  path(c,[u.x,u.y+off,v.x,v.y+off],hot?['#ff1900','#ff7f00','#fff268'][k]:[p.b,p.a,'#fff'][k],max(.2,R*[2.6,1.35,.42][k]*f))
 }
 for(let n of particles){
  let f=n.life/n.max,s=n.size*f;
  c.globalAlpha=min(1,f*2);if(n.type===1)star(c,n.x,n.y,s*1.4,4,n.col,.2,clock*4);else if(n.type===2)path(c,[n.x,n.y,n.x-n.vx*.035,n.y-n.vy*.035],n.col,max(.1,s*.65));else circle(c,n.x,n.y,s,n.col)
 }
 c.restore()
}
function draw(){
 c.setTransform(court.width/W,0,0,px,0,0);
 c.fillStyle='#0a1c58';c.fillRect(0,0,W,H);
 scene(c,W,H,data.world,clock,phase==='rise'?sin(hold*4):0);
 c.fillStyle=grad(c.createLinearGradient(0,0,0,H),'#01083248','#00021909','#00021c05','#03062005','#040622d4');c.fillRect(0,0,W,H);
 c.save();if(shake>.1)c.translate(rand(-shake,shake),rand(-shake,shake));
 let lift=phase==='rise',loaded=phase==='idle',v=loaded?ball.y-source.y-R*.18:0;
 let sway=swish*R*.72*sin(swish*24);
 hoop(c,source,false,loaded,v,sway);
 hoop(c,target,false,lift,lift?(ball.y-target.y-R*.18)*.94:hit*R*.41,hit*R*.26*sin(hit*22));
 if(lift){let n=transition.next,g=clamp((hold-.21)/.55,0,1);c.save();c.globalAlpha=g;c.translate(0,-((1-g)**2)*340);hoop(c,n,false,false,0);hoop(c,n,true,false,0);coin(c,n.x,n.y-R*2.24,R*.64,clock);c.restore()}
 if(drag){let vx=drag.vx,vy=-drag.vy,end=(-vy+sqrt(max(0,vy*vy-2*G*(ball.y-target.y))))/G;
  if(vy<-130)dots(vx,vy,max(.3,end+.06),false)
 }else if(loaded&&!shots)guide();
 if(!lift){let r=R*.65;coin(c,target.x,target.y-R*2.28+sin(clock*3)*4,r,clock)}
 paintFX();
 if(!loaded)hoop(c,source,true,false,0,sway);
 let above=!lift&&ball.y<target.y+R*1.3&&ball.y>target.y-R*1.3&&abs(ball.x-target.x)<B+R;
 if(!lift&&!above)hoop(c,target,true,false,hit*R*.41,hit*R*.26*sin(hit*22));
 orb(c,data.ball,ball.x,ball.y,R,clock,ball.angle);
 if(loaded)hoop(c,source,true,true,v,sway);
 if(lift||above)hoop(c,target,true,lift,lift?(ball.y-target.y-R*.18)*.94:hit*R*.41,hit*R*.26*sin(hit*22));
 if(callout){
  let n=callout;c.save();c.translate(n.x,n.y-(1-n.life)*59);c.globalAlpha=min(1,n.life*4);c.shadowColor='#08082d';c.shadowBlur=8;c.shadowOffsetY=3;
  let sz=min(37,W*.071);c.transform(1,0,-.12,1,0,0);label(c,n.title,0,0,sz,n.clean?'#c3ff36':'white');label(c,'+'+n.bonus+'  /  +'+n.prize+' COINS',0,sz,sz*.53);c.restore()
 }
 if(flash>0){c.fillStyle='rgba(255,174,43,'+flash*.44+')';c.fillRect(0,0,W,H)}
 c.restore()
}
function frame(ms){
 let dt=min(.056,(ms-old)/1000);old=ms;clock+=dt;
 if(!menu){let n=Math.ceil(dt*180);for(let i=0;i<n;i++)update(dt/n);effects(dt)}
 draw();interfaceFrame(ms);requestAnimationFrame(frame)
}
window.addEventListener('resize',size);
document.addEventListener('visibilitychange',()=>{old=performance.now();if(document.hidden&&drag)cancelDrag()})
