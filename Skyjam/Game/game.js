"use strict";
const court=$('court'),c=court.getContext('2d',{alpha:false}),G=1850;
let data={coins:250,record:0,owned:[0],places:[0,5],ball:0,world:5,sound:true,shake:true,played:0,perfect:0,combo:0,bonus:0,all:false,seen:false};
try{Object.assign(data,JSON.parse(window.skyjamSave||localStorage.getItem('skyjam.save.1')||'{}'))}catch{}
if(!data.places.includes(5)){data.places.push(5);data.world=5}
let saved=true,camera=0,scrollYGame=0,backTime=-10,backWorld=-1,backdrop=null;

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
 W=w/h*H;sy=H/h;px=court.height/H;R=clamp(W*.052,21,34);B=R*2.32;
 if(last&&last!==W){
  let k=W/last;for(let obj of [source,target,ball,...trail,...particles,callout,transition?.prior,transition?.from,transition?.next,transition?.last])if(obj)obj.x*=k;
  ball.vx*=k;if(drag)cancelDrag();if(phase==='idle')rest()
 }
}
function start(){
 camera=0;
 source={x:W/2-min(W*.224,285),y:537};
 target={x:W-source.x,y:W<690?362:339};
 shots=score=streak=bank=0;career=data.record;phase='idle';drag=transition=callout=null;flash=shake=hit=swish=0;trail=[];particles=[];rest();hud();$('game').className='';
}
function rest(){ball={x:source.x,y:source.y+R*.18,vx:0,vy:0,angle:-.49}}
function hud(){
 $('score').textContent=score;$('record').textContent=data.record;$('chain').textContent=streak?(streak>=3?'ON FIRE  ':'PERFECT  ')+ '×'+min(streak+1,10):'';
 $('chain').className=streak>=3?'fire':''
}
let releaseTilt=0;
function hoop(c,p,front,loaded,tension,bend=0){
 c.save();c.translate(p.x,p.y);
 if(p===source){
  const tilt=drag?-drag.vx/1320*.48:releaseTilt*(swish/.39)**2*cos((.39-swish)*23);
  c.rotate(tilt)
 }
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
 let x=ball.x,y=ball.y,dist=R*1.46;
 const step=1/240,spacing=R*.69;
 for(let t=0;t<end;t+=step){
  let nx=x+vx*step,ny=y+vy*step+G*step*step*.5;vy+=G*step;
  if(nx<R||nx>W-R){nx=clamp(nx,R,W-R);vx*=-.84}
  dist-=Math.hypot(nx-x,ny-y);x=nx;y=ny;
  if(y>H)break;
  if(Math.hypot(abs(x-target.x)-B,y-target.y)<R+B*.082)break;
  if(dist<=0){
   dist+=spacing;let f=t/end;
   c.globalAlpha=(tutorial?.64:.96)*(1-f*f*.92);
   circle(c,x,y,R*(.134-.043*f),tutorial?'#ffffff':'#ffdfa3')
  }
 }
 c.globalAlpha=1
}
function guide(){
 let dy=ball.y-target.y,vy=-sqrt(2*G*(dy+(W<640?73:104))),end=(-vy+sqrt(vy*vy-2*G*dy))/G;
 dots((target.x-ball.x)/end,vy,end*.95,true)
}
function cancelDrag(){drag=null;rest();$('game').classList.remove('aim')}
function pull(e){
 const dx=(drag.x-e.clientX)*sy,dy=(e.clientY-drag.y)*sy;
 const len=Math.hypot(dx,dy),gain=W<690?5.7:7.1;
 const power=min(1330,len*gain),k=power/max(.0001,len);
 drag.vx=dx*k;drag.vy=dy*k;
 ball.x=source.x-R*.91*drag.vx/1330;
 ball.y=source.y+R*(.18+1.04*drag.vy/1330);
 ball.angle=-.49-drag.vx*.00051
}
court.onpointerdown=e=>{
 if(phase!=='idle'||menu||drag||e.button!==0)return;audioOn();court.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,vx:0,vy:0};$('game').classList.add('aim');beep(270,.08,.035,'sine',350)
};
court.onpointermove=e=>{if(drag&&drag.id===e.pointerId)pull(e)};
court.onpointercancel=court.onlostpointercapture=e=>{if(drag&&drag.id===e.pointerId)cancelDrag()};
court.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 pull(e);if(Math.hypot(drag.vx,drag.vy)<76){cancelDrag();return}
 let vx=drag.vx,vy=-drag.vy;
 drag=null;launch(vx,vy)
};
function launch(vx,vy){
 releaseTilt=-vx/1320*.48;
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
 if(streak===3){beep(62,.8,.14,'triangle',290);flash=.14}
 shake=data.shake?(streak>=3?1.9:.55):0;
 hit=.55;phase='rise';hold=0;
 let prev={...target},end={x:target.x,y:537};
 let X=W/2+(target.x>W/2?-1:1)*rand(min(.135*W,160),min(.319*W,363,W/2-B-13));
 let next={x:X,y:rand(W<670?325:270,432)};
 transition={pan:camera,last:{...source},prior:prev,from:{...ball},next,endY:end.y};
 callout={x:clamp(target.x,118,W-118),y:target.y-2.25*R,life:.78,title:clean?(streak===3?'ON FIRE!':'PERFECT!'):'BUCKET!',bonus,prize,clean};
 burst(target.x,target.y,clean?15:7,clean?'#fff04c':'#5edfff',216)
}
function update(dt){
 if(phase==='flight'){
  air+=dt;let b=ball,yp=b.y;
  const ahead=clamp((source.y-b.y)*.46,0,(537-target.y)*.74);
  camera+=(ahead-camera)*(1-Math.exp(-dt*7));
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
  let u=clamp(hold/.42,0,1),f=u*u*(3-2*u),fall=(endY-prior.y)*f;
  camera=transition.pan*(1-f);
  source.y=last.y+fall;target.y=prior.y+fall;
  let d=clamp(hold/.35,0,1);
  ball.y=target.y+R*(.18+sin(d*PI)*(1-d)*1.28);
  ball.x=lerp(from.x,target.x,d);ball.angle=lerp(from.angle,-.49,d);
  if(u>=1){scrollYGame+=endY-prior.y;source=target;target=next;transition=null;phase='idle';rest()}
 }
}
function effects(dt){
 let hot=streak>=3,p=balls[data.ball];
 if(phase==='flight'){
  let sp=Math.hypot(ball.vx,ball.vy);
  if(!trail.length||Math.hypot(ball.x-trail[0].x,ball.y-trail[0].y)>R*.36)trail.unshift({x:ball.x,y:ball.y,life:1});
  const amount=Math.floor((hot?1.6:.19+p.t*.12)*dt*60+Math.random());
  for(let j=0;j<amount;j++){
   let a=rand(0,T),r=R*rand(.19,1);
   const hue=Math.floor(Math.random()*3);
   particle(ball.x+cos(a)*r,ball.y+sin(a)*r,rand(-87,87)-ball.vx*.12,rand(-65,78)-ball.vy*.1,rand(1.4,hot?8:4),rand(.18,.45),hot?['#ff4e14','#ffbd00','#fff786'][hue]:[p.a,p.b,'#fff'][hue],Math.floor(Math.random()*4),120)
  }
 }else if(hot&&phase!=='over'){
  for(let i=Math.random();i<dt*32;i++)particle(ball.x+rand(-R,R),ball.y,rand(-48,48),rand(-230,-100),rand(3,12),rand(.22,.55),i?'#ff8714':'#ffe85f',i,0)
 }
 for(let n of trail)n.life-=dt*(hot?2.6:3.9);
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
 c.globalCompositeOperation='source-over';
 for(let i=trail.length-1;i>=0;i--){
  const v=trail[i],f=v.life;
  c.globalAlpha=.33*f*f;
  circle(c,v.x,v.y,R*(.55+.37*f),hot?'#ff9038':p.t?p.a:'#ffebce');
  if(hot||p.t>2){
   c.globalAlpha=.46*f*f;circle(c,v.x,v.y,R*.45*f,hot?'#fff1a0':p.b)
  }
 }
 c.globalCompositeOperation='lighter';
 for(let n of particles){
  let f=n.life/n.max,s=n.size*f;
  c.globalAlpha=min(1,f*2);if(n.type===1)star(c,n.x,n.y,s*1.4,4,n.col,.2,clock*4);else if(n.type===2)path(c,[n.x,n.y,n.x-n.vx*.035,n.y-n.vy*.035],n.col,max(.1,s*.65));else circle(c,n.x,n.y,s,n.col)
 }
 c.restore()
}
function draw(){
 c.setTransform(court.width/W,0,0,px,0,0);
 c.fillStyle='#0a1c58';c.fillRect(0,0,W,H);
 const progress=scrollYGame+camera+(phase==='rise'?target.y-transition.prior.y:0);
 if(data.world===5)quietSky(c,W,H,clock,progress);
 else {
  if(!backdrop && document.createElement)backdrop=document.createElement('canvas');
  if(backdrop){
   if(clock-backTime>=1/30||backWorld!==data.world||backdrop.width!==Math.round(W)){
    if(backdrop.width!==Math.round(W)){backdrop.width=Math.round(W);backdrop.height=H}
    scene(backdrop.getContext('2d'),W,H,data.world,clock*.68);
    backTime=clock;backWorld=data.world
   }
   c.drawImage(backdrop,0,0,W,H)
  }else scene(c,W,H,data.world,clock*.68);
  c.fillStyle=grad(c.createLinearGradient(0,0,0,H),'#14183966','#221e4742','#211b4688','#100e32ae');c.fillRect(0,0,W,H);
 }
 c.save();c.translate(0,camera);
 c.save();if(shake>.1)c.translate(rand(-shake,shake),rand(-shake,shake));
 let lift=phase==='rise',loaded=phase==='idle',v=loaded?ball.y-source.y-R*.18:0;
 if(lift)c.globalAlpha=1-clamp(hold/.35,0,1);
 let sway=swish*R*.72*sin(swish*24);
 hoop(c,source,false,loaded,v,sway);c.globalAlpha=1;
 hoop(c,target,false,lift,lift?(ball.y-target.y-R*.18)*.94:hit*R*.41,hit*R*.26*sin(hit*22));
 if(lift){let n=transition.next,g=clamp(hold/.42,0,1);c.save();c.globalAlpha=g;c.translate(0,target.y-transition.endY);hoop(c,n,false,false,0);hoop(c,n,true,false,0);coin(c,n.x,n.y-R*2.24,R*.64,clock);c.restore()}
 if(drag){let vx=drag.vx,vy=-drag.vy,end=(-vy+sqrt(max(0,vy*vy-2*G*(ball.y-target.y))))/G;
  if(Math.hypot(vx,vy)>=76)dots(vx,vy,clamp(end+.08,.42,1.13),false)
 }else if(loaded&&!shots)guide();
 if(!lift){let r=R*.65;coin(c,target.x,target.y-R*2.28+sin(clock*3)*4,r,clock)}
 paintFX();
 if(!loaded){c.globalAlpha=lift?1-clamp(hold/.35,0,1):1;hoop(c,source,true,false,0,sway);c.globalAlpha=1}
 let above=!lift&&ball.y<target.y+R*1.3&&ball.y>target.y-R*1.3&&abs(ball.x-target.x)<B+R;
 if(!lift&&!above)hoop(c,target,true,false,hit*R*.41,hit*R*.26*sin(hit*22));
 orb(c,data.ball,ball.x,ball.y,R,clock,ball.angle);
 if(loaded)hoop(c,source,true,true,v,sway);
 if(lift||above)hoop(c,target,true,lift,lift?(ball.y-target.y-R*.18)*.94:hit*R*.41,hit*R*.26*sin(hit*22));
 if(callout){
  let n=callout,u=1-n.life/.78,dy=lift?target.y-transition.prior.y:537-n.y-2.25*R;
  c.save();c.globalAlpha=min(1,n.life*3.5);
  if(u<.62){c.globalAlpha=1-u/.62;c.beginPath();c.ellipse(lift?target.x:source.x,n.y+2.25*R+dy,B*(1+u*1.9),B*.28,0,0,T);paint(c,'#ffae70',4*(1-u/.62))}
  c.globalAlpha=min(1,n.life*3.5);
  c.shadowColor='#23173877';c.shadowBlur=3;
  label(c,n.title+'  ×'+n.bonus,n.x,n.y+dy-27*u,min(25,W*.048),n.clean?'#ffcd77':'white');c.restore()
 }
 c.restore();
 if(flash>0){c.fillStyle='rgba(255,174,43,'+flash*.44+')';c.fillRect(0,0,W,H)}
 c.restore()
}
function frame(ms){
 let dt=min(.056,(ms-old)/1000);old=ms;clock+=dt;
 if(!menu){let n=Math.ceil(dt*240);for(let i=0;i<n;i++)update(dt/n);effects(dt)}
 draw();interfaceFrame(ms);requestAnimationFrame(frame)
}
window.addEventListener('resize',size);
document.addEventListener('visibilitychange',()=>{old=performance.now();if(document.hidden&&drag)cancelDrag()})
