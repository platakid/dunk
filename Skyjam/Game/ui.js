"use strict";
const cashIcon='<i class="coin"></i>',titles={balls:'Balls',wheel:'Lucky Spin',worlds:'Worlds',earn:'Coins',settings:'Settings',over:'Run over',item:'Ball details',place:'World details',win:'New ball!'};
let filter='All',selected=0,spin=null,rotation=0,timeout,lastUi=-1,previousFocus,prevMenu='',seenCanvas=[],draws=new WeakMap();
const fmt=n=>n.toLocaleString('en-US'),panel=$('contents'),prizes=[0,1,0,2,0,1,0,5];
function makeCtx(el,w,h){
 if(!draws.has(el)){el.width=w;el.height=h;draws.set(el,el.getContext('2d'))}
 let q=draws.get(el);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,w,h);return q
}
function wheel(c,x,y,r,ang,big){
 c.save();c.translate(x,y);c.scale(r/150,r/150);c.lineJoin='round';
 circle(c,0,0,151,'#301045');circle(c,0,0,146,grad(c.createLinearGradient(0,-145,0,145),'#fffab4','#ffb300','#f66f07','#ffcb4a'));circle(c,0,0,129,'#581337');
 c.save();c.rotate(ang);
 for(let i=0;i<8;i++){
  let k=prizes[i];c.save();c.rotate(i*PI/4);
  c.beginPath();c.moveTo(0,0);c.arc(0,0,124,-PI*.625,-PI*.375);c.closePath();
  paint(c,(big?['#4861bc','#008fba','#3950ab','#9432da','#4861bc','#008fba','#3950ab','#da227b']:['#ff4b54','#a33aff','#348dff','#13ddbb','#caff3a','#ffbf12','#ff6951','#e73198'])[i]);paint(c,'#fff6b4',big?1.5:4);
  if(big){c.save();c.translate(0,-78);c.rotate(-PI/2);label(c,k===5?'Mystery':tiers[k],0,0,15);c.restore()}
  else star(c,0,-86,14,5,'#ffffffa3');
  for(let j=-1;j<=1;j++)circle(c,137*sin(j*.26),-137*cos(j*.26),big?3.3:5,'#fffccc');c.restore()
 }
 c.restore();circle(c,0,0,36,'#782233');circle(c,0,0,32,'#ffbf08');circle(c,0,0,26,'#fff583');star(c,0,0,21,5,'#f58d00');
 path(c,[-19,-160,0,-114,19,-160,-19,-160],'#570d32',8);path(c,[-19,-160,0,-114,19,-160],'#ff3a53');circle(c,0,-148,6,'#fff');c.restore()
}
function icons(){
 let q=makeCtx($('ballIcon'),240,200);orb(q,2,84,83,54,clock,-.51);orb(q,1,162,100,57,clock,.45);orb(q,0,110,122,65,clock,-.56);
 q=makeCtx($('spinIcon'),240,200);wheel(q,120,105,85,.34*sin(clock*.88),false);
 q=makeCtx($('worldIcon'),240,200);q.save();q.translate(120,105);q.rotate(-.43);
 let a=grad(q.createLinearGradient(0,-76,0,76),'#adfffc','#31baff','#6e48ff','#301890');circle(q,0,0,78,'#241748');circle(q,0,0,74,a);
 q.save();q.beginPath();q.arc(0,0,74,0,T);q.clip();
 for(let j=0;j<7;j++){q.beginPath();q.ellipse(0,-60+j*18,95,13,0,0,PI);paint(q,['#eaffff9c','#6673f0','#4fd8ff','#956aff','#f091f9','#2b26c3','#9372ff'][j],j%2?12:7)}q.restore();
 q.beginPath();q.ellipse(0,0,105,24,0,-.88,PI+.88);paint(q,'#4f1c77',25);paint(q,grad(q.createLinearGradient(-90,0,90,0),'#ffc834','#fff3ba','#ff7b38'),16);q.restore();
 star(q,188,33,19,4,'#fff6a0',.32);star(q,48,76,13,4,'#fff',.32);
}
function toast(msg){clearTimeout(timeout);$('toast').textContent=msg;$('toast').classList.add('show');timeout=setTimeout(()=>$('toast').classList.remove('show'),2300)}
function btn(a,txt,cls='action'){return '<button class="'+cls+'" data-action="'+a+'">'+txt+'</button>'}
function toggle(key,title){return '<div class="row">'+title+'<button role="switch" aria-checked="'+data[key]+'" aria-label="'+title+'" class="toggle '+(data[key]?'on':'')+'" data-action="'+key+'"></button></div>'}
function price(i,w=false){
 let out,own=(w?data.places:data.owned).includes(i);
 if(own)out=(w?data.world:data.ball)===i?'Equipped':'Owned';
 else out=!w&&balls[i].special?'Spin only':cashIcon+' '+fmt(w?worlds[i][1]:balls[i].cost);
 return '<span class="price '+(own?'owned':'')+'">'+out+'</span>'
}
function canvas(i,w=false,full=false){return '<canvas aria-hidden="true" data-'+(w?'world':'ball')+'="'+i+'" class="'+(full?'preview':'')+'"></canvas>'}
function collection(isWorld){
 let s=isWorld?'<div class="line"><h3>Animated worlds</h3><span class="sub">'+data.places.length+' / '+worlds.length+' owned</span></div>':'<div class="line"><h3>Collection</h3><span class="sub">'+data.owned.length+' / '+balls.length+' owned</span></div><div class="filters">'+['All','Owned',...tiers].map(v=>btn('filter:'+v,v,'chip '+(v===filter?'sel':''))).join('')+'</div>';
 s+='<div class="grid '+(isWorld?'worldGrid':'')+'">';
 let count=0;
 (isWorld?worlds:balls).forEach((v,i)=>{
  if(!isWorld&&filter!=='All'&&(filter==='Owned'?!data.owned.includes(i):tiers[v.t]!==filter))return;
  count++;let sel=(isWorld?data.world:data.ball)===i;
  s+='<button class="tile '+(sel?'equipped':'')+'" style="--tint:'+(isWorld?v[2]:tints[v.t])+'" data-action="'+(isWorld?'place':'item')+':'+i+'">'+canvas(i,isWorld)+(isWorld?'':'<span class="tier">'+tiers[v.t]+'</span>')+'<b>'+(isWorld?v[0]:v.name)+'</b>'+price(i,isWorld)+'</button>'
 });
 return s+'</div>'
}
function detail(w,win){
 let i=selected,v=w?worlds[i]:balls[i],own=(w?data.places:data.owned).includes(i),eq=(w?data.world:data.ball)===i;
 let cost=w?v[1]:v.cost,spinOnly=!w&&v.special&&!own;
 return '<div class="center" style="--tint:'+(w?v[2]:tints[v.t])+'">'+canvas(i,w,true)+(w?'':'<span class="tier">'+tiers[v.t]+(v.special?' · Mystery':'')+'</span>')+'<h2 style="margin-top:10px">'+(w?v[0]:v.name)+'</h2><p>'+(spinOnly?'This ball is exclusive to the mystery segment.':win?'Added to your collection.':own?(eq?'Currently equipped':'In your collection'):'Unlock for '+fmt(cost)+' coins')+'</p></div><div class="buttons">'+btn(win?'wheel':w?'worlds':'balls',win?'Spin again':'Back','secondary')+btn(spinOnly?'wheel':eq?'close':own?'equip':'buy',spinOnly?'Lucky Spin':eq?'Play':own?'Equip':'Buy & equip')+'</div>'
}
function openPanel(which){
 if(drag)cancelDrag();
 if(!menu)previousFocus=document.activeElement;
 if(which==='wheel'){data.seen=true;save()}
 prevMenu=menu;menu=which;$('popup').hidden=false;
 $('box').className=(menu==='balls'||menu==='worlds')?'wide':'';
 $('panelTitle').textContent=titles[menu];
 $('game').querySelectorAll('header,nav').forEach(x=>x.inert=true);
 let s='';
 if(which==='balls'||which==='worlds')s=collection(which==='worlds');
 else if(which==='item'||which==='place'||which==='win')s=detail(which==='place',which==='win');
 else if(which==='settings'){
  s=toggle('sound','Sound effects')+toggle('shake','Screen shake')+
  '<div class="row">Best perfect streak <b>'+data.combo+'</b></div><h3 style="margin-top:20px">How to play</h3><p style="margin:8px 0 18px">Drag anywhere on the court. Pull opposite your shot and release. Return to the starting point to cancel. A clean shot starts at ×2 and builds up to ×10. Three in a row ignite your ball.</p><label for="code">Unlock code</label><form id="cheat"><input id="code" type="text" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="Enter code" maxlength="32"><button class="action" type="submit">Enter</button></form>'+(data.all?'<p style="color:var(--lime);margin-top:10px">All balls and worlds unlocked</p>':'')+(!saved?'<p>Saving is disabled in this browser.</p>':'')+
  ((shots||phase==='flight')?'<div class="buttons">'+btn('home','End run','secondary')+btn('close','Resume')+'</div>':'')
 }else if(which==='earn'){
  let taken=data.bonus===today();
  s='<div class="line"><h3>Daily bonus</h3>'+btn('bonus',taken?'Claimed':'+100 coins',taken?'secondary':'action')+'</div><div class="row">Every basket <b>+10</b></div><div class="row">Clean shot bonus <b>+5 × multiplier</b></div><p>Keep the ball clear of both rim edges. Each consecutive perfect basket increases the multiplier. A rim hit resets it when you score.</p><div class="buttons">'+btn('close','Play')+'</div>'
 }else if(which==='over'){
  s='<div class="center"><span class="tier" style="--tint:#c4ff47">'+(score>career?'New best!':'Score')+'</span><div class="big">'+score+'</div><p>'+shots+' baskets · Best score '+data.record+'</p><div class="row">Coins earned <b>+'+bank+'</b></div><div class="buttons">'+btn('home','Home','secondary')+btn('again','Try again')+'</div></div>'
 }else if(which==='wheel'){
  s='<div class="center"><canvas class="wheel" id="wheel"></canvas><h3>Mystery drop</h3><p>Land on pink for a spin-exclusive ball. Other slices award the tier shown. Completed tiers return 75 coins.</p><div class="buttons">'+btn('spin','Spin &nbsp; '+cashIcon+' 200')+'</div></div>'
 }
 panel.innerHTML=s;panel.scrollTop=0;seenCanvas=Array.from(panel.querySelectorAll('canvas[data-world],canvas[data-ball]'));
 if(menu==='wheel'&&data.owned.length===balls.length){let e=panel.querySelector('button');e.disabled=true;e.textContent='All balls collected'}
 if(which==='settings')$('cheat').onsubmit=unlock;
 lastUi=-1;$('box').querySelector('.close').focus({preventScroll:true});
}
function today(){let d=new Date();return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()}
function closePanel(){
 if(spin)return;
 if(menu==='over')start();
 menu='';$('popup').hidden=true;seenCanvas=[];panel.innerHTML='';$('game').querySelectorAll('header,nav').forEach(x=>x.inert=false);previousFocus?.focus({preventScroll:true})
}
function unlock(e){
 e.preventDefault();if($('code').value.trim()!=='2plata12'){toast('Invalid code');return}
 data.owned=balls.map((v,i)=>i);data.places=worlds.map((v,i)=>i);data.all=true;save();openPanel('settings');chime(590);toast('All 44 balls and 6 worlds unlocked!')
}
function equip(){
 let w=menu==='place',own=w?data.places:data.owned,i=selected,cost=w?worlds[i][1]:balls[i].cost;
 if(!own.includes(i)){
  if(!w&&balls[i].special)return;
  if(data.coins<cost){toast('Earn '+fmt(cost-data.coins)+' more coins');return}
  data.coins-=cost;own.push(i);chime()
 }
 data[w?'world':'ball']=i;save();closePanel();toast((w?worlds[i][0]:balls[i].name)+' equipped')
}
function startSpin(el){
 if(data.coins<200){toast('Earn '+(200-data.coins)+' more coins');return}
 if(data.owned.length===balls.length)return;
 let slot=Math.floor(Math.random()*8),k=prizes[slot];
 let pool=balls.map((v,i)=>i).filter(i=>!data.owned.includes(i)&&(k===5?balls[i].special:balls[i].t===k&&!balls[i].special));
 let weight=i=>k===5?[0,65,26,8,1][balls[i].t]:1;
 let roll=Math.random()*pool.reduce((s,i)=>s+weight(i),0),win=pool.find(i=>(roll-=weight(i))<=0);
 data.coins-=200;if(win!=null)data.owned.push(win);else data.coins+=75;
 spin={at:performance.now(),from:rotation,to:rotation+T*6+((T*2-slot*PI/4-rotation%T)%T),win,last:0};el.disabled=true;el.textContent='Spinning…';$('bar').querySelector('button').disabled=true;
 persist()
}
function clickAction(val,el){
 if(spin)return;
 audioOn();beep(590,.088,.05,'sine',820);
 let [act,arg]=val.split(':');
 if(act==='close')closePanel();
 else if(act==='home'||act==='again'){closePanel();start();if(act==='again')$('game').className='playing'}
 else if(act==='item'||act==='place'){selected=+arg;openPanel(act)}
 else if(act==='equip'||act==='buy')equip();
 else if(act==='filter'){filter=arg;openPanel('balls')}
 else if(act==='sound'||act==='shake'){data[act]=!data[act];save();el.classList.toggle('on',data[act]);el.setAttribute('aria-checked',data[act]);audioOn();if(data[act])beep(820)}
 else if(act==='spin')startSpin(el);
 else if(act==='bonus'){if(data.bonus===today()){toast('Come back tomorrow');return}data.bonus=today();data.coins+=100;save();openPanel('earn');chime(520)}
 else openPanel(act)
}
document.addEventListener('click',e=>{let el=e.target.closest('[data-action]');if(el)clickAction(el.dataset.action,el);else if(e.target===$('popup'))closePanel()});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(menu)closePanel();else if(drag)cancelDrag();else openPanel('settings')}
 if(menu&&e.key==='Tab'){
  let keys=Array.from($('box').querySelectorAll('button:not([disabled]),input'));
  if(!keys.length){e.preventDefault();return}
  let i=keys.indexOf(document.activeElement);if(e.shiftKey&&i<=0){keys.at(-1).focus();e.preventDefault()}else if(!e.shiftKey&&i===keys.length-1){keys[0].focus();e.preventDefault()}
 }
});
function interfaceFrame(ms){
 if(spin){
  let p=clamp((ms-spin.at)/3500,0,1);rotation=lerp(spin.from,spin.to,1-(1-p)**3.7);
  let tick=Math.floor(rotation*4/PI+.5);if(tick!==spin.last){spin.last=tick;beep(980,.06,.044,'triangle',560)}
  if(p===1){
   let win=spin.win;spin=null;rotation%=T;save();$('bar').querySelector('button').disabled=false;
   if(win!=null){selected=win;openPanel('win');chime(555)}else{openPanel('wheel');toast('Tier complete · 75 coins returned')}
  }
 }
 if(!spin&&ms-lastUi<42&&lastUi>=0)return;lastUi=ms;
 if(!menu&&phase==='idle'&&!shots)icons();
 if(menu==='wheel'){let q=makeCtx($('wheel'),700,700);wheel(q,350,366,311,rotation,true)}
 if(!seenCanvas.length)return;
 let view=panel.getBoundingClientRect();
 for(let el of seenCanvas){let rect=el.getBoundingClientRect();if(rect.bottom<view.top||rect.top>view.bottom)continue;
  let w=el.dataset.world!=null,lg=el.classList.contains('preview'),width=w?640:lg?660:320,height=w?360:lg?420:206;
  let q=makeCtx(el,width,height);
  if(w)scene(q,width,height,+el.dataset.world,clock);
  else orb(q,+el.dataset.ball,width/2,height/2,height*.316,clock,-.4+sin(clock*1.45)*.18)
 }
}
size();start();save();icons();requestAnimationFrame(frame);
