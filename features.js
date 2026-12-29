(()=>{
'use strict';
const $=id=>document.getElementById(id),L=(ru,en)=>EN?en:ru,store=window.saveStore,fx=k=>window.score?.cue(k);
const data=store.json('haven.room',{}),save=()=>store.save('haven.room',state);
const state={time:['auto','dawn','day','dusk','night'].includes(data.time)?data.time:'auto',
 hat:[0,1,2,3,4].includes(data.hat)?data.hat:0,rest:data.rest!==false,
 badges:Object.create(null),step:[0,1,2,3,4].includes(data.step)?data.step:0,
 digits:[0,1,2].map(i=>Number.isInteger(data.digits?.[i])&&data.digits[i]>=0&&data.digits[i]<10?data.digits[i]:0)};
const guest=L('Гость','Guest'),close=L('Закрыть','Close');
const awards=[
 ['ward','✿','С иголочки','All dressed up','Примерь что-нибудь в гардеробе','Try on an accessory'],
 ['nap','☾','Тихий час','Nap time','Побудь с лисёнком в тишине 45 секунд','Keep the fox company for 45 quiet seconds'],
 ['santa','❄','Попутный ветер','Sleigh ride','Коснись солнца или луны','Touch the sun or the moon'],
 ['chess','♞','Первый ход','Opening move','Начни партию с Medick','Play a move against Medick'],
 ['mate','♛','Хитрее лиса','Outfoxed','Поставь Medick мат','Checkmate Medick'],
 ['light','☀','Город проснулся','Rise and shine','Зажги все окна в «Огоньках»','Light every window in Lanterns'],
 ['trail','✧','Звездочёт','Stargazer','Повтори цепочку из пяти звёзд','Repeat a trail of five stars'],
 ['wax','✺','Хранитель печатей','Seal keeper','Собери три печати в альбоме','Find all three seals'],
 ['xen','✉','Почта Зена','Mail from Xen','Забери открытку из портала','Claim the postcard from the portal'],
 ['guests','♡','Все дома','Full house','Открой четыре портрета зимних гостей','Find all four winter guests'],
 ['lab','λ','Теоретик','Theoretical physicist','Ищи λ на окне. Запусти установку','Find λ on the window and power up the lab']
];
for(const [k] of awards)if(Number.isFinite(data.badges?.[k])&&data.badges[k]>0&&data.badges[k]<=Date.now()+86400000)state.badges[k]=data.badges[k];
const names=L(['Мой уголок','Гардероб','Достижения','Гостевая книга'],['My nook','Wardrobe','Achievements','Guestbook']);
const paths=['M3 11 12 3 21 11M5 10V21H19V10M10 21V15H14V21','M8 5a4 4 0 0 0 8 0L22 8 19 13 17 12V21H7V12L5 13 2 8Z','M7 3H17V9A5 5 0 0 1 7 9ZM7 5H3Q3 12 8 12M17 5H21Q21 12 16 12M12 14V20M7 21H17','M2 5H22V19H2ZM2 6 12 14 22 6'];
const icon=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const doc=document.body;
$('evening').insertAdjacentHTML('beforeend',`<button id="nook" aria-haspopup="dialog" aria-label="${names[0]}" title="${names[0]}">${icon('M3 5Q8 3 12 6Q16 3 21 5V20Q16 18 12 21Q8 18 3 20ZM12 6V21M6 9L9 10M6 13L9 14')}<span>${names[0]}</span></button>`);
$('room').insertAdjacentHTML('beforeend',`<span id="daylight"></span><span id="snooze" aria-hidden="true">z ᶻ ᶻ</span><button id="lambda" title="${L('Необычный сигнал','Strange signal')}" aria-label="${L('Сигнал λ','Signal λ')}">λ</button>`);
doc.insertAdjacentHTML('beforeend',`<div role="status" id="earned"></div>
<dialog id="diary" aria-label="${names[0]}">
 <button class="hideBook" aria-label="${close}">×</button>
 <aside><div id="look"></div><div id="visitorLabel"></div><nav>${names.map((n,i)=>`<button aria-label="${n}" title="${n}">${icon(paths[i])}<span>${n}</span></button>`).join('')}</nav>
 <div id="tally"></div></aside>
 <section>
 <h2 id="pageName"></h2>
 <div id="settings">
  <label for="profile">${L('Профиль на этом устройстве','Profile on this device')}</label>
  <div class="row"><select id="profile"></select><button id="newReader">${L('+ Новый','+ New')}</button></div>
  <form class="row" id="nameForm"><input id="penName" maxlength="30" autocomplete="off" placeholder="${guest}" aria-label="${L('Имя','Name')}"><button class="honey" id="rename">${L('Сохранить','Save')}</button></form>
  <label for="season">${L('Освещение комнаты','Room lighting')}</label>
  <select id="season">${['auto','dawn','day','dusk','night'].map((k,i)=>`<option value="${k}">${L(['По местному времени','Рассвет','День','Закат','Ночь'],['Local time','Dawn','Day','Sunset','Night'])[i]}</option>`).join('')}</select>
  <label id="sleepSwitch"><input type="checkbox" id="canNap"> ${L('Лисёнок засыпает в тишине','Let the fox nap when idle')}</label>
  <div class="row transfer"><button id="pack">${L('Скачать прогресс','Export save')} ↓</button><button id="unpack">${L('Импорт','Import')} ↑</button><input id="upload" type="file" accept=".json,application/json" hidden></div>
  <p id="saveInfo" role="status"></p>
 </div>
 <div id="closet" hidden><div id="outfits"></div><p>${L('Загляни за шахматный стол. Я и туда приду в этом наряде!','See you at the chessboard. I’ll wear this there too!')}</p></div>
 <div id="achievements" hidden></div>
 <div id="guestMail" hidden>
 <p id="postHint"></p>
 <button id="earlier" hidden>${L('Показать предыдущие','Earlier messages')}</button>
 <div id="mailThread" class="messages" role="log" tabindex="0" hidden></div>
 <textarea autocomplete="off" maxlength="600" id="draft" placeholder="${L('Привет, Medick!','Hey, Medick!')}" aria-label="${L('Записка','Note')}"></textarea>
 <div class="row"><strong id="fromName"></strong><small id="lettersLeft"></small></div>
 <div class="row"><button id="post" class="honey">${L('Отправить','Send')}</button><button id="copyNote">${L('Скопировать','Copy')}</button></div>
 <p id="mailInfo" role="status"></p>
 </div>
 </section>
</dialog>`);
const diary=$('diary'),nav=[...diary.querySelectorAll('nav button')],pages=['settings','closet','achievements','guestMail'];
function page(i){
 $('pageName').textContent=names[i];
 nav.forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);$(pages[j]).hidden=j!==i});
 diary.querySelector('section').scrollTop=0;
 if(i===3)queueMicrotask(checkMail)
}
nav.forEach((b,i)=>b.onclick=()=>{page(i);fx('paper')});
function openBook(i=0){page(i);diary.showModal();fx('paper')}
$('nook').onclick=()=>openBook($('nook').classList.contains('hasMail')?3:0);
function dismiss(d){
 d.querySelector('.hideBook').onclick=()=>d.close();
 d.onclick=e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}
}
dismiss(diary);
function badges(){
 const n=Object.keys(state.badges).length;
 $('tally').textContent='✦  '+n+' / '+awards.length;
 $('achievements').innerHTML=awards.map(([key,s,r,e,ru,en])=>{
  const date=state.badges[key];
  return `<article class="${date?'claimed':''}"><b>${s}</b><div><strong>${L(r,e)}</strong><small>${L(ru,en)}</small></div>${date?`<time>${new Date(date).toLocaleDateString(EN?'en-GB':'ru-RU',{day:'numeric',month:'short'})}</time>`:''}</article>`
 }).join('')
}
let toast;
window.earn=(key,notify=true)=>{
 if(state.badges[key])return;
 const a=awards.find(row=>row[0]===key);if(!a)return;
 state.badges[key]=Date.now();save();badges();
 if(!notify||document.querySelector('dialog[open]'))return;
 const t=$('earned');t.textContent='✦  '+L(a[2],a[3]);t.classList.add('visible');
 clearTimeout(toast);toast=setTimeout(()=>t.classList.remove('visible'),2700)
};
function check(notify){
 const found=store.json('medick.winter.v1',[]),pics=store.json('medick.winter.guests.v1',[]);
 if(['tea','seal','snow'].every(v=>found.includes(v)))earn('wax',notify);
 if(found.includes('card'))earn('xen',notify);
 if([0,1,2,3].every(i=>pics.includes(i)))earn('guests',notify);
 if([0,1,2].some(i=>+store.getItem('trail-'+i)>=5))earn('trail',notify);
 if(store.json('haven.board',{}).moves?.length)earn('chess',notify);
 const lights=store.json('haven.lights',{}).lights;
 if(Array.isArray(lights)&&lights.length&&lights.every(Boolean))earn('light',notify)
}
window.addEventListener('saved',e=>{if(/^(medick.winter|trail-)/.test(e.detail))check(true)});
$('moon').addEventListener('click',()=>earn('santa'));
check(false);badges();
function daylight(){
 const h=new Date().getHours(),now=h<6||h>=21?'night':h<10?'dawn':h<17?'day':'dusk';
 $('room').dataset.sky=state.time==='auto'?now:state.time
}
$('season').value=state.time;
$('season').onchange=e=>{state.time=e.target.value;daylight();save();fx('pop')};
daylight();setInterval(daylight,30000);document.addEventListener('visibilitychange',daylight);
let last=Date.now();
function wake(){
 last=Date.now();
 if(!window.medickNap)return;
 window.medickNap=false;window.justWoke=performance.now()+1200;$('room').classList.remove('napping')
}
for(const type of ['pointerdown','keydown','scroll','visibilitychange','click','pointermove'])document.addEventListener(type,wake,{capture:true,passive:true});
$('canNap').checked=state.rest;
$('canNap').onchange=e=>{state.rest=e.target.checked;save();wake()};
setInterval(()=>{
 if(!state.rest||window.medickNap||document.hidden||document.querySelector('dialog[open]')||Date.now()-last<45000)return;
 const r=$('fox').getBoundingClientRect();if(r.bottom<80||r.top>innerHeight-60)return;
 window.medickNap=true;$('room').classList.add('napping');earn('nap')
},750);
const profile=$('profile'),pen=$('penName');
function notice(msg=''){
 $('saveInfo').textContent=store.durable?msg||L('Автосохранение в этом браузере. На другом устройстве импортируй файл как новый профиль.','Autosaved in this browser. Import the file on another device as a new profile.'):L('Браузер блокирует сохранение. Скачай прогресс перед выходом.','Browser storage unavailable. Export before leaving.')
}
window.addEventListener('storagefail',()=>notice());
let making=false;
function person(){
 const name=store.accounts.names[store.id]||guest;
 profile.replaceChildren(...Object.entries(store.accounts.names).map(([k,v])=>new Option(v||guest,k,false,k===store.id)));
 pen.value=store.accounts.names[store.id];$('visitorLabel').textContent=name;
 $('fromName').textContent=L('От кого · ','From · ')+name;notice()
}
person();
profile.onchange=()=>{try{store.enter(profile.value)}catch{notice()}};
$('newReader').onclick=()=>{
 making=!making;
 pen.value=making?'':store.accounts.names[store.id];pen.required=making;
 $('newReader').textContent=making?L('Отмена','Cancel'):L('+ Новый','+ New');
 $('rename').textContent=making?L('Создать','Create'):L('Сохранить','Save');
 if(making){pen.focus();notice(L('Придумай имя. У нового профиля будет свой прогресс.','Pick a name for a fresh start.'))}else notice()
};
$('nameForm').onsubmit=e=>{
 e.preventDefault();const name=pen.value.trim();
 try{
  if(making){
   if(!name||Object.values(store.accounts.names).includes(name))return notice(L('Выбери другое имя','Choose a different name'));
   return store.create(name)
  }
  store.rename(name);person();notice(L('Имя сохранено','Name saved'));fx('pop')
 }catch{notice(L('Не удалось записать профиль.','Could not save this profile.'))}
};
$('pack').onclick=()=>{
 const link=document.createElement('a');link.download='Medick-'+new Date().toISOString().slice(0,10)+'.json';
 link.href=URL.createObjectURL(new Blob([store.backup()],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
};
$('unpack').onclick=()=>$('upload').click();
$('upload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{if(file.size>1000000)throw Error();store.restore(await file.text())}
 catch{notice(L('Не удалось прочитать сохранение. Профиль не изменён.','Could not read the file. Profile unchanged.'))}
 e.target.value=''
};
const draft=$('draft'),post=$('post'),status=$('mailInfo'),thread=$('mailThread');
const {request,paint,random}=postOffice;
let available=false,busy=false,inFlight=0,items=[],loadingOld=false;
let key=store.getItem('letters.key');
const inMail=()=>diary.open&&!$('guestMail').hidden&&!document.hidden;
const notify=()=>{
 const id=items.findLast(m=>m.author==='owner')?.id||0;
 if(inMail()&&id)store.setItem('letters.seen',id);
 const unread=id>Number(store.getItem('letters.seen')||0);
 for(const b of [$('nook'),nav[3]]){
  b.classList.toggle('hasMail',unread);
  b.ariaLabel=(b===nav[3]?names[3]:names[0])+(unread?L(' · Новое письмо',' · New mail'):'')
 }
};
function counter(){
 $('lettersLeft').textContent=draft.value.length+' / 600';
 post.disabled=!available||busy||!draft.value.trim();$('copyNote').disabled=!draft.value.trim()
}
draft.value=store.getItem('haven.draft')||'';counter();
draft.oninput=()=>{store.setItem('haven.draft',draft.value);counter();status.textContent=store.durable?L('Черновик сохранён','Draft saved'):''};
function display(result,older=false){
 if(!result||!Array.isArray(result.messages))throw Error('offline');
 const last=items.at(-1)?.id;
 if(older)items=result.messages.concat(items);
 else if(last!==result.messages.at(-1)?.id)items=result.messages;
 if(older||last!==items.at(-1)?.id){
  thread.hidden=!items.length;
  $('earlier').hidden=!result.more;
  paint(thread,items,false,older)
 }
 notify()
}
function hint(){
 $('postHint').textContent=!store.durable?L('Разреши хранение данных сайта, чтобы получать ответы.','Enable browser storage to receive replies.'):available?
 L('Ответ придёт сюда. Открой этот профиль в том же браузере.','Replies arrive here. Return to this profile in the same browser.'):
 L('Почта недоступна. Скопируй текст для @ghousts в Discord.','Mailbox offline. Copy your note for @ghousts on Discord.');
 counter()
}
async function checkMail(){
 // The public build uses Discord until a mail server is configured.
 if(!window.MEDICK.mailOrigin){
  post.hidden=true;
  $('postHint').textContent=L('Скопируй записку и отправь мне в Discord — @ghousts. Черновик виден только в этом браузере.','Copy your note and send it to @ghousts on Discord. Your draft stays in this browser.');
  $('copyNote').textContent=L('Скопировать для Discord','Copy for Discord');
  $('copyNote').classList.add('honey');
  return
 }
 notify();
 if(loadingOld||busy)return;
 const seq=++inFlight;
 try{
  if(!store.durable)throw Error();
  key=store.getItem('letters.key');
  const res=await request(key,'read');
  if(seq!==inFlight)return;
  if(key)display(res);else if(res.version!==2)throw Error();
  available=true
 }catch{if(seq===inFlight)available=false}
 if(seq===inFlight)hint()
}
$('earlier').onclick=async()=>{
 if(!items.length||loadingOld||busy)return;
 loadingOld=true;inFlight++;
 try{display(await request(key,'read',{before:items[0].id}),true)}
 catch{status.textContent=L('Не удалось загрузить историю.','History unavailable.')}
 finally{loadingOld=false}
};
post.onclick=async()=>{
 if(!available||busy||loadingOld||!draft.value.trim())return;
 busy=true;inFlight++;draft.readOnly=true;counter();status.textContent=L('Отправляю…','Sending…');
 try{
  key=store.getItem('letters.key')||random();store.setItem('letters.key',key);
  const old=store.json('letters.pending',{}),message=draft.value.trim(),nonce=old.message===message?old.nonce:random();
  store.save('letters.pending',{nonce,message});
  if(!store.durable)throw Error('storage');
  const result=await request(key,'send',{name:store.accounts.names[store.id]||guest,message,nonce});
  if(!result.id)throw Error();
  store.setItem('letters.pending','');draft.value='';store.setItem('haven.draft','');
  status.textContent=L('Письмо доставлено','Delivered');fx('bell')
 }catch(e){status.textContent=e.message==='429'?L('Подожди пять секунд и попробуй ещё раз.','Wait five seconds and try again.'):L('Нет подтверждения доставки. Текст остался здесь.','Delivery unconfirmed. Your text is still here.')}
 finally{busy=false;draft.readOnly=false;counter();checkMail()}
};
$('copyNote').onclick=async()=>{
 try{await navigator.clipboard.writeText(draft.value);status.textContent=L('Скопировано для Discord','Copied for Discord')}
 catch{draft.select();status.textContent=L('Скопируй выделенный текст','Copy the selected text')}
};
function poll(){
 if(!document.hidden&&(store.getItem('letters.key')||inMail()))checkMail()
}
poll();setInterval(poll,20000);
window.addEventListener('focus',poll);document.addEventListener('visibilitychange',poll);
window.addEventListener('storage',e=>{if(e.key?.endsWith('letters.seen'))notify()});

// Accessories use the headband as a fixed anchor, clear of the ears and paws.
const star='<path d="M0 -33L10 -11L35 -10L17 7L22 32L0 19L-22 32L-17 7L-35 -10L-10 -11Z" fill="#ffda83" stroke="#984b4e" stroke-width="5"/><path d="M-19 -5L-6 -6L0 -19" fill="none" stroke="#fff9cd" stroke-width="5"/>';
const hat=(base,edge,trim)=>`<path fill="${base}" d="M-124 -5Q-123 -146 -17 -148Q109 -160 126 -7Z"/><path d="M-89 -35Q-93 -99 -44 -134M-37 -45Q-43 -115 -21 -135M24 -40Q34 -109 7 -133M80 -28Q83 -96 39 -131" stroke="${edge}" opacity=".72" fill="none" stroke-width="9"/><path d="M-52 -150Q-69 -183 -44 -187Q-27 -216 -6 -198Q26 -207 28 -183Q46 -159 23 -146Q9 -120 -17 -132Q-47 -121 -52 -150" fill="${trim}"/><path d="M-135 -2Q-148 -32 -121 -44Q-9 -102 115 -45Q141 -40 138 -9L129 13Q125 25 100 15Q-10 -24 -114 20Q-136 28 -135 -2Z" fill="${trim}"/><path d="M-114 -22Q10 -75 116 -22" stroke="${base}" stroke-dasharray="4 18" stroke-width="11" fill="none"/><g transform="translate(0 -35) scale(.8)">${star}</g>`;
const costumes=['',hat('#c53953','#8e293e','#fff4df'),hat('#714f9a','#4d386e','#e7c2ef'),
 `<path d="M-105 8L-131 -87L-55 -47L0 -134L53 -48L127 -86L106 8Q0 -24 -105 8Z" fill="#ffb951"/><path d="M-101 -9Q0 -40 102 -9" fill="none" stroke="#ffe59e" stroke-width="15"/><path d="M0 -92L22 -59L0 -34L-22 -59Z" fill="#d64c64"/>${[-130,0,130].map(x=>`<g transform="translate(${x} ${x?-90:-140}) scale(.72)">${star}</g>`).join('')}`,
 `<path fill="#623552" d="M-151 14V-32Q0 -100 151 -32V14Q0 -39 -151 14Z"/>${[-1,1].map(s=>`<g transform="translate(${s*67} -30) rotate(${s*10})"><ellipse rx="65" ry="59" fill="#cd7945"/><ellipse rx="50" ry="45" fill="#54cdd7"/><path d="M-35 -9Q-25 -33 5 -31M21 -22L24 -20" stroke="#cffffa" fill="none" stroke-width="9"/></g>`).join('')}<path d="M-12 -26Q0 -38 12 -26" stroke="#ffb962" stroke-width="14" fill="none"/>`
];
const outfitNames=L(['С бантиком','Клюква','Черника','Корона','Очки учёного'],['Just the bow','Cranberry','Blueberry','Crown','Lab goggles']);
const wear=(i,t)=>`<g stroke="#77334c" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" transform="${t}">${costumes[i]}</g>`;
const anchor='translate(1020 333) rotate(-5)';
function dress(){
 if(state.hat===4&&!state.badges.lab)state.hat=0;
 for(const [id,t] of [['room',anchor],['paintedTable','translate(430 275) rotate(-6) scale(.956)']]){
  $(id).querySelector('.accessory')?.remove();
  $(id).insertAdjacentHTML('beforeend',`<svg class="accessory" viewBox="0 0 1672 941" preserveAspectRatio="none" aria-hidden="true">${wear(state.hat,t)}</svg>`)
 }
 $('look').innerHTML=`<svg viewBox="686 104 680 680" aria-hidden="true"><image href="assets/winter.webp" width="1672" height="941"/>${wear(state.hat,anchor)}</svg>`;
 $('outfits').innerHTML=costumes.map((v,i)=>`<button data-look="${i}" aria-pressed="${i===state.hat}" ${i===4&&!state.badges.lab?'disabled':''}>${i?`<svg viewBox="-170 -210 340 260">${wear(i,'')}</svg>`:'<svg viewBox="-94 -70 188 140" stroke="#812a45" stroke-width="5" stroke-linejoin="round"><path d="M-5 -14L-41 49L-12 43L-2 64L9 -21M10 -13L53 42L24 40L16 62L-7 -16" fill="#db4552"/><path d="M0 -14Q-70 -96 -79 -28Q-85 28 0 -7Q78 25 77 -32Q72 -89 0 -14Z" fill="#ed5a5d"/><path d="M-56 -38Q-49 -50 -21 -24M31 -31Q53 -48 60 -34" fill="none" stroke="#ffac94" stroke-linecap="round"/><circle cy="-11" r="17" fill="#ff7966"/></svg>'}${i===4&&!state.badges.lab?L('Секрет λ','Secret λ'):outfitNames[i]}</button>`).join('');
 $('outfits').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
  state.hat=i;if(i)earn('ward');save();dress();fx('pop');$('outfits').children[i].focus({preventScroll:true})
 })
}
dress();
// Three objects in the illustration provide the combination.
const devices=L(['Экран','Цветы','Песочные часы','Рычаг'],['Monitor','Flowers','Hourglass','Lever']);
const riddles=L(['Найди зелёную волну на старом экране.','Теперь отыщи цветы, которые растут без солнца.','Где время пересыпается из одной колбы в другую?','Код — число цветов под стеклом, песочных часов и свечей на окне. Набери его и потяни рычаг.','Связь с Зеном установлена! В гардеробе появились очки учёного.'],['Find the green wave on an old screen.','Now find the flowers that grow without sunlight.','Where does time trickle from one glass bulb into another?','Count the flowers under glass, the hourglasses and the candles on the windowsill, in that order. Set the code and pull the lever.','Xen link established! Lab goggles unlocked in the wardrobe.']);
const lab=document.createElement('dialog');lab.id='laboratory';lab.setAttribute('aria-label',L('Лаборатория','Laboratory'));
lab.innerHTML=`<button class="hideBook" aria-label="${close}">×</button>
 <div id="labArt"><img alt="${L('Зимняя станция с порталом','Snowy research station with a portal')}" width="700" height="394">
 <div id="gateGlow"></div>
 ${[[10,53,14,21],[90,41,12,24],[25,46,6,12],[50.3,77,9,13]].map(([x,y,w,h],i)=>`<button aria-label="${devices[i]}" class="device" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`).join('')}</div>
 <div id="consolePanel"><strong></strong><p role="status"></p><div id="digits">${[0,1,2].map(i=>`<button aria-label="${L('Цифра','Digit')} ${i+1}"></button>`).join('')}<button id="activate" class="honey">${L('Рычаг','Lever')}</button></div>
 <div class="row"><button id="labHint">${L('Подсказка','Hint')}</button><button id="labReward">${L('Примерить очки','Try on goggles')}</button><button id="again">${L('Ещё раз','Play again')}</button></div></div>`;
doc.append(lab);dismiss(lab);
const panel=$('consolePanel'),clue=panel.querySelector('p'),dots=[...lab.querySelectorAll('.device')],wheels=[...$('digits').children].slice(0,3);
function refresh(){
 const i=state.step;
 panel.querySelector('strong').textContent='λ  /  '+L('Станция «Север»','North Station')+'   ·   '+Math.min(4,i+1)+' / 4';
 clue.textContent=riddles[i];$('digits').hidden=i!==3;
 $('labHint').hidden=i===4;$('labReward').hidden=$('again').hidden=i!==4;
 lab.classList.toggle('power',i===4);
 dots.forEach((b,j)=>{b.classList.remove('hint');b.disabled=j<i;b.classList.toggle('scanned',j<i)});
 wheels.forEach((b,j)=>{b.textContent=state.digits[j];b.setAttribute('aria-label',L('Цифра ','Digit ')+(j+1)+' · '+state.digits[j])});
 save()
}
function solve(j){
 if(j!==state.step){clue.textContent=L('Пока нет сигнала. ','No signal yet. ')+riddles[state.step];fx('pop');return}
 if(j===3&&state.digits.join('')!=='312'){clue.textContent=L('Код не подошёл. Сосчитай цветы, часы и свечи.','Wrong code. Count flowers, hourglasses and candles.');fx('pop');return}
 state.step++;fx(j===3?'bell':'gift');
 if(state.step===4){earn('lab');dress()}
 refresh()
}
dots.forEach((b,i)=>b.onclick=()=>solve(i));
$('activate').onclick=()=>solve(3);
wheels.forEach((b,i)=>b.onclick=()=>{state.digits[i]=(state.digits[i]+1)%10;refresh();fx('pop')});
$('labHint').onclick=()=>{
 dots[state.step]?.classList.add('hint');
 if(state.step===3)clue.textContent=L('Три цветка, одни часы и две свечи. Нажимай на цифры до 3 · 1 · 2.','Three flowers, one hourglass and two candles. Tap the digits until they read 3 · 1 · 2.')
};
$('labReward').onclick=()=>{lab.close();state.hat=4;earn('ward');save();dress();openBook(1)};
$('again').onclick=()=>{state.step=0;state.digits=[0,0,0];refresh()};
$('lambda').onclick=()=>{lab.querySelector('img').src='assets/lab.png';refresh();lab.showModal();fx('paper')};
})();




