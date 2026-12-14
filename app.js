{
const KEY='levelhabit-v1';
const COLORS=['#8b5cf6','#3b82f6','#c026d3','#6366f1','#22d3ee','#ec4899'];
const UNITS=['Min','Wdh.','Seiten','Gläser','km','Schritte'];
const WD=['Mo','Di','Mi','Do','Fr','Sa','So'];
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const WDL=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
const IDEAS=['Wasser trinken','Lesen','Sport','Meditieren','Spazieren gehen','Früh aufstehen','Vokabeln lernen','Rauchen aufhören','Kein Zucker','Weniger Handy'];
const MILES=[1,3,7,14,30,60,90,180,365,730];
const nextMile=n=>MILES.find(m=>m>n)||n+365;
const pad=n=>String(n).padStart(2,'0');
const dk=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const wi=d=>(d.getDay()+6)%7;
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);

let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||!Array.isArray(S.goals))S={goals:[],log:{},profile:null};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Speichern fehlgeschlagen. Ist der Speicher voll?')}};
// Bittet den Browser, unsere Daten nicht automatisch zu löschen
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

let tab='today',sel=today(),wkOff=0,unlocked=false;
const vis=()=>S.goals.filter(g=>!g.priv||unlocked);
const lockIco=o=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="'+(o?'M8 11V8a4 4 0 0 1 7.5-2':'M8 11V8a4 4 0 0 1 8 0v3')+'"/></svg>';

const val=(g,d)=>(S.log[dk(d)]||{})[g.id]||0;
const sched=(g,d)=>g.type==='quit'?dk(d)>=g.start:g.days.includes(wi(d));
const pct=(g,d)=>g.type==='quit'?(val(g,d)?0:1):g.type==='yn'?(val(g,d)?1:0):Math.min(1,val(g,d)/g.target);
const done=(g,d)=>pct(g,d)>=1;
const step=g=>g.target>=30?5:1;
function setVal(g,d,v){const k=dk(d);S.log[k]=S.log[k]||{};if(v>0)S.log[k][g.id]=v;else delete S.log[k][g.id];save()}
function streak(g,from){
  let d=from||today(),n=0;
  if(g.type!=='quit'&&sched(g,d)&&!done(g,d))d=add(d,-1);
  for(let i=0;i<400;i++,d=add(d,-1)){
    if(!sched(g,d))continue;
    if(done(g,d))n++;else break;
  }
  return n;
}
function best(g){
  let b=0,c=0,d=add(today(),-120);
  for(let i=0;i<=120;i++,d=add(d,1)){
    if(!sched(g,d))continue;
    if(done(g,d)){c++;b=Math.max(b,c)}else if(dk(d)!==dk(today()))c=0;
  }
  return b;
}
function total(g){let n=0;for(let d=add(today(),-730),i=0;i<=730;i++,d=add(d,1))if(sched(g,d)&&done(g,d))n++;return n}
function slips(g,n){let c=0;for(let i=0;i<n;i++){const d=add(today(),-i);if(sched(g,d)&&val(g,d))c++}return c}
function rate(g,n){
  let s=0,c=0;for(let i=0;i<n;i++){const d=add(today(),-i);if(!sched(g,d))continue;c++;s+=done(g,d)?1:0}
  return c?s/c:0;
}
const need=n=>Math.round(100*n**1.4);
const TITLES=['Neuling','Starter','Dranbleiber','Kämpfer','Profi','Meister','Champion','Legende'];
const title=lv=>TITLES[Math.min(TITLES.length-1,Math.floor((lv-1)/2))];
function dayXP(d){const gs=S.goals.filter(g=>sched(g,d));let n=0,x=0;for(const g of gs)if(done(g,d)){n++;x+=10}if(gs.length&&n===gs.length)x+=25;return x}
// XP aller Tage vom ersten Eintrag (oder Start eines Abgewöhnen-Ziels) bis heute
function totalXP(){
  const t=dk(today());let first=t;
  for(const k in S.log)if(k<first)first=k;
  for(const g of S.goals)if(g.type==='quit'&&g.start<first)first=g.start;
  const[y,m,dd]=first.split('-').map(Number);let x=0;
  for(let d=new Date(y,m-1,dd);dk(d)<=t;d=add(d,1))x+=dayXP(d);
  return x;
}
function lvl(){const total=totalXP();let xp=total,lv=1;while(xp>=need(lv)){xp-=need(lv);lv++}return{lv,cur:xp,need:need(lv),total}}
let lastLv=0;
function freq(g){
  if(g.days.length===7)return'täglich';
  if(g.days.join()==='0,1,2,3,4')return'Mo–Fr';
  return g.days.map(i=>WD[i]).join(', ');
}
function sub(g){if(g.type==='quit'){const[y,m,d]=g.start.split('-').map(Number);return'Abgewöhnen · seit '+d+'. '+MON[m-1].slice(0,3)+'.'}return(g.type==='yn'?'Ja / Nein':g.target+' '+g.unit)+' · '+freq(g)}
function ring(p,c,size,txt){
  const r=(size-6)/2,C=2*Math.PI*r;
  return '<div class="ring" style="width:'+size+'px;height:'+size+'px"><svg width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'"><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+c+'" stroke-opacity=".18" stroke-width="5"/><circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="5" stroke-linecap="round" stroke-dasharray="'+(C*p)+' '+C+'" transform="rotate(-90 '+size/2+' '+size/2+')"/></svg><b style="color:'+c+'">'+esc(txt)+'</b></div>';
}
const check='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

function row(g,d,off){
  let p=pct(g,d),v=val(g,d),right;
  if(g.type==='quit'){const st=streak(g,d);p=st/nextMile(st);
    right='<span class="qv q">'+st+'<small>'+(st===1?'Tag':'Tage')+' ohne</small></span><button class="slip'+(v?' on':'')+'" data-act="slip" data-id="'+g.id+'" aria-pressed="'+!!v+'">Rückfall</button>'}
  else if(g.type==='yn')right='<button class="chk'+(v?' on':'')+'" style="'+(v?'background:'+g.color:'')+'" data-act="toggle" data-id="'+g.id+'" aria-pressed="'+!!v+'" aria-label="'+esc(g.name)+' abhaken">'+check+'</button>';
  else right='<button class="qv" data-act="entry" data-id="'+g.id+'" aria-label="Menge für '+esc(g.name)+' eintragen">'+v+'<small>von '+g.target+' '+esc(g.unit)+'</small></button><button class="plus" style="background:'+g.color+'" data-act="add" data-id="'+g.id+'" aria-label="'+step(g)+' '+esc(g.unit)+' hinzufügen">+</button>';
  return '<li class="g'+(off?' off':'')+'"><button class="gm" data-act="detail" data-id="'+g.id+'">'+ring(p,g.color,48,p>=1&&g.type!=='quit'?'✓':g.name.trim().charAt(0).toUpperCase())+'<span class="gt"><strong>'+esc(g.name)+(g.priv?'<span class="pv" title="Privat">'+lockIco(0).replace(/20/g,'15')+'</span>':'')+'</strong><small>'+esc(sub(g))+'</small></span></button>'+right+'</li>';
}

function dayProg(d){
  const gs=vis().filter(g=>sched(g,d));
  if(!gs.length)return{n:0,t:0,p:0};
  const n=gs.filter(g=>done(g,d)).length;
  return{n,t:gs.length,p:gs.reduce((a,g)=>a+pct(g,d),0)/gs.length};
}

function renderToday(){
  const t=today(),isT=dk(sel)===dk(t);
  const mon=add(t,-wi(t)+wkOff*7);
  const pr=dayProg(sel);
  const days=Array.from({length:7},(_,i)=>{
    const d=add(mon,i),fut=d>t,p=fut?{p:0}:dayProg(d);
    return '<button class="day'+(dk(d)===dk(sel)?' sel':'')+'" data-act="day" data-k="'+dk(d)+'"'+(fut?' disabled':'')+'>'+WD[i]+'<span class="n">'+d.getDate()+'</span><span class="dot'+(p.p>=1?' full':p.p>0?' half':'')+'"></span></button>';
  }).join('');
  const V=vis(),on=V.filter(g=>sched(g,sel)),off=V.filter(g=>!sched(g,sel)),L=lvl();
  let list;
  if(!V.length)list='<div class="empty"><strong>Noch keine Ziele</strong>Tippe unten auf das Plus und lege dein erstes Ziel an.</div>';
  else list='<div class="sec"><h2>'+(isT?'Heute geplant':'Geplant an diesem Tag')+'</h2><ul>'+(on.length?on.map(g=>row(g,sel)).join(''):'<li class="empty" style="padding:16px">Für diesen Tag ist nichts geplant.</li>')+'</ul></div>'+
    (off.length?'<div class="sec"><h2>Heute frei</h2><ul>'+off.map(g=>row(g,sel,1)).join('')+'</ul></div>':'');
  $('scr').innerHTML='<header class="hd"><div class="row"><div><h1>'+(isT?'Heute':dk(sel)===dk(add(t,-1))?'Gestern':WDL[wi(sel)])+'</h1><p class="date">'+WDL[wi(sel)]+', '+sel.getDate()+'. '+MON[sel.getMonth()]+'</p></div><div class="hbtns"><button class="lock'+(unlocked?' open':'')+'" data-act="lock" aria-label="'+(unlocked?'Private Ziele verstecken':'Private Ziele entsperren')+'">'+lockIco(unlocked)+'</button><button class="av" data-act="tab" data-tab="profile" aria-label="Mein Profil">'+avHTML(S.profile)+'</button></div></div>'+
    '<button class="lvl" data-act="tab" data-tab="stats" aria-label="Level-Übersicht öffnen"><span class="badge">'+L.lv+'</span><span class="info"><strong>Level '+L.lv+' · '+title(L.lv)+'<span>'+L.cur+' / '+L.need+' XP</span></strong><span class="xpbar"><i style="width:'+Math.round(L.cur/L.need*100)+'%"></i></span></span></button>'+
    '<div class="sum"><div style="flex:1"><b>'+pr.n+' von '+pr.t+'</b> <span>Zielen geschafft</span><div class="bar"><i style="width:'+Math.round(pr.p*100)+'%"></i></div></div></div>'+
    '<div class="wk"><button class="nav" data-act="wk" data-d="-1" aria-label="Vorige Woche">‹</button><div class="days">'+days+'</div><button class="nav" data-act="wk" data-d="1" aria-label="Nächste Woche"'+(wkOff>=0?' disabled':'')+'>›</button></div></header>'+
    list;
}

function renderStats(){
  const t=today();
  let s=0,c=0;
  const V=vis(),L=lvl();
  for(const g of V)for(let i=0;i<30;i++){const d=add(t,-i);if(!sched(g,d))continue;c++;s+=done(g,d)?1:0}
  const all=c?Math.round(s/c*100):0;
  const bs=V.reduce((m,g)=>Math.max(m,streak(g)),0);
  const top=Math.max(L.lv+3,6),mx=need(top);
  const ladder=Array.from({length:top},(_,i)=>{const n=i+1,c=n<L.lv?'past':n===L.lv?'now':'';return'<div class="'+c+'"><span>Level '+n+'</span><b style="width:'+Math.max(4,need(n)/mx*100)+'%"></b><span>'+need(n)+' XP</span></div>'}).join('');
  const cards=V.map(g=>{
    const cells=Array.from({length:30},(_,i)=>{const d=add(t,i-29);if(!sched(g,d))return'<i class="x"></i>';const p=pct(g,d);if(g.type==='quit'&&val(g,d))return'<i style="background:#ef4444"></i>';return'<i style="'+(p>0?'background:'+g.color+';opacity:'+(p>=1?1:.4):'')+'"></i>'}).join('');
    const st=streak(g);
    return '<button class="sc" data-act="detail" data-id="'+g.id+'"><span class="top"><strong>'+esc(g.name)+'</strong><em style="color:'+g.color+'">'+Math.round(rate(g,30)*100)+' %</em></span><small>'+esc(sub(g))+(g.type==='quit'?' · '+st+(st===1?' Tag':' Tage')+' ohne':' · Serie: '+st+(st===1?' Tag':' Tage'))+'</small><span class="strip">'+cells+'</span></button>';
  }).join('');
  $('scr').innerHTML='<header class="hd"><h1>Übersicht</h1><p class="date">Die letzten 30 Tage</p><div class="stat"><div><b>'+all+' %</b><span>geschafft</span></div><div><b>'+V.length+'</b><span>Ziele</span></div><div><b>'+bs+'</b><span>längste aktuelle Serie</span></div></div></header>'+
    '<div class="sec"><h2>Dein Level</h2><div class="kpi"><div><b style="color:#a78bfa">'+L.lv+'</b><span>'+title(L.lv)+'</span></div><div><b>'+L.total+'</b><span>XP gesamt</span></div><div><b style="color:var(--blue)">'+(L.need-L.cur)+'</b><span>XP bis Level '+(L.lv+1)+'</span></div></div>'+
    '<p style="font-size:15px;margin:14px 4px 4px">Jedes geschaffte Ziel bringt <b>10 XP</b>. Schaffst du an einem Tag alles, gibt es <b>25 XP extra</b>. Jedes Level braucht mehr XP als das davor:</p><div class="ladder">'+ladder+'</div></div>'+
    '<div class="sec"><h2>Deine Ziele</h2>'+(cards||'<div class="empty"><strong>Noch keine Ziele</strong>Lege über das Plus ein Ziel an.</div>')+
    '<p class="note">Jedes Kästchen ist ein Tag, gestrichelt heißt: an dem Tag nicht geplant.</p></div>';
}

function render(){
  $('app').classList.toggle('ob',!S.profile);
  if(!S.profile){renderOb();return}
  tab==='today'?renderToday():tab==='stats'?renderStats():renderProfile();
  const L=lvl();
  if(lastLv&&L.lv>lastLv){$('luN').textContent=L.lv;$('luT').textContent='Level '+L.lv+' erreicht!';$('luP').textContent='Neuer Titel: '+title(L.lv)+'. Für das nächste Level brauchst du '+L.need+' XP.';$('lu').classList.add('on')}
  lastLv=L.lv;
  $('t-today').classList.toggle('on',tab==='today');
  $('t-stats').classList.toggle('on',tab==='stats');
}

/* profile */
const GENDERS=['Männlich','Weiblich','Divers','Keine Angabe'];
const PGOALS=['Abnehmen','Muskeln aufbauen','Fitter werden','Besser schlafen','Weniger Stress','Gesünder essen','Mehr lesen','Produktiver sein'];
function avHTML(p){if(p&&p.pic)return'<img src="'+esc(p.pic)+'" alt="">';return esc(((p&&p.nick)||'?').trim().charAt(0).toUpperCase()||'?')}
let PF={},obStep=1,obAcc={};
function profForm(withNick){
  return '<span class="l">Profilbild <span class="opt">optional</span></span><div class="avup"><span class="av big" id="p-prev">'+avHTML(PF)+'</span><label class="upl">Bild hochladen<input type="file" id="p-pic" accept="image/*" class="hide"></label></div>'+
  (withNick?'<label class="l" for="p-nick">Nickname</label><input class="inp" id="p-nick" maxlength="20" value="'+esc(PF.nick||'')+'" autocomplete="nickname">':'')+
  '<div class="grid3"><div><label class="l" for="p-age">Alter</label><input class="inp" id="p-age" type="number" inputmode="numeric" min="10" max="120" placeholder="Jahre" value="'+(PF.age||'')+'"></div>'+
  '<div><label class="l" for="p-h">Größe</label><input class="inp" id="p-h" type="number" inputmode="numeric" min="100" max="250" placeholder="cm" value="'+(PF.height||'')+'"></div>'+
  '<div><label class="l" for="p-w">Gewicht</label><input class="inp" id="p-w" type="number" inputmode="decimal" min="20" max="400" step="0.1" placeholder="kg" value="'+(PF.weight||'')+'"></div></div>'+
  '<span class="l">Geschlecht</span><div class="chips">'+GENDERS.map(g=>'<button class="chip'+(PF.gender===g?' on':'')+'" data-act="gen" data-v="'+g+'">'+g+'</button>').join('')+'</div>'+
  '<span class="l">Was willst du erreichen?</span><div class="chips">'+PGOALS.map(g=>'<button class="chip'+((PF.goals||[]).includes(g)?' on':'')+'" data-act="pgoal" data-v="'+g+'">'+g+'</button>').join('')+'</div>'+
  '<label class="l" for="p-gt">In deinen Worten <span class="opt">optional</span></label><textarea class="inp" id="p-gt" maxlength="200" placeholder="z. B. Bis zum Sommer 10 km laufen">'+esc(PF.goalText||'')+'</textarea>';
}
function readProf(){
  const n=id=>{const v=parseFloat($(id).value);return isFinite(v)&&v>0?v:''};
  PF.age=n('p-age');PF.height=n('p-h');PF.weight=n('p-w');PF.goalText=$('p-gt').value.trim();
  if($('p-nick'))PF.nick=$('p-nick').value.trim();
}
function renderOb(){
  const st='<div class="stp"><i class="on"></i><i class="'+(obStep===2?'on':'')+'"></i></div>';
  if(obStep===1){
    $('scr').innerHTML='<header class="obh">'+st+'<img src="icons/icon-192.png" alt="" width="64" height="64" style="display:block;border-radius:16px;margin-bottom:14px"><h1>Willkommen bei LevelHabit</h1><p>Kein Konto, keine E-Mail, kein Passwort. Deine Daten bleiben nur auf deinem Handy.</p></header><div class="sec">'+
    '<label class="l" for="o-nick" style="margin-top:6px">Wie sollen wir dich nennen?</label><input class="inp" id="o-nick" maxlength="20" autocomplete="nickname" placeholder="Dein Nickname" value="'+esc(PF.nick||'')+'">'+
    '<p class="err" id="o-err"></p><button class="btn" data-act="ob1">Weiter</button>'+
    '<p class="small">Nichts davon wird ins Internet geschickt. Wenn du die App löschst, sind auch deine Daten weg.</p></div>';
  }else{
    $('scr').innerHTML='<header class="obh">'+st+'<h1>Hallo '+esc(PF.nick)+'!</h1><p>Erzähl etwas über dich. Alles hier ist freiwillig und bleibt nur auf deinem Handy.</p></header><div class="sec">'+profForm(false)+
    '<button class="btn" data-act="ob2">Los geht\'s</button><button class="link" data-act="ob2">Später ausfüllen</button><button class="link" data-act="obback">Zurück</button></div>';
  }
  $('scr').scrollTop=0;
}
function finishOb(skip){
  if(!skip)readProf();
  S.profile={nick:PF.nick,pic:PF.pic||'',age:skip?'':PF.age,height:skip?'':PF.height,weight:skip?'':PF.weight,gender:skip?'':PF.gender||'',goals:skip?[]:PF.goals||[],goalText:skip?'':PF.goalText,since:dk(today())};
  save();tab='today';render();toast('Willkommen, '+S.profile.nick+'!');
}
function renderProfile(){
  const p=S.profile,L=lvl(),[y,m,d]=(p.since||dk(today())).split('-').map(Number);
  const f=(v,u)=>v?String(v).replace('.',',')+(u?' '+u:''):'–';
  const bs=vis().reduce((a,g)=>Math.max(a,best(g)),0);
  $('scr').innerHTML='<header class="hd ph"><div class="top"><button class="back" data-act="tab" data-tab="today" aria-label="Zurück">‹</button><button class="lock" data-act="editprof" aria-label="Profil bearbeiten"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg></button></div>'+
    '<div class="av big">'+avHTML(p)+'</div><h1>'+esc(p.nick)+'</h1><p class="date">Level '+L.lv+' · '+title(L.lv)+' · dabei seit '+d+'. '+MON[m-1]+' '+y+'</p></header>'+
    '<div class="sec"><h2>Meine Daten</h2><div class="kpi k2"><div><b>'+f(p.age)+'</b><span>Alter</span></div><div><b style="font-size:20px">'+esc(p.gender||'–')+'</b><span>Geschlecht</span></div><div><b>'+f(p.height,'cm')+'</b><span>Größe</span></div><div><b>'+f(p.weight,'kg')+'</b><span>Gewicht</span></div></div></div>'+
    '<div class="sec"><h2>Meine Ziele</h2>'+((p.goals&&p.goals.length)?'<div class="tags">'+p.goals.map(g=>'<span>'+esc(g)+'</span>').join('')+'</div>':'')+(p.goalText?'<p style="margin:12px 4px 0">'+esc(p.goalText)+'</p>':'')+(!(p.goals&&p.goals.length)&&!p.goalText?'<p style="margin:0 4px;color:var(--mute)">Noch nichts eingetragen.</p>':'')+'</div>'+
    '<div class="sec"><h2>Meine Erfolge</h2><div class="kpi"><div><b style="color:var(--blue)">'+L.total+'</b><span>XP gesamt</span></div><div><b>'+vis().length+'</b><span>Habits</span></div><div><b>'+bs+'</b><span>beste Serie</span></div></div>'+
    '<button class="btn sec2" data-act="editprof">Profil bearbeiten</button><button class="btn del" data-act="logout" id="logout">Alle meine Daten löschen</button>'+
    '<p class="small">Dein Profil und deine Ziele sind nur auf diesem Handy gespeichert und werden nirgendwohin geschickt.</p></div>';
}
function openProfEdit(){
  PF=JSON.parse(JSON.stringify(S.profile));cur={kind:'prof'};
  openSheet('Profil bearbeiten',profForm(true)+'<p class="err" id="p-err"></p><button class="btn" data-act="saveprof">Speichern</button>');
}
function loadPic(file){
  if(!file||!/^image\//.test(file.type))return;
  const r=new FileReader();
  r.onload=()=>{const im=new Image();im.onload=()=>{
    const c=document.createElement('canvas'),S2=240;c.width=c.height=S2;
    const k=Math.min(im.width,im.height);
    c.getContext('2d').drawImage(im,(im.width-k)/2,(im.height-k)/2,k,k,0,0,S2,S2);
    PF.pic=c.toDataURL('image/jpeg',.85);
    const pv=$('p-prev');if(pv)pv.innerHTML=avHTML(PF);
  };im.src=r.result};
  r.readAsDataURL(file);
}
/* sheets */
let cur=null;
function openSheet(title,html){$('shTitle').textContent=title;$('shb').innerHTML=html;$('bd').classList.add('on');$('sh').classList.add('on');$('shb').scrollTop=0}
function closeSheet(){$('bd').classList.remove('on');$('sh').classList.remove('on');cur=null}
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),1600)}

let F;
function openForm(g,keep){
  if(!keep)F=g?JSON.parse(JSON.stringify(g)):{id:'g'+Date.now(),name:'',type:'yn',target:10,unit:'Min',days:[0,1,2,3,4,5,6],color:COLORS[S.goals.length%COLORS.length]};
  if(!F.target)F.target=10;if(!F.unit)F.unit='Min';if(!F.start)F.start=dk(today());
  cur={kind:'form',edit:!!g};
  const custom=!UNITS.includes(F.unit);
  openSheet(g?'Ziel bearbeiten':'Neues Ziel',
    '<label class="l" for="f-name" style="margin-top:6px">Was möchtest du dir angewöhnen?</label><input class="inp" id="f-name" maxlength="40" placeholder="z. B. Lesen" value="'+esc(F.name)+'" autocomplete="off"><p class="err" id="f-err"></p>'+
    (g?'':'<div class="chips" id="f-ideas">'+IDEAS.map(i=>'<button class="chip" data-act="idea" data-v="'+esc(i)+'">'+esc(i)+'</button>').join('')+'</div>')+
    '<span class="l">Wie willst du es festhalten?</span><div class="types">'+
      '<button class="type'+(F.type==='yn'?' on':'')+'" data-act="type" data-v="yn" id="f-yn"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/></svg><strong>Ja / Nein</strong><small>Einfach abhaken, ob du es gemacht hast.</small></button>'+
      '<button class="type'+(F.type==='qty'?' on':'')+'" data-act="type" data-v="qty" id="f-qty"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 19V13M10 19V9M15 19V11M20 19V5"/></svg><strong>Menge</strong><small>Minuten, Wiederholungen, Seiten und mehr zählen.</small></button>'+
      '<button class="type wide'+(F.type==='quit'?' on':'')+'" data-act="type" data-v="quit" id="f-quit"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/></svg><strong>Abgewöhnen</strong><small>Für schlechte Angewohnheiten: Die App zählt jeden Tag, an dem du es nicht tust. Bei einem Rückfall beginnt die Serie neu.</small></button></div>'+
    '<div id="f-sbox" class="'+(F.type==='quit'?'':'hide')+'"><label class="l" for="f-start">Seit wann machst du es nicht mehr?</label><input class="inp" id="f-start" type="date" max="'+dk(today())+'" value="'+F.start+'"></div>'+
    '<div id="f-qbox" class="'+(F.type==='qty'?'':'hide')+'"><div class="two"><div><label class="l" for="f-target">Ziel pro Tag</label><input class="inp" id="f-target" type="number" inputmode="numeric" min="1" max="100000" value="'+F.target+'"></div><div><span class="l">Einheit</span><div style="font-weight:800;font-size:18px;padding:12px 0" id="f-unitshow">'+esc(F.unit)+'</div></div></div>'+
      '<div class="chips" style="margin-top:10px">'+UNITS.map(u=>'<button class="chip'+(F.unit===u?' on':'')+'" data-act="unit" data-v="'+esc(u)+'">'+esc(u)+'</button>').join('')+'<button class="chip'+(custom?' on':'')+'" data-act="unit" data-v="">Eigene …</button></div>'+
      '<input class="inp'+(custom?'':' hide')+'" id="f-unit" style="margin-top:10px" maxlength="16" placeholder="Eigene Einheit, z. B. Liegestütze" value="'+(custom?esc(F.unit):'')+'"></div>'+
    '<div id="f-dbox" class="'+(F.type==='quit'?'hide':'')+'"><span class="l">Wie oft?</span><div class="chips"><button class="chip" data-act="preset" data-v="all" id="p-all">Täglich</button><button class="chip" data-act="preset" data-v="wk" id="p-wk">Mo–Fr</button><button class="chip" data-act="preset" data-v="own" id="p-own">Bestimmte Tage</button></div>'+
    '<div class="wds" id="f-wds">'+WD.map((w,i)=>'<button class="wd" data-act="wd" data-i="'+i+'" aria-pressed="false">'+w+'</button>').join('')+'</div></div>'+
    '<button class="sw" data-act="priv" id="f-priv" aria-pressed="'+!!F.priv+'"><span class="t"><strong>Privates Ziel</strong><small>Nur sichtbar, wenn du es mit deinem Code entsperrst.</small></span><span class="k"></span></button>'+
    '<span class="l">Farbe</span><div class="cols">'+COLORS.map(c=>'<button class="col'+(F.color===c?' on':'')+'" style="background:'+c+'" data-act="color" data-v="'+c+'" aria-label="Farbe"></button>').join('')+'</div>'+
    '<button class="btn" data-act="saveform">'+(g?'Änderungen speichern':'Ziel anlegen')+'</button>'+
    (g?'<button class="btn del" data-act="del" id="f-del">Ziel löschen</button>':''));
  syncDays();
}
function syncDays(){
  document.querySelectorAll('#f-wds .wd').forEach(b=>{const on=F.days.includes(+b.dataset.i);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  const j=F.days.slice().sort().join();
  $('p-all').classList.toggle('on',j==='0,1,2,3,4,5,6');
  $('p-wk').classList.toggle('on',j==='0,1,2,3,4');
  $('p-own').classList.toggle('on',j!=='0,1,2,3,4,5,6'&&j!=='0,1,2,3,4');
}
function saveForm(){
  F.name=$('f-name').value.trim();
  if(!F.name){$('f-err').textContent='Gib deinem Ziel einen Namen.';$('f-name').focus();return}
  if(F.type==='qty'){
    F.target=Math.max(1,Math.round(+$('f-target').value||0));
    if(!UNITS.includes(F.unit)||!$('f-unit').classList.contains('hide'))F.unit=$('f-unit').value.trim()||'Mal';
  }
  if(!F.days.length){$('f-err').textContent='Wähle mindestens einen Tag.';return}
  if(F.type==='quit'){F.days=[0,1,2,3,4,5,6];F.start=$('f-start').value||dk(today());if(F.start>dk(today()))F.start=dk(today())}
  F.days.sort();
  const g={id:F.id,name:F.name,type:F.type,days:F.days,color:F.color};
  if(F.priv)g.priv=true;
  if(F.type==='qty'){g.target=F.target;g.unit=F.unit}
  if(F.type==='quit')g.start=F.start;
  const i=S.goals.findIndex(x=>x.id===g.id);
  if(i>=0)S.goals[i]=g;else S.goals.push(g);
  save();closeSheet();render();
  if(g.priv&&!S.pinHash){openPin('set');return}
  toast(g.priv&&!unlocked?'Privat gespeichert, mit Code sichtbar':i>=0?'Gespeichert':'Ziel angelegt');
}

function openEntry(g){
  cur={kind:'entry',id:g.id};
  const v=val(g,sel);
  openSheet(g.name,'<p style="margin:0;color:var(--mute)">'+(dk(sel)===dk(today())?'Heute':WDL[wi(sel)]+', '+sel.getDate()+'. '+MON[sel.getMonth()])+' · Ziel: '+g.target+' '+esc(g.unit)+'</p>'+
    '<div class="big"><button data-act="dec" aria-label="Weniger">−</button><div class="val"><input id="e-v" type="number" inputmode="numeric" min="0" value="'+v+'" aria-label="Wert"><small>'+esc(g.unit)+'</small></div><button data-act="inc" aria-label="Mehr">+</button></div>'+
    '<div class="chips quick">'+[1,5,10].map(n=>'<button class="chip" data-act="quick" data-n="'+n+'">+'+n+'</button>').join('')+'<button class="chip" data-act="quick" data-n="full">Ziel erreicht</button></div>'+
    '<button class="btn" data-act="saveentry" style="background:'+g.color+'">Speichern</button>');
}
function entryVal(){return Math.max(0,Math.round(+$('e-v').value||0))}

function openDetail(g){
  cur={kind:'detail',id:g.id};
  const t=today(),start=add(t,-wi(t)-28);
  let cells=WD.map(w=>'<span>'+w+'</span>').join('');
  for(let i=0;i<35;i++){
    const d=add(start,i);
    if(d>t){cells+='<i class="f"></i>';continue}
    if(!sched(g,d)){cells+='<i class="x" title="nicht geplant">'+d.getDate()+'</i>';continue}
    const p=pct(g,d);
    if(g.type==='quit'&&val(g,d)){cells+='<i class="d" style="background:#ef4444">'+d.getDate()+'</i>';continue}
    cells+='<i class="'+(p>=1?'d':'')+'" style="'+(p>0?'background:'+g.color+';'+(p<1?'opacity:.45;color:#fff':''):'')+'">'+d.getDate()+'</i>';
  }
  const st=streak(g);
  openSheet(g.name,'<p style="margin:0;color:var(--mute)">'+esc(sub(g))+'</p>'+
    (g.type==='quit'?'<div class="kpi" style="margin-top:14px"><div><b style="color:'+g.color+'">'+st+'</b><span>Tage ohne</span></div><div><b>'+best(g)+'</b><span>Rekord</span></div><div><b>'+slips(g,30)+'</b><span>Rückfälle in 30 Tagen</span></div></div>'+
      '<p style="margin:12px 4px 0">Nächstes Etappenziel: <b>'+nextMile(st)+' Tage</b>. Insgesamt warst du an <b>'+total(g)+' Tagen</b> stark.</p>'
    :'<div class="kpi" style="margin-top:14px"><div><b style="color:'+g.color+'">'+st+'</b><span>aktuelle Serie</span></div><div><b>'+best(g)+'</b><span>beste Serie</span></div><div><b>'+Math.round(rate(g,30)*100)+' %</b><span>letzte 30 Tage</span></div></div>'+
      '<p style="margin:12px 4px 0">Insgesamt an <b>'+total(g)+' Tagen</b> geschafft.</p>')+
    '<span class="l">Die letzten 5 Wochen</span><div class="hm">'+cells+'</div>'+
    (g.type==='quit'?'<div class="legend"><span><i style="background:'+g.color+'"></i>geschafft</span><span><i style="background:#ef4444"></i>Rückfall</span><span><i style="border:1.5px dashed var(--line)"></i>vor dem Start</span></div>':'<div class="legend"><span><i style="background:'+g.color+'"></i>geschafft</span>'+(g.type==='qty'?'<span><i style="background:'+g.color+';opacity:.45"></i>teilweise</span>':'')+'<span><i style="background:var(--line)"></i>verpasst</span><span><i style="border:1.5px dashed var(--line)"></i>nicht geplant</span></div>')+
    '<button class="btn sec2" data-act="edit" data-id="'+g.id+'">Ziel bearbeiten</button>');
}

let P;
function openPin(mode){
  P={mode,v:'',first:''};cur={kind:'pin'};
  openSheet(mode==='set'?'Code festlegen':'Private Ziele',
    '<p class="pmsg" id="p-msg"></p><div class="pins" id="p-dots">'+'<i></i>'.repeat(4)+'</div>'+
    '<div class="pad">'+[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>'<button data-act="pin" data-k="'+k+'"'+(k===''?' disabled aria-hidden="true"':'')+(k==='⌫'?' aria-label="Löschen"':'')+'>'+k+'</button>').join('')+'</div>'+
    '<p class="small">Der Code versteckt deine privaten Ziele vor neugierigen Blicken. Er ersetzt nicht die Bildschirmsperre deines Handys.</p>');
  pinUI();
}
function pinUI(err){
  document.querySelectorAll('#p-dots i').forEach((d,i)=>d.classList.toggle('f',i<P.v.length));
  const m=$('p-msg');m.classList.toggle('e',!!err);
  m.textContent=err||(P.mode==='set'?'Wähle einen 4-stelligen Code':P.mode==='confirm'?'Code zur Sicherheit wiederholen':'Code eingeben');
  if(err){const d=$('p-dots');d.classList.remove('bad');void d.offsetWidth;d.classList.add('bad')}
}
// Der Code wird nie im Klartext gespeichert, nur als Prüfsumme (Hash)
async function hashPin(pin){
  const txt='levelhabit:'+pin;
  if(window.crypto&&crypto.subtle){
    const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(txt));
    return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('');
  }
  let h=5381;for(const c of txt)h=((h*33)^c.charCodeAt(0))>>>0;return'x'+h.toString(16);
}
function pinKey(k){
  if(k==='⌫'){P.v=P.v.slice(0,-1);pinUI();return}
  if(P.v.length>=4)return;
  P.v+=k;pinUI();
  if(P.v.length<4)return;
  setTimeout(async()=>{
    if(P.mode==='set'){P.first=P.v;P.v='';P.mode='confirm';pinUI()}
    else if(P.mode==='confirm'){
      if(P.v===P.first){S.pinHash=await hashPin(P.v);delete S.pin;save();unlocked=true;closeSheet();render();toast('Code gespeichert, private Ziele sichtbar')}
      else{P.v='';P.mode='set';pinUI('Codes stimmen nicht überein. Nochmal.')}
    }else{
      if(await hashPin(P.v)===S.pinHash){unlocked=true;closeSheet();render();toast('Entsperrt')}
      else{P.v='';pinUI('Falscher Code')}
    }
  },150);
}
function gain(x0,msg){const d=totalXP()-x0;toast(d>0?'+'+d+' XP · '+msg:msg)}
const G=id=>S.goals.find(g=>g.id===id);

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act,g=b.dataset.id?G(b.dataset.id):null;
  switch(a){
    case'tab':tab=b.dataset.tab;if(tab==='today'){sel=today();wkOff=0}render();$('scr').scrollTop=0;break;
    case'new':openForm();break;
    case'close':closeSheet();break;
    case'day':{const[y,m,d]=b.dataset.k.split('-').map(Number);sel=new Date(y,m-1,d);render();break}
    case'wk':wkOff=Math.min(0,wkOff+ +b.dataset.d);{const t=today();sel=wkOff===0?t:add(add(t,-wi(t)+wkOff*7),6)}render();break;
    case'toggle':{const was=val(g,sel),x0=totalXP();setVal(g,sel,was?0:1);if(!was)gain(x0,g.name+' erledigt');render();break}
    case'add':{const v=val(g,sel)+step(g),x0=totalXP();setVal(g,sel,v);if(v>=g.target&&v-step(g)<g.target)gain(x0,'Ziel erreicht');render();break}
    case'slip':{const was=val(g,sel);setVal(g,sel,was?0:1);render();toast(was?'Rückfall entfernt':'Kein Problem, morgen zählst du neu.');break}
    case'lock':if(unlocked){unlocked=false;render();toast('Private Ziele versteckt')}else openPin(S.pinHash?'unlock':'set');break;
    case'pin':pinKey(b.dataset.k);break;
    case'priv':F.priv=!F.priv;b.setAttribute('aria-pressed',F.priv);break;
    case'ob1':{
      const nick=$('o-nick').value.trim();PF.nick=nick;
      const err=nick.length<2?'Dein Nickname braucht mindestens 2 Zeichen.':'';
      if(err){$('o-err').textContent=err;break}
      obStep=2;renderOb();break}
    case'ob2':finishOb(b.classList.contains('link'));break;
    case'obback':readProf();obStep=1;renderOb();break;
    case'gen':PF.gender=PF.gender===b.dataset.v?'':b.dataset.v;b.parentNode.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x.dataset.v===PF.gender));break;
    case'pgoal':{PF.goals=PF.goals||[];const v=b.dataset.v;PF.goals=PF.goals.includes(v)?PF.goals.filter(x=>x!==v):PF.goals.concat(v);b.classList.toggle('on',PF.goals.includes(v));break}
    case'editprof':openProfEdit();break;
    case'saveprof':readProf();if(PF.nick.length<2){$('p-err').textContent='Dein Nickname braucht mindestens 2 Zeichen.';break}S.profile=PF;save();closeSheet();render();toast('Profil gespeichert');break;
    case'logout':
      if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='Wirklich alles löschen? Nochmal tippen';break}
      S={goals:[],log:{},profile:null};tab='today';sel=today();unlocked=false;PF={};obAcc={};obStep=1;save();render();break;
    case'luok':$('lu').classList.remove('on');break;
    case'entry':openEntry(g);break;
    case'detail':openDetail(g);break;
    case'edit':openForm(g);break;
    /* form */
    case'idea':$('f-name').value=b.dataset.v;$('f-err').textContent='';
      if(/Wasser/.test(b.dataset.v)){F.type='qty';F.unit='Gläser';F.target=8}
      else if(/Lesen/.test(b.dataset.v)){F.type='qty';F.unit='Seiten';F.target=20}
      else if(/Meditieren|Spazieren/.test(b.dataset.v)){F.type='qty';F.unit='Min';F.target=/Spaz/.test(b.dataset.v)?30:10}
      else if(/Vokabeln/.test(b.dataset.v)){F.type='qty';F.unit='Wdh.';F.target=15}
      else if(/Rauchen|Zucker|Handy/.test(b.dataset.v))F.type='quit';
      else F.type='yn';
      F.name=b.dataset.v;F.days=[0,1,2,3,4,5,6];openForm(null,true);break;
    case'type':F.type=b.dataset.v;['yn','qty','quit'].forEach(t=>$('f-'+t).classList.toggle('on',F.type===t));$('f-qbox').classList.toggle('hide',F.type!=='qty');$('f-sbox').classList.toggle('hide',F.type!=='quit');$('f-dbox').classList.toggle('hide',F.type==='quit');break;
    case'unit':{
      document.querySelectorAll('[data-act=unit]').forEach(x=>x.classList.toggle('on',x===b));
      const own=!b.dataset.v;$('f-unit').classList.toggle('hide',!own);
      if(own){$('f-unit').focus();F.unit=$('f-unit').value.trim()||'Mal'}else F.unit=b.dataset.v;
      $('f-unitshow').textContent=F.unit;break}
    case'preset':F.days=b.dataset.v==='all'?[0,1,2,3,4,5,6]:b.dataset.v==='wk'?[0,1,2,3,4]:[0,2,4];syncDays();break;
    case'wd':{const i=+b.dataset.i;F.days=F.days.includes(i)?F.days.filter(x=>x!==i):F.days.concat(i);syncDays();break}
    case'color':F.color=b.dataset.v;document.querySelectorAll('.col').forEach(x=>x.classList.toggle('on',x===b));break;
    case'saveform':saveForm();break;
    case'del':
      if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='Wirklich löschen? Nochmal tippen';break}
      S.goals=S.goals.filter(x=>x.id!==F.id);save();closeSheet();render();toast('Ziel gelöscht');break;
    /* entry */
    case'inc':case'dec':{const gg=G(cur.id);$('e-v').value=Math.max(0,entryVal()+(a==='inc'?step(gg):-step(gg)));break}
    case'quick':{const gg=G(cur.id);$('e-v').value=b.dataset.n==='full'?Math.max(gg.target,entryVal()):entryVal()+ +b.dataset.n;break}
    case'saveentry':{const gg=G(cur.id),v=entryVal(),was=val(gg,sel),x0=totalXP();setVal(gg,sel,v);closeSheet();gain(x0,v>=gg.target&&was<gg.target?'Ziel erreicht':'Gespeichert');render();break}
  }
});
document.addEventListener('change',e=>{if(e.target.id==='p-pic')loadPic(e.target.files[0])});
document.addEventListener('input',e=>{
  if(e.target.id==='f-unit'){F.unit=e.target.value.trim()||'Mal';$('f-unitshow').textContent=F.unit}
  if(e.target.id==='f-target')F.target=+e.target.value||0;
  if(e.target.id==='f-name'){F.name=e.target.value;$('f-err').textContent=''}
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if($('lu').classList.contains('on'))$('lu').classList.remove('on');else if(cur)closeSheet();return}
  if(cur&&cur.kind==='pin'&&/^[0-9]$/.test(e.key))pinKey(e.key);
  if(cur&&cur.kind==='pin'&&e.key==='Backspace')pinKey('⌫');
});
render();

// Offline-Unterstützung: speichert die App-Dateien auf dem Handy
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
