// Each local profile has its own key space. The first keeps the original keys.
window.saveStore=(()=>{
 const manifest='haven.profiles.v1', temp=new Map();
 let durable=true;
 function read(key){
  if(temp.has(key))return temp.get(key);
  try{return localStorage.getItem(key)}catch{durable=false;return null}
 }
 function write(key,value){
  try{localStorage.setItem(key,value);temp.delete(key)}
  catch{temp.set(key,value);durable=false;window.dispatchEvent(new Event('storagefail'))}
 }
 const parse=(v,f)=>{try{return JSON.parse(v??'null')??f}catch{return f}};
 const accounts=parse(read(manifest),{active:'base',names:{base:''}});
 const id=accounts.active,prefix=id==='base'?'':'haven.'+id+'.';
 write(manifest,JSON.stringify(accounts));
 const keys=['medick.winter.v1','medick.winter.guests.v1','medick.lang','medick.silent','trail-0','trail-1','trail-2','haven.trail','haven.room','haven.board','haven.lights','haven.game','haven.tree','haven.snow','haven.lamp','haven.volume','haven.draft'];
 function getItem(k){return read(prefix+k)}
 function setItem(k,value){
  if(getItem(k)===String(value))return;
  write(prefix+k,String(value));window.dispatchEvent(new CustomEvent('saved',{detail:k}))
 }
 const json=(k,f)=>parse(getItem(k),f);
 const save=(k,v)=>setItem(k,JSON.stringify(v));
 const bool=(k,f)=>getItem(k)==null?f:getItem(k)==='true';
 function update(f){
  const next=parse(read(manifest),accounts);f(next);write(manifest,JSON.stringify(next));
  if(!durable)throw Error('storage');
  Object.assign(accounts,next)
 }
 function enter(pid){
  update(a=>{if(!Object.hasOwn(a.names,pid))throw Error('unknown');a.active=pid});
  const u=new URL(location);u.searchParams.delete('lang');u.hash='';history.replaceState(null,'',u.href);location.reload()
 }
 function create(name,data={'medick.lang':document.documentElement.lang}){
  const pid=crypto.randomUUID();
  for(const key of keys)if(typeof data[key]==='string')write('haven.'+pid+'.'+key,data[key]);
  update(a=>{a.names[pid]=name.trim().slice(0,30)});enter(pid)
 }
 function backup(){
  return JSON.stringify({format:'Medick/1',name:accounts.names[id],data:Object.fromEntries(keys.filter(k=>getItem(k)!=null).map(k=>[k,getItem(k)]))})
 }
 function restore(str){
  const {format,name,data}=JSON.parse(str);
  if(format!=='Medick/1'||typeof name!=='string'||!data||typeof data!=='object'||Array.isArray(data))throw Error('format');
  for(const [k,v] of Object.entries(data)){
   if(!keys.includes(k)||typeof v!=='string')throw Error('value');
   if(['haven.trail','haven.room','haven.board','haven.lights','medick.winter.v1','medick.winter.guests.v1'].includes(k)){
    const o=JSON.parse(v);
    if(!o||typeof o!=='object'||Array.isArray(o)!==k.startsWith('medick.'))throw Error('data');
    if(k==='medick.winter.v1'&&o.some(s=>!['tea','seal','snow','card','cathedral'].includes(s)))throw Error('seal');
    if(k==='medick.winter.guests.v1'&&o.some(s=>![0,1,2,3].includes(s)))throw Error('guest');
    if(k==='haven.board'&&(!Array.isArray(o.moves)||o.moves.length>1500||o.moves.some(m=>typeof m!=='string'||!/^[a-h][1-8][a-h][1-8][nbrq]?$/.test(m))))throw Error('moves')
   }else if(k==='haven.draft'?v.length>600:k==='medick.lang'?!['ru','en'].includes(v):k==='medick.silent'?!['yes','no'].includes(v):['haven.tree','haven.snow','haven.lamp'].includes(k)?!['true','false'].includes(v):!/^\d{1,6}$/.test(v))throw Error('setting')
  }
  create((name||'Medick').slice(0,26)+' ✦',data)
 }
 return {id,accounts,getItem,setItem,json,save,bool,enter,create,backup,restore,get durable(){return durable},rename(name){update(a=>a.names[id]=name.trim().slice(0,30))}}
})();
