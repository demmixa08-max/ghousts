(()=>{
 const atlas=new Image(),$=id=>document.getElementById(id);
 // Geometry in each painting's source coordinates. Stay behind curtains, mullions and ribbons.
 const views=[
  ['.painting',650,780,591,`
 M804 2L855 1L856 215L711 225Q766 145 804 2Z
 M877 0H1019L1021 208L876 216Z M1044 0H1236V186L1183 198L1045 205Z
 M1260 0H1369Q1387 93 1405 148L1406 189L1267 196L1260 184Z
 M703 243L856 235V303Q767 269 765 303L761 379L702 383Z
 M877 234L1020 227V276Q954 290 931 329Q902 310 877 307Z
 M1044 225L1165 218L1083 285L1044 277Z
 M1270 214L1406 207L1407 223L1394 230L1399 246L1369 289L1374 301L1336 347L1342 354L1291 357L1287 284Z
 M702 400L764 398Q767 457 798 492L776 541L747 551L748 526Q760 501 735 508Q709 517 706 538L700 534L700 508Q706 495 702 485Z
 M1312 378L1363 376L1357 391L1335 402L1343 426L1322 439Z
 `],
  ['#duelArt',0,810,494,`
 M169 9H235V151L104 154Q143 94 169 9Z M259 10H449V150H259Z M473 9H645V144Q625 103 586 127L544 151H473Z M669 9H787V149H669Z
 M55 224L95 174L235 173V226Q171 200 157 226Q138 267 143 320H56Z
 M259 173H449V218Q391 212 330 256Q292 240 259 234Z M473 171H513L473 199Z
 M670 171H787V322H717Q723 280 681 289Q689 235 670 194Z
 M55 344H150Q155 402 190 424L183 437Q111 432 58 492L58 412Q92 408 83 389L69 379Q111 372 89 346Q82 341 55 358Z M706 344H787V469L735 443Q728 400 733 400Q739 381 706 344Z
 `],
  ['#hearthArt',500,810,294,`
 M85 0H91V90H52Q70 46 85 0Z M115 0H292V89H115Z M318 0H501V89H318Z M522 0H680V89H522Z M704 0H720Q737 57 753 90H704Z
 M38 113H91V197Q60 209 58 286H47Q42 217 25 182L33 143L25 129Z M115 113H292V156Q252 161 209 193H115Z
 M318 113H500V129Q461 107 448 130L445 145L395 128L368 143L342 133L318 145Z M522 113H680V131L632 147Q627 97 551 145L522 139Z M704 113H768L785 132L774 146L742 129L704 136Z
 `]
 ].map(([selector,x,w,h,mask],i)=>{
  const wrap=document.createElement('div'),c=document.createElement('canvas');
  wrap.className='outside';wrap.setAttribute('aria-hidden','true');
  document.querySelector(selector).after(wrap);wrap.append(c);
  c.width=w;c.height=h;c.style.cssText='position:absolute;pointer-events:none;left:'+x/16.72+'%;top:0;width:'+w/16.72+'%;height:'+h/9.41+'%';
  return {c,wrap,clip:new Path2D(mask),i,x,w,h}
 });
 let current,ready=false;
 function paint({c,wrap,clip,i,x,w,h},mode){
  wrap.hidden=mode==='night';
  const g=c.getContext('2d');g.clearRect(0,0,w,h);
  if(wrap.hidden)return;
  g.save();if(i===0)g.translate(-x,0);g.clip(clip);if(i===0)g.translate(x,0);
  const a=atlas.naturalHeight/3,idx=['dawn','day','dusk'].indexOf(mode);
  const draw=(y,height)=>g.drawImage(atlas,0,idx*a+3,atlas.naturalWidth,a-6,0,y,w,height);
  draw(i===2?-6:0,i===2?365:i===1?505:490);

  
  if(i===1){
   g.lineWidth=7;g.strokeStyle='#4b2c47';g.stroke(new Path2D('M155 -8Q257 46 366 -4M540 -4Q659 57 779 1'));
   for(const [u,v] of [[203,26],[288,32],[361,7],[547,16],[651,43],[745,24]]){
    g.shadowColor='#ffad45';g.shadowBlur=27;g.fillStyle='#ffe397';g.beginPath();g.arc(u,v,14,0,7);g.fill()
   }
  }
  if(i===0){
   const y={dawn:119,day:57,dusk:125}[mode],cx=494;
   const glow=g.createRadialGradient(cx,y,23,cx,y,111);
   glow.addColorStop(0,'#fff6b8bf');glow.addColorStop(1,'#ffb27b00');
   g.fillStyle=glow;g.fillRect(cx-115,y-115,230,230);
   g.fillStyle=mode==='day'?'#fffeeb':'#fff3b1';g.beginPath();g.arc(cx,y,29,0,7);g.fill();
   $('moon').style.top=y/9.41+'%';
   const fade=g.createLinearGradient(0,388,0,486);
   fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,w,h)
  }
  g.restore()
 }
 function update(){
  const mode=$('room').dataset.sky;if(mode===current||!ready||!mode)return;
  for(const view of views)paint(view,mode);
  if(mode==='night')$('moon').style.removeProperty('top');
  current=mode;
  // Repaint the strip exposed when an ear moves, using this same daylight view.
  window.earScene=mode==='night'?null:views[0].c;
  $('moon').title=$('moon').ariaLabel=EN?'Call Santa':'Позвать Санту'
 }
 new MutationObserver(update).observe($('room'),{attributes:true,attributeFilter:['data-sky']});
 atlas.onload=()=>{ready=true;update()};atlas.src='assets/seasons.png'
})();


