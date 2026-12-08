import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $=id=>document.getElementById(id);
const ui={intro:$('intro'),dialogue:$('dialogue'),pause:$('pause'),controls:$('mobileControls'),pauseBtn:$('pauseBtn'),footer:$('footer')};
let scene,camera,renderer,player,world,clock,keys={},joystick={x:0,y:0},running=false,paused=false;
let hp=100,mp=100,xp=0,level=1,bossHp=100,enemyList=[],particles=[],questStep=0,dialogueIndex=0,activeDialogue=null;
const saveKey='shadow-requiem-koi-save-v1';
const story=[
 {speaker:'LYRA',fa:'اگر این صدا را می‌شنوی، یعنی ستاره‌ی هفتم خاموش شده... و مُهر شکسته است.',en:'If you can hear this, the Seventh Star has gone dark... and the seal is broken.'},
 {speaker:'LYRA',fa:'نامت را به یاد نیاور. هنوز نه. بعضی نام‌ها دروازه‌اند؛ و چیزی آن‌سوی دروازه منتظر توست.',en:'Do not remember your name. Not yet. Some names are doors—and something waits beyond this one.'},
 {speaker:'THE STRANGER',fa:'تو مرا از مرگ نجات ندادی. تو فقط مرگ را به تعویق انداختی.',en:'You did not save me from death. You merely postponed it.'},
 {speaker:'LYRA',fa:'به برج شکسته برو. اگر حقیقت را می‌خواهی، باید از جایی شروع کنی که همه‌چیز دروغ گفته شد.',en:'Go to the Broken Spire. If you want the truth, begin where every lie was born.'}
];
const laterStory=[
 {speaker:'THE WARDEN',fa:'من نگهبان این دروازه نیستم... من زندانیِ آنم. قرن‌هاست صدای تو را در خواب می‌شنوم.',en:'I am not the guardian of this gate... I am its prisoner. For centuries, I have heard your voice in my sleep.'},
 {speaker:'THE WARDEN',fa:'آن‌ها آسترا را برای نجات جهان قربانی نکردند. آن‌ها جهان را قربانی کردند تا آسترا را پنهان کنند.',en:'They did not sacrifice Astra to save the world. They sacrificed the world to hide Astra.'},
 {speaker:'LYRA',fa:'سپهر... اگر این نام واقعاً نام توست، پس چرا در سنگ‌نوشته‌ای هزارساله حک شده؟',en:'Sepehr... if that is truly your name, why is it carved into a thousand-year-old monument?'}
];

function init3D(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x090d1b);scene.fog=new THREE.FogExp2(0x0b1020,.022);
 camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,220);camera.position.set(0,7,12);
 renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;$('game').appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0x9db6dc,0x21182a,1.8));
 const moon=new THREE.DirectionalLight(0xb7d5ff,2.1);moon.position.set(-8,18,7);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);scene.add(moon);
 const warm=new THREE.PointLight(0xd38c55,25,24);warm.position.set(4,4,-3);scene.add(warm);
 world=new THREE.Group();scene.add(world);
 makeGround();makeRuins();makeTrees();makeStars();makePlayer();makeNPC();makeEnemies();
 clock=new THREE.Clock();window.addEventListener('resize',resize);animate();
}
function mat(color,roughness=.85,metalness=0){return new THREE.MeshStandardMaterial({color,roughness,metalness})}
function makeGround(){
 const g=new THREE.PlaneGeometry(180,180,60,60);const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i);p.setZ(i,Math.sin(x*.17)*.13+Math.cos(y*.14)*.12+Math.sin(x*.05+y*.07)*.24)}g.computeVertexNormals();
 const ground=new THREE.Mesh(g,mat(0x202338));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;world.add(ground);
 const grid=new THREE.GridHelper(180,90,0x41445c,0x272b40);grid.position.y=.035;grid.material.transparent=true;grid.material.opacity=.16;world.add(grid);
}
function makeRuins(){
 const stone=mat(0x515064),dark=mat(0x24283c),gold=mat(0x9b7850,.45,.5);
 for(let i=0;i<34;i++){let a=i/34*Math.PI*2,r=14+(i%4)*2,x=Math.cos(a)*r,z=Math.sin(a)*r;let h=2+Math.random()*5;
  const col=new THREE.Mesh(new THREE.CylinderGeometry(.65,.9,h,7),stone);col.position.set(x,h/2,z);col.castShadow=true;col.receiveShadow=true;world.add(col);
  const cap=new THREE.Mesh(new THREE.BoxGeometry(1.7,.3,1.7),gold);cap.position.set(x,h+.12,z);world.add(cap);
 }
 for(let i=0;i<13;i++){let x=(Math.random()-.5)*60,z=-15-Math.random()*45;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1+Math.random()*2,0),dark);rock.position.set(x,.5,z);rock.scale.y=.5+Math.random();rock.rotation.set(Math.random(),Math.random(),Math.random());rock.castShadow=true;world.add(rock)}
 const spire=new THREE.Group();spire.position.set(0,0,-34);
 for(let i=0;i<4;i++){const tower=new THREE.Mesh(new THREE.CylinderGeometry(.15,.8,15+i*2,6),dark);tower.position.set((i-1.5)*2,7+i,-1);tower.rotation.z=(i-1.5)*-.09;spire.add(tower)}
 const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(2.2),new THREE.MeshBasicMaterial({color:0x72d9f0}));crystal.position.set(0,15,0);spire.add(crystal);world.add(spire);
}
function makeTrees(){const trunk=mat(0x302a35),leaf=mat(0x171f32);for(let i=0;i<65;i++){let a=Math.random()*Math.PI*2,r=20+Math.random()*42,x=Math.cos(a)*r,z=Math.sin(a)*r-12;let h=3+Math.random()*5;let t=new THREE.Mesh(new THREE.CylinderGeometry(.16,.28,h,5),trunk);t.position.set(x,h/2,z);world.add(t);let crown=new THREE.Mesh(new THREE.ConeGeometry(1.7,h*.75,6),leaf);crown.position.set(x,h*.8,z);crown.castShadow=true;world.add(crown)}}
function makeStars(){const geo=new THREE.BufferGeometry(),arr=[];for(let i=0;i<900;i++)arr.push((Math.random()-.5)*170,18+Math.random()*60,(Math.random()-.5)*170);geo.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));scene.add(new THREE.Points(geo,new THREE.PointsMaterial({color:0xd9e7ff,size:.12,transparent:true,opacity:.8})))}
function makePlayer(){
 player=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.95,5,8),mat(0x25283b));body.position.y=1.1;body.castShadow=true;player.add(body);
 const coat=new THREE.Mesh(new THREE.ConeGeometry(.68,1.45,5),mat(0x101521));coat.position.set(0,.82,.16);coat.rotation.x=Math.PI;coat.castShadow=true;player.add(coat);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),mat(0xc9a98c));head.position.y=2;player.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.38,10,8),mat(0x141522));hair.scale.set(1, .7,1);hair.position.set(0,2.2,-.04);player.add(hair);
 const blade=new THREE.Mesh(new THREE.BoxGeometry(.09,1.45,.16),new THREE.MeshStandardMaterial({color:0x9bd9e7,metalness:.8,roughness:.2,emissive:0x17475b,emissiveIntensity:.8}));blade.position.set(.62,1.1,.1);blade.rotation.z=-.2;player.add(blade);
 player.position.set(0,0,5);world.add(player);
}
function makeNPC(){const npc=new THREE.Group();npc.position.set(2,0,-5);const robe=new THREE.Mesh(new THREE.ConeGeometry(.65,1.8,6),mat(0x5b455e));robe.position.y=.9;npc.add(robe);const head=new THREE.Mesh(new THREE.SphereGeometry(.3,12,10),mat(0xe0c5ad));head.position.y=1.95;npc.add(head);const halo=new THREE.Mesh(new THREE.TorusGeometry(.6,.035,6,24),new THREE.MeshBasicMaterial({color:0x81d7e8}));halo.position.y=2.5;halo.rotation.x=Math.PI/2;npc.add(halo);world.add(npc);npc.userData.isNpc=true}
function makeEnemies(){for(let i=0;i<5;i++){const e=new THREE.Group();let core=new THREE.Mesh(new THREE.IcosahedronGeometry(.7,1),new THREE.MeshStandardMaterial({color:0x211b31,emissive:0x5b1639,emissiveIntensity:.8,roughness:.35}));core.position.y=1;e.add(core);for(let j=0;j<3;j++){let spike=new THREE.Mesh(new THREE.ConeGeometry(.18,.8,5),mat(0x8c3c63));spike.position.set(Math.cos(j*2.1)*.55,1+Math.sin(j*2.1)*.35,Math.sin(j*2.1)*.55);e.add(spike)}e.position.set((Math.random()-.5)*25,0,-10-Math.random()*28);e.userData={hp:40,alive:true,attackCooldown:0};enemyList.push(e);world.add(e)}}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight)}
function animate(){requestAnimationFrame(animate);if(!scene)return;let dt=Math.min(clock.getDelta(),.04);if(running&&!paused){update(dt)}renderer.render(scene,camera)}
function update(dt){
 let x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joystick.x;
 let z=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+joystick.y;
 const len=Math.hypot(x,z);if(len>.08){x/=Math.max(1,len);z/=Math.max(1,len);player.position.x+=x*7*dt;player.position.z+=z*7*dt;player.rotation.y=Math.atan2(x,z);player.position.x=THREE.MathUtils.clamp(player.position.x,-70,70);player.position.z=THREE.MathUtils.clamp(player.position.z,-75,18)}
 camera.position.lerp(new THREE.Vector3(player.position.x,player.position.y+7,player.position.z+11),.07);camera.lookAt(player.position.x,1,player.position.z-2);
 enemyList.forEach(e=>{if(!e.userData.alive)return;e.rotation.y+=dt*.5;let d=e.position.distanceTo(player.position);if(d<8){let dir=player.position.clone().sub(e.position).normalize();e.position.addScaledVector(dir,dt*1.1)}if(d<1.6&&e.userData.attackCooldown<=0){hp=Math.max(0,hp-7);e.userData.attackCooldown=1.5;updateHud();if(hp<=0)toast('Your memory fractures. Find the light.')}})
 if(mp<100)mp=Math.min(100,mp+dt*2);updateHud();
}
function updateHud(){$('hpbar').style.width=hp+'%';$('mpbar').style.width=mp+'%';$('hptext').textContent=`${Math.round(hp)} / 100`;$('mptext').textContent=`${Math.round(mp)} / 100`;$('level').textContent=String(level).padStart(2,'0');$('xp').textContent=`${xp} / ${level*100} XP`}
function toast(s){$('toast').textContent=s;$('toast').classList.remove('hidden');clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').classList.add('hidden'),2400)}
function startGame(continuing=false){ui.intro.classList.add('hidden');ui.controls.classList.remove('hidden');ui.pauseBtn.classList.remove('hidden');ui.footer.classList.remove('hidden');running=true;paused=false;
 if(continuing){let s;try{s=JSON.parse(localStorage.getItem(saveKey))}catch{}if(s&&s.pos){player.position.set(s.pos[0],0,s.pos[2]);hp=s.hp??100;mp=s.mp??100;xp=s.xp??0;level=s.level??1;questStep=s.questStep??0;updateHud()}}
 $('chapterCard').classList.remove('hidden');setTimeout(()=>$('chapterCard').classList.add('hidden'),3300);if(!continuing)beginDialogue(story)}
function beginDialogue(lines){activeDialogue=lines;dialogueIndex=0;showDialogueLine();ui.dialogue.classList.remove('hidden');paused=true}
function showDialogueLine(){let d=activeDialogue[dialogueIndex];if(!d){ui.dialogue.classList.add('hidden');paused=false;return}$('speaker').textContent=d.speaker;$('persianLine').textContent=d.fa;$('englishLine').textContent=d.en}
function nextDialogue(){dialogueIndex++;if(dialogueIndex>=activeDialogue.length){ui.dialogue.classList.add('hidden');paused=false;return}showDialogueLine()}
function save(){localStorage.setItem(saveKey,JSON.stringify({pos:[player.position.x,0,player.position.z],hp,mp,xp,level,questStep}));toast('JOURNEY SAVED')}
function attack(){if(!running||paused)return;let target=null,dist=3;enemyList.forEach(e=>{if(!e.userData.alive)return;let d=e.position.distanceTo(player.position);if(d<dist){dist=d;target=e}});if(target){target.userData.hp-=22;target.scale.setScalar(.85);setTimeout(()=>target.scale.setScalar(1),100);if(target.userData.hp<=0){target.userData.alive=false;target.visible=false;xp+=35;if(xp>=level*100){xp-=level*100;level++;toast('LEVEL UP · A NEW MEMORY AWAKENS')}else toast('+35 MEMORY SHARDS');updateHud()}}else toast('Your blade cuts only the mist.')}
function skill(){if(mp<35){toast('NOT ENOUGH ASTRAL ENERGY');return}mp-=35;let hit=0;enemyList.forEach(e=>{if(e.userData.alive&&e.position.distanceTo(player.position)<7){e.userData.hp-=35;hit++;if(e.userData.hp<=0){e.userData.alive=false;e.visible=false;xp+=35}}});for(let i=0;i<22;i++){let m=new THREE.Mesh(new THREE.SphereGeometry(.09,6,6),new THREE.MeshBasicMaterial({color:0x78d9ee}));m.position.copy(player.position).add(new THREE.Vector3((Math.random()-.5)*6,Math.random()*2,(Math.random()-.5)*6));scene.add(m);setTimeout(()=>scene.remove(m),600)}toast(hit?`ASTRAL NOVA · ${hit} SHADOWS STRUCK`:'ASTRAL NOVA');updateHud()}
function dash(){if(!running||paused)return;let dir=new THREE.Vector3(Math.sin(player.rotation.y),0,Math.cos(player.rotation.y));player.position.addScaledVector(dir,3.8)}
function interact(){if(!running||paused)return;let d=player.position.distanceTo(new THREE.Vector3(2,0,-5));if(d<4){if(questStep===0){questStep=1;beginDialogue(laterStory);$('questTitle').textContent='THE BROKEN SPIRE';$('questDesc').textContent='Travel to the ancient tower beyond the ruins.';save()}else toast('Lyra watches the stars in silence.')}else if(player.position.distanceTo(new THREE.Vector3(0,0,-34))<7){questStep=2;beginDialogue([{speaker:'THE WARDEN',fa:'پس بالاخره برگشتی. این بار، دروازه از درون باز می‌شود.',en:'At last, you have returned. This time, the gate opens from within.'}]);$('questTitle').textContent='A NAME IN THE STONE';$('questDesc').textContent='The first truth has found you. More memories lie ahead.';save()}else toast('Nothing answers your call.')}
function pause(){if(!running)return;paused=true;ui.pause.classList.remove('hidden')}
function resume(){paused=false;ui.pause.classList.add('hidden')}
function bindControls(){
 window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyJ')attack();if(e.code==='KeyK')skill();if(e.code==='Space')dash();if(e.code==='KeyE')interact();if(e.code==='Escape')pause()});
 window.addEventListener('keyup',e=>keys[e.code]=false);
 $('newGame').onclick=()=>startGame(false);$('continueGame').onclick=()=>startGame(true);
 $('nextDialogue').onclick=nextDialogue;$('skipDialogue').onclick=()=>{ui.dialogue.classList.add('hidden');paused=false};$('pauseBtn').onclick=pause;$('resume').onclick=resume;$('saveExit').onclick=()=>{save();resume();running=false;ui.intro.classList.remove('hidden');ui.controls.classList.add('hidden');ui.pauseBtn.classList.add('hidden');ui.footer.classList.add('hidden')};
 $('attack').onclick=attack;$('skill').onclick=skill;$('dash').onclick=dash;$('interact').onclick=interact;
 const joy=$('joystick'),stick=$('stick');let active=false;
 const move=e=>{let r=joy.getBoundingClientRect(),p=e.touches?e.touches[0]:e;let dx=p.clientX-(r.left+r.width/2),dy=p.clientY-(r.top+r.height/2),d=Math.hypot(dx,dy),max=35;if(d>max){dx=dx/d*max;dy=dy/d*max}stick.style.transform=`translate(${dx}px,${dy}px)`;joystick.x=dx/max;joystick.y=dy/max};
 joy.addEventListener('pointerdown',e=>{active=true;joy.setPointerCapture(e.pointerId);move(e)});joy.addEventListener('pointermove',e=>{if(active)move(e)});joy.addEventListener('pointerup',()=>{active=false;joystick.x=joystick.y=0;stick.style.transform='translate(0,0)'});joy.addEventListener('pointercancel',()=>{active=false;joystick.x=joystick.y=0;stick.style.transform='translate(0,0)'});
}
init3D();bindControls();
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
