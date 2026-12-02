'use strict';
/* ARASAAC / Sergio Palao. CC BY-NC-SA. Quelle: https://arasaac.org */
/* Seven original product pictures are local; other pictures use the ARASAAC API. */
(function(){
 const STORAGE_KEY='geld-arasaac-pictograms-map-v2';
 const IMAGE_CACHE='geld-arasaac-images-v2';
 const API='https://api.arasaac.org';
 const CDN='https://static.arasaac.org/pictograms';
 const LOCAL_IMAGES=Object.freeze({
  'Fußball':'fussball', 'Brezel':'brezel', 'Getränkedose':'getraenkedose',
  'Smiley-Anstecker':'smiley-anstecker', 'Fruchtgummi-Fläschchen':'fruchtgummi-flaeschchen',
  'Schaumkuss':'schaumkuss', 'Stiftebox':'stiftebox'
 });
 const ALIASES={
  'Anspitzer':['Anspitzer','Spitzer'], 'Apfelsaft':['Apfelsaft','Saft'],
  'Armband':['Armband','Armschmuck'], 'Armbanduhr':['Armbanduhr','Uhr'],
  'Baseballkappe':['Baseballkappe','Kappe','Mütze'],
  'Bonbons':['Bonbons','Bonbon'], 'Brausepulver':['Brausepulver','Brause','Süßigkeiten'],
  'Brotdose':['Brotdose','Lunchbox'], 'Brötchen':['Brötchen','Brot'],
  'Buntstifte':['Buntstifte','Farbstifte','Stifte'],
  'Burger und Pommes':['Hamburger','Pommes frites'], 'CD':['CD','Compact Disc'],
  'Comic-Heft':['Comic','Comic-Heft','Heft'], 'Eis am Stiel':['Eis am Stiel','Eis'],
  'Eisbecher':['Eisbecher','Eis'], 'Eiswaffel':['Eiswaffel','Eis'],
  'Fastfood-Menü':['Hamburger','Fastfood'], 'Fruchtgummi':['Gummibärchen','Süßigkeiten'],
  'Fruchtgummi-Fläschchen':['Gummibärchen','Fruchtgummi'],
  'Getränkedose':['Getränkedose','Dose'], 'Hausschuhe':['Hausschuhe','Pantoffeln'],
  'Hotdog':['Hotdog','Würstchen'], 'Inlineskates':['Inlineskates','Rollschuhe'],
  'Kaubonbon':['Kaubonbon','Bonbon'], 'Kapuzenpullover':['Kapuzenpullover','Pullover'],
  'Kurze Hose':['Kurze Hose','Shorts','Hose'], 'Lakritzschnecke':['Lakritz','Süßigkeiten'],
  'Limonadenkasten':['Getränkekasten','Limonade'], 'Locher':['Locher','Bürolocher'],
  'MP3-Player':['MP3-Player','Musikspieler'], 'Malkasten':['Malkasten','Wasserfarben'],
  'Müsliriegel':['Müsliriegel','Riegel'], 'Notizblock':['Notizblock','Block'],
  'Ohrringe':['Ohrringe','Ohrschmuck'], 'Ordner':['Ordner','Aktenordner'],
  'Radiergummi':['Radiergummi','Radierer'], 'Saftpackung':['Saftpackung','Saft'],
  'Schaumkuss':['Schaumkuss','Schokokuss','Süßigkeiten'],
  'Schokoladentafel':['Schokoladentafel','Schokolade'],
  'Smiley-Anstecker':['Anstecker','Smiley'], 'Sportschuhe':['Sportschuhe','Turnschuhe'],
  'Sprühflasche':['Sprühflasche','Spray'], 'Spülmittel':['Spülmittel','Seife'],
  'Stiftebox':['Federmäppchen','Stiftebox','Stifte'],
  'T-Shirt':['T-Shirt','Shirt'], 'Tacker':['Tacker','Heftgerät'],
  'Taucherbrille':['Taucherbrille','Tauchmaske'],
  'Toastbrot':['Toastbrot','Toast'], 'Tragetasche':['Tragetasche','Einkaufstasche'],
  'Tretroller':['Tretroller','Roller'], 'Winterjacke':['Winterjacke','Jacke'],
  'Wintermütze':['Wintermütze','Mütze'], 'Winterstiefel':['Winterstiefel','Stiefel']
 };
 let mapping={};
 try{mapping=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}');}catch{}
 const pending=new Map();
 const names=()=>[...new Set(Object.values(typeof PRODUCT_DATA!=='undefined'?PRODUCT_DATA:{}).flat().map(x=>x.name))].filter(name=>!Object.hasOwn(LOCAL_IMAGES,name));
 const norm=s=>String(s||'').toLocaleLowerCase('de-DE').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
 const urlFor=id=>`${CDN}/${id}/${id}_500.png`;
 const validId=id=>/^\d{3,9}$/.test(String(id));
 function scorePicture(item,query){
   const keywords=Array.isArray(item.keywords)?item.keywords:[];
   const words=keywords.map(k=>norm(k.keyword||k.meaning||''));
   const wanted=norm(query);
   if(words.some(w=>w===wanted))return 100;
   if(words.some(w=>w.length>1&&(w.includes(wanted)||wanted.includes(w))))return 50;
   return 0;
 }
 function persist(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(mapping));}catch{}}
 async function fetchResults(query){
   const encoded=encodeURIComponent(query);
   for(const suffix of [`/v1/pictograms/de/search/${encoded}`, `/api/pictograms/de/search/${encoded}`]){
    try{
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),7000);
      let r;
      try{r=await fetch(API+suffix,{mode:'cors',cache:'force-cache',signal:controller.signal});}
      finally{clearTimeout(timeout);}
      if(!r.ok)continue;
      const json=await r.json();
      if(Array.isArray(json)&&json.length)return json;
    }catch{}
   }
   return [];
 }
 async function findId(name){
   if(validId(mapping[name]))return mapping[name];
   if(pending.has(name))return pending.get(name);
   const promise=(async()=>{
     const queries=[...new Set(ALIASES[name]||[name])];
     let chosen=null;
     for(const term of queries){
       const results=await fetchResults(term);
       if(!results.length)continue;
       const scored=results.map((x,i)=>({x,i,score:scorePicture(x,term)}))
         .filter(x=>validId(x.x._id)).sort((a,b)=>b.score-a.score||a.i-b.i);
       if(scored.length){chosen=scored[0].x._id;break;}
     }
     if(chosen){mapping[name]=chosen;persist();return chosen;}
     return null;
   })();
   pending.set(name,promise);
   try{return await promise;}finally{pending.delete(name);}
 }
 async function cacheImage(id){
   if(!validId(id)||!('caches' in window))return false;
   const url=urlFor(id);
   try{
    const cache=await caches.open(IMAGE_CACHE);
    if(await cache.match(url))return true;
    let response;
    try{response=await fetch(url,{mode:'cors',credentials:'omit',cache:'force-cache'});}
    catch{response=await fetch(url,{mode:'no-cors',credentials:'omit',cache:'force-cache'});}
    if(!response || (!response.ok && response.type!=='opaque'))return false;
    await cache.put(url,response.clone());
    return true;
   }catch{return false;}
 }
 let syncPromise=null;
 let lastStatus={total:0,saved:0,missing:0,busy:false};
 function inform(){
   document.dispatchEvent(new CustomEvent('geld-arasaac-status',{detail:{...lastStatus}}));
   const el=document.getElementById('arasaacProgress');
   if(el)el.textContent=lastStatus.busy?`ARASAAC-Bilder: ${lastStatus.saved} von ${lastStatus.total} für offline gespeichert …`:
    `ARASAAC-Bilder: ${lastStatus.saved} von ${lastStatus.total} offline gespeichert${lastStatus.missing?` (${lastStatus.missing} nicht verfügbar)`:''}.`;
 }
 async function syncAll(){
  if(syncPromise)return syncPromise;
  syncPromise=(async()=>{
    const keys=names();
    lastStatus={total:keys.length,saved:0,missing:0,busy:true};inform();
    let cursor=0;
    async function worker(){
      while(cursor<keys.length){
        const n=keys[cursor++];
        const id=await findId(n);
        if(id && await cacheImage(id))lastStatus.saved++;
        else lastStatus.missing++;
        inform();
        // Refresh the visible product when its image was newly saved.
        const target=document.querySelector('.arasaac-product[data-name]');
        if(target&&target.dataset.name===n)paint(target,n);
      }
    }
    await Promise.all(Array.from({length:4},worker));
    lastStatus.busy=false;inform();
    return {...lastStatus};
  })();
  try{return await syncPromise;}finally{syncPromise=null;}
 }
 function paint(target,name){
   if(!target||!name)return;
   const id=mapping[name];
   const local=LOCAL_IMAGES[name];
   target.dataset.name=name;
   if(local||validId(id)){
      const url=local?`assets/${local}.png`:urlFor(id);
      // Do not touch a successfully loaded image on each UI rerender.
      target.innerHTML=`<img src="${url}" alt="" draggable="false" loading="eager"><span class="arasaac-fallback">${escapeHtml(name)}<small>Bild konnte nicht geladen werden.</small></span>`;
      const img=target.querySelector('img');
      img.onload=()=>target.classList.add('ready');
      img.onerror=()=>target.classList.remove('ready');
      if(img.complete&&img.naturalWidth)target.classList.add('ready');
      return;
   }
   target.classList.remove('ready');
   target.innerHTML=`<span class="arasaac-fallback">${escapeHtml(name)}<small>ARASAAC-Bild wird geladen …</small></span>`;
   findId(name).then(found=>{
     if(target.isConnected&&target.dataset.name===name){
       if(found){paint(target,name);cacheImage(found);}
       else target.innerHTML=`<span class="arasaac-fallback">${escapeHtml(name)}<small>Kein passendes ARASAAC-Bild gefunden.</small></span>`;
     }
   });
 }
 function escapeHtml(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');}
 window.ARASAAC_ART={paint,syncAll,status:()=>({...lastStatus}),lookup:name=>mapping[name]||null};
})();
