(()=>{
 const endpoint=window.MEDICK?.mailOrigin||location.origin;
 const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
 async function request(key,action,options={}){
  if(location.protocol==='file:')throw Error('offline');
  const res=await fetch(endpoint+'/api/notes',{method:key?'POST':'GET',headers:key?{'Content-Type':'application/json',Authorization:'Bearer '+key}:{},body:key?JSON.stringify({...options,action}):undefined,credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(9000)});
  if(!res.ok)throw Error(String(res.status));
  return res.json()
 }
 function paint(container,items,owner=false,older=false){
  const scroll=container.scrollHeight,top=container.scrollTop;
  const en=document.documentElement.lang==='en';
  const lines=items.map(m=>{
   const note=document.createElement('article'),time=document.createElement('small'),text=document.createElement('div'),auth=m.author==='owner';
   note.className=auth?'fromFox':'fromGuest';
   time.textContent=(auth?'Medick  ✦':owner?m.name:en?'You':'Вы')+'   ·   '+new Date(m.time).toLocaleString(en?'en-GB':'ru-RU',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
   text.textContent=m.message;note.append(time,text);return note
  });
  container.replaceChildren(...lines);
  container.scrollTop=older?top+container.scrollHeight-scroll:container.scrollHeight
 }
 window.postOffice={random,request,paint}
})();
