// Distances use street units. Every approach points toward positive s.
export const LINE=-116, ZEBRA=91, dirs=['abajo','izquierda','arriba','derecha'];
export const levels=[
  {name:'Palermo',goal:12,light:'day',pace:1.69,patience:16,speed:155,feature:'Tocá una luz para dar paso. Tocala otra vez para frenar la fila.'},
  {name:'San Telmo',goal:18,light:'dusk',pace:1.42,patience:14,speed:165,feature:'Llegan las motos y las ambulancias. Las motos son rápidas y las ambulancias pueden esperar menos.'},
  {name:'Caballito',goal:22,light:'rain',pace:1.32,patience:13,speed:164,feature:'Llueve y los colectivos tardan más en cruzar. Cuando veas un peatón, mantené en rojo la luz marcada.'},
  {name:'Corrientes',goal:28,light:'night',pace:1.14,patience:11.7,speed:179,feature:'Se hizo de noche y el tránsito se acelera. Podés abrir las dos manos de la misma calle a la vez.'},
  {name:'Retiro',goal:34,light:'storm',pace:1.01,patience:10.8,speed:184,feature:'Hora pico bajo la lluvia. Aprovechá los huecos entre los colectivos y dale prioridad a las ambulancias.'},
  {name:'9 de Julio',goal:Infinity,light:'cycle',pace:.97,patience:10.2,speed:185,feature:'No hay meta. Cambian el clima y la luz, y el tránsito se intensifica. Aguantá todo lo que puedas sin choques ni embotellamientos.'}
];
export const weather={day:'Día',rain:'Lluvia',dusk:'Atardecer',night:'Noche',storm:'Tormenta',cycle:'Supervivencia'};
export const lengths=[67,61,67,65,61,61,65,67,124,124,79,41,41,79,65,67];
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
export const timeStr=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t)%60).padStart(2,'0');
export function pos(dir,s,side=32){
  switch(dir){case 0:return [side,-s];case 1:return [s,side];case 2:return [-side,s];default:return [-s,-side]}
}
const speedFor=(type,base)=>base*(type===8||type===9?.83:type===10?1.23:type===11||type===12?1.31:type===13?.94:1);
export function vehicle(dir,type,front,speed){
 const len=lengths[type],width=(type===11||type===12?18:type===8||type===9?38:type===10||type===13?34:30);
 return {dir,type,len,width,front,speed,v:front===LINE?0:speed,committed:front>LINE,scored:false,braking:false};
}
export const center=c=>pos(c.dir,c.front-c.len/2);
export function overlap(a,b){
 if(a.dir%2===b.dir%2)return false;
 const [x,y]=center(a),[u,v]=center(b),[h,k]=(a.dir%2)?[a,b]:[b,a];
 return Math.abs(x-u)<(h.len+k.width)*.5-3&&Math.abs(y-v)<(k.len+h.width)*.5-3;
}
const lane=dir=>({dir,cars:[],go:false,greenTime:0,amber:0,lastPass:0,served:false,waiting:0,pressure:0,urgent:false,alarm:false,block:false,head:null});
const palette=[0,1,3,2,0,4,5,14,15,6,7,0,1,3];
export class Traffic {
 constructor(index,seed){
   this.index=index;this.endless=index===5;this.level=levels[index];
   this.random=rng(seed??(this.endless?Math.floor(Math.random()*2**32):9323+2291*index));
   this.lanes=[0,1,2,3].map(lane);
   this.state='running';this.elapsed=0;this.passed=0;this.rescues=0;this.bestCombo=0;this.chain=0;this.lastPoint=-10;
   this.contact=null;this.reason='';this.events=[];this.nextPed=index>=2?(this.endless?5.5:8):Infinity;
   this.ped=null;this.scheduled=0;this.lastDir=-1;this.lastAmb=-30;this.ruledOut=-1;
   this.climate();
   const first=this.index===0?[[1,0,0],[3,2,.95],[1,3,1.65],[0,1,4.1],[2,5,4.8]]:[[1,0,0],[3,2,.62],[2,this.index>1?8:11,1.45],[0,1,2.28]];
   for(const [dir,type,t] of first)this.insert(dir,type,t);
   this.nextArrival=first.at(-1)[2]+this.level.pace;
   this.fill();this.queues(0);
 }
 get difficulty(){return this.endless?clamp(this.elapsed/115,0,1):0}
 climate(){
   const p=this.endless?['day','dusk','rain','night','storm'][Math.floor(this.elapsed/23)%5]:this.level.light;
   this.light=p;this.rain=p==='rain'||p==='storm';this.night=p==='night'||p==='storm';
 }
 insert(dir,type,eta){
   const l=this.lanes[dir],v=speedFor(type,this.level.speed+19*this.difficulty),last=l.cars.at(-1);
   const front=Math.min(LINE-Math.max(0,eta-this.elapsed)*v,last?last.front-last.len-14:Infinity);
   l.cars.push(vehicle(dir,type,front,v));this.lastDir=dir;this.scheduled++;
   if(type===10)this.lastAmb=eta;
 }
 fill(){
   while(this.nextArrival<this.elapsed+8&&this.scheduled<this.level.goal){
     const r=this.random;let d=Math.floor(r()*4);
     if(d===this.lastDir&&r()<.73)d=(d+1+Math.floor(r()*3))%4;
     const waiting=l=>l.cars.filter(c=>!c.committed).length;
     if(waiting(this.lanes[d])>=4)d=this.lanes.reduce((x,y)=>waiting(x)<waiting(y)?x:y).dir;
     if(waiting(this.lanes[d])>=9){this.nextArrival=this.elapsed+8;return}
     let type=palette[Math.floor(r()*palette.length)];
     const roll=r();
     if(this.index>0&&this.nextArrival-this.lastAmb>=10&&this.scheduled>=6&&(this.lastAmb<0||roll<.11)){
       type=10;
       const near=this.lanes.filter(l=>waiting(l)<7&&l.cars.every(c=>c.committed||c.type!==8&&c.type!==9));
       if(near.length&&!near.includes(this.lanes[d]))d=near[Math.floor(r()*near.length)].dir;
     }else if(this.index>=2&&roll<.28)type=r()<.5?8:9;
     else if(this.index&&roll<.45)type=r()<.5?11:12;
     else if(this.index>=2&&roll>.91)type=13;
     this.insert(d,type,this.nextArrival);
     this.nextArrival+=Math.max(.42,this.level.pace-.49*this.difficulty)*(.73+r()*.54);
   }
 }
 toggle(d){
   const l=this.lanes[d];
   if(!l||this.state!=='running')return;
   if(l.go)this.close(l);else{l.go=true;l.amber=0;l.served=false;l.greenTime=0;l.lastPass=0}
 }
 close(l){l.go=false;l.amber=.25}
 stop(why,dir,point){
   if(this.state!=='running')return;
   this.state='lost';this.reason=why;this.problem=dir;this.contact=point;
 }
 move(l,dt){
   l.amber=Math.max(0,l.amber-dt);if(l.go)l.greenTime+=dt;
   let rear=Infinity;
   for(const c of l.cars){
     const maxFront=Math.min(rear,(!c.committed&&!l.go)?LINE:Infinity);
     const room=Math.max(0,maxFront-c.front);
     const speed=c.speed*(this.rain?.91:1),target=Math.min(speed,Math.sqrt(room*640));
     c.v=target<c.v?target:Math.min(target,c.v+dt*(this.rain?231:314));
     c.braking=c.v<speed*.93;c.front+=Math.min(room,c.v*dt);
     if(!c.committed&&c.front>LINE+.0001){
       c.committed=true;l.served=true;l.lastPass=l.greenTime;
       if(this.ped?.dir===l.dir&&this.ped.stage==='cross'&&this.ped.x>0){
         this.stop('ped',l.dir,pos(l.dir,-ZEBRA));return;
       }
     }
     const tail=c.front-c.len;
     rear=tail-11;
     if(!c.scored&&tail>105){
       c.scored=true;this.passed++;
       if(c.type===10)this.rescues++;
       this.chain=this.elapsed-this.lastPoint<1.65?this.chain+1:1;
       this.bestCombo=Math.max(this.bestCombo,this.chain);this.lastPoint=this.elapsed;
       this.events.push({kind:'point',d:l.dir,chain:this.chain,type:c.type});
     }
   }
   while(l.cars.length&&l.cars[0].front-l.cars[0].len>1050)l.cars.shift();
   if(l.go){
     const next=l.cars.find(c=>!c.committed);
     if((!next||next.front<LINE-99)&&l.greenTime-l.lastPass>(l.served?.42:1.9))this.close(l);
   }
 }
 queues(dt){
   for(const l of this.lanes){
     let first=null,waiting=0,amb=false;
     for(const c of l.cars)if(!c.committed&&c.front>=LINE-175){
       if(!first)first=c;
       if(c.type===10)amb=true;
       if(c.v<24||c.front>=LINE-45)waiting++;
     }
     if(first!==l.head){l.head=first;l.pressure=0;l.alarm=false}
     l.waiting=waiting;l.urgent=amb;l.block=this.ped?.dir===l.dir&&this.ped.x>0;
     if(first&&first.front>=LINE-6&&!l.go&&!l.block){
       const limit=(this.level.patience-2.6*this.difficulty)*(amb?.60:1);
       l.pressure+=dt*(1+.105*Math.max(0,waiting-1))/limit;
       if(!l.alarm&&l.pressure>=.66){this.events.push({kind:'horn',d:l.dir});l.alarm=true}
       if(l.pressure>=1)this.stop(amb?'ambulance':'jam',l.dir,pos(l.dir,LINE-first.len*.5));
     }
   }
 }
 pedestrian(dt){
   if(!this.ped&&this.elapsed>=this.nextPed&&this.level.goal-this.passed>=4){
     const options=this.lanes.filter(l=>!l.urgent&&l.pressure<.64&&l.dir!==this.ruledOut&&l.cars.some(c=>!c.committed));
     if(!options.length){this.nextPed+=1.1;return}
     const dir=options[Math.floor(this.random()*options.length)].dir;
     this.ped={dir,x:76,stage:'warning',left:this.endless?2.45:3.2,skin:1+Math.floor(this.random()*10)};
     this.ruledOut=dir;this.events.push({kind:'ped',d:dir});
   }
   const p=this.ped;if(!p)return;
   p.left-=dt;
   if(p.stage==='warning'&&p.left<=0){
     if(this.lanes[p.dir].cars.some(c=>c.committed&&c.front-c.len< -ZEBRA+13))return;
     p.stage='cross';
   }
   if(p.stage==='cross'){
     p.x=Math.max(0,p.x-dt*58);if(p.x===0)p.stage='island';
   }
   if(p.stage==='island'){
     const far=this.lanes[(p.dir+2)%4];
     if(far.cars.every(c=>c.front-c.len>ZEBRA+14||c.front+c.speed*1.11<ZEBRA-16))p.stage='exit';
   }
   if(p.stage==='exit'){
     p.x-=dt*75;
     if(p.x< -80){this.ped=null;this.nextPed=this.elapsed+(this.endless?5.5:7.5)+this.random()*3}
   }
 }
 step(dt){
   if(this.state!=='running')return;
   this.elapsed+=dt;this.climate();this.fill();this.pedestrian(dt);
   for(const l of this.lanes){this.move(l,dt);if(this.state==='lost')return}
   const inner=this.lanes.map(l=>l.cars.filter(c=>c.committed&&c.front>=-58&&c.front-c.len<=58));
   for(const i of [0,2])for(const a of inner[i])for(const j of [1,3])for(const b of inner[j]){
     if(overlap(a,b)){
       const [x,y]=center(a),[,v]=center(b);
       this.stop('crash',i,[x,clamp(v,y-a.len/2,y+a.len/2)]);return;
     }
   }
   this.queues(dt);
   if(this.state==='running'&&this.passed>=this.level.goal)this.state='won';
 }
}
