(() => {
'use strict';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const mapCanvas=document.getElementById('map'),mctx=mapCanvas.getContext('2d');
let W,H,dpr=1,playing=false,paused=false,last=0,spawned=0,score=0,wave=1,health=100,ammo=12,reserve=84,reloading=false;
let player={x:0,y:0,a:0,move:0,strafe:0},keys={},mouseX=0;
let enemies=[],bullets=[],particles=[],pickups=[];
const $=id=>document.getElementById(id); const TAU=Math.PI*2;
const worldSize=42, obstacles=[[-13,-10,4,4],[-13,10,4,4],[13,-10,4,4],[13,10,4,4],[-3,-17,5,2],[3,17,5,2],[0,-1,3,7],[-19,1,3,3],[19,-1,3,3]];
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}addEventListener('resize',resize);resize();
function blocked(x,y,r=.55){if(Math.abs(x)>worldSize||Math.abs(y)>worldSize)return true;return obstacles.some(o=>x+r>o[0]-o[2]/2&&x-r<o[0]+o[2]/2&&y+r>o[1]-o[3]/2&&y-r<o[1]+o[3]/2)}
function spawnWave(){spawned=wave===1?5:6+wave*2;objectiveText.textContent=`ELIMINATE HOSTILES // ${spawned}`;$('wave').textContent=String(wave).padStart(2,'0')}
function spawnEnemy(){let x,y,a=0;do{x=(Math.random()-.5)*72;y=(Math.random()-.5)*72}while(Math.hypot(x-player.x,y-player.y)<12||blocked(x,y,1));enemies.push({x,y,hp:wave>=3?2:1,maxHp:wave>=3?2:1,phase:Math.random()*TAU,hit:0,dead:false})}
function start(){playing=true;paused=false;health=100;ammo=12;reserve=84;wave=1;score=0;enemies=[];particles=[];pickups=[];player.x=0;player.y=18;player.a=0;$('menu').classList.remove('open');$('gameOver').classList.remove('open');$('pause').classList.remove('open');spawnWave();for(let i=0;i<Math.min(spawned,7);i++)spawnEnemy();updateHUD()}
$('start').onclick=start;$('restart').onclick=start;$('resume').onclick=()=>togglePause();addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Enter'&&!playing)start();if(e.code==='Escape'&&playing)togglePause();if(e.code==='KeyR')reload()});addEventListener('keyup',e=>keys[e.code]=false);
canvas.addEventListener('mousemove',e=>{if(!playing)return;const dx=e.movementX||0;player.a+=dx*.0022});canvas.addEventListener('mousedown',()=>{if(playing&&!paused)shoot()});
canvas.addEventListener('touchstart',e=>{if(playing&&!paused)shoot()});
if(matchMedia('(max-width:700px)').matches){document.body.classList.add('mobile');document.querySelectorAll('#mobile [data-key]').forEach(b=>{b.addEventListener('touchstart',()=>keys[b.dataset.key]=true,{passive:true});b.addEventListener('touchend',()=>keys[b.dataset.key]=false,{passive:true})});$('fire').ontouchstart=()=>shoot()}
function togglePause(){paused=!paused;$('pause').classList.toggle('open',paused)}
function reload(){if(reloading||ammo===12||reserve<=0)return;reloading=true;$('objectiveText').textContent='RELOADING';setTimeout(()=>{const n=Math.min(12-ammo,reserve);ammo+=n;reserve-=n;reloading=false;$('objectiveText').textContent='ELIMINATE HOSTILES';updateHUD()},900)}
function updateHUD(){ $('health').textContent=Math.max(0,health);$('healthBar').style.width=Math.max(0,health)+'%';$('ammo').textContent=String(ammo).padStart(2,'0');$('reserve').textContent=String(reserve).padStart(2,'0') }
function shoot(){if(reloading)return;if(ammo<=0){reload();return}ammo--;updateHUD();let best=null,bestScore=-1;
  for(const e of enemies){if(e.dead)continue;let dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)-player.a;ang=Math.atan2(Math.sin(ang),Math.cos(ang));const sc=1-Math.abs(ang)*1.8-d*.015;if(sc>bestScore&&Math.abs(ang)<.055&&d<18){best=e;bestScore=sc}}
  if(best){best.hit=1;best.hp--;flashKill(best);if(best.hp<=0){best.dead=true;score++;pickups.push({x:best.x,y:best.y,life:8,ammo:Math.random()<.35});$('killfeed').insertAdjacentHTML('afterbegin',`<div>+ HOSTILE <span style="color:#51eaff">${String(score).padStart(2,'0')}</span></div>`);setTimeout(()=>{if($('killfeed').firstChild)$('killfeed').removeChild($('killfeed').firstChild)},3500)}}
}
function flashKill(e){for(let i=0;i<18;i++){const a=Math.random()*TAU,s=Math.random()*3;particles.push({x:e.x,y:e.y,z:Math.random()*1.8,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:Math.random()*3,life:1,color:e.dead?'#ff3d7f':'#51eaff'})}}
function gameOver(){playing=false;$('finalKills').textContent=score;$('finalWave').textContent=wave;$('gameOver').classList.add('open')}
function update(dt){if(!playing||paused)return;
  let fx=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),sx=(keys.KeyD?1:0)-(keys.KeyA?1:0);const sprint=keys.ShiftLeft||keys.ShiftRight,spd=(sprint?7:4.6)*dt;
  if(fx||sx){const l=Math.hypot(fx,sx)||1;fx/=l;sx/=l;const nx=player.x+(Math.cos(player.a)*fx-Math.sin(player.a)*sx)*spd,ny=player.y+(Math.sin(player.a)*fx+Math.cos(player.a)*sx)*spd;if(!blocked(nx,player.y))player.x=nx;if(!blocked(player.x,ny))player.y=ny}
  for(const e of enemies){if(e.dead)continue;e.phase+=dt*3;const dx=player.x-e.x,dy=player.y-e.y,d=Math.hypot(dx,dy)||1;if(d>1.25){const sp=(1.15+wave*.09)*dt,nx=e.x+(dx/d)*sp,ny=e.y+(dy/d)*sp;if(!blocked(nx,e.y, .7))e.x=nx;if(!blocked(e.x,ny,.7))e.y=ny}else{health-=dt*(4.5+wave*.35);$('damage').style.opacity=.65;updateHUD();if(health<=0){health=0;updateHUD();gameOver();return}}e.hit=Math.max(0,e.hit-dt*4)}$('damage').style.opacity=Math.max(0,parseFloat($('damage').style.opacity||0)-dt*3);
  for(const p of particles){p.life-=dt*1.8;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=dt*6}
  particles=particles.filter(p=>p.life>0);for(const p of pickups)p.life-=dt;pickups=pickups.filter(p=>p.life>0);
  enemies=enemies.filter(e=>!e.dead||e.hit>0);
  for(let i=enemies.length-1;i>=0;i--)if(enemies[i].dead)enemies.splice(i,i+1);
  for(let i=pickups.length-1;i>=0;i--)if(Math.hypot(player.x-pickups[i].x,player.y-pickups[i].y)<1){if(pickups[i].ammo)reserve=Math.min(84,reserve+12);else health=Math.min(100,health+18);pickups.splice(i,1);updateHUD()}
  if(enemies.length===0&&spawned>0){spawned=0;setTimeout(()=>{if(playing){wave++;spawnWave();for(let i=0;i<Math.min(spawned,6+wave);i++)spawnEnemy()}},1600)}
}
function project(x,y,z=0){const dx=x-player.x,dy=y-player.y,c=Math.cos(player.a),s=Math.sin(player.a),rx=dx*c+dy*s,ry=-dx*s+dy*c;if(rx<=.15)return null;const fov=Math.tan(Math.PI/5),sx=W/2+(ry/rx)/fov*W/2,sy=H/2-(z/rx)/fov*W/2;return{sx,sy,size:(W*.62/rx)}}
function render(){ctx.clearRect(0,0,W,H);
  const horizon=H*.48,grad=ctx.createLinearGradient(0,0,0,horizon);grad.addColorStop(0,'#071015');grad.addColorStop(1,'#183137');ctx.fillStyle=grad;ctx.fillRect(0,0,W,horizon);
  ctx.fillStyle='#10191a';ctx.fillRect(0,horizon,W,H-horizon);
  // perspective floor grid
  ctx.strokeStyle='rgba(81,234,255,.10)';ctx.lineWidth=1;
  for(let i=0;i<18;i++){let z=i*i*.55+.5;let y=horizon+(1-z/12)*H*.55;if(y>horizon&&y<H){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}}
  ctx.save();ctx.translate(W/2,horizon);ctx.beginPath();ctx.moveTo(-W*.6,H-horizon);ctx.lineTo(W*.6,H-horizon);ctx.lineTo(W*.15,0);ctx.lineTo(-W*.15,0);ctx.clip();ctx.strokeStyle='rgba(81,234,255,.07)';for(let i=-18;i<=18;i++){ctx.beginPath();ctx.moveTo(i*18,0);ctx.lineTo(i*80,H-horizon);ctx.stroke()}ctx.restore();
  // distant fog and skyline
  ctx.fillStyle='rgba(11,24,27,.9)';for(let i=-12;i<13;i++){const q=(i*9-player.a*10)%240;ctx.fillRect(W/2+q-W*.5,horizon-25-Math.abs(i%3)*12,4+Math.abs(i%5)*5,25+Math.abs(i%3)*12)}
  // walls / obstacles
  const drawables=[];for(const o of obstacles){const cx=o[0],cy=o[1],z=0;drawables.push({type:'box',o,depth:Math.hypot(cx-player.x,cy-player.y)})}drawables.push(...enemies.filter(e=>!e.dead).map(e=>({type:'enemy',e,depth:Math.hypot(e.x-player.x,e.y-player.y)})),...pickups.map(p=>({type:'pickup',p,depth:Math.hypot(p.x-player.x,p.y-player.y)})));drawables.sort((a,b)=>b.depth-a.depth);
  for(const d of drawables){if(d.type==='box')drawBox(d.o);if(d.type==='enemy')drawEnemy(d.e);if(d.type==='pickup')drawPickup(d.p)}
  for(const p of particles){const q=project(p.x,p.y,p.z);if(q){ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.fillRect(q.sx-2,q.sy-2,4,4)}}ctx.globalAlpha=1;
  // weapon
  const bob=Math.sin(performance.now()/180)*2;ctx.save();ctx.translate(W/2,H+bob);ctx.fillStyle='#11191b';ctx.beginPath();ctx.moveTo(-170,-80);ctx.lineTo(-95,-145);ctx.lineTo(95,-145);ctx.lineTo(170,-80);ctx.lineTo(210,0);ctx.lineTo(-210,0);ctx.closePath();ctx.fill();ctx.fillStyle='#26383b';ctx.fillRect(-52,-155,104,25);ctx.fillStyle='#51eaff';ctx.fillRect(-48,-150,96,3);ctx.restore();
  drawMap();
}
function drawBox(o){const cx=o[0],cy=o[1],hw=o[2]/2,hh=o[3]/2;const pts=[[cx-hw,cy-hh],[cx+hw,cy-hh],[cx+hw,cy+hh],[cx-hw,cy+hh]].map(p=>project(p[0],p[1],0)).filter(Boolean);if(pts.length<2)return;let nearest=Infinity;for(const p of pts)nearest=Math.min(nearest,Math.hypot(p.sx-W/2,p.sy-H/2));if(nearest>W*.8)return;
  const base=pts.map(p=>project(p[0]||0,p[1]||0,0));ctx.fillStyle='rgba(18,39,42,.95)';ctx.strokeStyle='rgba(81,234,255,.22)';ctx.beginPath();for(let i=0;i<4;i++){const p=project([[cx-hw,cy-hh],[cx+hw,cy-hh],[cx+hw,cy+hh],[cx-hw,cy+hh]][i][0],[[cx-hw,cy-hh],[cx+hw,cy-hh],[cx+hw,cy+hh],[cx-hw,cy+hh]][i][1],1);if(p)i?ctx.lineTo(p.sx,p.sy):ctx.moveTo(p.sx,p.sy)}ctx.closePath();ctx.fill();ctx.stroke();
}
function drawEnemy(e){const p=project(e.x,e.y,0);if(!p)return;const s=p.size*.72;if(s<2||s>900)return;const x=p.sx,y=p.sy-s*.9;e.hit&&s;ctx.save();ctx.translate(x,y);ctx.globalAlpha=e.dead?.2:1;
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(0,s*.9,s*.42,s*.12,0,0,TAU);ctx.fill();
  ctx.fillStyle=e.hit?'#fff':'#ff4b7e';ctx.beginPath();ctx.moveTo(-s*.19,s*.52);ctx.lineTo(-s*.12,s*.05);ctx.lineTo(-s*.02,s*.02);ctx.lineTo(s*.12,s*.05);ctx.lineTo(s*.19,s*.52);ctx.lineTo(s*.09,s*.58);ctx.lineTo(0,s*.42);ctx.lineTo(-s*.09,s*.58);ctx.closePath();ctx.fill();
  ctx.fillStyle='#18272a';ctx.beginPath();ctx.arc(0,0,s*.16,0,TAU);ctx.fill();ctx.fillStyle=e.hit?'#fff':'#ff2d68';ctx.fillRect(-s*.11,-s*.05,s*.22,s*.025);
  ctx.strokeStyle='#ff3d7f';ctx.lineWidth=Math.max(1,s*.025);ctx.beginPath();ctx.moveTo(-s*.15,s*.15);ctx.lineTo(-s*.28,s*.38);ctx.moveTo(s*.15,s*.15);ctx.lineTo(s*.28,s*.38);ctx.stroke();
  if(e.maxHp>1){ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(-s*.25,-s*.38,s*.5,Math.max(2,s*.025));ctx.fillStyle='#ff3d7f';ctx.fillRect(-s*.25,-s*.38,s*.5*(e.hp/e.maxHp),Math.max(2,s*.025))}ctx.restore();
}
function drawPickup(p){const q=project(p.x,p.y,.4);if(!q)return;const s=q.size*.12;ctx.fillStyle=p.ammo?'#51eaff':'#ffb32b';ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.save();ctx.translate(q.sx,q.sy);ctx.rotate(performance.now()/800);ctx.fillRect(-s/2,-s/2,s,s);ctx.strokeRect(-s/2,-s/2,s,s);ctx.restore()}
function drawMap(){mctx.clearRect(0,0,150,150);mctx.save();mctx.translate(75,75);mctx.rotate(-player.a);mctx.strokeStyle='rgba(81,234,255,.14)';mctx.beginPath();mctx.arc(0,0,66,0,TAU);mctx.stroke();for(const o of obstacles){mctx.fillStyle='rgba(130,170,170,.25)';mctx.fillRect((o[0]-o[2]/2)*1.45-75,(o[1]-o[3]/2)*1.45-75,o[2]*1.45,o[3]*1.45)}for(const e of enemies){mctx.fillStyle='#ff3d7f';mctx.beginPath();mctx.arc(e.x*1.45,e.y*1.45,3,0,TAU);mctx.fill()}mctx.restore();mctx.fillStyle='#51eaff';mctx.beginPath();mctx.moveTo(75,68);mctx.lineTo(69,79);mctx.lineTo(81,79);mctx.closePath();mctx.fill()}
function loop(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;update(dt);render();requestAnimationFrame(loop)}requestAnimationFrame(loop);
})();