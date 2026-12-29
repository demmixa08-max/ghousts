// Both shots use the same portrait rig. The boundary follows the line
// under the fringe all the way around the cheeks, at illustration scale.
(()=>{
const portraits=[
 {edge:'M398 455 Q416 513 461 532 L454 519 Q482 543 518 542 Q509 525 512 509 Q519 471 519 429 Q556 465 600 487 Q604 503 590 535 Q600 535 608 529 L600 545 L615 541 L619 551 Q611 565 593 573 C536 601 507 619 466 620 Q433 623 406 612 L367 596 L364 591 Q378 594 389 578 Q374 570 373 562 Q356 515 398 455Z',x:490.5,y:549,r:-.153,w:65.5},
 {edge:'M961 511 Q979 566 1015 582 L1009 565 Q1036 590 1074 590 Q1065 573 1069 556 Q1078 511 1080 479 Q1118 525 1172 546 Q1170 567 1154 592 Q1165 594 1174 589 L1167 605 L1184 601 L1187 614 Q1179 630 1158 632 C1101 656 1055 673 1017 669 Q971 666 925 644 L922 631 Q938 634 946 624 Q930 616 929 606 Q914 567 961 511Z',x:1047,y:593,r:-.131,w:66}
];
function path(c,d,fill,stroke,width=3){
 const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
}
function ellipse(c,x,y,rx,ry,color,angle=0){c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fillStyle=color;c.fill()}
const ease=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
function layer(p,i){
 const paper=document.createElement('canvas');
 paper.width=328;paper.height=228;
 const c=paper.getContext('2d'),left=p.x-164,top=p.y-142;
 c.translate(-left,-top);
 const cut=new Path2D(p.edge);
 c.save();c.clip(cut);
 const skin=c.createRadialGradient(p.x,p.y+26,6,p.x,p.y+27,142);
 skin.addColorStop(0,i?'#ffe5e1':'#ffe6df');skin.addColorStop(.63,i?'#ffe2de':'#ffe1d8');skin.addColorStop(1,i?'#facdce':'#ffd1cb');
 c.fillStyle=skin;c.fill(cut);
 c.lineWidth=6;c.shadowBlur=12;c.shadowColor='#d1748252';c.strokeStyle='#d57a8515';c.stroke(cut);c.shadowBlur=0;
 c.translate(p.x,p.y);c.rotate(p.r);
 for(const side of [-1,1]){
  const x=side*94;
  const cheek=c.createRadialGradient(x,29,1,x,29,36);
  cheek.addColorStop(0,'#f57a8b77');cheek.addColorStop(.65,'#fe83933d');cheek.addColorStop(1,'#fa838800');
  ellipse(c,x,29,36,36,cheek);
  for(const k of [-1,1])ellipse(c,x+k*6.8,29,3.8,9.3,'#f3838ccc',.6)
 }
 ellipse(c,0,14,2.9,2.45,'#e6888b');
 c.restore();
 // Softly meet the painted outline without touching the original linework.
 const mask=document.createElement('canvas');mask.width=paper.width;mask.height=paper.height;
 const edge=mask.getContext('2d');edge.translate(-left,-top);
 edge.filter='blur(1.7px)';edge.fill(cut);edge.filter='none';
 edge.globalCompositeOperation='destination-out';edge.lineWidth=5.1;edge.stroke(cut);
 const alpha=edge.getImageData(0,0,paper.width,paper.height);
 const pix=c.getImageData(0,0,paper.width,paper.height);
 let seed=52;
 for(let j=0;j<pix.data.length;j+=4){
  seed=(seed*16807)%2147483647;
  const grain=6*(seed/2147483647-.5);
  const amt=alpha.data[j+3]/255;
  const x=(j/4)%paper.width-164,y=Math.floor(j/4/paper.width)-142;
  const chin=y-x*p.r;
  const threshold=i?51:45;
  const softness=ease((chin-threshold)/13);
  pix.data[j+3]*=ease(amt*1.35)*(1-softness);
  for(let k=0;k<3;k++)pix.data[j+k]+=grain
 }
 c.putImageData(pix,0,0);
 p.paint=paper;p.left=left;p.top=top
}
function eye(c,side,op,smile,sad,dx,dy){
 c.save();c.translate(side*65,0);
 const lid=ease((.66-op)*2.95);
 if(op>.28){
  c.save();c.globalAlpha=ease((op-.28)*3);c.translate(dx,dy+2*(1-op));c.scale(1,op);
  const iris=c.createLinearGradient(0,-23,0,24);
  iris.addColorStop(0,'#412143');iris.addColorStop(.46,'#612950');iris.addColorStop(.8,'#963a63');iris.addColorStop(1,'#cd6480');
  ellipse(c,0,0,22.4,22.8,iris);
  ellipse(c,0,-3.6,13.4,14.7,'#3e1a3e75');
  path(c,'M-13 13 Q0 23 14 12 Q3 25 -13 13','#ffc4b882');
  ellipse(c,-6.7,-8.6,6.6,6.2,'#fff8ed');
  ellipse(c,9.5,6.7,2.5,2.5,'#ffdfd3');
  c.scale(side,1);
  path(c,'M-21 -7 C-15 -28 14 -30 24 -13 Q22 -13 21 -12 Q24 -6 22 1 C17 -22 -10 -27 -21 -7','#4c223e');
  c.restore()
 }
 if(lid>0){
  c.globalAlpha=lid;
  path(c,'M-21 4 Q0 '+(sad?19:-17-6*smile)+' 21 4',null,'#72304d',5.7)
 }
 c.restore()
}
window.paintExpression=function(c,i,{t=0,open=1,smile=0,angry=0,sad=0,focus=0,glance=0,lift=0}){
 const p=portraits[i];if(!p.paint)layer(p,i);
 c.save();c.lineJoin=c.lineCap='round';
 c.drawImage(p.paint,p.left,p.top);
 c.clip(new Path2D(p.edge));c.translate(p.x,p.y);c.rotate(p.r);
 for(const s of [-1,1]){
  eye(c,s,open*(1-.18*angry),smile,sad,glance-s*1.6*lift,1.8*lift);
  c.save();c.translate(s*75,-35);c.scale(s,1);
  c.rotate(.42*sad-.54*angry-.17*focus);
  c.globalAlpha=.73-.38*smile;
  path(c,'M-13 1 Q-1 -9 15 -3 Q17 1 11 1 Q-2 -3 -12 4 Q-16 5 -13 1','#934653');
  c.restore()
 }
 c.translate(0,33);
 if(smile>.17){
  c.save();c.scale(1,smile);
  path(c,'M-14 -1 Q0 3 14 -1 Q2 24 -14 -1Z','#ec818e','#a24e5e',3.3);
  ellipse(c,1,7,5.6,2.2,'#ffb9ab');c.restore()
 }else if(sad||angry>.4){
  path(c,sad?'M-14 3 Q-7 -4 0 1 Q7 -4 14 3':'M-10 3 Q0 -6 10 3',null,'#9b4860',3.6)
 }else path(c,'M-13 -2 Q-9 7 0 0 Q9 7 13 -2',null,'#9e4759',3.6);
 c.restore()
}
})();
