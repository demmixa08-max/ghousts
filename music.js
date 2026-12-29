(()=>{
'use strict';
const $=id=>document.getElementById(id),room=$('audio'),volume=$('volume');
room.loop=true;
let tv=false,voice;
let quiet=false,selected=room,started=false,wantRoom=false,book=null;
try{quiet=saveStore.getItem('medick.silent')==='yes'}catch{}
const level=()=>quiet?0:Number(volume.value)/100;
const button=document.createElement('button');button.id='quiet';
button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9H7L12 5V19L7 15H3Z"/><path class="sound" d="M16 8Q20 12 16 16M19 5Q25 12 19 19"/><path class="cut" d="M16 9L22 15M22 9L16 15"/></svg>';
$('evening').append(button);
const toggles=[button];
for(const dialog of [$('library'),$('portal')]){
 const copy=button.cloneNode(true);copy.removeAttribute('id');copy.className='quietBook';dialog.append(copy);toggles.push(copy)
}
const fading=new Map();
function fade(a,dest,ms=530){
 cancelAnimationFrame(fading.get(a));
 const start=a.volume,time=performance.now();
 function step(now){
  const r=Math.min(1,(now-time)/ms);
  a.volume=Math.min(1,Math.max(0,start+(dest-start)*r));
  if(r<1)fading.set(a,requestAnimationFrame(step));
  else{fading.delete(a);if(!dest&&a!==selected)a.pause()}
 }
 fading.set(a,requestAnimationFrame(step))
}
function soundState(){
 for(const b of toggles){
 b.setAttribute('aria-pressed',String(quiet));
 b.title=b.ariaLabel=quiet?(EN?'Enable sound':'Включить звук'):(EN?'Mute all':'Выключить весь звук')
 }
 room.muted=!level();
 if(book)book.muted=!level();
 for(const a of effects)a.muted=!level();
 for(const a of fading.keys())a.muted=!level()
}
function start(a){
 if(quiet||tv)return;
 a.muted=!level();a.volume=0;
 a.play().then(()=>{if(selected===a&&!tv)fade(a,level());else a.pause()}).catch(()=>{})
}
const effects=new Set();
for(const b of toggles)b.onclick=()=>{
 quiet=!quiet;try{saveStore.setItem('medick.silent',quiet?'yes':'no')}catch{}
 soundState();if(!quiet){if(!started){started=true;wantRoom=true}if(selected.paused&&(selected!==room||wantRoom))start(selected);else if(!fading.has(selected))selected.volume=level()}
};
soundState();
volume.addEventListener('input',()=>{cancelAnimationFrame(fading.get(room));fading.delete(room);if(quiet&&+volume.value>0)button.click();soundState()});
$('play').addEventListener('click',()=>{started=true;if(room.paused){cancelAnimationFrame(fading.get(room));room.volume=level()||Number(volume.value)/100}if(quiet){quiet=false;soundState();try{saveStore.setItem('medick.silent','no')}catch{}}},true);
room.addEventListener('play',()=>{if(tv){room.pause();return}if(selected===room)wantRoom=true});
room.addEventListener('pause',()=>{if(!tv&&selected===room)wantRoom=false});
room.addEventListener('emptied',()=>{if(room.src.startsWith('blob:'))room.loop=false});
document.addEventListener('click',e=>{
 if(tv||started||e.target.closest('#cinema,#langSwitch,#quiet,#player,.quietBook'))return;
 started=true;wantRoom=true;if(selected===room)start(room)
},true);
function enter(index){
 if(book)return;
 if(!started){started=true;wantRoom=true}
 book=new Audio('assets/audio/'+index+'.mp3');book.loop=true;selected=book;
 if(!room.paused)fade(room,0);start(book);cue('paper')
}
function leave(){
 if(!book)return;
 const old=book;selected=room;book=null;fade(old,0);
 if(wantRoom&&!quiet&&!tv)start(room);else {cancelAnimationFrame(fading.get(room));fading.delete(room);room.pause();room.volume=level()}
}
function cue(name){
 if(!level())return;
 
 const santa=name==='santa';
 if(santa&&voice){voice.pause();effects.delete(voice)}
 const a=new Audio('assets/audio/'+(santa?(EN?'santa-en.mp3':'santa-ru.wav'):name+'.mp3'));
 if(santa)voice=a;
 a.volume=level()*(santa?1:.68);
 effects.add(a);a.onended=a.onerror=()=>effects.delete(a);a.play().catch(()=>effects.delete(a))
}

 function television(on){
  if(tv===on)return;
  tv=on;
  if(on){
   for(const a of new Set([room,selected,...fading.keys()])){
    cancelAnimationFrame(fading.get(a));a.pause();
   }
   fading.clear()
  }else if(!quiet&&(book||wantRoom))start(selected);
 }
 window.score={enter,leave,cue,television};
const cues={'#backToBook':'pop','#closeJournal':'paper','#less':'pop','#more':'pop','#ratio':'pop','#cancelWax':'pop','#exitGate':'pop','.mug':'cup','.gift':'gift','#card':'paper','#fox':'fox','#moon':'santa','#snowToggle':'pop','.catNap':'fox','.globe':'sleigh','#ribbon':'paper','#secret':'paper','#collection':'bell','#wax':'bell','#getCard':'bell','#discord':'pop','#expand':'pop','#shelfSide':'paper','#sealIt':'bell','#putBack':'paper','[data-key]':'pop'};
document.addEventListener('click',e=>{
 for(const [selector,name] of Object.entries(cues))if(e.target.closest(selector)){cue(name);break}
},true);
})();
