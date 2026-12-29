(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const cfg = window.MEDICK;
  const room = $("room"), knob = $("handle"), hint = $("tugHint");
  const cords = room.querySelectorAll(".cord path"), meter = knob.querySelector("circle");
  const tree = room.querySelector(".tree"), snowSwitch = $("snowToggle");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (x,min=0,max=1) => Math.max(min, Math.min(max,x));
  const smooth = x => clamp(x)**2 * (3 - 2*clamp(x));
  const random = (low,high) => low + Math.random()*(high-low);

  // Все точки сцены заданы в системе координат исходной иллюстрации.
  // Отдельные небольшие холсты дают возможность не перерисовывать всю комнату.
  function layer(id, width, height, x, y) {
    const canvas = $(id);
    const ctx = canvas.getContext("2d");
    const resize = scale => {
      const d = clamp(devicePixelRatio * scale, .65, 1.75);
      canvas.width = Math.round(width*d);
      canvas.height = Math.round(height*d);
      ctx.setTransform(canvas.width/width,0,0,canvas.height/height,-x*canvas.width/width,-y*canvas.height/height);
    };
    return { ctx, resize, clear: () => ctx.clearRect(x,y,width,height) };
  }
  const weather = layer("snow",780,600,650,0);
  const bulbs = layer("lights",692,941,980,0);
  const vapor = layer("steamCloud",134,169,769,635);
  const windowMask = new Path2D(
    "M805 0H854V215L710 226Q769 145 805 0Z " +
    "M877 0H1017L1019 208L875 217Z " +
    "M1041 0H1236L1237 175Q1209 176 1177 198L1041 205Z " +
    "M1258 0H1369Q1384 94 1407 150L1408 190L1270 197L1258 182Z " +
    "M704 244L856 234V294L802 279Q757 264 752 339L703 379Z " +
    "M874 233L1020 225V272Q964 283 930 324L875 302Z " +
    "M1042 225L1146 218L1073 281L1042 273Z " +
    "M1281 213L1406 208V224L1387 234L1396 253L1364 291L1371 304L1334 348L1296 353Z " +
    "M704 397L760 394L784 475L775 552L724 587H704Z M670 397H677V471H662Z"
  );
  const flakes = [];
  for (const [count,r,speed,alpha] of [[108,1.4,17,.45],[61,2.6,34,.72],[29,4.6,56,.89]]) {
    for (let i=0;i<count;i++) flakes.push({
      x:random(650,1430),y:random(-8,598),r:random(.56,1.16)*r,
      speed:speed*random(.7,1.3), phase:random(0,6.28),alpha:random(.6,1)*alpha
    });
  }
  function glow(ctx,x,y,r,rgba,inner=0) {
    const g = ctx.createRadialGradient(x,y,inner,x,y,r);
    g.addColorStop(0,rgba);
    g.addColorStop(1,rgba.slice(0,7) + "00");
    ctx.fillStyle = g;
    ctx.fillRect(x-r,y-r,r*2,r*2);
  }

  let snowing = saveStore.bool('haven.snow',cfg.snow) && !motion.matches;
  let power = saveStore.bool('haven.tree',!!cfg.lightsOn), wave = power ? 1 : 0;
  let t = 0, snowTime = 0, tea = 0, warm = wave, repaint = true;
  function drawSnow(dt) {
    const ctx = weather.ctx;
    weather.clear();
    ctx.save();
    ctx.clip(windowMask);
    if (warm>0) {
      ctx.globalAlpha = warm;
      glow(ctx,1414,290,195,"#ffa0448f");
      glow(ctx,1340,43,156,"#ffbf523c");
      for (const [x,y,r] of [[1377,150,15],[1345,164,9],[1318,171,6],[1308,305,8],[1322,315,11],[1339,321,16]]) {
        glow(ctx,x,y,r,"#ffd99374");
      }
    }
    if (snowing) snowTime += dt;
    const wind = Math.sin(snowTime*.54)*.35 + Math.sin(snowTime*.24)*.36;
    for (const f of flakes) {
      if (snowing) {
        f.y += f.speed*dt;
        f.x += f.speed*(wind + .31*Math.cos(snowTime*1.2+f.phase)-.16)*dt;
        if (f.y>606) { f.y=-6; f.x=random(647,1430); }
        if (f.x<644) f.x=1430;
        if (f.x>1430) f.x=644;
      }
      ctx.globalAlpha=f.alpha*(.85+.15*Math.cos(snowTime+f.phase));
      ctx.fillStyle = f.x>1220 && warm>.45 ? "#ffefd1" : "#fff6ff";
      ctx.beginPath();
      ctx.ellipse(f.x,f.y,f.r*.88,f.r,.5,0,Math.PI*2);
      ctx.fill();
    }
    if (constellation>0) {
      const points=[[889,163],[924,97],[956,116],[984,49],[1000,54],[965,151],[995,176]];
      ctx.globalAlpha=constellation*.86;
      ctx.lineWidth=1.5;
      ctx.strokeStyle="#ffeeb9";ctx.lineCap="round";
      ctx.beginPath();
      for(const [a,b] of [[0,1],[1,2],[2,3],[3,4],[2,5],[5,6]]){
        ctx.moveTo(...points[a]);ctx.lineTo(...points[b]);
      }
      ctx.stroke();
      for (const [x,y] of points){
        glow(ctx,x,y,14,"#ffbf59cb",1);
        ctx.fillStyle="#fff8d5";ctx.beginPath();ctx.arc(x,y,3.4,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.restore();
  }
  function setSnow(value) {
    snowing=value;
    snowSwitch.setAttribute("aria-pressed",String(snowing));
    snowSwitch.title = snowing ? (EN?"Stop snow":"Остановить снег") : (EN?"Start snow":"Включить снег");
    repaint=true;
    wake();
  }

  // Координаты идут вдоль веток и дуг гирлянд. Вторая и четвёртая
  // дуги загораются справа налево, как на одной непрерывной нити.
  const rows = [
    [[1498,84,1.85]],
    [[1541,138],[1517,158],[1479,176],[1451,177],[1428,182]],
    [[1424,222],[1468,209],[1496,242],[1530,256],[1565,259],[1593,243],[1613,237]],
    [[1635,295],[1592,305],[1565,298],[1531,287],[1515,301],[1493,314],[1473,320],[1446,318],[1422,307],[1403,285],[1382,309]],
    [[1350,345],[1384,368],[1418,340],[1475,347],[1514,407],[1547,421],[1582,415],[1608,403],[1627,383],[1640,355]],
    [[1654,432],[1638,481],[1606,513],[1571,502],[1536,487],[1510,473],[1483,493],[1452,507],[1420,511],[1383,483],[1344,467]],
    [[1464,552],[1500,579],[1536,588],[1571,565],[1551,636],[1556,681]]
  ];
  const lamps = rows.flat().map(([x,y,size],i,all) => ({
    x,y, r:size || (.79 + .28 * (Math.sin(i*74)+1)), delay:.79*i/(all.length-1), phase:i*8.69
  }));
  const halo = document.createElement("canvas");
  halo.width=halo.height=176;
  const brush=halo.getContext("2d");
  glow(brush,88,88,88,"#ff7d2922");
  glow(brush,88,88,40,"#ff953097");
  glow(brush,88,88,17,"#ffb632fb");
  glow(brush,88,88,8,"#fff5b4ff",3.8);
  function drawLights() {
    const ctx = bulbs.ctx;
    bulbs.clear();
    if (!wave) return;
    ctx.save();
    for (const lamp of lamps) {
      const a = smooth((wave-lamp.delay)/.21);
      if (!a) continue;
      const shimmer = motion.matches ? 1 : .93+.065*Math.sin(t*1.76+lamp.phase);
      ctx.globalAlpha = a*shimmer;
      const r=88*lamp.r*shimmer;
      ctx.drawImage(halo,lamp.x-r,lamp.y-r,r*2,r*2);
      if (lamp===lamps[0]) {
        ctx.lineJoin="round";
        ctx.lineWidth=2.5;
        ctx.strokeStyle="#ffed9e";
        ctx.stroke(new Path2D("M1498 31L1516 67L1555 72L1526 101L1535 135L1498 116L1465 134L1472 99L1444 75L1482 68Z"));
        glow(ctx,1498,83,107,"#ffac3690");
      }
    }
    // Тёплая полоса на наушниках и свет на лаке столешницы.
    ctx.globalAlpha=warm*.65;
    glow(ctx,1326,554,150,"#ff962844");
    ctx.save();
    ctx.translate(1478,898);ctx.scale(1,.19);
    glow(ctx,0,0,290,"#ff8e324f");
    ctx.restore();
    ctx.restore();
  }
  function drawTea(dt) {
    const ctx=vapor.ctx;
    vapor.clear();
    tea=Math.max(0,tea-dt*.65);
    ctx.save();
    const time=motion.matches ? 1.15 : t;
    ctx.lineCap="round";
    for(let i=0;i<3;i++) {
      const phase=(time*.28+i/3)%1;
      ctx.lineWidth=4+phase*5;
      ctx.globalAlpha=(.22+tea*.28)*Math.sin(Math.PI*phase);
      const base=801-phase*76;
      const x=832+i*7+Math.sin(time*1.9+i*3)*6;
      const grad=ctx.createLinearGradient(0,base,0,base-71);
      grad.addColorStop(0,"#fff3dc00");
      grad.addColorStop(.5,"#ffefe2");
      grad.addColorStop(1,"#fffbf000");
      ctx.strokeStyle=grad;
      ctx.beginPath();
      ctx.moveTo(x,base);
      ctx.bezierCurveTo(x+21,base-30,x-27,base-40,x+4,base-71);
      ctx.stroke();
    }
    ctx.restore();
  }

  const rope={x:0,y:0,vx:0,vy:0, bend:0, vb:0};
  let drag=null, scale=1, base=0, threshold=0, last=0, raf=0;
  function flip() {
    power=!power;saveStore.setItem('haven.tree',power);window.score?.cue("bell");
    tree.setAttribute("aria-pressed",String(power));
    knob.setAttribute("aria-pressed",String(power));
    $("report").textContent = power ? (EN?"Tree lights on":"Гирлянда включена") : (EN?"Tree lights off":"Гирлянда выключена");
    hint.classList.add("gone");
    if (motion.matches) warm = wave = power ? 1 : 0;
    repaint=true;
    wake();
  }
  function tug() {
    if (!motion.matches) { rope.vy=threshold*8; rope.vx=threshold*1.7; }
    flip();
  }
  function move(event) {
    if (!drag || drag.id!==event.pointerId) return;
    const dx=event.clientX-drag.x, dy=event.clientY-drag.y;
    drag.far ||= Math.hypot(dx,dy)>7;
    rope.x = threshold*1.14*Math.tanh(dx/threshold);
    rope.y = dy<0 ? Math.max(-threshold*.36,dy*.28) :
      Math.min(threshold,dy)+threshold*.57*Math.tanh(Math.max(0,dy-threshold)/threshold);
    if (dy>=threshold && !drag.fired) {
      drag.fired=true;
      flip();
    }
    meter.style.strokeDashoffset=drag.fired?0:100*(1-clamp(rope.y/threshold));
    paintCord();
  }
  function release(event) {
    if (!drag || drag.id!==event.pointerId) return;
    const held=drag;
    drag=null;
    knob.classList.remove("held");
    if (knob.hasPointerCapture(held.id)) knob.releasePointerCapture(held.id);
    if (event.type==="pointerup" && !held.far && !held.fired) tug();
    else if (held.fired) rope.vx = rope.x*.9 + threshold*.93;
    if (motion.matches) {
      Object.keys(rope).forEach(k=>rope[k]=0);
      paintCord();
    }
    wake();
  }
  knob.addEventListener("pointerdown",event=>{
    if (drag || !event.isPrimary || event.button!==0) return;
    event.preventDefault();
    knob.setPointerCapture(event.pointerId);
    drag={x:event.clientX-rope.x,y:event.clientY-rope.y,id:event.pointerId,far:false,fired:false};
    rope.vy=rope.vx=0;
    meter.style.strokeDashoffset=100;
    knob.classList.add("held");
    wake();
  });
  knob.onpointermove=move;
  knob.onpointerup=event=>{ move(event); release(event); };
  knob.onpointercancel=knob.onlostpointercapture=release;
  knob.onclick=event=>{ if(event.detail===0 && !event.pointerType) tug(); };
  let stars=false,constellation=0,holdTimer,heldStar=false;
  function starlight(){
    stars=!stars;window.score?.cue("sleigh");
    if(motion.matches)constellation=stars?1:0;
    $("report").textContent=stars?(EN?"A constellation appeared in the window":"В окне появилось созвездие"):(EN?"The constellation faded":"Созвездие скрылось");
    tree.title=stars?(EN?"Hold to hide the constellation":"Удерживай, чтобы спрятать созвездие"):(EN?"Toggle lights (L)":"Переключить гирлянду (L)");
    repaint=true;wake();
  }
  tree.onpointerdown=e=>{
    if(e.button!==0 || !e.isPrimary)return;
    tree.setPointerCapture(e.pointerId);
    heldStar=false;
    holdTimer=setTimeout(()=>{heldStar=true;starlight();},850);
  };
  tree.onpointerup=tree.onpointercancel=tree.onlostpointercapture=()=>clearTimeout(holdTimer);
  tree.oncontextmenu=e=>e.preventDefault();
  tree.onclick=e=>{if(!heldStar || !e.detail)tug();heldStar=false;};
  tree.onkeydown=e=>{
    if(e.key===" " && !e.repeat){e.preventDefault();heldStar=false;holdTimer=setTimeout(()=>{heldStar=true;starlight();},850);}
  };
  tree.onkeyup=e=>{if(e.key===" "){e.preventDefault();clearTimeout(holdTimer);if(!heldStar)tug();heldStar=false;}};
  tree.onblur=()=>clearTimeout(holdTimer);
  document.addEventListener("keydown",e=>{
    if(e.code==="KeyL" && !document.querySelector("dialog[open]") && !e.ctrlKey && !e.altKey && !e.metaKey && !e.repeat && !drag && e.target.tagName!=="INPUT") tug();
  });
  snowSwitch.onclick=()=>{setSnow(!snowing);saveStore.setItem('haven.snow',snowing)};
  room.querySelector(".mug").addEventListener("click",()=>{tea=1;wake();});
  motion.addEventListener("change",()=>{
    Object.keys(rope).forEach(k=>rope[k]=0);
    warm=wave=power?1:0;
    setSnow(saveStore.bool('haven.snow',cfg.snow) && !motion.matches);
  });

  function paintCord() {
    const x=rope.x,y=base+rope.y;
    const d="M0 -5 Q"+(x*.34 + rope.bend)+" "+(y*.56)+" "+x+" "+y;
    for (const line of cords) line.setAttribute("d",d);
    const rotation=clamp((-x+rope.bend*.6)/y,-.6,.6);
    knob.style.transform="translate3d("+x+"px,"+y+"px,0) rotate("+rotation+"rad)";
  }
  function physics(dt) {
    const idle=motion.matches ? 0 : (Math.sin(t*1.41)*3+Math.cos(t*.74)*1.2)*scale;
    // Упругий шнур и грузик с разным затуханием по осям.
    for(let left=dt;left>0;left-=1/120) {
      const h=Math.min(left,1/120);
      if (!drag) {
        rope.vx+=((idle-rope.x)*62-rope.vx*4.7)*h;
        rope.vy+=(-rope.y*185-rope.vy*11)*h;
        rope.x+=rope.vx*h;
        rope.y+=rope.vy*h;
      }
      rope.vb+=((-rope.vx*.032-rope.bend)*132-rope.vb*8)*h;
      rope.bend+=rope.vb*h;
    }
    paintCord();
  }
  function resize() {
    const rect=room.getBoundingClientRect();
    scale=rect.width/1672;
    base=rect.height*(rect.width<980 ? .187 : .179);
    threshold=clamp(rect.height*.084,38,92);
    [weather,bulbs,vapor].forEach(canvas=>canvas.resize(scale));
    paintCord();
    repaint=true;
    wake();
  }
  let lastShimmer = 0;
  function frame(ms) {
    raf=0;
    if (document.hidden || $("library").open || document.body.classList.contains("away")) return;
    const dt=last ? clamp((ms-last)*.001,0,.05) : 1/60;
    last=ms;
    t+=dt;
    if(!motion.matches || repaint || drag) physics(dt);
    const old=wave;
    wave = clamp(wave + dt * (power ? .699 : -1.02));
    const next=smooth(wave);
    if (repaint || old!==wave || warm!==next) {
      warm=next;
      room.style.setProperty("--warm",warm.toFixed(4));
      drawLights();
    } else if (wave && !motion.matches && ms-lastShimmer>40) {
      drawLights();
      lastShimmer=ms;
    }
    const previousStars=constellation;
    constellation=clamp(constellation+dt*(stars?1.8:-2));
    if(snowing || repaint || old!==wave || previousStars!==constellation) drawSnow(dt);
    if(!motion.matches || repaint) drawTea(dt);
    repaint=false;
    if(!motion.matches || snowing || drag) wake();
  }
  function wake() {
    if(!raf && !document.hidden) raf=requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange",()=>{
    document.body.classList.toggle("paused",document.hidden);
    last=0;
    if (document.hidden) {
      if (drag) release({pointerId:drag.id,type:"pointercancel"});
      cancelAnimationFrame(raf);
      raf=0;
    } else { repaint=true;wake(); }
  });
  knob.setAttribute("aria-pressed",String(power));
  tree.setAttribute("aria-pressed",String(power));
  new ResizeObserver(resize).observe(room);
  window.addEventListener("roomvisible",()=>{last=0;repaint=true;wake();});
  $("library").addEventListener("close",()=>{last=0;repaint=true;wake();});
  resize();
  setSnow(snowing);
})();

