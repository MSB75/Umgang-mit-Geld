'use strict';
/* Eigenständige Offline-App: Lernstufen und Aufgabenkarten analog zu den hochgeladenen Arbeitsblättern. */
const LEVELS=[
 {id:'A',name:'Euro',description:'Ganze Euro-Beträge',bg:'#fff4b9',edge:'#d6c475',ink:'#243340',coins:[100,200,500,1000,2000,5000]},
 {id:'B',name:'Zehner-Cent',description:'10er-Cent-Beträge',bg:'#ffdeb3',edge:'#d9a56d',ink:'#243340',coins:[10,20,50]},
 {id:'C',name:'Einer-Cent',description:'1er-Cent-Beträge',bg:'#f9cce3',edge:'#d49aba',ink:'#243340',coins:[1,2,5]},
 {id:'D',name:'Cent',description:'10er- und 1er-Cent',bg:'#cfe8fa',edge:'#94b6d0',ink:'#243340',coins:[1,2,5,10,20,50]},
 {id:'E',name:'Euro + 10er-Cent',description:'Euro und 10er-Cent',bg:'#d9efc0',edge:'#98bd77',ink:'#243340',coins:[10,20,50,100,200,500,1000]},
 {id:'F',name:'Euro + Cent',description:'Euro und alle Cent',bg:'#ffda42',edge:'#baa01f',ink:'#243340',coins:[1,2,5,10,20,50,100,200,500,1000]},
 {id:'G',name:'Euro + Cent',description:'Übergang bei Cent',bg:'#b95212',edge:'#87370b',ink:'#fff',coins:[1,2,5,10,20,50,100,200,500,1000]},
 {id:'H',name:'Euro + Cent',description:'Übergang zum Euro',bg:'#c43539',edge:'#9c2225',ink:'#fff',coins:[1,2,5,10,20,50,100,200,500,1000,2000]},
 {id:'I',name:'Euro + Cent',description:'Alle Übergänge',bg:'#21558e',edge:'#153d69',ink:'#fff',coins:[1,2,5,10,20,50,100,200,500,1000,2000]},
 {id:'K',name:'Bis 100 Euro',description:'Euro und Cent bis 100€',bg:'#257b50',edge:'#145936',ink:'#fff',coins:[1,2,5,10,20,50,100,200,500,1000,2000,5000]}
];
const EXERCISES=[
 {id:'tausch',name:'Tauschübungen',icon:'⇄',short:'Anders legen'},
 {id:'paycard',name:'Kartei „Mit Geld bezahlen“',icon:'🛍️',short:'Waren bezahlen'},
 {id:'countnote',name:'Kartei „Geld zählen und notieren“',icon:'✍️',short:'Zählen und aufschreiben'},
 {id:'domino1',name:'Domino 1',icon:'🁢',short:'Geldbilder und Beträge'},
 {id:'duo1',name:'Duo 1',icon:'🃏',short:'Bild und Betrag zuordnen'},
 {id:'domino2',name:'Domino 2',icon:'🁦',short:'Geldbilder verbinden'},
 {id:'duo2',name:'Duo 2',icon:'🂠',short:'Geldbilder zuordnen'},
 {id:'dice1',name:'Würfelspiel 1',icon:'🎲',short:'Mit Geldbildern würfeln'},
 {id:'dice2',name:'Würfelspiel 2',icon:'🎲',short:'Zahlenwürfel kombinieren'},
 {id:'announce',name:'Bezahlen nach Ansage',icon:'🔊',short:'Hören und bezahlen'}
];
const PRODUCT_POOLS={
 veryLow:[['Keks','keks'],['Banane','banane'],['Apfel','apfel'],['Eis','eis'],['Radiergummi','radierer'],['Bleistift','bleistift'],['Lineal','lineal'],['Heft','heft']],
 low:[['Brot','brot'],['Milch','milch'],['Saft','saft'],['Schere','schere'],['Trinkflasche','flasche'],['Kappe','kappe'],['Heft','heft'],['Lineal','lineal']],
 medium:[['Ball','ball'],['Schulbuch','buch'],['Tasche','tasche'],['T-Shirt','tshirt'],['Uhr','uhr'],['Trinkflasche','flasche']],
 high:[['Tasche','tasche'],['Uhr','uhr'],['Schulbuch','buch'],['T-Shirt','tshirt'],['Ball','ball']],
 veryHigh:[['Uhr','uhr'],['Tasche','tasche'],['Schulbuch','buch'],['T-Shirt','tshirt']]
};
function productForAmount(amount,levelId,index){
 let pool;
 if(levelId==='A') pool=amount<=500?PRODUCT_POOLS.low:amount<=1000?PRODUCT_POOLS.medium:PRODUCT_POOLS.high;
 else if(levelId==='B'||levelId==='C'||levelId==='D') pool=amount<=100?PRODUCT_POOLS.veryLow:PRODUCT_POOLS.low;
 else if(levelId==='E'||levelId==='F'||levelId==='G'||levelId==='H'||levelId==='I') pool=amount<=250?PRODUCT_POOLS.low:amount<=1000?PRODUCT_POOLS.medium:PRODUCT_POOLS.high;
 else if(levelId==='K') pool=amount<=500?PRODUCT_POOLS.low:amount<=2000?PRODUCT_POOLS.medium:amount<=4000?PRODUCT_POOLS.high:PRODUCT_POOLS.veryHigh;
 else pool=PRODUCT_POOLS.medium;
 return pool[index%pool.length];
}
/* Vorgaben je Arbeitsblatt. In der PDF-Vorlage gibt es Tauschblätter für A–F; G–K sind hier passende Erweiterungen. */
const SWAP_SHEETS={
 A:[{label:'A1',amount:500,allowed:[100,200],rows:3},{label:'A2',amount:1000,allowed:[100,200,500],rows:3}],
 B:[{label:'B1',amount:50,allowed:[10,20],rows:3},{label:'B2',amount:100,allowed:[10,20,50],rows:4}],
 C:[{label:'C1',amount:5,allowed:[1,2],rows:3},{label:'C2',amount:10,allowed:[1,2,5],rows:4}],
 D:[{label:'D1',amount:20,allowed:[1,2,5,10],rows:4,min:3},{label:'D2',amount:50,allowed:[1,2,5,10,20],rows:4,min:4},{label:'D3',amount:100,allowed:[1,2,5,10,20,50],rows:4,min:4}],
 E:[{label:'E1',amount:200,allowed:[10,20,50,100],rows:4,min:3},{label:'E2',amount:500,allowed:[10,20,50,100,200],rows:4,min:4},{label:'E3',amount:1000,allowed:[10,20,50,100,200,500],rows:3,min:4}],
 F:[{label:'F1',amount:200,allowed:[1,2,5,10,20,50,100],rows:4,min:5},{label:'F2',amount:500,allowed:[1,2,5,10,20,50,100,200],rows:3,min:5}],
 G:[{label:'G1',amount:137,allowed:[1,2,5,10,20,50,100],rows:3,min:5},{label:'G2',amount:258,allowed:[1,2,5,10,20,50,100,200],rows:3,min:5}],
 H:[{label:'H1',amount:200,allowed:[10,20,50,100],rows:3,min:5},{label:'H2',amount:510,allowed:[10,20,50,100,200,500],rows:3,min:4}],
 I:[{label:'I1',amount:247,allowed:[1,2,5,10,20,50,100,200],rows:3,min:5},{label:'I2',amount:523,allowed:[1,2,5,10,20,50,100,200,500],rows:3,min:5}],
 K:[{label:'K1',amount:2000,allowed:[1,2,5,10,20,50,100,200,500,1000],rows:3,min:4},{label:'K2',amount:5000,allowed:[1,2,5,10,20,50,100,200,500,1000,2000],rows:3,min:4}]
};
/* Die Würfelnummern und die Anzahl der Würfel entsprechen der Tabelle auf Seite 255. */
const DICE1={A:[[1],[2]],B:[[3],[4],[5],[6]],C:[[7],[8],[9]],D:[[3,7],[4,8],[5,9],[6,7]],E:[[1,3],[2,4],[2,5],[2,6]],F:[[1,3,7],[2,5,8]],G:[[1,4,7,8]],H:[[2,3,5,9]],I:[[1,2,3,6,7,9]],K:[[1,3,5,7,8,10],[2,4,6,7,9,10]]};
/* Zahlenwürfel-Kombinationen entsprechend Seite 269; G, H und I sind zusätzliche Stufen. */
const DICE2={A:[[1,4],[2,4]],B:[[3,5],[3,6]],C:[[3,9],[3,10]],D:[[3,7],[3,8]],E:[[1,5],[2,6]],F:[[1,7],[2,8]],G:[[1,9],[2,10]],H:[[2,5],[1,6]],I:[[2,8],[1,7]],K:[[11,7],[12,8]]};
const f=v=>String(Math.floor(v/100))+','+String(v%100).padStart(2,'0')+'€';
const h=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const coinFile=v=>`assets/${v>=100?v/100+'-euro':v+'-cent'}.png`;
const coinImg=(v,cls='')=>`<img class="${cls}" src="${coinFile(v)}" alt="${f(v)}" draggable="false">`;
const pics=(list,css='')=>`<div class="coins ${css}">${list.map(v=>coinImg(v)).join('')}</div>`;
const sum=a=>a.reduce((x,y)=>x+y,0);
const one=arr=>arr[Math.floor(Math.random()*arr.length)];
const shuffle=(arr)=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const level=()=>LEVELS.find(x=>x.id===appState.levelId);
const exercisesForLevel=id=>EXERCISES.filter((e,i)=>!(['G','H','I'].includes(id)&&[0,1,8,9].includes(i))&&!(id==='K'&&i===0));
const exercise=()=>exercisesForLevel(appState.levelId).find(x=>x.id===appState.exerciseId);
const lvlStyle=l=>`--level:${l.bg};--level-border:${l.edge};--level-ink:${l.ink}`;
let speechEnabled=true;try{speechEnabled=localStorage.getItem('geld-suite-speech')!=='off'}catch{}
let appState={name:'',levelId:null,exerciseId:null,view:'home',tasks:[],index:0,answers:[],rounds:[],selectedDices:0,notice:'',duoSelected:null,duoMatched:[],dominoPlaced:0,pendingExport:null};
const app=document.querySelector('#app');
function speak(t){if(!speechEnabled||!('speechSynthesis' in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.rate=.85;const voices=speechSynthesis.getVoices();u.voice=voices.find(v=>v.lang==='de-DE'&&v.localService)||voices.find(v=>v.lang.startsWith('de'))||null;speechSynthesis.speak(u)}catch{}}
function voiceLabel(){const el=document.querySelector('#speechToggle');el.setAttribute('aria-pressed',String(speechEnabled));document.querySelector('#speechIcon').textContent=speechEnabled?'🔊':'🔇';document.querySelector('#speechLabel').textContent=speechEnabled?'Sprache an':'Sprache aus'}
function coinsFor(amount,denoms){const all=[...denoms].sort((a,b)=>b-a);let rest=amount;const result=[];for(const d of all){while(rest>=d){result.push(d);rest-=d;}}return rest===0?result:[]}
function variedCoins(amount,denoms,variation=0){let pieces=coinsFor(amount,denoms);const order=[...denoms].sort((a,b)=>a-b);for(let step=0;step<variation+1;step++){const candidates=pieces.map((v,i)=>({v,i,smaller:order.filter(s=>s<v&&v%s===0&&v/s<=5)})).filter(x=>x.smaller.length);if(!candidates.length)break;const c=candidates[(step+variation)%candidates.length],smaller=c.smaller[0],n=c.v/smaller; if(pieces.length+n-1>21)break;pieces.splice(c.i,1,...Array(n).fill(smaller));}return pieces.sort((a,b)=>b-a)}
function countCoinsForLevel(l,amount,index){
 if(l.id==='A'){
  const base=coinsFor(amount,[1000,500,200,100]);
  if(index%4===0)return base;
  if(index%4===1)return variedCoins(amount,[500,200,100],1);
  if(index%4===2)return coinsFor(amount,[1000,500,200,100]);
  return variedCoins(amount,[1000,500,200,100],1);
 }
 return variedCoins(amount,l.coins,index%3);
}
// Ein Ansage-Durchgang verwendet unterschiedliche, für die Niveaustufe legbare Beträge.
function announcementAmounts(l){
 const fromSheets=[...(SOURCE_DATA.count[l.id]||[]),...(SOURCE_DATA.pay[l.id]||[])];
 const pool=new Set(fromSheets.filter(v=>v>0&&coinsFor(v,l.coins).length>0));
 const intervals={A:[100,2000,100],B:[10,100,10],C:[1,20,1],D:[11,99,1],E:[110,990,10],F:[101,1999,1],G:[101,1999,1],H:[110,1990,10],I:[101,1999,1],K:[110,9999,1]};
 const [min,max,step]=intervals[l.id];
 // Ergänzung nur bei zu wenigen unterschiedlichen Beträgen aus der Vorlage.
 for(let value=min;value<=max&&pool.size<35;value+=step){
  if(coinsFor(value,l.coins).length>0)pool.add(value);
 }
 const key='geld-suite-ansage-letzte-'+l.id;
 let previous=[];try{previous=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
 const all=[...pool],novel=shuffle(all.filter(v=>!previous.includes(v))),recent=shuffle(all.filter(v=>previous.includes(v)));
 const chosen=[...novel,...recent].slice(0,10);
 try{localStorage.setItem(key,JSON.stringify(chosen))}catch{}
 return chosen;
}
function current(){return appState.tasks[appState.index]}
function answer(){if(!appState.answers[appState.index])appState.answers[appState.index]={money:[],text:'',done:false};return appState.answers[appState.index]}
function parseAmount(s){const raw=String(s).trim().replaceAll('€','').replaceAll(' ','');if(!/^\d+(?:[,.]\d{1,2})?$/.test(raw))return null;const [eu,c='']=raw.replace('.',',').split(',');return Number(eu)*100+Number((c+'00').slice(0,2))}
function description(t){if(t.type==='tausch')return `Tausche ${f(t.amount)} mit den angegebenen Geldstücken.`;if(t.type==='paycard')return `${t.product} kostet ${f(t.amount)}.`;if(t.type==='countnote')return `Zähle das abgebildete Geld (${t.coins.map(f).join(' + ')}).`;if(t.type==='announce')return `Ansage: ${f(t.amount)}.`;if(t.type==='dice1')return t.roll?`Würfelrunde ${t.number}: ${t.roll.numbers.map((n,i)=>'Würfel '+n+' ['+t.roll.faces[i].map(f).join(' + ')+']').join('; ')}.`:`Würfelrunde ${t.number}, nicht gewürfelt.`;if(t.type==='dice2')return t.roll?`Würfelrunde ${t.number}: Würfel ${t.roll.numbers[0]} (${t.roll.values[0]}) und Würfel ${t.roll.numbers[1]} (${t.roll.values[1]}).`:`Würfelrunde ${t.number}, nicht gewürfelt.`;return exercise().name}
function start(){if(!level()||!exercise())return;appState.view='exercise';appState.index=0;appState.notice='';appState.selectedDices=0;makeTasks();window.scrollTo(0,0)}
function makeTasks(){appState.archivedRolls=[];appState.sessionId=Date.now().toString(36)+Math.random().toString(36).slice(2);const l=level(),eid=appState.exerciseId;let tasks=[];
 if(eid==='tausch')for(const sheet of SWAP_SHEETS[l.id])for(let n=0;n<sheet.rows;n++)tasks.push({type:eid,sheet:sheet.label,number:n+1,amount:sheet.amount,allowed:sheet.allowed,min:sheet.min||0});
 if(eid==='paycard')tasks=SOURCE_DATA.pay[l.id].map((amount,i)=>({type:eid,number:i+1,amount,product:PRODUCT_DATA[l.id][i].name,image:PRODUCT_DATA[l.id][i].src}));
 if(eid==='countnote')tasks=SOURCE_DATA.count[l.id].map((amount,i)=>({type:eid,number:i+1,amount,coins:countCoinsForLevel(l,amount,i)}));
 if(eid==='announce')tasks=announcementAmounts(l).map((amount,i)=>({type:eid,number:i+1,amount}));
 if(eid==='dice1'||eid==='dice2')tasks=Array.from({length:4},(_,i)=>({type:eid,number:i+1,roll:null}));
 if(eid==='domino1'||eid==='domino2'){
  const chain=SOURCE_DATA.domino[l.id],type=eid;
  const tiles=buildDomino(chain,eid==='domino2'); tasks=[{type,chain,tiles,order:shuffle(tiles.slice(1).map(t=>t.id)),placed:['start'],remaining:tiles.slice(1).map(t=>t.id),open:chain[0],number:1,errors:0,errorByStep:{}}];
 }
 if(eid==='duo1'||eid==='duo2'){
  const values=SOURCE_DATA.domino[l.id].slice(0,6),type=eid;
  const cards=shuffle(values.flatMap((amount,i)=>[{id:'left'+i,side:'money',amount,pair:i,coins:variedCoins(amount,l.coins,0)},{id:'right'+i,side:eid==='duo1'?'text':'money',amount,pair:i,coins:variedCoins(amount,l.coins,2)}]));
  tasks=[{type,cards,number:1,errors:0}];
 }
 appState.tasks=tasks;appState.answers=tasks.map(()=>({money:[],text:'',done:false}));appState.index=0;appState.duoMatched=[];appState.duoSelected=null;appState.dominoPlaced=0;render();
}
function buildDomino(chain,moneyRight){const cards=[{id:'start',start:true,right:chain[0]}];for(let i=0;i<chain.length;i++)cards.push({id:'d'+i,left:chain[i],right:chain[i+1]??null,end:i===chain.length-1});return cards;}
function go(delta){normalizeWritten();const target=appState.index+delta;if(target<0||target>=appState.tasks.length)return;if(appState.exerciseId==='dice1'||appState.exerciseId==='dice2'){if(delta>0&&!current().roll){appState.notice='Würfle zuerst.';render();return;}}answer().done=true;appState.index=target;appState.notice='';render();window.scrollTo(0,0);}
function finish(){if(appState.exerciseId.startsWith('dice')&&!current().roll){appState.notice='Würfle zuerst.';render();return;}normalizeWritten();answer().done=true;appState.view='finish';appState.notice='';render();window.scrollTo(0,0);}
function moneyAdd(v){answer().money.push(v);appState.notice='';render();}
function removeMoney(){answer().money.pop();render();}
function resetMoney(){answer().money=[];render();}
function setText(value){answer().text=value;persistHistory();}
function normalizeWritten(){if(!['countnote','dice1','dice2'].includes(appState.exerciseId))return;const a=answer(),value=parseAmount(a.text);if(value!==null&&a.text.trim()){a.text=f(value);const field=document.querySelector('#answerAmount');if(field)field.value=a.text;}}
function home(){appState.view='home';appState.notice='';render();window.scrollTo(0,0)}
function swapChoices(t){return t.allowed;}
function die1Faces(number){
 const multi=(v,n)=>Array(n).fill(v);
 const faces={
  1:[1,2,3,4,5,6].map(n=>multi(100,n)),
  2:[[200,100,200,200],[100,100,200],[200,100,200],[500,100],[500,200,100],[500,200,200]],
  3:[1,2,3,4,5,6].map(n=>multi(10,n)),
  4:[[20],[20,10],[20,20],[20,20,10],[20,20,20],[50,20]],
  5:[[20,10],[20,20],[20,20,10],[20,20,20],[20,10,20,20],[20,20,20,10,20]],
  6:[[20,10],[20,20],[20,20,10],[50,10],[50,20],[50,20,10]],
  7:[1,2,3,4,5,6].map(n=>multi(1,n)),
  8:[[2],[2,2],[2,2,2],[2,2,2,2],[5],[5,2]],
  9:[[1,1],[2,1],[2,2],[5],[5,1],[5,2]],
  10:[[500,1000],[1000],[1000,2000],[2000],[500,2000],[2000,1000]]
 };return faces[number]||faces[1];
}
function die2Faces(number){const defs={1:[2,3,4,5,6,7],2:[9,7,6,4,5,8],3:[0,0,0,0,0,0],4:[0,0,0,0,0,0],5:[10,20,30,40,50,60],6:[40,50,60,70,80,90],7:[17,24,58,63,42,39],8:[87,44,78,65,98,59],9:[2,4,6,7,5,3],10:[1,6,8,9,7,5],11:[32,83,46,97,75,64],12:[92,29,76,58,97,67]};return defs[number]||defs[1]}
function parseDice2(values,numbers){const [a,b]=values;const [da,db]=numbers;
 if(da===3||da===4)return b; // Centbeträge mit führendem 0-/00-Würfel
 if(db===3||db===4)return a*100;
 if(da===11||da===12)return a*100+b;
 return a*100+b;}
function roll(){persistHistory();const t=current(),eid=appState.exerciseId,nums=(eid==='dice1'?DICE1:DICE2)[level().id][appState.selectedDices];if(!nums)return;
 if(t.roll){const previous=protocolRecords()[appState.index];if(previous.attempted)appState.archivedRolls.push({...previous,title:previous.title+' (erneuter Wurf)' });}
 if(eid==='dice1'){const values=nums.map(n=>one(die1Faces(n)));t.roll={numbers:nums,faces:values,total:sum(values.map(sum))};}
 else{const values=nums.map(n=>one(die2Faces(n)));t.roll={numbers:nums,values,total:parseDice2(values,nums)};}
 answer().money=[];answer().text='';appState.notice='';render();if(eid==='dice1')speak('Lege das gewürfelte Geld. Zähle selbst und schreibe den Betrag.');else speak('Rechne den gewürfelten Betrag aus, lege das Geld und schreibe ihn auf.');}
function changeDice(i){appState.selectedDices=i;makeTasks();}
function spoken(v){let e=Math.floor(v/100),c=v%100;return [e?`${e} Euro`:null,c?`${c} Cent`:null].filter(Boolean).join(' und ')||'null Euro';}
function sayTask(){const t=current();if(t.type==='announce')speak('Bitte bezahle '+spoken(t.amount)+'.');else if(t.type==='tausch')speak('Lege '+spoken(t.amount)+' anders.');else if(t.type==='paycard')speak(t.product+' kostet '+spoken(t.amount)+'. Bezahle mit passendem Geld.');else if(t.type==='countnote')speak('Zähle das Geld und schreibe den Betrag auf.');else speak('Lies die Aufgabe und lege das Geld.');}
function dominoPick(id){const t=current();if(!t.remaining.includes(id))return;const tile=t.tiles.find(x=>x.id===id);if(tile.left!==t.open){t.errors=(t.errors||0)+1;const step=t.placed.length;t.errorByStep[step]=(t.errorByStep[step]||0)+1;appState.notice='Dieser Stein passt noch nicht. Versuche einen anderen.';render();return;}t.placed.push(id);t.remaining=t.remaining.filter(x=>x!==id);t.open=tile.right;appState.dominoPlaced=t.placed.length-1;appState.notice='';render();}
function duoPick(id){const t=current(),card=t.cards.find(c=>c.id===id);if(!card||appState.duoMatched.includes(card.pair))return;
 if(appState.duoSelected===null){appState.duoSelected=id;render();return;}if(id===appState.duoSelected){appState.duoSelected=null;render();return;}
 const selected=t.cards.find(c=>c.id===appState.duoSelected);
 if(selected.pair===card.pair&&(selected.side!==card.side||appState.exerciseId==='duo2')){appState.duoMatched.push(card.pair);appState.notice='Ein Paar gefunden!';}else{t.errors=(t.errors||0)+1;appState.notice='Versuche es mit einem anderen Paar.';}
 appState.duoSelected=null;render();}
function progress(){const x=appState.index+1,n=appState.tasks.length;return `${x} / ${n}`;}
function boardCoins(list,cls=''){return pics(list,cls)}
function moneyMatrix(list,cls=''){
 const count=list.length||1;
 const columns=count<=2?count:count<=4?2:count<=9?3:4;
 const rows=Math.ceil(count/columns);
 return `<div class="coins money-matrix ${cls}" style="--money-cols:${columns};--money-rows:${rows}" aria-label="${list.map(f).join(', ')}">${list.map(v=>coinImg(v)).join('')}</div>`;
}

function moneyPalette(denoms){return `<div class="money-palette">${[...denoms].sort((a,b)=>b-a).map(v=>`<button class="money-btn" data-money="${v}" aria-label="${f(v)} hinzufügen">${coinImg(v)}<span>${f(v)}</span></button>`).join('')}</div>`;}
function answerMoney(){return `<div class="placed-money" aria-label="Von dir gelegtes Geld">${answer().money.length?pics(answer().money,'answer-coins'):'<span class="muted">Lege hier dein Geld ab.</span>'}</div><div class="answer-actions"><button class="soft" data-act="undo">↶ Zurück</button><button class="soft" data-act="clear">✕ Alles weg</button></div>`;}
function amountInput(label='Dein Ergebnis'){return `<label class="input-label" for="answerAmount">${label}</label><input id="answerAmount" type="text" inputmode="decimal" autocomplete="off" placeholder="0,00€" value="${h(answer().text)}" aria-label="${label}"><p class="muted">Schreibe den Betrag mit Komma, zum Beispiel 3,50€.</p>`;}
function dieFaceHtml(v,n){if(appState.exerciseId==='dice1')return `<div class="die-face-coins">${moneyMatrix(v,'die-coins')}</div>`;const digits=n===4?'00':n===3?'0,':n===11||n===12?`${v},`:n===1||n===2?`${v},`:String(v).padStart(2,'0');return `<span class="die-digits">${h(digits)}</span>`;}
function dominoCardHtml(t,isStart=false){const is2=appState.exerciseId==='domino2',moneyHalf=(n,variation=0)=>moneyMatrix(variedCoins(n,level().coins,variation),'domino-coins');return `<div class="domino-card ${isStart?'start-domino':''}" aria-label="Domino-Stein"><div class="domino-half">${t.start?'<span class="start-arrow" aria-label="Start">➜</span>':moneyHalf(t.left)}</div><div class="domino-half">${t.end?'<span class="end-smile" aria-label="Ziel">☺</span>':is2?moneyHalf(t.right,2):`<strong class="domino-amount">${f(t.right)}</strong>`}</div></div>`;}
function taskHtml(t){const eid=t.type,l=level();
 if(eid==='tausch')return `<section class="task-card"><div class="task-top"><h2>Tausche das Geld anders.</h2><button class="listen" data-act="speak">🔊</button></div><div class="sheet-code">${t.sheet} · Aufgabe ${t.number}</div><div class="task-rule">Benutze nur dieses Geld: ${t.allowed.map(v=>coinImg(v)).join('')}</div>${t.min?`<p class="task-hint">Benutze mindestens ${t.min} Geldstücke.</p>`:''}<div class="swap-zone"><div class="swap-source"><span class="overline">Ich tausche</span>${coinImg(t.amount)}<b>${f(t.amount)}</b></div><span class="big-arrow">⇄</span><div class="swap-result"><span class="overline">Ich lege anders</span>${answerMoney()}</div></div><div class="task-bottom"><h3>Wähle Münzen und Scheine:</h3>${moneyPalette(swapChoices(t))}</div></section>`;
 if(eid==='paycard')return `<section class="task-card"><div class="task-top"><h2>Mit Geld bezahlen</h2><button class="listen" data-act="speak">🔊</button></div><div class="sheet-code">${l.id}${t.number}</div><div class="product-hero"><div class="arasaac-product" role="img" aria-label="${h(t.product)}" data-name="${h(t.product)}"><span class="arasaac-fallback">${h(t.product)}</span></div><div class="product-price"><b>${h(t.product)}</b><span>${f(t.amount)}</span></div></div><h3>Lege den Preis mit Geld.</h3>${answerMoney()}${moneyPalette(l.coins)}</section>`;
 if(eid==='countnote')return `<section class="task-card"><div class="task-top"><h2>Geld zählen und notieren</h2><button class="listen" data-act="speak">🔊</button></div><div class="sheet-code">${l.id}${t.number}</div><p class="task-hint">Zähle die Münzen und Scheine. Schreibe den Betrag auf.</p><div class="count-money">${boardCoins(t.coins,'count-coins')}</div><div class="write-area">${amountInput()}</div></section>`;
 if(eid==='domino1'||eid==='domino2'){
   const placed=t.placed.map(id=>t.tiles.find(x=>x.id===id)),remaining=t.remaining.map(id=>t.tiles.find(x=>x.id===id));
   return `<section class="task-card"><div class="task-top"><h2>${exercise().name}</h2><span class="count-chip">${appState.dominoPlaced} / ${t.tiles.length-1} angelegt</span></div><p class="task-hint">Tippe den passenden nächsten Dominostein an. Die Karten liegen offen.</p><h3 class="subhead">Deine Reihe</h3><div class="domino-run">${placed.map(x=>dominoCardHtml(x,true)).join('')}</div><h3 class="subhead">Freie Karten</h3><div class="domino-pool">${shuffleOnceDomino(t).map(x=>`<button class="domino-tile-btn" data-domino="${x.id}">${dominoCardHtml(x)}</button>`).join('')}</div>${appState.notice?`<p class="feedback">${h(appState.notice)}</p>`:''}</section>`;
 }
 if(eid==='duo1'||eid==='duo2')return `<section class="task-card"><div class="task-top"><h2>${exercise().name}</h2><span class="count-chip">${appState.duoMatched.length} / 6 Paare</span></div><p class="task-hint">Alle Karten liegen offen. Wähle zwei passende Karten aus.</p><div class="duo-grid">${t.cards.map(c=>`<button class="duo-card ${appState.duoMatched.includes(c.pair)?'matched':''} ${appState.duoSelected===c.id?'picked':''}" data-duo="${c.id}" ${appState.duoMatched.includes(c.pair)?'disabled':''}><span class="duo-content">${c.side==='text'?`<strong>${f(c.amount)}</strong>`:boardCoins(c.coins,'duo-coins')}</span></button>`).join('')}</div>${appState.notice?`<p class="feedback">${h(appState.notice)}</p>`:''}</section>`;
 if(eid==='dice1'||eid==='dice2'){
   const numbers=(eid==='dice1'?DICE1:DICE2)[l.id][appState.selectedDices];
   return `<section class="task-card"><div class="task-top"><h2>${exercise().name}</h2><button class="primary" data-act="roll">🎲 Würfeln</button></div><p class="task-hint">${eid==='dice1'?'Würfle. Lege die gewürfelten Münzen und Scheine. Zähle das Geld und notiere den Betrag.':'Würfle. Lege das Geld und schreibe den gewürfelten Betrag auf.'}</p><div class="dice-select"><label for="diceConfig">Würfelkombination</label><select id="diceConfig">${(eid==='dice1'?DICE1:DICE2)[l.id].map((arr,i)=>`<option value="${i}" ${appState.selectedDices===i?'selected':''}>${i+1}: Würfel ${arr.join(' + ')}</option>`).join('')}</select></div><div class="dice-grid dice-grid-${numbers.length}">${numbers.map((n,i)=>`<div class="die-wrap"><div class="die-label">Würfel ${n}</div><button type="button" class="picture-die" ${eid==='dice1'&&t.roll?`data-zoom="${i}" aria-label="Würfel ${n} vergrößern"`:'disabled'}>${t.roll?dieFaceHtml(eid==='dice1'?t.roll.faces[i]:t.roll.values[i],n):'<span class="die-empty">?</span>'}</button></div>`).join('')}</div>${eid==='dice1'&&t.roll?'<p class="muted dice-zoom-hint">🔍 Tippe auf einen Würfel, um ihn zu vergrößern.</p>':''}<h3 class="subhead">Lege das Geld</h3>${answerMoney()}${moneyPalette(l.coins)}<div class="write-area">${amountInput('Gewürfelter Betrag')}</div></section>`;
 }
 if(eid==='announce')return `<section class="task-card"><div class="task-top"><h2>Bezahlen nach Ansage</h2><button class="listen" data-act="speak">🔊</button></div><p class="task-hint">Höre den Betrag und lege das Geld. Die Kontrolle steht später nur im Protokoll.</p><button class="announcement" data-act="speak">🔊 Betrag anhören</button>${answerMoney()}${moneyPalette(l.coins)}</section>`;
 return '';
}
let fixedDominoOrder=[];
function shuffleOnceDomino(t){return t.order.filter(id=>t.remaining.includes(id)).map(id=>t.tiles.find(x=>x.id===id));}
function exerciseView(){const l=level(),e=exercise(),t=current(),idx=appState.index,n=appState.tasks.length;app.style.setProperty('--level',l.bg);app.style.setProperty('--level-border',l.edge);
 const single=['domino1','domino2','duo1','duo2'].includes(e.id);
 const complete=e.id.startsWith('domino')?t.remaining.length===0:e.id.startsWith('duo')?appState.duoMatched.length===6:true;
 app.innerHTML=`<div class="work-head"><div class="work-ident"><span class="level-tag" style="${lvlStyle(l)}"><b>${l.id}</b> ${l.name}</span><div><h1>${e.name}</h1><p>${e.short}</p></div></div><button class="outline icon-only icon-big" data-act="menu" aria-label="Zurück zu den Übungen">⌂</button></div><div class="task-progress"><span>${single?'Spiel':'Aufgabe'} <strong>${single?'1 / 1':progress()}</strong></span><div class="progress-track"><div style="width:${(idx+1)/n*100}%"></div></div><span>${n} ${single?'Spiel':'Aufgaben'}</span></div>${taskHtml(t)}<nav class="exercise-nav"><button class="outline" data-act="prev" ${idx===0?'disabled':''}>◀ Zurück</button><span class="muted">${appState.notice&&!['domino1','domino2','duo1','duo2'].includes(e.id)?h(appState.notice):' '}</span><button class="primary" data-act="${idx===n-1?'finish':'next'}" ${complete?'':'disabled'}>${idx===n-1?'✓ Übung abschließen':'Weiter ▶'}</button></nav>`;
 const inp=document.querySelector('#answerAmount');if(inp){inp.addEventListener('input',e=>setText(e.target.value));inp.addEventListener('blur',normalizeWritten);}
 const select=document.querySelector('#diceConfig');if(select)select.addEventListener('change',e=>{const newIndex=Number(e.target.value);if(newIndex!==appState.selectedDices)changeDice(newIndex)});
 if(e.id==='announce' && !t.announced){t.announced=true;setTimeout(()=>{if(appState.view==='exercise'&&current()===t)sayTask()},100)}
}
function homeView(){app.innerHTML=`<div class="intro intro-big"><h1>Niveaustufe wählen</h1><p>Tippe auf eine Stufe. Danach erscheinen die passenden Übungen.</p></div><section class="panel selection-panel"><div class="levels levels-large">${LEVELS.map(l=>`<button class="level" style="${lvlStyle(l)}" data-level="${l.id}" aria-pressed="${appState.levelId===l.id}"><strong>${l.id}</strong><span class="level-images">${(l.coins.includes(100)?coinImg(100):'')+(l.coins.includes(10)?coinImg(10):'')+(l.coins.includes(1)?coinImg(1):'')}</span><b>${l.name}</b><small>${l.description}</small></button>`).join('')}</div></section>`;}
function exerciseMenuView(){const l=level();app.innerHTML=`<div class="intro intro-big"><div class="menu-head"><button class="outline icon-only icon-big" data-act="home" aria-label="Zurück zur Stufenauswahl">⌂</button><div><h1>Übung wählen</h1><p>Niveau <span class="level-tag" style="${lvlStyle(l)}"><b>${l.id}</b> ${l.name}</span></p></div></div></div><section class="panel selection-panel"><div class="exercise-list exercise-large">${exercisesForLevel(l.id).map(e=>`<button class="exercise-card" data-exercise="${e.id}" aria-pressed="${appState.exerciseId===e.id}"><span class="exercise-icon">${e.icon}</span><span><b>${e.name}</b><small>${e.short}</small></span></button>`).join('')}</div><div class="selection-actions"><button class="primary start-btn" data-act="start" ${exercise()?'':'disabled'}>▶</button></div></section>`;}
function moneySummary(values){
 if(!values?.length)return 'keine';
 const grouped=new Map();for(const v of values)grouped.set(v,(grouped.get(v)||0)+1);
 return [...grouped.entries()].sort((a,b)=>b[0]-a[0]).map(([v,n])=>n+' × '+f(v)).join(' + ');
}
function sampleSwapSolution(t){
 const all=[...t.allowed].sort((a,b)=>b-a);
 let sample=coinsFor(t.amount,all);
 if(!sample.length)return [];
 for(let i=0;sample.length<(t.min||0)&&i<100;i++){
  let changed=false;
  for(let j=0;j<sample.length&&!changed;j++){
   const larger=sample[j];
   for(const smaller of all.filter(v=>v<larger)){
    const remainder=coinsFor(larger-smaller,all.filter(v=>v<larger));
    if(remainder.length){sample.splice(j,1,smaller,...remainder);changed=true;break;}
   }
  }
  if(!changed)break;
 }
 return sample;
}
function protocolRecords(){
 const eid=appState.exerciseId,tasks=appState.tasks;
 if(eid==='domino1'||eid==='domino2'){
  const t=current(),done=t.remaining.length===0;
  return [{title:'Domino',prompt:'Geldkarten passend anlegen',result:`${t.placed.length-1} von ${t.tiles.length-1} Karten angelegt`,solution:`Richtige Reihenfolge: Start → ${t.chain.map(f).join(' → ')} → Ziel`,control:done?'richtig / vollständig':'noch nicht vollständig',errors:t.errors||0,errorDetails:Object.keys(t.errorByStep||{}).length?'Falsche Kartenwahl vor Karte '+Object.entries(t.errorByStep).sort((a,b)=>Number(a[0])-Number(b[0])).map(([k,v])=>k+': '+v).join('; '):''}];
 }
 if(eid==='duo1'||eid==='duo2'){
  const t=current(),pairs=[...new Map(t.cards.map(c=>[c.pair,c.amount])).values()],full=appState.duoMatched.length===6;
  return [{title:'Duo',prompt:'Passende Geldkarten und Beträge zuordnen',result:`${appState.duoMatched.length} von 6 Paaren gefunden`,solution:`6 passende Paare: ${pairs.map(f).join(', ')}`,control:full?'richtig / vollständig':'noch nicht vollständig',errors:t.errors||0}];
 }
 return tasks.map((t,i)=>{
  const a=appState.answers[i]||{money:[],text:''},taskLabel=t.sheet?`${t.sheet} – Aufgabe ${t.number}`:`Aufgabe ${i+1}`;
  let result='',solution='',control='';
  if(eid==='tausch'){
   const sumMoney=sum(a.money),validValues=a.money.every(v=>t.allowed.includes(v)),correct=sumMoney===t.amount&&validValues&&a.money.length>=(t.min||0);
   const sample=sampleSwapSolution(t);
   result=a.money.length?`${moneySummary(a.money)} = ${f(sumMoney)}`:'Kein Geld gelegt';
   solution=`${f(t.amount)}; möglich: ${moneySummary(sample)}${t.min?' (mindestens '+t.min+' Geldstücke)':''}`;
   control=correct?'richtig':'nicht richtig';
  }else if(eid==='paycard'){
   const v=sum(a.money);
   result=a.money.length?`${moneySummary(a.money)} = ${f(v)}`:'Kein Geld gelegt';
   solution=`${t.product}: ${f(t.amount)}; möglich: ${moneySummary(coinsFor(t.amount,level().coins))}`;
   control=a.money.length&&v===t.amount?'richtig':'nicht richtig';
  }else if(eid==='countnote'){
   result=a.text?.trim()||'Keine Eingabe';solution=f(t.amount);
   control=parseAmount(a.text)===t.amount?'richtig':'nicht richtig';
  }else if(eid==='announce'){
   const v=sum(a.money);result=a.money.length?`${moneySummary(a.money)} = ${f(v)}`:'Kein Geld gelegt';
   solution=`angesagt: ${f(t.amount)}; möglich: ${moneySummary(coinsFor(t.amount,level().coins))}`;
   control=a.money.length&&v===t.amount?'richtig':'nicht richtig';
  }else if(eid==='dice1'){
   const rollTotal=t.roll?.total;
   result=`Geld: ${a.money.length?moneySummary(a.money)+' = '+f(sum(a.money)):'nicht gelegt'}; notiert: ${a.text?.trim()||'Keine Eingabe'}`;
   solution=rollTotal==null?'Nicht gewürfelt':`${f(rollTotal)}; gewürfelt: ${t.roll.faces.map(face=>moneySummary(face)).join(' | ')}`;
   control=rollTotal==null?'nicht gewürfelt':`Geld ${a.money.length&&sum(a.money)===rollTotal?'richtig':'nicht richtig'}; Notiert ${parseAmount(a.text)===rollTotal?'richtig':'nicht richtig'}`;
  }else if(eid==='dice2'){
   result=`Geld: ${a.money.length?moneySummary(a.money)+' = '+f(sum(a.money)):'nicht gelegt'}; notiert: ${a.text?.trim()||'Keine Eingabe'}`;solution=t.roll?f(t.roll.total):'Nicht gewürfelt';
   control=t.roll?`Geld ${a.money.length&&sum(a.money)===t.roll.total?'richtig':'nicht richtig'}; Notiert ${parseAmount(a.text)===t.roll.total?'richtig':'nicht richtig'}`:'nicht gewürfelt';
  }
  // Bei Aufgaben ohne unmittelbare Kontrolle kann nur das zuletzt abgegebene
  // Ergebnis bewertet werden. Eine falsche bearbeitete Aufgabe zählt einmal;
  // leere Aufgaben und nicht durchgeführte Würfe zählen nicht als Versuch.
  const attempted=eid==='countnote'?!!a.text?.trim():
   (eid==='dice1'||eid==='dice2')?(!!a.text?.trim()||a.money.length>0):a.money.length>0;
  const failed=attempted&&control.includes('nicht richtig')?1:0;
  return {title:taskLabel,prompt:description(t),result,solution,control,errors:failed,attempted:attempted&&(!eid.startsWith('dice')||!!t.roll)};
 });
}

const HISTORY_KEY='geld-suite-history-v1';
let historyError=false;
function readHistory(){try{return JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]')}catch{historyError=true;return []}}
function persistHistory(){
 if(!appState.sessionId||!appState.tasks.length||!exercise())return;
 const eid=appState.exerciseId,t=current(),game=eid.startsWith('domino')||eid.startsWith('duo');
 const rows=[...(appState.archivedRolls||[]),...protocolRecords().filter(r=>game?(t.errors>0||(eid.startsWith('domino')?t.placed.length>1:appState.duoMatched.length>0)):r.attempted)];
 if(!rows.length)return;
 const list=readHistory(),idx=list.findIndex(x=>x.id===appState.sessionId);
 const correct=rows.filter(r=>!r.control.includes('nicht')&&r.control.includes('richtig')).length;
 const entry={id:appState.sessionId,date:new Date().toISOString(),name:appState.name||'',level:appState.levelId,exercise:exercise().name,rows,correct,complete:appState.view==='finish'};
 if(idx<0)list.push(entry);else list[idx]=entry;
 try{localStorage.setItem(HISTORY_KEY,JSON.stringify(list));historyError=false}catch{historyError=true;}
}
function showHistory(){
 const dlg=document.querySelector('#historyDialog'),all=readHistory();
 const filter=document.querySelector('#historyFilter'),levelFilter=document.querySelector('#historyLevel'),nameFilter=document.querySelector('#historyName');
 const fill=(el,values,label)=>{const prev=el.value;el.innerHTML='<option value="">'+label+'</option>'+values.map(v=>`<option value="${h(v)}">${h(v)}</option>`).join('');el.value=values.includes(prev)?prev:''};
 fill(filter,[...new Set(all.map(x=>x.exercise))],'Alle Übungen');fill(levelFilter,[...new Set(all.map(x=>x.level))].sort(),'Alle Niveaus');fill(nameFilter,[...new Set(all.map(x=>x.name||'Ohne Name'))],'Alle Namen');
 const list=all.filter(x=>(!filter.value||x.exercise===filter.value)&&(!levelFilter.value||x.level===levelFilter.value)&&(!nameFilter.value||(x.name||'Ohne Name')===nameFilter.value)).sort((a,b)=>a.date.localeCompare(b.date));
 document.querySelector('#historyStatus').textContent=(historyError?'Achtung: Lokaler Speicher nicht verfügbar oder voll. ':'')+list.length+' Übungsprotokolle';
 document.querySelector('#historyChart').innerHTML=list.length?list.map(x=>`<div class="history-bar-row"><span>${h(new Date(x.date).toLocaleDateString('de-DE'))} · ${h(x.level)} · ${h(x.exercise)}</span><div class="history-track"><div style="width:${100*x.correct/x.rows.length}%"></div></div><b>${Math.round(100*x.correct/x.rows.length)} % (${x.correct}/${x.rows.length})</b></div>`).join(''):'Noch keine Ergebnisse.';
 document.querySelector('#historyList').innerHTML=list.slice().reverse().map(x=>`<details class="history-entry"><summary>${h(new Date(x.date).toLocaleString('de-DE'))} · ${h(x.name||'Ohne Name')} · ${h(x.exercise)} · ${h(x.level)} · ${x.complete?'abgeschlossen':'bearbeitet'}</summary>${x.rows.map(r=>`<p><b>${h(r.title)}</b><br>Aufgabe: ${h(r.prompt)}<br>Ergebnis: ${h(r.result)}<br>Lösung: ${h(r.solution)}<br>Vergleich: ${h(r.control)}<br>Fehlversuche: ${r.errors||0}${r.errorDetails?'<br>Details: '+h(r.errorDetails):''}</p>`).join('')}</details>`).join('');
 if(!dlg.open)dlg.showModal();
}

function filename(){const clean=s=>String(s).replaceAll('ä','ae').replaceAll('ü','ue').replaceAll('ö','oe').replaceAll('Ä','Ae').replaceAll('Ü','Ue').replaceAll('Ö','Oe').replaceAll('ß','ss').normalize('NFKD').replace(/[^A-Za-z0-9 _-]/g,'').trim().replace(/\s+/g,'_').replace(/_+/g,'_');const d=new Date(),z=n=>String(n).padStart(2,'0'),name=appState.name.trim()||'Name';return `${clean(exercise().name)}_Niveau-${level().id}_${clean(name)}_${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}_${z(d.getHours())}-${z(d.getMinutes())}.txt`}
function protocolText(){
 const d=new Date(),rows=protocolRecords(),totalErrors=rows.reduce((n,r)=>n+(r.errors||0),0);
 const header=[`Lernapp Geld – Übungsprotokoll`,`Name: ${appState.name.trim()||'-'}`,`Übung: ${exercise().name}`,`Niveau: ${level().id} (${level().name})`,`Datum: ${d.toLocaleDateString('de-DE')}`,`Uhrzeit: ${d.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})}`,`Erfasste Aufgaben: ${rows.length}`,`Fehlversuche gesamt: ${totalErrors}`,'', 'Ergebnisse und Lösungen','-----------------------'];
 const all=header.concat(rows.flatMap((r,i)=>[`${i+1}. ${r.title}`,`   Aufgabe: ${r.prompt}`,`   Ergebnis: ${r.result}`,`   Richtige Lösung: ${r.solution||'–'}`,`   Vergleich: ${r.control||'–'}`,`   Fehlversuche: ${r.errors||0}`,...(r.errorDetails?[`   Details: ${r.errorDetails}`]:[]),'']));
 all.push('Hinweis: Bei Domino und Duo werden falsche Zuordnungen mitgezählt. Bei den anderen Übungen zählt jedes falsche Endergebnis als ein Fehlversuch; zwischenzeitliche Änderungen ohne Kontrolle können nicht erfasst werden.');
 return all.join('\r\n');
}
function makeFile(){return new File([new Blob([protocolText()],{type:'text/plain;charset=utf-8'})],filename(),{type:'text/plain'})}
async function shareProtocol(){try{const file=makeFile();if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({title:'Geld lernen – Protokoll',files:[file]});return}saveProtocol();}catch(err){if(err?.name!=='AbortError')saveProtocol()}}
function saveProtocol(){const f=makeFile(),u=URL.createObjectURL(f);const a=document.createElement('a');a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000)}
function openExportDialog(mode){appState.pendingExport=mode;const dlg=document.querySelector('#exportDialog');const input=document.querySelector('#exportName');input.value=appState.name||'';dlg.showModal();setTimeout(()=>input.focus(),40)}
function completeExport(){const input=document.querySelector('#exportName');appState.name=input.value.trim();if(!appState.name)return input.focus();persistHistory();document.querySelector('#exportDialog').close(); if(appState.pendingExport==='share')shareProtocol(); else saveProtocol();}
function finishView(){
 const l=level(),e=exercise(),rows=protocolRecords(),totalErrors=rows.reduce((n,r)=>n+(r.errors||0),0);
 app.innerHTML=`<section class="finish-panel"><span class="level-tag" style="${lvlStyle(l)}"><b>${l.id}</b> ${l.name}</span><div class="finish-icon">✓</div><h1>Fertig!</h1><p>Die Übung ist beendet.</p><div class="result-meta"><div><b>Übung</b><span>${e.name}</span></div><div><b>Niveau</b><span>${l.id}</span></div><div><b>Fehlversuche</b><span>${totalErrors}</span></div></div><h2>Protokoll</h2><div class="protocol-preview">${rows.map(r=>`<div class="preview-row"><b>${h(r.title)}</b><span><b>Dein Ergebnis:</b> ${h(r.result)}<br><b>Richtige Lösung:</b> ${h(r.solution||"–")}<br><b>Vergleich:</b> ${h(r.control||"–")}<br><b>Fehlversuche:</b> ${r.errors||0}${r.errorDetails?`<br><b>Details:</b> ${h(r.errorDetails)}`:''}</span></div>`).join('')}</div><div class="export-actions"><button class="primary icon-action" data-act="share" aria-label="Teilen"><span>⤴</span><small>Teilen</small></button><button class="outline icon-action" data-act="download" aria-label="Speichern"><span>💾</span><small>Speichern</small></button><button class="soft icon-action" data-act="menu" aria-label="Zu den Übungen"><span>⌂</span><small>Menü</small></button></div><p class="muted">Name wird erst beim Teilen oder Speichern abgefragt.</p></section>`;
}
// Nur bei Platzmangel leicht verkleinern; niemals Inhalte abschneiden.
function fitScreen(){
 app.style.zoom='1';
 const dice1=appState.view==='exercise'&&appState.exerciseId==='dice1';
 const available=window.innerHeight-app.getBoundingClientRect().top-2;
 const minimum=dice1?.35:(window.innerWidth<=460?.75:.82);
 if(available<=0)return;
 for(let scale=1;app.getBoundingClientRect().height>available&&scale>minimum;){
   scale=Math.max(minimum,scale-.04);
   app.style.zoom=String(scale);
 }
}
window.addEventListener('resize',fitScreen);
function render(){if(appState.view==='exercise'||appState.view==='finish') persistHistory();app.dataset.view=appState.view;app.dataset.taskType=appState.view==='exercise'?appState.exerciseId:'';if(appState.view==='home')homeView();else if(appState.view==='menu')exerciseMenuView();else if(appState.view==='exercise')exerciseView();else finishView();bind();voiceLabel();const el=document.querySelector('.arasaac-product[data-name]');if(el&&window.ARASAAC_ART)window.ARASAAC_ART.paint(el,el.dataset.name);fitScreen();}
function bind(){app.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.zoom),t=current();document.querySelector('#zoomTitle').textContent='Würfel '+t.roll.numbers[i];document.querySelector('#zoomFace').innerHTML=dieFaceHtml(t.roll.faces[i],t.roll.numbers[i]);document.querySelector('#zoomDialog').showModal();});app.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{appState.levelId=b.dataset.level;appState.exerciseId=null;appState.view='menu';render()});app.querySelectorAll('[data-exercise]').forEach(b=>b.onclick=()=>{appState.exerciseId=b.dataset.exercise;render()});app.querySelectorAll('[data-money]').forEach(b=>b.onclick=()=>moneyAdd(Number(b.dataset.money)));app.querySelectorAll('[data-domino]').forEach(b=>b.onclick=()=>dominoPick(b.dataset.domino));app.querySelectorAll('[data-duo]').forEach(b=>b.onclick=()=>duoPick(b.dataset.duo));app.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{ const a=b.dataset.act;if(a==='home')home();if(a==='menu'){appState.view='menu';appState.notice='';render();window.scrollTo(0,0);}if(a==='start')start();if(a==='next')go(1);if(a==='prev')go(-1);if(a==='finish')finish();if(a==='undo')removeMoney();if(a==='clear')resetMoney();if(a==='speak')sayTask();if(a==='roll')roll();if(a==='share')openExportDialog('share');if(a==='download')openExportDialog('download'); });}
document.querySelector('#home').onclick=home;document.querySelector('#infoBtn').onclick=()=>document.querySelector('#infoDialog').showModal();document.querySelectorAll('dialog .close').forEach(b=>b.onclick=()=>b.closest('dialog').close());document.querySelector('#speechToggle').onclick=()=>{speechEnabled=!speechEnabled;try{localStorage.setItem('geld-suite-speech',speechEnabled?'on':'off')}catch{}if(!speechEnabled&&'speechSynthesis' in window)speechSynthesis.cancel();voiceLabel()};
document.querySelector('#cancelExport').onclick=()=>document.querySelector('#exportDialog').close();
document.querySelector('#confirmExport').onclick=completeExport;
document.querySelector('#historyBtn').onclick=showHistory;
['historyFilter','historyLevel','historyName'].forEach(id=>document.getElementById(id).onchange=showHistory);
document.querySelector('#clearHistory').onclick=()=>{if(confirm('Alle lokal gespeicherten Protokolle unwiderruflich löschen?')){try{localStorage.removeItem(HISTORY_KEY);historyError=false}catch{historyError=true}showHistory();}};
voiceLabel();render();
const offlineStatus=document.querySelector('#offline-status');if('serviceWorker' in navigator&&window.isSecureContext){navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>offlineStatus.textContent='✓ App-Dateien offline gespeichert. Warenbilder: siehe ARASAAC-Status.').catch(()=>offlineStatus.textContent='Offline-Speicherung derzeit nicht verfügbar.')}else offlineStatus.textContent='Für die Offline-Nutzung muss die App über HTTPS geladen werden.';

/* ARASAAC-Piktogramme einmal online für die Offline-Nutzung bereithalten. */
const offlineImageButton=document.querySelector('#saveArasaacImages');
if(offlineImageButton)offlineImageButton.onclick=()=>window.ARASAAC_ART?.syncAll();
if(window.ARASAAC_ART){window.addEventListener('load',()=>{
 if(navigator.onLine!==false)window.ARASAAC_ART.syncAll().catch(()=>{});
});}
