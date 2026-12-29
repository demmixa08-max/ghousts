(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const library=$("library"), shelf=$("shelf"), panels=$("spines");
  const reader=$("reader"), codex=$("codex"), flight=$("flying"), canvas=$("spread");
  const shelfMode=$("shelfMode"), detail=$("detail"), full=$("fullImage");
  const books=window.ARTBOOKS.filter(b=>b.pages?.length);
  const reduce=matchMedia("(prefers-reduced-motion:reduce)");
  const single=matchMedia("(max-aspect-ratio:21/20),(max-width:700px)");
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const fit=(el)=>el.getBoundingClientRect();
  const next=$("turns").querySelector(".next"), prev=$("turns").querySelector(".prev");
  const rows=$("rows");
  const shelfSize=4;
  let mode="shelf", row=0, active, spine, page=0, busy=false, drag=null;
  if (!books.length) { shelfMode.hidden=true;return; }
  function seal(type) {
    const shape= type==="orbit" ?
      '<g stroke="currentColor" stroke-width="2.6" fill="none"><circle cx="40" cy="40" r="27"/><circle cx="40" cy="40" r="31" stroke-width=".8"/><ellipse cx="40" cy="40" rx="42" ry="9" transform="rotate(-29 40 40)"/></g><path d="M21 51a21 21 0 0 1 27-30 23 23 0 0 0-27 30M61 14l3-9 3 9 8 3-8 3-3 9-3-9-8-3Z"/>' :
      '<ellipse cx="14" cy="34" rx="7" ry="11" transform="rotate(-25 14 34)"/><ellipse cx="30" cy="20" rx="8" ry="12"/><ellipse cx="51" cy="20" rx="8" ry="12"/><ellipse cx="66" cy="34" rx="7" ry="11" transform="rotate(25 66 34)"/><path d="M19 57Q39 16 61 57Q67 74 47 69Q40 66 32 69Q12 74 19 57"/>';
    return '<svg viewBox="0 0 80 80" class="seal" fill="currentColor" aria-hidden="true">'+shape+'</svg>';
  }
  const typography=document.createElement("canvas").getContext("2d");
  typography.font="bold 100px Georgia, serif";
  function makeSpine(book) {
    const el=document.createElement("button");
    el.className="spine";
    el.style.setProperty("--cloth",book.color || "#35446d");
    el.innerHTML=seal(book.mark);
    {
      el.insertAdjacentHTML("beforeend",'<b></b><i></i><span class="weave"></span>');
      const title=el.querySelector("b");
      title.textContent=book.title;
      el.querySelector("i").style.backgroundImage="url("+JSON.stringify(book.cover)+")";
      const longest=Math.max(...book.title.split(/\s+/).map(word=>typography.measureText(word).width));
      title.style.fontSize=Math.min(1.38,725/longest,23/book.title.length)+"cqw";
      el.setAttribute("aria-label",(EN?"Pick up «":"Взять книгу «")+book.title+"»");
      el.addEventListener("pointerdown",e=>grab(e,el,book));
      el.addEventListener("click",e=>{if(!e.detail) take(el,book);});
    }
    return el;
  }
  function fillShelf(n) {
    row=n;
    panels.replaceChildren();
    books.slice(row*shelfSize,(row+1)*shelfSize).forEach(b=>panels.append(makeSpine(b)));
    const count=Math.ceil(books.length/shelfSize);
    rows.hidden=count<=1;
    rows.querySelector("span").textContent=(row+1)+" / "+count;
    rows.querySelector(".prev").disabled=row===0;
    rows.querySelector(".next").disabled=row===count-1;
  }
  fillShelf(0);
  function shiftRow(direction) {
    if(busy || row+direction<0 || row+direction>=Math.ceil(books.length/shelfSize))return;
    fillShelf(row+direction);
    animate(panels,[{opacity:0,transform:"translateY(-12%)"},{opacity:1,transform:"none"}],330);
    panels.firstElementChild.focus({preventScroll:true});
  }
  rows.querySelector(".prev").onclick=()=>shiftRow(-1);
  rows.querySelector(".next").onclick=()=>shiftRow(1);
  async function animate(el,frames,ms,easing="cubic-bezier(.22,.73,.22,1)") {
    if(reduce.matches) return;
    const animation=el.animate(frames,{duration:ms,easing,fill:"both"});
    await animation.finished.catch(()=>{});
    animation.cancel();
  }
  // Сначала книга наклоняется к читателю. Захват не теряется за границей корешка.
  function grab(e,el,book) {
    if(busy || drag || e.button!==0 || !e.isPrimary)return;
    el.setPointerCapture(e.pointerId);
    drag={kind:"spine",id:e.pointerId,x:e.clientX,y:e.clientY,d:0,el,book};
    el.classList.add("grabbed");
    el.onpointermove=ev=>{
      if(!drag || ev.pointerId!==drag.id)return;
      let x=ev.clientX-drag.x, y=ev.clientY-drag.y;
      const d=drag.d=Math.hypot(x,y);
      const p=Math.tanh(d/95);
      el.style.transform="translate3d("+clamp(x*.37,-34,34)+"px,"+clamp(y*.48,-76,76)+"px,"+8*p+"cqw) rotateX("+(-18*p)+"deg) rotateY("+clamp(-x*.21,-20,20)+"deg)";
    };
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=ev=>{
      if(!drag || ev.pointerId!==drag.id || drag.kind!=="spine")return;
      const {d}=drag;drag=null;
      el.onlostpointercapture=el.onpointermove=el.onpointerup=el.onpointercancel=null;
      if(ev.type==="pointerup" && (d<8 || d>=Math.min(36,innerWidth*.054))) take(el,book);
      el.style.transform="";
      el.classList.remove("grabbed");
    };
  }

  const sources=new Map();
  function imageFor(src) {
    if(!sources.has(src)) {
      const img=new Image();
      sources.set(src,new Promise(resolve=>{
        img.onload=()=>resolve(img);
        img.onerror=()=>resolve(null);
        img.src=src;
      }));
    }
    return sources.get(src);
  }
  function placeFlight() {
    const r=fit(codex);
    const w=r.width/(single.matches?1:2), h=r.height;
    Object.assign(flight.style,{left:((innerWidth-w)/2)+"px",top:((innerHeight-h)/2)+"px",width:w+"px",height:h+"px"});
    return {w,h};
  }
  function flightFrames(from) {
    const {w,h}=placeFlight();
    const x=from.x+from.width/2-innerWidth/2, y=from.y+from.height/2-innerHeight/2;
    const s=from.height/h;
    const aspect=clamp(from.width/(s*w),.12,.85);
    const angle=Math.acos(aspect)*180/Math.PI;
    return [
      {transform:"perspective(1600px) translate3d("+x+"px,"+y+"px,0) scale("+s+") rotateY("+angle+"deg)"},
      {offset:.47,transform:"perspective(1600px) translate3d("+x*.42+"px,"+(y*.4-22)+"px,0) scale("+(.6+s*.4)+") rotateY(34deg) rotateZ(-5deg)"},
      {transform:"perspective(1600px) translate3d(0px,0px,0) scale(1) rotateY(0deg) rotateZ(0deg)"}
    ];
  }
  function endCover() {
    return "translateX("+(single.matches ? "0" : "50%")+") rotateZ(0deg)";
  }
  async function hinge(opening) {
    // Стопка на корешке раздвигается одновременно с поворотом переплёта.
    const frames=[{transform:"translateX(0%)"},{transform:endCover()}];
    const lid=[{transform:"rotateY(0deg)"},{transform:"rotateY(-90deg)",offset:.54},{transform:"rotateY(-178deg)"}];
    const paper=[{transform:single.matches?"rotateY(0deg)":"translateX(25%) scaleX(.5)",opacity:0},
      {transform:single.matches?"none":"translateX(12%) scaleX(.76)",opacity:1,offset:.46},{transform:"none",opacity:1}];
    if(!opening){frames.reverse();lid.reverse();paper.reverse();}
    const curve="cubic-bezier(.41,.06,.24,1)",time=opening?805:640;
    await Promise.all([animate(flight,frames,time,curve),animate($("cover"),lid,time,curve),
      animate($("volumeBody"),paper,time,curve),
      ...["foreEdge","backBoard","bookSpine"].map(k=>animate($(k),[{opacity:opening?1:0},{opacity:opening?0:1}],time,curve))]);
  }
  async function take(el,book) {
    if(busy || mode!=="shelf")return;
    window.score.enter(book===window.SECRET_BOOK?5:books.indexOf(book)+1);busy=true;active=book;spine=el;page=0;
    if(book.imperial && window.keepsakes.has("cathedral") && !book.pages.some(p=>p.hiddenChapter))book.pages.push(window.CATHEDRAL);
    const from=fit(el);
    const first=imageFor(book.pages[0].image);
    library.style.setProperty("--cloth",book.color||"#35446d");
    library.showModal();
    library.setAttribute("aria-label",book.title);
    library.classList.add("near","bookOpen");
    flight.querySelector(".coverArt").style.backgroundImage="url("+JSON.stringify(book.cover)+")";
    flight.querySelector("b").textContent=book.title;
    flight.querySelector("i").textContent=(EN?"A R T B O O K":"А Р Т Б У К");
    $("ribbon").hidden=!book.note;
    $("secret").textContent=book.note || "";
    reader.hidden=false;reader.style.visibility="hidden";
    flight.hidden=false;
    el.style.visibility="hidden";
    await animate(flight,flightFrames(from),770,"cubic-bezier(.28,.24,.15,1)");
    await Promise.all([first,new Promise(r=>setTimeout(r,reduce.matches?0:590))]);
    mode="book";
    await render();
    reader.style.visibility="";
    await hinge(true);
    flight.hidden=true;
    busy=false;
    $("expand").focus({preventScroll:true});
  }
  async function putBack() {
    if(busy || mode!=="book")return;
    busy=true;
    note(false);
    const current=spine;
    flight.hidden=false;
    placeFlight();
    await hinge(false);
    reader.hidden=true;mode="shelf";
    library.classList.remove("bookOpen","near");
    const frames=flightFrames(fit(current)).reverse();
    frames[1].offset=.53;
    await animate(flight,frames,635,"cubic-bezier(.5,.05,.28,1)");
    library.close();window.score.leave();
    flight.hidden=true;
    current.style.visibility="";
    current.focus({preventScroll:true});
    busy=false;
    // Никаких копий полноразмерных страниц между открытиями.
    pages.clear();sources.clear();
  }
  $("putBack").onclick=putBack;
  reader.onclick=e=>{if(e.target===reader)putBack();};
  function note(open) {
    $("secret").hidden=!open;
    $("ribbon").setAttribute("aria-expanded",String(open));
    $("ribbon").ariaLabel=open?(EN?"Hide note":"Спрятать записку"):(EN?"Read the note under the bookmark":"Прочитать записку под закладкой");
    if(open)$("reading").textContent=active.note;
    if(open && active.imperial)window.keepsakes.claim("seal",$("secret"));
  }
  $("ribbon").onclick=()=>note($("secret").hidden);
  $("secret").onclick=()=>note(false);


  // Кэш ограничен текущим и соседними разворотами. Фон и шрифт
  // печатаются вместе с изображением, поэтому подпись гнётся вместе с листом.
  const pages=new Map();
  const ctx=canvas.getContext("2d",{alpha:true});
  let W,H,pad,revision=0;
  function gradient(c,x1,x2,stops) {
    const g=c.createLinearGradient(x1,0,x2,0);
    for (const [at,color] of stops)g.addColorStop(at,color);
    return g;
  }
  function wrap(c,text,x,y,max,lh) {
    let line="";
    for(const word of text.split(" ")) {
      const trial=line ? line+" "+word : word;
      if(line && c.measureText(trial).width>max) {
        c.fillText(line,x,y);line=word;y+=lh;
      } else line=trial;
    }
    if(line)c.fillText(line,x,y);
  }
  function print(index,img) {
    const pageData=active.pages[index], mobile=single.matches;
    const sheet=document.createElement("canvas");
    sheet.width=W;sheet.height=H;
    const pen=sheet.getContext("2d");
    const w=mobile?745:1485,h=1000;
    pen.scale(W/w,H/h);
    pen.fillStyle=gradient(pen,0,w,[[0,"#d4b58e"],[.055,"#f3e0bf"],[.36,"#fff2d5"],[.63,"#f6e6ca"],[.88,"#fff1d4"],[1,"#edcfa5"]]);
    pen.fillRect(0,0,w,h);
    const noise=document.createElement("canvas");
    noise.width=noise.height=146;
    const n=noise.getContext("2d"),d=n.createImageData(146,146);
    let seed=276;
    for(let i=0;i<d.data.length;i+=4) {
      seed=(seed*16807)%2147483647;
      d.data[i]=89;d.data[i+1]=53;d.data[i+2]=33;d.data[i+3]=seed%23;
    }
    n.putImageData(d,0,0);
    pen.fillStyle=pen.createPattern(noise,"repeat");
    pen.fillRect(0,0,w,h);
    pen.strokeStyle="#ad7946";
    pen.lineWidth=1.2;
    pen.strokeRect(21,20,w-42,h-40);
    if(!mobile) {
      pen.fillStyle="#77532b";
      pen.textAlign="left";pen.font="700 21px Nunito";
      pen.letterSpacing="4px";pen.fillText(active.title.toUpperCase(),59,62);
      pen.textAlign="right";pen.fillText((EN?"ARTBOOK":"АРТБУК"),w-229,62);
      pen.letterSpacing="0px";
    } else {
      pen.textAlign="center";pen.fillStyle="#785332";pen.font="750 26px Nunito";
      pen.letterSpacing="4px";pen.fillText(active.title.toUpperCase(),w/2,83);pen.letterSpacing="0px";
    }
    const wide=img && img.width/img.height>1.42;
    const space=mobile?[48,135,w-96,514]:wide?[54,87,w-108,768]:[57,95,w/2-105,812];
    const [x,y,cw,ch]=space;
    if(img) {
      const factor=Math.min(cw/img.width,ch/img.height);
      const iw=img.width*factor,ih=img.height*factor,ix=x+(cw-iw)/2,iy=y+(ch-ih)/2;
      pen.save();
      pen.fillStyle="#fff4db";pen.shadowColor="#4a270b65";pen.shadowBlur=10;pen.shadowOffsetY=3;
      pen.fillRect(ix-6,iy-6,iw+12,ih+12);
      pen.shadowColor="transparent";
      pen.drawImage(img,ix,iy,iw,ih);
      pen.strokeStyle="#966638";pen.lineWidth=1.4;pen.strokeRect(ix-7,iy-7,iw+14,ih+14);
      for(const [cx,cy,a,b] of [[ix-8,iy-8,1,1],[ix+iw+8,iy-8,-1,1],[ix-8,iy+ih+8,1,-1],[ix+iw+8,iy+ih+8,-1,-1]]){
        pen.save();pen.translate(cx,cy);pen.scale(a,b);
        pen.fillStyle="#76502f";pen.beginPath();pen.moveTo(0,0);pen.lineTo(38,0);pen.lineTo(0,38);pen.closePath();pen.fill();
        pen.strokeStyle="#e6bb70";pen.lineWidth=2;pen.beginPath();pen.moveTo(3,26);pen.lineTo(3,3);pen.lineTo(26,3);pen.stroke();
        pen.restore();
      }
      pen.restore();
    } else {
      pen.textAlign="center";pen.fillStyle="#842d2d";pen.font="600 27px Nunito";
      pen.fillText((EN?"Image unavailable":"Изображение недоступно"),x+cw/2,y+ch/2);
    }
    pen.fillStyle="#45251f";
    if(mobile) {
      pen.textAlign="center";pen.font="bold 50px Georgia, serif";pen.fillText(pageData.title,w/2,735,w-120);
      pen.font="600 31px Nunito";wrap(pen,pageData.caption,w/2,799,w-120,40);
    } else if(wide) {
      pen.textAlign="left";pen.font="bold 49px Georgia,serif";
      pen.fillText(pageData.title,56,938,629);
      pen.font="600 25px Nunito";wrap(pen,pageData.caption,795,903,622,31);
    } else {
      const cx=w*.75;
      pen.textAlign="center";
      pen.fillStyle="#966743";pen.font="600 27px Nunito";pen.letterSpacing="4px";
      pen.fillText((EN?"CHAPTER ":"ГЛАВА ")+(index+1),cx,324);
      pen.letterSpacing="0px";pen.fillStyle="#46281f";pen.font="bold 57px Georgia,serif";
      pen.fillText(pageData.title,cx,436,595);
      pen.font="600 31px Nunito";wrap(pen,pageData.caption,cx,528,524,44);
      pen.font="italic 47px Georgia, serif";pen.fillStyle="#a67949";pen.fillText("❦",cx,780);
    }
    pen.textAlign="center";
    pen.fillStyle="#94673a";pen.font="600 23px Georgia,serif";
    if(mobile || !wide)pen.fillText("·   "+(index+1)+"   ·",mobile?w/2:w*.75,945);
    return sheet;
  }
  function leaf(i) {
    if(i<0 || i>=active.pages.length)return null;
    if(!pages.has(i)) {
      const ver=revision;
      const value={};
      value.ready=imageFor(active.pages[i].image).then(img=>{
        if(revision===ver && pages.get(i)===value)value.art=print(i,img);
      });
      pages.set(i,value);
    }
    return pages.get(i);
  }
  function syncPage() {
    $("counter").textContent=(page+1)+" / "+active.pages.length;
    prev.disabled=page===0;next.disabled=page===active.pages.length-1;
    const item=active.pages[page];
    $("wax").hidden=!active.imperial;
    $("wax").dataset.solved=String(!!item.hiddenChapter);
    $("wax").textContent=["☾","♜","☀"][page] || "XIII";
    $("wax").ariaLabel=(EN?"Wax seal. ":"Сургучная печать. ")+([(EN?"Moon":"Луна"),(EN?"Tower":"Башня"),(EN?"Sun":"Солнце")][page] || (EN?"Imperial Librarian":"Библиотекарий Империума"));
    $("wax").title=$("wax").ariaLabel;
    $("goldDust").hidden=!item.hiddenChapter;
    $("reading").textContent=item.title+". "+item.caption;
    canvas.setAttribute("aria-label",item.alt || item.title);
    for(const index of pages.keys())if(Math.abs(page-index)>1)pages.delete(index);
    leaf(page+1);leaf(page-1);
  }
  async function render() {
    revision++;
    const ver=revision;
    pages.clear();
    const width=codex.clientWidth;
    W=Math.round(Math.min(2420,width*Math.max(1.5,devicePixelRatio))/2)*2;
    H=Math.round(W/(single.matches ? .745 : 1.485));
    pad=Math.round(H*.06);
    canvas.width=W;canvas.height=H+2*pad;
    await leaf(page).ready;
    if(ver!==revision)return;
    syncPage();
    paint();
  }
  function shade() {
    ctx.fillStyle=gradient(ctx,0,W,single.matches?
      [[0,"#2e1615a5"],[.036,"#65371033"],[.1,"#fff4d305"],[.95,"#fff9d808"],[1,"#86461c30"]]:
      [[0,"#4b210f20"],[.045,"#ffeecc09"],[.39,"#ffecbe03"],[.462,"#42140016"],[.492,"#240d074e"],[.5,"#210a039e"],[.508,"#23100a68"],[.545,"#3b110e21"],[.62,"#fff4cf08"],[.97,"#ffde9605"],[1,"#39150622"]]);
    ctx.fillRect(0,pad,W,H);
  }
  // Аппроксимация сгиба узкими вертикальными полосами. Проекция и высота
  // зависят от расстояния до корешка, а освещение — от угла поворота.
  function paint(progress=0,direction=1) {
    const old=pages.get(page)?.art, dest=pages.get(page+direction)?.art;
    direction=Math.sign(direction);
    if(!old)return;
    ctx.clearRect(0,0,W,H+pad*2);
    if(!dest || !progress) {
      ctx.drawImage(old,0,pad);shade();return;
    }
    const mobile=single.matches;
    const L=mobile?W:W/2;
    const pivot=mobile?(direction===1?0:W):L;
    ctx.drawImage(dest,0,pad);
    if(!mobile) {
      const stable=direction===1?0:L;
      ctx.drawImage(old,stable,0,L,H,stable,pad,L,H);
    }
    shade();
    const phase=mobile ? progress*.5 : progress;
    const angle=Math.PI*phase, k=Math.sin(progress*Math.PI);
    const parts=Math.ceil(L/5);
    const project=u=>pivot+direction*u*L*Math.cos(angle+(u-.5)*.55*k);
    const edge=project(1);
    ctx.save();
    ctx.beginPath();ctx.rect(0,pad,W,H);ctx.clip();
    const blur=k*L*.17;
    if(blur>1){
      ctx.fillStyle=gradient(ctx,edge-blur,edge+blur,[[0,"#1d0e0600"],[.48,"#1d0e066e"],[1,"#1d0e0600"]]);
      ctx.fillRect(edge-blur,pad,blur*2,H);
    }
    ctx.restore();
    for(let i=0;i<parts;i++) {
      const u=i/parts,v=(i+1)/parts;
      const x1=project(u),x2=project(v);
      const isBack=direction*(x2-x1)<0 && !mobile;
      const dx=Math.min(x1,x2),dw=Math.max(.65,Math.abs(x2-x1)+.78);
      const slope=(direction===1)!==isBack ? 1 : -1;
      const sx=slope===1?pivot+u*L:pivot-v*L;
      const lift=k*H*(.009+.046*Math.sin(Math.PI*u*.84));
      ctx.drawImage(isBack?dest:old,sx,0,L/parts,H,dx,pad-lift,dw,H+2*lift);
      const intensity=k*(.1+.46*Math.sin(u*3.5+progress*4));
      ctx.fillStyle=intensity>0?"rgba(30,10,4,"+intensity+")":"rgba(255,239,184,"+(-intensity*.57)+")";
      ctx.fillRect(dx,pad-lift,dw,H+lift*2);
    }
  }
  async function turn(direction,start=0,finish=true) {
    if(busy || mode!=="book" || page+direction<0 || page+direction>=active.pages.length)return;
    busy=true;note(false);if(finish)window.score.cue("paper");
    const ver=revision;
    await leaf(page+direction).ready;
    if(!reduce.matches && !document.hidden && revision===ver) {
      const from=performance.now(),duration=finish?Math.max(220,720*(1-start)):245;
      await new Promise(resolve=>{
        const run=now=>{
          if(ver!==revision)return resolve();
          const r=clamp((now-from)/duration,0,1);
          const eased=start===0?r*r*(3-2*r):1-(1-r)**2;
          paint(start+((finish?1:0)-start)*eased,direction);
          if(r===1)resolve();else requestAnimationFrame(run);
        };
        requestAnimationFrame(run);
      });
    }
    if(finish && ver===revision)page+=direction;
    paint();syncPage();busy=false;
  }
  prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);
  canvas.onpointerdown=e=>{
    if (busy||drag||e.button!==0||!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    drag={kind:"paper",id:e.pointerId,x:e.clientX,y:e.clientY,start:performance.now(),progress:0,sign:1};
    note(false);
  };
  canvas.onpointermove=e=>{
    if(!drag||drag.kind!=="paper"||drag.id!==e.pointerId)return;
    const delta=drag.x-e.clientX;
    drag.sign=delta>0?1:-1;
    drag.progress=clamp(Math.abs(delta)/(codex.clientWidth*.67),0,.99);
    if(Math.abs(delta)>5){
      canvas.classList.add("turning");
      if(!reduce.matches)paint(drag.progress,drag.sign);
    }
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(!drag||drag.kind!=="paper"||drag.id!==e.pointerId)return;
    const {start,x,y,sign,progress}=drag;drag=null;
    canvas.classList.remove("turning");
    if(e.type!=="pointerup"){paint();return;}
    const dx=x-e.clientX;
    if(Math.hypot(dx,e.clientY-y)<9) {
      paint();
      const ratio=(e.clientX-fit(canvas).left)/codex.clientWidth;
      if(ratio<.06 && page>0)turn(-1);
      else if(ratio>.94 && page<active.pages.length-1)turn(1);
      else expand();
      return;
    }
    if(!leaf(page+sign)){paint();return;}
    turn(sign,progress,progress>.23 || (Math.abs(dx)>26 && performance.now()-start<440));
  };


  let zoom=1, panX=0,panY=0;
  function setZoom(value) {
    zoom=clamp(value,1,4);
    const mx=Math.max(0,(full.clientWidth*zoom-innerWidth)/2);
    const my=Math.max(0,(full.clientHeight*zoom-innerHeight)/2);
    panX=clamp(panX,-mx,mx);panY=clamp(panY,-my,my);
    full.style.transform="translate("+panX+"px,"+panY+"px) scale("+zoom+")";
    $("ratio").textContent=Math.round(100*zoom)+"%";
    $("less").disabled=zoom<=1;
    $("more").disabled=zoom>=4;
    detail.style.cursor=zoom===1?"zoom-in":"grab";
  }
  function expand() {
    if(busy || mode!=="book")return;
    const current=active.pages[page];
    note(false);mode="detail";
    full.src=current.image;full.alt=current.alt||current.title;
    detail.hidden=false;reader.inert=true;
    setZoom(1);
    animate(detail,[{opacity:.1,transform:"scale(.91)"},{opacity:1,transform:"none"}],320);
    $("backToBook").focus({preventScroll:true});
  }
  function shrink(){
    detail.hidden=true;mode="book";reader.inert=false;drag=null;
    $("expand").focus({preventScroll:true});
  }
  $("expand").onclick=expand;
  $("backToBook").onclick=shrink;
  $("more").onclick=()=>setZoom(zoom+.5);
  $("less").onclick=()=>setZoom(zoom-.5);
  $("ratio").onclick=()=>setZoom(1);
  detail.onwheel=e=>{e.preventDefault();setZoom(zoom-Math.sign(e.deltaY)*.25);};
  detail.onclick=e=>{if(e.target===detail)shrink();};
  full.onpointerdown=e=>{
    if(e.button!==0 || !e.isPrimary)return;
    drag={kind:"pan",x:e.clientX,y:e.clientY,id:e.pointerId,dx:panX,dy:panY};
    full.setPointerCapture(e.pointerId);
  };
  full.onpointermove=e=>{
    if(drag?.kind!=="pan" || e.pointerId!==drag.id)return;
    panX=drag.dx+e.clientX-drag.x;panY=drag.dy+e.clientY-drag.y;setZoom(zoom);
  };
  full.onpointerup=full.onpointercancel=full.onlostpointercapture=e=>{
    if(drag?.kind!=="pan" || e.pointerId!==drag.id)return;
    if(e.type==="pointerup" && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)setZoom(zoom===1?2.5:1);
    drag=null;
  };
  function back() {
    if(busy || drag)return;
    if(mode==="detail")shrink();
    else if(!$("secret").hidden)note(false);
    else if(mode==="book")putBack();
  }
  library.oncancel=e=>{e.preventDefault();back();};
  document.addEventListener("keydown",e=>{
    if($("journal").open || $("puzzle").open || $("portal").open || (!library.open && !shelfMode.contains(document.activeElement)))return;
    if(e.key==="Escape" && library.open){
      e.preventDefault();
      if(!e.repeat)back();
      return;
    }
    if(busy||drag||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==="ArrowLeft" || e.key==="ArrowRight"){
      e.preventDefault();
      const dir=e.key==="ArrowRight"?1:-1;
      if(mode==="book")turn(dir);
      else if(mode==="shelf"){
        const index=[...panels.children].indexOf(document.activeElement)+dir;
        if(panels.children[index])panels.children[index].focus({preventScroll:true});
        else shiftRow(dir);
      } else if(mode==="detail"){panX-=dir*70;setZoom(zoom);}
    }
    if(mode==="detail" && (e.key==="+" || e.key==="="))setZoom(zoom+.5);
    if(mode==="detail" && e.key==="-")setZoom(zoom-.5);
  });
  let resizeDelay;
  addEventListener("resize",()=>{
    clearTimeout(resizeDelay);
    resizeDelay=setTimeout(()=>{
      if(!library.open || !active)return;
      if(mode==="book" || mode==="detail")render();
      if(mode==="detail")setZoom(zoom);
    },100);
  });
  const cat=shelf.querySelector(".catNap"), globe=shelf.querySelector(".globe");
  let purr;
  cat.onclick=()=>{
    cat.classList.add("purr");clearTimeout(purr);
    animate(cat.firstElementChild,[{transform:"rotate(-8deg) scale(.85)"},{transform:"scale(1.12)"},{transform:"none"}],480);
    purr=setTimeout(()=>cat.classList.remove("purr"),1900);
  };
  const snow=globe.firstElementChild.getContext("2d");
  let storm=0;
  globe.onclick=()=>{
    cancelAnimationFrame(storm);
    const particles=Array.from({length:68},()=>[Math.random()*152,Math.random()*136,.9+Math.random()*1.4]);
    const start=performance.now();
    globe.classList.add("active");
    function fall(time) {
      const t=(time-start)/1000;
      snow.clearRect(0,0,152,152);
      if(t>4 || document.hidden || library.open){globe.classList.remove("active");return;}
      snow.globalAlpha=Math.min(1,4-t);
      snow.fillStyle="#fff4e1";
      for(const [x,y,r] of particles){
        snow.beginPath();
        const shift=reduce.matches?0:t;
        snow.arc(x+Math.sin(shift*3+y)*9,(y+shift*30*r)%152,r,0,Math.PI*2);snow.fill();
      }
      storm=requestAnimationFrame(fall);
    }
    storm=requestAnimationFrame(fall);
  };
  new IntersectionObserver(entries=>{
    const visible=entries[0].isIntersecting;
    document.body.classList.toggle("away",!visible);
    if(visible)window.dispatchEvent(new Event("roomvisible"));
  }).observe($("evening"));
  $("reward").onclick=()=>{
    if($("reward").hidden)return;
    $("journal").close();
    take($("collection"),window.SECRET_BOOK);
  };
  $("wax").onclick=()=>{
    if(busy||mode!=="book")return;
    note(false);
    window.keepsakes.riddle(async()=>{
      if(!active.pages.some(p=>p.hiddenChapter))active.pages.push(window.CATHEDRAL);
      const last=active.pages.length-1;
      if(page!==last)await turn(last-page);
    });
  };
})();

