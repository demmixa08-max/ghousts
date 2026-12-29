(()=>{
'use strict';
const $=id=>document.getElementById(id),pic=document.querySelector('.painting'),fox=$('fox'),moon=$('moon'),msg=$('foxLine');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),ctx=$('actor').getContext('2d'),sky=$('ride').getContext('2d');
const {sin,cos,min,max,PI}=Math;
const clamp=t=>min(1,max(t,0)),smooth=t=>clamp(t)**2*(3-2*clamp(t));
const ink='#894052';
const path=(c,d,fill,stroke,w)=>{const a=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(a)}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(a)}};
function oval(c,x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=color;c.fill()}
const panes=new Path2D('M805 0H854V215L710 226Q769 145 805 0Z M877 0H1017L1019 208L875 217Z M1041 0H1236L1237 175Q1209 176 1177 198L1041 205Z M1258 0H1369Q1384 94 1407 150L1408 190L1270 197L1258 182Z');
let fly=-20,tap=-10,phrase=0,timeout,visible=true;
const lines=EN?['Hey, that tickles!','Watch this last move…','Coffee after this round?','I saved you a spot.','My ears are on your team!']:['Ой, щекотно!','Смотри, сейчас затащу…','После катки по чашке кофе?','Я тебе место оставил.','Ушки за тебя болеют!'];
fox.title=fox.ariaLabel=EN?'Pet Medick':'Погладить лисёнка';
moon.title=moon.ariaLabel=EN?'Call Santa':'Позвать Санту';
fox.onclick=()=>{tap=performance.now()/1000;msg.textContent=performance.now()<(window.justWoke||0)?(EN?'Mmm… five more minutes?':'М-м… ещё пять минуточек?'):lines[phrase++%lines.length];msg.classList.add('say');clearTimeout(timeout);timeout=setTimeout(()=>msg.classList.remove('say'),2850);};
moon.onclick=()=>{fly=performance.now()/1000;$('report').textContent=EN?'Happy New Year!':'С новым годом';msg.classList.remove('say')};
function ride(t){
 const c=sky;c.setTransform(1,0,0,1,-650,0);c.clearRect(650,0,780,230);
 $('room').classList.toggle('flying',t>=0&&t<9);if(t<0||t>9)return;
 c.save();c.clip(panes);c.lineCap='round';c.lineJoin='round';
 const x=reduced.matches?1126:685+179*t, y=62+12*sin(t*1.6);
 const alpha=smooth(t*3)*smooth((8.8-t)/1.8);
 c.globalAlpha=alpha;
 if(!reduced.matches)for(let k=0;k<155;k++){
   let age=k/34,px=x-65-179*age,py=62+12*sin((t-age)*1.6)+min(age,2)*30+9*sin(2*k+t*3);
   c.globalAlpha=alpha*.26*(1-k/155);oval(c,px,py,4+k*.06,3+k*.065,'#fff6e2');
   if(k%3===0){c.globalAlpha=alpha*.82;oval(c,px,py+22*cos(k+t),1.6,1.6,'#ffe2a5')}
 }
 c.globalAlpha=alpha;c.save();c.translate(x,y);c.scale(.79,.79);
 const deep='#40253f',gold='#ffd379',snow='#fff3e0',scarlet='#de4452';
 path(c,'M-63 25H21Q34 25 36 16M-43 25l9 -12M11 25L5 12',null,gold,3);
 oval(c,-43,-7,15,17,'#915049');oval(c,-45,-23,6,5,'#c18652');
 oval(c,-16,-7,15,19,scarlet);oval(c,-13,-25,10,10,'#ffc69b');
 path(c,'M-24 -26Q-1 -26 0 -18Q-1 -7 -12 -6Q-23 -8 -24 -26',snow);
 path(c,'M-26 -30Q-27 -45 -40 -31Q-24 -55 -5 -31Z',scarlet);
 oval(c,-39,-32,4,4,snow);path(c,'M-25 -30L-4 -29',null,snow,4);
 path(c,'M-20 -9L-4 -5L8 -13',null,scarlet,8);oval(c,8,-13,4,5,deep);
 path(c,'M-68 -10Q-43 2 4 -2Q26 -7 33 -14Q24 17 6 17H-39Q-52 15 -68 -10Z','#a62f49',gold,2.4);
 path(c,'M8 -13Q49 12 78 -9T151 -17',null,gold,1.4);
 for(let i=0;i<2;i++){
  c.save();c.translate(66+i*69,-8-i*8+3*sin(10*t+i));let a=sin(10*t+i)*8;
  oval(c,0,0,22,10,deep);path(c,'M10 3L20 -17L29 -16L18 6Z',deep);oval(c,25,-17,10,6,deep);
  path(c,'M-15 0l-12 -9M20 -18l-9 -14m6 8l2 -10m-5 7l-8 -2M22 -20l4 -13',null,deep,3);
  for(let side of [-1,1])for(let f of [-1,1])path(c,'M'+side*13+' 4l'+(side*7+a*f)+' 7l'+(a*f+side*7)+' 6',null,deep,3.8);
  c.shadowBlur=6;c.shadowColor='#ff7258';oval(c,35,-17,3,3,'#ff7461');c.restore()
 }
 c.restore();
 const words=EN?['Happy','New Year!']:['С новым','годом'];
 c.textAlign='center';c.font='600 44px Caveat, cursive';c.fillStyle='#fffae8';c.shadowColor='#fff1cc';c.shadowBlur=8;
 words.forEach((word,i)=>{const xx=i?1132:946;let w=i?168:134;
 c.save();c.globalAlpha=alpha*(reduced.matches?1:smooth((x-xx+18)/110));c.beginPath();c.rect(xx-w/2-3,77, reduced.matches?200:max(0,x-xx+w/2-41),95);c.clip();c.fillText(word,xx,141+sin(t*2+i)*1.3,w);c.restore()});
 c.restore()
}

const abs=Math.abs;
// Coordinates relative to the 620 x 716 actor canvas. Only the inked
// silhouette is mobile. The root is fixed along the line through A and B.
const leftEar=['M63 317 Q38 297 40 266 Q30 236 37 200 Q34 185 42 162 Q51 138 67 141 Q77 142 114 157 Q173 165 212 193',63,317,212,193, -1];
const rightEar=['M355 156 Q380 119 451 74 Q508 32 523 40 Q536 44 549 93 Q578 154 565 219',355,156,565,219,1];
const outline=new Path2D('M190 616 Q190 578 225 580 Q228 573 236 569 Q237 550 259 553 Q275 552 278 563 L346 567 Q350 552 371 560 Q387 561 387 576 Q396 581 401 592 C433 603 432 672 389 665 Q385 680 362 672 Q350 670 343 653 L284 650 Q274 649 269 663 Q250 686 226 654 Q190 654 190 616Z');
function ear(part,a){
 
 const [d,ax,ay,bx,by,side]=part,shape=new Path2D(d+(side<0?" Q144 211 58 303Z":" L531 234 Q460 168 362 147Z")),c=ctx;
 c.save();c.translate(720,140);
 // Reconstruct only the narrow background strip hidden by the fur.
 c.save();c.clip(shape);
 c.drawImage(pic,720,140,620,716,0,20,620,716);
 c.save();c.clip(new Path2D(side<0?'M0 85H45L65 163L66 315H0Z':'M524 28H610V266H540L510 72Z'));
 c.drawImage(pic,720,140,620,716,-side*21,6,620,716);c.restore();
 c.restore();
 const edge=new Path2D(d);
 c.save();c.clip(new Path2D(side<0?'M0 310H72L198 200L214 181V100H0Z':'M359 142L395 165L552 215H610V0H359Z'));
 const repaint=c.createPattern(pic,'no-repeat');
 repaint.setTransform(new DOMMatrix().translate(-720,-122));
 c.strokeStyle=repaint;c.lineWidth=16;c.stroke(edge);
 c.clip(new Path2D(side<0?'M0 85H45L65 163L66 315H0Z':'M524 28H610V266H540L510 72Z'));
 repaint.setTransform(new DOMMatrix().translate(-720-side*19,-135));
 c.strokeStyle=repaint;c.stroke(edge);c.restore();
 if(side>0){
  // The horizontal window bar continues behind the moving tip.
  c.save();
  c.clip(new Path2D('M398 110 L450 62 L464 63 L428 110Z'));
  c.drawImage(pic,1070,202,62,52,397,59,62,52);c.restore()
 }
 if(window.earScene){c.save();c.beginPath();c.rect(side<0?5:329,0,side<0?210:255,side<0?325:220);c.clip();c.drawImage(window.earScene,-70,-140);c.restore()}
 const r=Math.atan2(by-ay,bx-ax);
 c.translate(ax,ay);c.rotate(r);c.transform(1,0,-a,1,0,0);c.rotate(-r);c.translate(-ax,-ay);
 c.save();c.clip(shape);c.drawImage(pic,720,140,620,716,0,0,620,716);c.restore();
 c.strokeStyle=side<0?'#903f51':'#8c4050';c.lineWidth=6;c.stroke(edge);if(side<0)path(c,'M47 289 Q52 301 64 315 L67 298Z','#fbdede');
 c.restore()
}
function backing(c){
 c.save();c.translate(720,140);
 c.fillStyle='#753351';c.fill(outline);c.strokeStyle='#753351';c.lineWidth=4;c.stroke(outline);c.restore()
}
function pad(){
 ctx.save();ctx.translate(720,140);ctx.clip(outline);
 ctx.drawImage(pic,720,140,620,716,0,0,620,716);ctx.strokeStyle="#693250";ctx.lineWidth=5;ctx.stroke(outline);ctx.restore()
}
let lastLoss=-1;
function drawPlayer(t){
 const c=ctx;c.setTransform(1,0,0,1,-720,-140);c.clearRect(720,140,620,716);c.lineCap=c.lineJoin='round';
 const nap=!!window.medickNap,still=reduced.matches,dt=t-tap,hit=!nap&&dt<2.8,clock=still||nap?0:t%32;
 const sad=!hit&&clock>24&&clock<28,happy=hit||clock>10&&clock<13.2;
 if(still&&!hit){window.paintExpression(c,1,{open:nap?0:1});return}
 const round=Math.floor(t/32);
 if(sad&&clock<24.5&&round!==lastLoss&&t-fly>9){
  lastLoss=round;
  msg.textContent=EN?'So close… Rematch?':'Чуть-чуть не хватило… Реванш?';
  msg.classList.add('say');clearTimeout(timeout);
  timeout=setTimeout(()=>msg.classList.remove('say'),2700)
 }
 const tw=still||nap?0:Math.pow(max(0,cos(t*1.42)),15)*sin(t*19);
 const pet=hit&&!still?sin(dt*14)*Math.exp(-dt*1.7):0;
 const down=sad?smooth((clock-24)*3)*smooth((28-clock)*3):0;
 ear(leftEar,-.072*tw-.094*pet-.084*down);
 ear(rightEar,.055*tw+.09*pet+.077*down);
 const grin=hit?smooth(dt*7)*smooth((2.8-dt)*4):smooth((clock-10)*5)*smooth((13.2-clock)*4);
 const blink=min(1,abs(t%3.81-1.6)*8);
 window.paintExpression(c,1,{t,open:nap?0:blink*(1-grin),smile:grin,sad:down,glance:still?0:sin(t*2.7)*1.6-1.5});
 if(sad){oval(c,1132,603+(t%1)*19,4.6,7,'#a6d9f9');oval(c,1131,600+(t%1)*19,1.9,2.5,'white')}
 if(hit){c.save();c.translate(1287,354-dt*42);c.globalAlpha=clamp(2.8-dt);path(c,'M0 16C-48 -14 -7 -29 0 -9C12 -35 49 -6 0 16','#ff7590','#ffe3e4',2);c.restore()}
 const active=still||nap?0:1-grin*.6-down*.88,roll=active*(.022*sin(t*4)+.022*sin(t*7)),lift=nap?2+1.6*sin(2*t):still?0:down*4+active*(2.5*sin(5*t)+1*cos(9*t));
 backing(c);c.save();c.translate(1029,757+lift);c.rotate(roll);c.translate(-1029,-757);
 pad();
 // The bar pulses with each input, then changes colour at the end of a round.
 const color=sad?'#ff4669':happy?'#99ffdb':'#fff1c0';
 c.save();c.shadowColor=color;c.shadowBlur=14;
 c.globalAlpha=nap?.16:.6+.35*sin(t*12);
 path(c,'M1006 711L1058 713',null,color,7);c.restore();
 for(const [x,y,k] of [[944,757,0],[1110,770,1]]){
  const push=active*(1+sin(t*(k?17:12)+k))*2.4;
  const px=x+(k?-1:1)*push*.63,py=y-push*.55;
  c.save();
  c.beginPath();c.ellipse(px,py,k?30:29,k?32:30,0,0,PI*2);c.clip();
  c.drawImage(pic,x-40,y-45,80,90,px-40,py-45,80,90);
  c.restore();
  c.beginPath();c.ellipse(px,py,k?31:30,k?34:32,0,0,PI*2);
  c.strokeStyle='#693250';c.lineWidth=6.4;c.stroke();
 }
 c.restore()
}
let last=-1,wasFlying=false;
function tick(ms){
 if(visible&&ms-last>32){
  let t=ms/1000;last=ms;drawPlayer(t);
  if(t-fly<=9||wasFlying){ride(t-fly);wasFlying=t-fly<=9}
 }
 requestAnimationFrame(tick)
}
new IntersectionObserver(([entry])=>visible=entry.isIntersecting).observe($('room'));
pic.decode().then(()=>requestAnimationFrame(tick));
})();


