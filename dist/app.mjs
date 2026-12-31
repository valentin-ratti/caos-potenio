import {levels,dirs,weather,Traffic,timeStr,clamp,pos} from './traffic.mjs';
import {load,Street} from './street.mjs';

const $=id=>document.getElementById(id),el=$('street'),panel=$('panel'),overlay=$('overlay');
const icon=(id,extra='')=>'<svg class="ico '+extra+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const button=(id,txt,ico,cls='primary')=>'<button class="'+cls+'" data-do="'+id+'">'+(ico?icon(ico):'')+txt+'</button>';
const closeBtn='<button class="round" data-do="close" aria-label="Cerrar">'+icon('close')+'</button>';
const homeBtn=button('home','Inicio','home','textlink');
const key='caos.porteno.v1';
let state='loading',world,game,clock=0,stamp=0,acc=0,hits=[],delay=0,record=false,soundCtx,oldSir=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let info={passed:0,best:0,cars:0,sound:true};
try{
 const saved=JSON.parse(localStorage.getItem(key));
 if(saved){
   info.passed=clamp(Number(saved.passed)||0,0,5);
   info.best=Math.max(0,Number(saved.best)||0);info.cars=Math.floor(Number(saved.cars)||0);info.sound=saved.sound!==false;
 }
}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(info))}catch{}}
function audio(){
 if(!info.sound)return;
 try{
   if(!soundCtx)soundCtx=new (window.AudioContext||window.webkitAudioContext)();
   if(soundCtx.state==='suspended')soundCtx.resume().catch(()=>{});
 }catch{}
}
function effect(type){
 if(!info.sound||!soundCtx||soundCtx.state!=='running')return;
 const a=soundCtx;
 function pulse(hz,end,dur,vol,shape='sine',gap=0){
   const t=a.currentTime+gap,o=a.createOscillator(),g=a.createGain();
   o.type=shape;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
   o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.01);
 }
 if(type==='tap')pulse(660,299,.09,.085);
 if(type==='go')pulse(315,614,.132,.103);
 if(type==='brake')pulse(386,167,.121,.10,'triangle');
 if(type==='horn'){pulse(372,367,.45,.11,'triangle');pulse(453,449,.43,.084,'triangle')}
 if(type==='siren'){pulse(632,944,.31,.045);pulse(944,632,.32,.045,'sine',.22)}
 if(type==='ped')pulse(1240,890,.35,.061);
 if(type==='won')pulse(341,1580,.42,.145);
 if(type==='crash'){
   pulse(174,27,.54,.32,'triangle');
   const n=Math.floor(a.sampleRate*.29),buf=a.createBuffer(1,n,a.sampleRate),data=buf.getChannelData(0);
   for(let i=0;i<n;i++)data[i]=.18*(1-i/n)**4*(Math.random()-.5);
   const src=a.createBufferSource();src.buffer=buf;src.connect(a.destination);src.start();
 }
}
function reflect(){
 $('sound').innerHTML=icon(info.sound?'audio':'silent');
 $('sound').setAttribute('aria-label',info.sound?'Desactivar sonido':'Activar sonido');
 $('best').textContent=timeStr(info.best);
}
const lens='<span class="housing"><i></i><i></i><i></i></span><span class="meter"><i></i></span><span class="alert"></span>';
const lights=dirs.map((name,i)=>{
 const e=document.createElement('button');e.className='lamp red';e.innerHTML=lens;e.dataset.lane=i;
 $('signals').append(e);return e;
});
function layout(){
 const z=world.unit;
 $('signals').style.setProperty('--signal',Math.max(14,Math.min(z*20.9,36))+'px');
 lights.forEach((l,i)=>{
   const [x,y]=pos(i,-146,135);
   l.style.marginLeft=x*z+'px';l.style.marginTop=y*z+'px';
 });
}
function main(menu){
 for(const id of ['title','record','help'])$(id).hidden=!menu;
 for(const id of ['hud','pauseBtn','signals'])$(id).hidden=menu;
 $('bar').classList.toggle('run',!menu);$('hint').hidden=true;
}
function clearPanel(){
 overlay.hidden=true;$('scene').inert=false;panel.innerHTML='';
 if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
}
function show(which,content){
 state=which;panel.dataset.kind=which;panel.innerHTML=content;overlay.hidden=false;$('scene').inert=true;
 $('hint').hidden=true;panel.scrollTop=0;
 panel.classList.remove('reveal');void panel.offsetHeight;panel.classList.add('reveal');
 (panel.querySelector('.primary,.active')||panel.querySelector('button'))?.focus({preventScroll:true});
}
function home(){
 clearPanel();main(true);game=null;state='menu';reflect();world.menu(reduced?0:clock);
}
function guide(){
 show('help',closeBtn+'<h2 id="panelTitle">Cómo jugar</h2><div class="sample" aria-hidden="true"><span class="lamp red">'+lens+'</span><span class="lamp green">'+lens+'</span></div>'+
 '<div class="helpRows"><p><b>Tocá una luz o una fila.</b> El verde da paso. Otro toque la frena. Si se vacía, vuelve sola a rojo.</p>'+
 '<p><b>Dejá libre el cruce.</b> Los que ya entraron siguen. Podés abrir las dos manos de la misma calle juntas.</p>'+
 '<p><b>Vigilá las barras.</b> Si una se llena, perdés. Las ambulancias tienen prioridad. Con un peatón, dejá en rojo la luz marcada.</p>'+
 '<p><b>En computadora</b> usá las flechas según el lado de donde vienen los vehículos, o W, A, S y D. P para pausar.</p></div>'+button('start','Jugar','play'));
}
function list(){
 if(game){game=null;main(true);world.menu(clock)}
 const rows=levels.map((l,i)=>{
   const done=i<info.passed,open=i<=info.passed||i===5;
   return '<button data-do="level'+i+'" class="'+(i===5?'bonus':done?'completed':i===info.passed?'active':'')+'" '+(open?'':'disabled')+'><span>'+(i===5?icon('infinite'):i+1)+'</span>'+l.name+'<small>'+(i===5?'Supervivencia':l.goal+' vehículos')+'</small>'+icon(done?'check':open?'play':'lock')+'</button>';
 }).join('');
 show('levels',closeBtn+'<h2 id="panelTitle">Niveles</h2><div class="levels">'+rows+'</div><p class="fine">'+(info.passed===5?'¡Completaste los cinco barrios!':'Completá cada barrio para abrir el siguiente.')+'</p>');
}
const score=(a,b,c,d)=>'<div class="stats"><div><b>'+a+'</b><small>'+b+'</small></div><div><b>'+c+'</b><small>'+d+'</small></div></div>';
const title=t=>'<h2 id="panelTitle">'+t+'</h2>';
const tag=t=>'<div class="eyebrow">'+t+'</div>';
const label=()=>tag((game.endless?'Supervivencia':'Nivel '+(game.index+1))+' · '+game.level.name);
function brief(i){
 if(i>info.passed&&i!==5)return;
 if(i===0){start(0);return}
 const l=levels[i],surv=i===5;
 show('brief',closeBtn+icon(surv?'infinite':'pin','wide')+tag(surv?'Supervivencia':'Nivel '+(i+1)+' · '+weather[l.light])+title(l.name)+
 '<div class="lightchip">'+(surv?'Hora pico · Infinito':l.goal+' vehículos')+'</div><p>'+l.feature+'</p>'+
 (surv&&info.best>0?score(timeStr(info.best),'Mejor tiempo',info.cars,'Vehículos'):'')+button('begin'+i,'Jugar','play'));
}
function start(i){
 if(i>info.passed&&i!==5)return;
 clearPanel();game=new Traffic(i);main(false);layout();record=false;
 state='ready';$('number').innerHTML=i===5?icon('infinite'):i+1;
 $('zone').textContent=game.level.name;$('track').hidden=game.endless;$('watch').hidden=!game.endless;
 $('pauseBtn').disabled=false;hits=[];oldSir=-10;acc=0;
 draw();stamp=performance.now();
}
function control(i){
 if(state!=='ready'&&state!=='run')return;
 audio();if(state==='ready'){state='run';stamp=performance.now()}
 game.toggle(i);effect(game.lanes[i].go?'go':'brake');hud();
}
function pause(){
 if(!['ready','run'].includes(state))return;
 const before=state;
 show('pause',label()+title('Pausa')+score(timeStr(game.elapsed),'Tiempo',game.passed,'Vehículos')+'<p>'+game.level.feature+'</p>'+button('resume','Continuar','play')+button('retry','Reiniciar','retry','secondary')+homeBtn);
 state=before==='ready'?'pauseReady':'pause';
}
function resume(){
 const ready=state==='pauseReady';clearPanel();state=ready?'ready':'run';stamp=performance.now();draw();
}
function finish(){
 const won=game.state==='won';state='end';delay=won?.35:.65;$('hint').hidden=true;
 $('pauseBtn').disabled=true;
 if(won){info.passed=Math.max(info.passed,game.index+1);save()}
 else{
   if(game.endless&&game.elapsed>info.best){record=true;info.best=game.elapsed;info.cars=game.passed;save()}
   $('flash').classList.remove('hit');void $('flash').offsetHeight;$('flash').classList.add('hit');
 }
 effect(won?'won':'crash');
}
function report(){
 const count=score(timeStr(game.elapsed),'Tiempo',game.passed,'Vehículos');
 if(game.state==='won'){
   const last=game.index===4,n=levels[game.index+1];
   show('won',icon('trophy','wide')+label()+title(last?'¡Ciudad en orden!':'¡Nivel superado!')+count+
   '<p>'+(last?'Completaste los cinco barrios. Probá cuánto aguantás en la 9 de Julio.':'Desbloqueaste <b>'+n.name+'</b>. '+n.feature)+'</p>'+
   button(last?'survive':'begin'+(game.index+1),last?'Supervivencia':'Siguiente nivel','play')+button('choose','Niveles','grid','secondary')+homeBtn);
 }else{
   const reasons={
     crash:['¡Choque!','Esperá a que salgan los vehículos del cruce antes de abrir la otra calle.'],
     ped:['¡Senda ocupada!','Dale paso al peatón. Dejá en rojo la luz marcada hasta que termine de cruzar tu carril.'],
     jam:['¡Embotellamiento!','Se llenó la barra de '+dirs[game.problem]+'. Dale paso a la fila antes de que se agote la espera.'],
     ambulance:['¡Demora crítica!','La ambulancia esperó demasiado. Priorizá el semáforo con la cruz azul.']
   }[game.reason];
   show('loss',label()+title(reasons[0])+'<p>'+reasons[1]+'</p>'+count+(game.endless?'<p class="score">'+(record?'¡Nuevo récord!':'Mejor tiempo · '+timeStr(info.best))+'</p>':'')+button('retry','Reintentar','retry')+button('choose','Niveles','grid','secondary')+homeBtn);
 }
}
function updateText(el,s){if(el.textContent!==s)el.textContent=s}
function hud(){
 const g=game;
 updateText($('count'),g.endless?g.passed+' veh.':g.passed+' / '+g.level.goal);
 if(g.endless)updateText($('watch'),timeStr(g.elapsed)+' · '+weather[g.light]);
 else $('track').firstElementChild.style.transform='scaleX('+g.passed/g.level.goal+')';
 let text='',tone='';
 const high=g.lanes.find(l=>l.pressure>=.66&&!l.go&&!l.block);
 const amb=g.lanes.find(l=>l.urgent&&!l.go&&!l.block);
 const walk=g.lanes.find(l=>l.block);
 const isReady=state==='ready';
 const vertical=g.lanes.some(l=>l.dir%2===0&&l.go),horiz=g.lanes.some(l=>l.dir%2===1&&l.go);
 if(isReady)text='Tocá la luz marcada para dar paso';
 else if(walk){text='Peatón · Dejá en rojo la luz marcada';tone='warn'}
 else if(high){text='¡Se está trabando la fila de '+dirs[high.dir]+'!';tone='bad'}
 else if(amb){text='Ambulancia · Dale prioridad';tone='urgent'}
 else if(vertical&&horiz){text='¡Atención! Se cruzan dos calles';tone='warn'}
 else if(g.index===0&&g.elapsed<3)text='Otro toque frena la fila';
 else if(g.index===0&&g.elapsed<7.9)text='Esperá a que se despeje el cruce';
 else if(g.index===0&&g.elapsed<12)text='Que no se llenen las barras de espera';
 else if(g.chain>2&&g.elapsed-g.lastPoint<1.3)text='¡'+g.chain+' vehículos seguidos!';
 $('hint').hidden=!text;updateText($('hint'),text);if($('hint').dataset.tone!==tone)$('hint').dataset.tone=tone;
 for(const l of g.lanes){
   const light=lights[l.dir];
   const cls='lamp '+(l.go?'green':l.amber?'amber':'red')+(isReady&&l.dir===1?' guide':l.block?' cross':l.urgent&&!l.go?' medical':l.pressure>=.66&&!l.go?' high':'');
   if(light.className!==cls||!light.hasAttribute('aria-label')){
     light.className=cls;light.setAttribute('aria-pressed',String(l.go));
     light.setAttribute('aria-label','Semáforo de '+dirs[l.dir]+(l.go?' en verde':' en rojo')+(l.block?', peatón':l.urgent?', ambulancia':''));
   }
   updateText(light.lastElementChild,l.block?'!':l.urgent&&!l.go?'+':l.pressure>=.66&&!l.go?'!':'');
   light.children[1].firstElementChild.style.transform='scaleX('+Math.min(1,l.pressure)+')';
 }
}
function draw(){world.play(game,game.elapsed,hits);if(state==='ready'||state==='run')hud()}
function frame(t){
 const elapsed=Math.max(0,(t-stamp)*.001),dt=Math.min(.16,elapsed);stamp=Math.max(stamp,t);clock+=dt;
 if(state==='menu'&&!reduced)world.menu(clock);
 else if(state==='run'){
   acc+=elapsed;
   const step=1/90;
   while(acc>=step&&game.state==='running'){game.step(step);acc-=step}
   const now=game.elapsed;
   for(const event of game.events){
     if(event.kind==='point')hits.push({...event,time:now});else effect(event.kind);
   }
   game.events.length=0;hits=hits.filter(f=>now-f.time<.8);
   if(now-oldSir>1.6&&game.lanes.some(l=>l.urgent&&!l.go)){oldSir=now;effect('siren')}
   draw();
   if(game.state!=='running')finish();
 }else if(state==='end'){delay-=dt;if(delay<=0)report()}
 requestAnimationFrame(frame);
}
$('app').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.lane!==undefined){control(+b.dataset.lane);b.blur();return}
 const action=b.dataset.do||b.id;
 if(action==='sound'){info.sound=!info.sound;reflect();save();audio();effect('tap');b.blur();return}
 audio();effect('tap');
 if(state==='loading')return;
 if(action==='start')brief(info.passed===5?0:info.passed);
 else if(action==='help')guide();
 else if(action==='choose')list();
 else if(action==='survive')brief(5);
 else if(action==='close'||action==='home')home();
 else if(action==='pauseBtn')pause();
 else if(action==='resume')resume();
 else if(action==='retry')start(game.index);
 else if(action.startsWith('level'))brief(+action.slice(5));
 else if(action.startsWith('begin'))start(+action.slice(5));
});
el.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!['ready','run'].includes(state))return;
 const x=(e.clientX-world.w/2)/world.unit,y=(e.clientY-world.h/2)/world.unit;
 if(Math.abs(x)<78&&Math.abs(y)>80)control(y>0?0:2);
 else if(Math.abs(y)<78&&Math.abs(x)>80)control(x<0?1:3);
});
addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 const keys={KeyA:1,KeyD:3,KeyW:2,KeyS:0,ArrowUp:2,ArrowDown:0,ArrowLeft:1,ArrowRight:3};
 if(e.code in keys&&['run','ready'].includes(state)){e.preventDefault();control(keys[e.code]);return}
 if(e.code==='Escape'||e.code==='KeyP'){
   if(state.startsWith('pause'))resume();else if(['levels','help','brief'].includes(state))home();else pause();
 }else if(e.code==='Tab'&&!overlay.hidden){
   const buttons=Array.from(panel.querySelectorAll('button:enabled'));
   if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus()}
   else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus()}
 }else if(e.code==='Space'&&!e.target.closest('button')){
   e.preventDefault();if(state==='menu')$('start').click();else if(state.startsWith('pause'))resume();else pause();
 }
});
addEventListener('resize',()=>{if(world){world.resize();layout();if(game)draw();else world.menu(clock)}});
addEventListener('blur',()=>{if(state==='run')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='run')pause()});
reflect();
async function init(){
 try{
   await Promise.all([load(),document.fonts.load('700 20px Poppins')]);
   world=new Street(el);layout();home();
   for(const id of ['choose','survive','start','help'])$(id).disabled=false;
   stamp=performance.now();requestAnimationFrame(frame);
 }catch(err){
   console.error(err);$('title').querySelector('p').textContent='No se cargó la calle. Volvé a intentar.';
   $('start').disabled=false;$('start').querySelector('span').textContent='Recargar';$('start').onclick=()=>location.reload();
 }
}
init()
