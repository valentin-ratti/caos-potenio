import {pos,rng,lengths,LINE,clamp,center} from './traffic.mjs';
const PI=Math.PI, Q=PI/2;
const sheets=[];
function canvas(w,h){const a=document.createElement('canvas');a.width=Math.ceil(w);a.height=Math.ceil(h);return a}
export async function load(){
 await Promise.all(['fleet.png','props.webp','ba.png','people.webp'].map(async(n,i)=>{
   const a=new Image();a.src='art/'+n;await a.decode();
   const side=a.width/(i===3?16:4);
   const shade=canvas(a.width*.55,a.height*.55),c=shade.getContext('2d');
   c.filter='blur(2.3px)';c.drawImage(a,0,0,shade.width,shade.height);c.filter='none';
   c.globalCompositeOperation='source-in';c.fillStyle='#150e13';c.fillRect(0,0,shade.width,shade.height);
   sheets[i]={a,shade,side};
 }));
}
function rect(c,x,y,w,h,fill,r=0){
 c.fillStyle=fill;
 if(!r)c.fillRect(x,y,w,h);
 else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill()}
function glow(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
 rect(c,x-r,y-r,r*2,r*2,g);
}
function tile(c,source,col,row,x,y,size,w){
 c.drawImage(source,col*size+.8,row*size+.8,size-1.6,size-1.6,x-w/2,y-w/2,w,w);
}
function piece(c,sheet,id,x,y,w,angle=0,offset=.071){
 const {a,shade,side}=sheets[sheet],n=sheet===3?16:4,i=id%n,j=Math.floor(id/n);
 c.save();c.translate(x,y);c.rotate(angle);
 const dx=(Math.cos(angle)+Math.sin(angle))*offset*w,dy=(Math.cos(angle)-Math.sin(angle))*offset*w;
 const alpha=c.globalAlpha;
 c.globalAlpha=alpha*.30;
 tile(c,shade,i,j,dx,dy,shade.width/n,w*1.018);
 c.globalAlpha=alpha;
 tile(c,a,i,j,0,0,side,w);c.restore();
}
function background(c,w,h,index,menu){
 const R=rng(82191+index),m=Math.max(w,h),s=index===1?24:38;
 const asphalt=index===1?'#64626a':'#505866';
 rect(c,-w,-h,w*2,h*2,asphalt);
 // Noise and small aggregate texture in the road surface.
 for(let k=0;k<16500;k++){
   const a=(R()*2-1)*m,b=R()*143-71;
   rect(c,k%2?a:b,k%2?b:a,R()*1.6+.24,R()*1.6+.24,R()<.51?'#20213233':'#faf5e51a');
 }
 if(index===1)for(let j=-m;j<m;j+=14){
   for(let i=-2;i<3;i++){
     rect(c,i*26-13,j,24.7,13,'#34333e25',3);rect(c,j,i*26-13,13,24.7,'#34333e19',3);
   }
 }
 for(let side=0;side<4;side++){
   c.save();c.rotate(side*Q);
   rect(c,-68,94,10,m,'#262f3a6a');
   rect(c,58,94,10,m,'#282d3861');
   for(let x of [-57,55])rect(c,x,111,2,m,'#fff6dca8');
   for(let x of [-3.2,1])rect(c,x,113,2.25,m,'#f4bd51');
   for(let y=114;y<m;y+=119){
     for(const x of [-50,48])rect(c,x,y,1.1,41,'#f7efdb44');
     rect(c,58,y+20,6,17,'#272e35',1);
     for(let v=0;v<5;v++)rect(c,58,y+22+v*3,6,1,'#63666a');
   }
   for(let k=0;k<12;k++)rect(c,k*10.15-59.3,79,6.4,24.2,'#f3f0dc',.65);
   rect(c,3,110,54,4.25,'#faf6e3',.69);
   for(let y=175;y<m;y+=195){
     c.save();c.translate(32,y);
     c.beginPath();c.moveTo(0,-19);c.lineTo(11,-2);c.lineTo(4,-5);c.lineTo(4,15);c.lineTo(-4,15);c.lineTo(-4,-5);c.lineTo(-11,-2);c.closePath();
     c.fillStyle='#ebeaddb3';c.fill();c.restore();
   }
   for(let j=0;j<155;j++)rect(c,R()*120-60,77+R()*40,1+R()*2,R()*1.9,'#47495350');
   c.restore();
 }
 // Four rounded blocks, separate pavers, yellow curb paint and neighborhood details.
 for(let k=0;k<4;k++){
   c.save();c.rotate(k*Q);
   const a=(k%2?h:w)*.5+42,b=(k%2?w:h)*.5+42;
   rect(c,63,63,a,b,'#25293592',34);
   rect(c,65.5,65.5,a,b,'#b3a18a',30);
   rect(c,66.5,66.5,a,b,'#f0dcc0',29);
   c.save();c.beginPath();c.roundRect(71,71,a,b,26);c.clip();
   rect(c,70,70,a+2,b+2,['#dbd1bd','#d9b893','#d6c8ae','#d5b8a0','#cec3b2','#d0ceb3'][index]);
   for(let x=69;x<a;x+=s)for(let y=69;y<b;y+=s){
     rect(c,x,y,s,s,R()<.5?'#fffae622':'#5e503313');
     rect(c,x,y,s,1,'#83735e51');rect(c,x,y,1,s,'#83735e51');rect(c,x+1,y+1,s-1,1,'#fff6df75');
   }
   for(let j=0;j<a*b*.042;j++)rect(c,R()*a,R()*b,.5+R()*1.8,R()*1.3+.64,R()<.5?'#6f665119':'#ffffea4f');
   rect(c,169,170,a,b,'#b2a382',29);rect(c,172,172,a,b,(index+k)%3===0?'#a9b772':'#c3ae8d',25);
   for(let j=0;j<1700;j++)rect(c,173+R()*a,174+R()*b,1+R()*4,.6+R()*1.5,R()<.45?'#66482826':'#fffab42d');
   c.restore();
   c.lineWidth=4.4;c.strokeStyle='#ffbe38';c.beginPath();c.moveTo(68,194);c.lineTo(68,95);c.arcTo(68,68,95,68,28);c.lineTo(194,68);c.stroke();
   for(let n=195;n<a;n+=17)rect(c,n,66,1,5,'#846f5d87');
   for(let n=195;n<b;n+=17)rect(c,66,n,5,1,'#846f5d87');
   const pick=(k+index)%4;
   const obj=(id,x,y,d,r=0)=>piece(c,1,id,x,y,d,r,.087);
   const city=(id,x,y,d,r=0)=>piece(c,2,id,x,y,d,r,.092);
   const tree=(x,y,d,lavender=false)=>{
     glow(c,x+6,y+8,d*.69,'#15272352');piece(c,lavender?2:1,lavender?0:[0,1,12,13][(k+index)%4],x,y,d,0,.125);
   };
   for(let u=0;u<Math.max(a,b);u+=165){
     if(u>0&&u+264<a+55){city((k%2)+1,263+u,251,170,k*Q);obj(3,267+u,92,79)}
     if(u>0&&u+268<b+55){city(2-k%2,255,268+u,170);obj(8,93,278+u,103,Q)}
   }
   if(a>326&&b>326)for(let x=425;x<a+88;x+=168)for(let y=421;y<b+88;y+=168)city(1+(k%2),x,y,170);
   if((index===5||menu)&&k===2)city(3,232,235,145,PI);
   else if(pick===0){city(7,249,254,114);obj(3,190,273,76,Q)}
   else if(pick===1){city(5,233,228,116,PI);obj(3,224,308,100)}
   else if(pick===2){city(4,244,244,116);obj(11,210,221,67);obj(11,269,270,65)}
   else city(2,265,265,170);
   if(k%2){obj(2,235,88,81);obj(4,294,91,34);obj(3,88,212,71,Q)}
   else{obj(2,88,240,76,-Q);obj(4,88,292,37);obj(3,227,89,77)}
   for(let y=356;y<b+50;y+=178)tree(124,y,104,(k+y)%3===1);
   for(let x=368;x<a+70;x+=183)tree(x,123,111,(k+x)%3===2);
   if(menu){
     tree(150,165,111,k===1);obj(4,92,102,35);obj(14,89,171,19);
   }else{
     tree(180,205,72,index===0&&k%2===1);obj(14,89,88,19);
   }
   if(pick===0||k===1)tree(284,163,101,index===0||index===3);
   else tree(151,305,106,k===2);
   c.restore();
 }
}
function person(c,skin,x,y,frame,angle,size=33){
 const reverse=[1,3,4,6,8,10].includes(skin);
 piece(c,3,skin*16+(frame&15),x,y,size,angle+(reverse?PI:0),.17);
}
function auto(c,id,x,y,dir,t,night,brake=false){
 const l=lengths[id],bike=id===11||id===12,half=bike?4:10;
 c.save();c.translate(x,y);c.rotate(dir*Q);
 if(night){
   c.save();c.globalCompositeOperation='screen';
   const g=c.createLinearGradient(0,-l*.44,0,-l*.54-86);g.addColorStop(0,'#fff3b896');g.addColorStop(1,'#fff9cd00');
   for(const side of [-1,1]){
     const k=side*half;
     c.beginPath();c.moveTo(k-5,-l*.45);c.lineTo(k+5,-l*.45);c.lineTo(k+27,-l*.56-85);c.lineTo(k-27,-l*.56-85);c.closePath();c.fillStyle=g;c.fill();
   }
   c.restore();
 }
 c.save();c.shadowColor='#0c152bb0';c.shadowBlur=4;c.shadowOffsetX=2;c.shadowOffsetY=3;
 rect(c,-(bike?7:14),-l/2+1,bike?14:28,l-1,'#131b29',8);c.restore();
 piece(c,0,id,0,0,153.7,0,.032);
 if(night||brake)for(let side of [-1,1]){
   glow(c,side*half,l*.46,brake?14:9,brake?'#ff392ad0':'#ff483291');
   dot(c,side*half,l*.456,brake?2.4:1.8,'#ff5544');
   if(night)glow(c,side*half,-l*.47,10,'#ffffd3ed');
 }
 if(id===10){
   const q=Math.floor(t*7)%2?1:-1;
   for(const side of [-1,1]){
     const col=q===side?'#268cff':'#ff3534';
     glow(c,side*10,-22,31,col+'b5');rect(c,side*10-6,-25,12,7,col,2);dot(c,side*10,-22,2.7,'#f7ffff');
   }
 }
 c.restore();
}
export class Street{
 constructor(el){this.el=el;this.c=el.getContext('2d',{alpha:false});this.resize()}
 resize(){
   const d=Math.min(devicePixelRatio||1,2,Math.sqrt(2900000/(innerWidth*innerHeight)));
   this.w=innerWidth;this.h=innerHeight;
   this.el.width=Math.round(this.w*d);this.el.height=Math.round(this.h*d);this.cache=null;
   this.unit=Math.min(this.w/528,this.h/544);
 }
 view(index,menu){
   const c=this.c,z=menu?Math.min(this.w/433,this.h/534):this.unit;
   const w=this.w/z,h=this.h/z,r=menu?-.23:0;
   const ww=w*Math.cos(r)-h*Math.sin(r),hh=h*Math.cos(r)-w*Math.sin(r);
   const key=menu?-1:index;
   if(this.cache?.key!==key){
     const d=Math.min(this.el.width/w,2.2,Math.sqrt(3900000/(ww*hh)));
     const bg=canvas(ww*d,hh*d),b=bg.getContext('2d');
     b.setTransform(bg.width/ww,0,0,bg.height/hh,bg.width/2,bg.height/2);
     background(b,ww,hh,index,menu);
     this.cache={bg,key};
   }
   c.setTransform(this.el.width/w,0,0,this.el.height/h,this.el.width/2,this.el.height/2);c.rotate(r);
   c.drawImage(this.cache.bg,-ww/2,-hh/2,ww,hh);
   return {w,h,ww,hh,r};
 }
 pedestrians(t,w,h,menu=false){
   const c=this.c;
   for(let i=0;i<4;i++){
     c.save();c.rotate(Q*i);
     for(let side of [0,1]){
       const end=(i%2?(side?w:h):(side?h:w))*.5;
       const low=menu?88:192,n=Math.max(1,Math.floor((end-low)/103)),span=Math.max(100,end-low+48);
       for(let j=0;j<n;j++){
         const k=(j*3+i*5+side*2)%11+1;
         const q=(j*span/n+t*19+i*88+side*37)%span;
         const s=low+(k%2?q:span-q),v=132+5*Math.sin(j+q*.03);
         const x=side?v:s,y=side?s:v;
       // Sidewalk walkers pass underneath the canopy, clear of the controls.
       const dist=(a,b,r)=>Math.hypot(x-a,y-b)-r;
       let gap=menu?dist(150,165,57):dist(180,205,38);
       const pick=(i+(menu?0:this.cache.key))%4;
       gap=Math.min(gap,(pick===0||i===1)?dist(284,163,52):dist(151,305,54));
       for(let n=0;n<end+60;n+=178)gap=Math.min(gap,dist(124,356+n,54));
       for(let n=0;n<end+60;n+=183)gap=Math.min(gap,dist(368+n,123,57));
       if(gap<0)continue;
       c.globalAlpha=clamp(Math.min(gap/18,(s-low)/18),0,1);
       person(c,k,x,y,Math.floor(15*t+j*4),Q*(side?2:1)+(k%2?0:PI),menu?38:31);
       c.globalAlpha=1;
       }
     }
     c.restore();
   }
 }
 menu(t){
   const {w,h,ww,hh,r}=this.view(0,true),c=this.c;
   this.pedestrians(t,ww,hh,true);
   for(let d=0;d<4;d++){
     const series=[[8,1,0,3,6,4,2],[0,5,2,11,1,7,9],[1,3,10,4,5,0,8],[2,0,1,3,8,4,5]][d];
     for(let j=0;j<series.length;j++){
       const t0=t*(d%2?24:18);
       let s=((j*148+t0+1753+d*68)%1036+1036)%1036-518;
       if(Math.abs(s)<80&&d%2===0)continue;
       const [x,y]=pos(d,s,31);auto(c,series[j],x,y,d,t,false,false);
     }
   }
   c.rotate(-r);
   const g=c.createRadialGradient(0,0,0,0,0,Math.hypot(w,h)/2);
   g.addColorStop(0,'#0a18275c');g.addColorStop(.64,'#141b2412');g.addColorStop(1,'#22273742');rect(c,-w/2,-h/2,w,h,g);
 }
 play(g,t,fx=[]){
   const {w,h}=this.view(g.index,false),c=this.c;
   this.pedestrians(t,w,h);
   const tint={day:null,dusk:'#ef863338',night:'#08174d91',rain:'#30456354',storm:'#0b173d99'}[g.light];
   if(tint)rect(c,-w/2,-h/2,w,h,tint);
   if(g.night||g.light==='dusk'){
     c.save();c.globalCompositeOperation='screen';
     for(let i=0;i<4;i++){c.rotate(Q);glow(c,89,89,116,'#ffbd5488');dot(c,89,89,5,'#fff3ad');glow(c,255,125,84,'#ffae5144')}
     c.restore();
   }
   for(const l of g.lanes){
     c.save();c.rotate(l.dir*Q);
     const col=l.go?'#49ff9c':l.amber?'#ffbe22':'#ff574a';
     rect(c,4,109,52,6,col,2);glow(c,32,113,35,col+'37');
     c.lineCap='round';c.lineJoin='round';
     c.beginPath();c.moveTo(56,112);c.lineTo(84,112);c.lineTo(118,146);c.lineTo(135,146);
     c.lineWidth=5.2;c.strokeStyle='#283444';c.stroke();c.lineWidth=1.85;c.strokeStyle=col;c.stroke();
     if(l.block)rect(c,1,76,63,31,'#ffb31b94',4);
     c.restore();
   }
   for(const l of g.lanes)for(const car of l.cars){
     const [x,y]=center(car);
     if(Math.abs(x)<w*.5+93&&Math.abs(y)<h*.5+93)auto(c,car.type,x,y,car.dir,t,g.night||g.rain,car.braking);
   }
   if(g.ped){
     const p=g.ped,[x,y]=pos(p.dir,-91,p.x);
     dot(c,x,y,15,'#ffbb154d');c.strokeStyle='#ffd335';c.lineWidth=1.8;c.beginPath();c.arc(x,y,15,0,2*PI);c.stroke();
     person(c,p.skin,x,y,(p.stage==='warning'||p.stage==='island')?2:Math.floor(19*t),Q*(p.dir-1),32);
   }
   if(g.rain){
     c.strokeStyle='#eefbff55';c.lineWidth=.92;c.beginPath();
     for(let i=0;i<Math.min(450,w*h/2600);i++){
       const x=(137.63*i+w+(i*41.19-t*132)%w)%w-w*.5,y=(i*789.135+t*(392+i%9*15))%h-h*.5;
       c.moveTo(x,y);c.lineTo(x-4,y+12);
     }
     c.stroke();
   }
   for(const f of fx){
     const age=t-f.time;if(age>.69)continue;
     const [x,y]=pos(f.d,100,-21);
     c.save();c.globalAlpha=clamp((.69-age)*3.5,0,1);
     c.font='bold 21px Poppins, sans-serif';c.textAlign='center';c.lineWidth=5;c.lineJoin='round';c.strokeStyle='#0e2439';c.fillStyle='#fff9dd';
     c.strokeText('+1',x,y-24*age);c.fillText('+1',x,y-24*age);c.restore();
   }
   if(g.contact){
     const [x,y]=g.contact;
     c.save();c.translate(x,y);c.lineWidth=4;c.strokeStyle='#fb3b25';c.beginPath();c.arc(0,0,34,0,PI*2);c.stroke();
     for(let i=0;i<9;i++){c.rotate(PI*2/9);rect(c,-2,36,4,13,'#ffd439',2)}c.restore();
   }
   const v=c.createRadialGradient(0,0,Math.min(w,h)*.28,0,0,Math.hypot(w,h)*.53);
   v.addColorStop(0,'#0f182300');v.addColorStop(1,'#0f182339');rect(c,-w*.5,-h*.5,w,h,v);
 }
}
