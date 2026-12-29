(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  const key="medick.winter.v1", names=["tea","seal","snow"];
  const stamp=["λ","XIII","❄"];
  let found=new Set(),hot=false;
  try { found=new Set(JSON.parse(saveStore.getItem(key)||"[]")); } catch {}
  const has=id=>found.has(id);
  function save(id){
    found.add(id);
    try{saveStore.setItem(key,JSON.stringify([...found]));}catch{}
    refresh();
  }
  function refresh(){
    const total=names.filter(has).length;
    $("collection").querySelector("span").textContent=total+" / 3";
    $("collection").ariaLabel=(EN?"Seal album. Collected ":"Альбом печатей. Собрано ")+total+(EN?" of three":" из трёх");
    $("collection").classList.toggle("complete",total===3);
    $("journal").querySelectorAll("li").forEach((li,i)=>{
      li.classList.toggle("collected",has(names[i]));
      if(has(names[i]))li.querySelector("p").textContent=[(EN?"Warm postcard":"Тёплая открытка"),has("cathedral")?(EN?"Imperial Librarian":"Библиотекарий Империума"):(EN?"A brother’s note":"Записка брата"),(EN?"Snow globe":"Снежный шар")][i];
      li.setAttribute("aria-label",(has(names[i])?(EN?"Found. ":"Найдено. "):(EN?"Not found. ":"Не найдено. "))+li.innerText);
    });
    $("rift").hidden=total!==3;
    $("reward").hidden=!has("card");
    $("enter").hidden=total!==3;
    if(total===3)$("rewardHint").textContent=has("card")?(EN?"The postcard from Xen is in your collection.":"Открытка из Зена в коллекции."):(EN?"A rift opened above the books. Touch it.":"Над книгами появился разлом. Коснись его.");
    if(has("card"))$("enter").textContent=(EN?"Return to Xen":"Вернуться в Зен");
  }
  function claim(id,element) {
    const fresh=!has(id);
    if(fresh)save(id);
    const count=names.filter(has).length;
    const mark=document.createElement("span");
    mark.className="imprint";
    mark.textContent=stamp[names.indexOf(id)];
    element.querySelector(".imprint")?.remove();
    element.append(mark);
    if(!fresh)return;
    const response=document.createElement("div");
    response.className="discovery";
    response.setAttribute("role","status");
    response.textContent=count===3?(EN?"3 / 3   ·   A rift opened above the books":"3 / 3   ·   Над книгами открылся разлом"):(EN?"Seal ":"Печать ")+count+(EN?" / 3   ·   Hints on the shelf":" / 3   ·   Подсказки на полке");
    ($("library").open?$("library"):document.body).append(response);
    setTimeout(()=>response.remove(),3200);
  }
  function openJournal() {
    $("journal").showModal();
  }
  $("collection").onclick=openJournal;
  $("closeJournal").onclick=()=>$("journal").close();
  for(const id of ["journal","puzzle"])$(id).addEventListener("click",e=>{
    const r=$(id).getBoundingClientRect();
    if(e.target===$(id) && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom))$(id).close();
  });
  const mug=document.querySelector(".mug"),gift=document.querySelector(".gift");
  let clicks=0;
  mug.addEventListener("click",()=>{
    hot=true;
    if(!has("tea")){
      const tip=document.createElement("small");
      tip.textContent=(EN?"Check the gift while your coffee is hot.":"Пока кофе горячий, загляни в подарок.");
      $("quip").append(tip);
    }
    if(++clicks%3===0){
      const symbol=document.createElement("i");
      symbol.className="teaSign";symbol.textContent="λ";mug.append(symbol);
      setTimeout(()=>symbol.remove(),2400);
    }
  });
  gift.addEventListener("click",()=>{
    if($("card").hidden)return;
    if(hot || has("tea"))claim("tea",$("card"));
    else if(!$("card").querySelector("small")){
      const tip=document.createElement("small");tip.textContent=(EN?"Steam reveals the ink.":"Чернила проявляются от пара.");
      $("card").append(tip);
    }
    if(has("tea"))$("card").querySelector("small")?.remove();
  });
  const globe=document.querySelector(".globe");
  globe.addEventListener("click",()=>{
    claim("snow",globe);
    const mark=globe.querySelector(".imprint");
    setTimeout(()=>mark.remove(),3900);
  });
  const cat=document.querySelector(".catNap");
  let strokes=0;
  cat.addEventListener("click",()=>{
    const label=cat.querySelector("span");
    label.textContent=[(EN?"Purr…":"Мр-р..."),(EN?"Five more minutes…":"Ещё пять минут…"),(EN?"Not AFK. Asleep.":"Не АФК. Сплю.")][strokes++%3];
    cat.classList.toggle("pawprint",strokes%3!==1);
    setTimeout(()=>cat.classList.remove("pawprint"),2100);
  });
  function side(right){
    $("shelfMode").classList.toggle("shift",right);
    $("shelfSide").setAttribute("aria-pressed",String(right));
    $("shelfSide").ariaLabel=right?(EN?"Back to the books":"Вернуться к книгам"):(EN?"Visit the cat and snow globe":"К коту и снежному шару");
    $("shelfGuide").textContent=right?(EN?"Pet the cat or shake the globe":"Погладь кота или встряхни шар"):(EN?"Pull a spine or click a book":"Потяни за корешок или нажми");
    for(const el of [$("spines"),$("collection"),$("rift")])el.inert=right;
    cat.inert=globe.inert=!right && narrow.matches;
  }
  const narrow=matchMedia("(max-aspect-ratio: 3/2)");
  narrow.onchange=()=>side(false);side(false);
  $("shelfSide").onclick=()=>side(!$("shelfMode").classList.contains("shift"));
  let swipe=null;
  $("shelf").addEventListener("pointerdown",e=>{
    if(narrow.matches && e.target===$("shelf"))swipe=e.clientX;
  });
  $("shelfMode").addEventListener("pointerup",e=>{
    if(swipe!==null && Math.abs(swipe-e.clientX)>50)side(e.clientX<swipe);
    swipe=null;
  });
  $("shelf").addEventListener("pointercancel",()=>swipe=null);

  function riddle(onSolved){
    const puzzle=$("puzzle"), result=$("puzzleResult");
    let code=[];
    function update(){
      result.textContent=Array.from({length:3},(_,i)=>["☾","♜","☀"][code[i]]||"·").join("　");
      $("sealIt").disabled=code.length!==3;
    }
    puzzle.querySelectorAll("[data-key]").forEach(btn=>btn.onclick=()=>{
      if(code.length===3)code=[];
      code.push(+btn.dataset.key);update();
    });
    $("cancelWax").onclick=()=>puzzle.close();
    $("sealIt").onclick=()=>{
      if(code.join("")!=="012"){
        result.textContent=(EN?"Wrong seal. Check the order of the symbols.":"Печать не совпала. Проверь порядок знаков.");
        code=[];$("sealIt").disabled=true;return;
      }
      save("cathedral");puzzle.close();onSolved();
    };
    if(has("cathedral")){
      onSolved();return;
    }
    update();
    puzzle.showModal();
  }
  window.keepsakes={claim,has,riddle};
  refresh();
  for(let i=0;i<28;i++){
    const dot=document.createElement("i");
    dot.style.cssText="left:"+Math.random()*95+"%;top:"+(20+Math.random()*77)+"%;animation-delay:-"+Math.random()*6+"s";
    $("goldDust").append(dot);
  }

  // Разлом растёт из светящейся точки. Отдельный холст рисует две
  // вращающиеся нити и пыльцу вокруг маски, не меняя пропорции иллюстрации.
  const portal=$("portal"), breach=$("breach"), canvas=$("spores"), ctx=canvas.getContext("2d");
  let active=false,closing=false,raf=0,last=0,t=0,r=0,dx=0,dy=0;
  const dots=Array.from({length:106},()=>[Math.random()*Math.PI*2,Math.random(),Math.random()*2+.4]);
  function size(){
    const density=Math.min(1.5,window.devicePixelRatio,1000/canvas.clientWidth);
    canvas.width=canvas.clientWidth*density;canvas.height=canvas.clientHeight*density;
  }
  function frame(now){
    raf=0;
    if(!active || document.hidden)return;
    const dt=Math.max(0,Math.min(.18,(now-last)*.001));last=now;t+=dt;
    r=reduce.matches?(closing?0:1):Math.max(0,Math.min(1,r+dt*(closing?-1.35:.81)));
    const a=r*r*(3-2*r);
    const w=canvas.width,h=canvas.height,cx=w/2,cy=h/2;
    ctx.clearRect(0,0,w,h);
    const xrad=.413*w*(.018+.982*a),yrad=.398*h*(.024+.976*a);
    $("vista").style.clipPath="ellipse("+(49.5*a)+"% "+(47.7*a)+"% at 50% 50%)";
    breach.style.transform="translate("+dx+"px,"+dy+"px)";
    ctx.globalCompositeOperation="lighter";
    for(let i=0;i<4;i++){
      const color=i%2?"#b78cff":"#59ffcc";
      ctx.strokeStyle=color;ctx.globalAlpha=.7;ctx.lineWidth=i===0?4:1.45;
      ctx.shadowColor=color;ctx.shadowBlur=i%2?16:10;
      ctx.beginPath();
      for(let j=0;j<=150;j++){
        const theta=j/150*2*Math.PI;
        const ripple=1+(.006+.006*i)*Math.sin(theta*(i+3)+t*(i%2?1.5:-1.98)+i);
        ctx.lineTo(cx+xrad*Math.cos(theta)*ripple,cy+yrad*Math.sin(theta)*ripple);
      }
      ctx.stroke();
    }
    ctx.shadowBlur=0;
    for(const [phase,d,s] of dots){
      const f=(d+t*.13)%1,angle=phase+.32*t;
      const rad=.99+f*.19;
      ctx.globalAlpha=Math.sin(f*Math.PI)*.87;
      ctx.fillStyle=d>.49?"#ceffbb":"#d5bfff";ctx.beginPath();
      ctx.arc(cx+xrad*Math.cos(angle)*rad,cy+yrad*Math.sin(angle)*rad,s,0,Math.PI*2);ctx.fill();
    }
    if(!closing && r===1)portal.classList.add("ready");
    if(closing && r===0){
      portal.close();window.score.leave();active=false;
      if(has("card"))openJournal();
      return;
    }
    if(!reduce.matches)raf=requestAnimationFrame(frame);
  }
  function openPortal(){
    if(active)return;
    $("journal").close();active=true;closing=false;r=0;t=0;dx=dy=0;
    window.score.enter(5);portal.showModal();size();last=performance.now();
    $("invite").textContent=has("card")?(EN?"Postcard already collected":"Открытка уже в альбоме"):(EN?"Tap the postcard":"Нажми на открытку");
    raf=requestAnimationFrame(frame);
  }
  function leaveGate(){
    if(!active||closing)return;
    closing=true;portal.classList.remove("ready");
    if(!raf)raf=requestAnimationFrame(frame);
  }
  $("getCard").onclick=()=>{if(r<.8)return;save("card");leaveGate();};
  $("rift").onclick=$("enter").onclick=openPortal;
  $("exitGate").onclick=leaveGate;
  portal.oncancel=e=>{e.preventDefault();leaveGate();};
  portal.onpointermove=e=>{
    if(reduce.matches || e.pointerType!=="mouse")return;
    dx=8*(e.clientX/innerWidth-.5);dy=8*(e.clientY/innerHeight-.5);
  };
  addEventListener("resize",()=>{if(active){size();if(!raf)raf=requestAnimationFrame(frame);}});
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){cancelAnimationFrame(raf);raf=0;}
    else if(active){last=performance.now();raf=requestAnimationFrame(frame);}
  });
})();

