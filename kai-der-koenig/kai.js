{
const $=i=>document.getElementById(i);
// Newsletter erst auf true stellen, wenn eine Kontaktadresse in Impressum und Datenschutz steht
const NEWSLETTER_OFFEN=false;
const SCHLUSS=18;
const ARTEN=[
 ['Gehwegblick','Stehen und hoffen','10 Minuten','Gehweg, erste Reihe','Vorhang, geschlossen',10],
 ['Andere Straßenseite','Mit Abstand und Würde','20 Minuten','Gegenüber, Stehplatz','Vorhang, aber kleiner',20],
 ['Staatsbesuch','Mit Verbeugung vor der Fassade','30 Minuten','Gehweg, mit Knicks','Hauswand, feierlich',30]];
const ZEITEN=[['09:00'],['09:30','Fellpflege'],['10:00'],['11:00'],['12:00','Mittagsschlaf'],['13:00','Mittagsschlaf'],['14:00','Mittagsschlaf'],['15:00','Nickerchen'],['16:00'],['17:00']];

// Ausschau halten
const SZENEN=['Der Vorhang hat sich bewegt. Könnte Wind gewesen sein.','Der Schwanz zuckt. Du stehst zu nah.','Kurz war ein Ohr da. Es hat dich gehört und ist gegangen.','Etwas ist vom Fensterbrett gefallen. Bei Hofe gilt das als Begrüßung.','Nichts. Zehn Minuten Samt. Sehr schöner Samt.'];
let nr=0;
$('schau').onclick=()=>{$('vorhang').classList.add('an');$('funk').textContent=SZENEN[nr++%SZENEN.length];setTimeout(()=>$('vorhang').classList.remove('an'),1400)};

// Galerie
for(const [id,r] of [['zurueck',-1],['weiter',1]])$(id).onclick=()=>$('reihe').scrollBy({left:r*Math.min(innerWidth*.8,760),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});

// Öffnungsstatus
const WT=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const zu=d=>d.getDay()%6===0?'Wochenende':d.getMonth()===0&&d.getDate()===6?'Empfang der drei anderen Könige':'';
const jetzt=new Date();
{const h=jetzt.getHours();let s;
 if(!zu(jetzt)&&h>=9&&h<SCHLUSS)s=`Kai hat gerade geöffnet, also von außen. Bis ${SCHLUSS} Uhr.`;
 else{const d=new Date(jetzt);if(zu(d)||h>=SCHLUSS)do d.setDate(d.getDate()+1);while(zu(d));
  s=`Der Hof ist geschlossen. Nächste Audienz ${d.toDateString()===jetzt.toDateString()?'heute':WT[d.getDay()]} um 9 Uhr.`}
 $('offen').firstChild.textContent=s+' '}

// Buchung (bleibt im Browser)
const wahl=(n,v,inh,an,aus)=>`<label class="w"><input type="radio" name="${n}" id="${n}-${v}" value="${v}"${an?' checked':''}${aus?' disabled':''}><span>${inh}</span></label>`;
$('arten').innerHTML=ARTEN.map((a,i)=>wahl('art',i,`<span><b>${a[0]}</b><small>${a[1]}</small></span><i>${a[2]}<br>0 €</i>`,!i)).join('');
const tage=[];
for(let d=new Date(jetzt.getFullYear(),jetzt.getMonth(),jetzt.getDate()+1);tage.length<9;d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1))if(d.getDay()%6)tage.push(d);
const erster=tage.findIndex(d=>!zu(d));
$('tage').innerHTML=tage.map((d,i)=>wahl('tag',i,`<b>${WT[d.getDay()].slice(0,2)}, ${d.getDate()}.${d.getMonth()+1}.</b><small>${zu(d)?'Empfang der drei anderen Könige':'frei'}</small>`,i===erster,zu(d))).join('');
$('zeiten').innerHTML=ZEITEN.map(([z,g],i)=>wahl('zeit',i,`<b>${z}</b><small>${g||'frei'}</small>`,!i,g)).join('');
const wert=n=>+document.querySelector(`input[name=${n}]:checked`).value;
let nummer='';
const stand=()=>{const d=tage[wert('tag')],z=ZEITEN[wert('zeit')][0];return{a:ARTEN[wert('art')],d,z,p:+$('anzahl').value,name:$('name').value.trim(),wann:`${WT[d.getDay()]}, ${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}, ${z} Uhr`}};
const malen=()=>{const s=stand();
 $('t-art').textContent=s.a[0];$('t-zeit').textContent=s.wann;
 $('t-gast').textContent=(s.name||'Noch unbekannt')+(s.p>1?` und ${s.p-1} weitere${s.p===2?' Person':' Personen'}`:'');
 $('t-platz').textContent=s.a[3];$('t-sicht').textContent=s.a[4];
 $('t-nr').textContent=nummer?`Genehmigt. Karte ${nummer}. Bitte draußen bleiben.`:'Einlasskarte ohne Einlass';
 $('t-nr').classList.toggle('ja',!!nummer);$('nach').hidden=!nummer};
$('f').addEventListener('input',()=>{nummer='';malen()});
$('f').addEventListener('submit',e=>{e.preventDefault();if(!stand().name){$('name').value='';$('name').reportValidity();return}
 nummer='KU-'+Math.floor(1000+Math.random()*9000);malen();$('kopie').textContent='Einladung kopieren';
 $('pass').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
$('kopie').onclick=async()=>{const s=stand(),t=`Ich habe eine Audienz bei Kai dem König. ${s.wann}, ${s.a[0]}, Karte ${nummer}. Sehen werden wir nichts. Kommst du mit? ${location.origin}`;
 try{await navigator.clipboard.writeText(t);$('kopie').textContent='Kopiert'}catch{$('t-nr').textContent=t}};
$('ics').onclick=()=>{const s=stand(),[h,m]=s.z.split(':'),q=n=>String(n).padStart(2,'0');
 const tag=`${s.d.getFullYear()}${q(s.d.getMonth()+1)}${q(s.d.getDate())}T`,st=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
 const t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Kai der Koenig//Audienz//DE','BEGIN:VEVENT',`UID:${nummer}-${st}@kai-der-koenig`,`DTSTAMP:${st}`,`DTSTART:${tag}${h}${m}00`,`DTEND:${tag}${h}${q(+m+s.a[5])}00`,'SUMMARY:Audienz bei Kai dem König (draußen)',`DESCRIPTION:Karte ${nummer}. Auf dem Gehweg bleiben\\, nicht klingeln.`,'LOCATION:Draußen','END:VEVENT','END:VCALENDAR'].join('\r\n');
 const u=URL.createObjectURL(new Blob([t],{type:'text/calendar'})),a=document.createElement('a');
 a.href=u;a.download='audienz-kai-der-koenig.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)};
malen();

// Newsletter
const info=t=>{$('nl-info').hidden=false;$('nl-info').textContent=t};
if(!NEWSLETTER_OFFEN){for(const e of $('nl').querySelectorAll('input,button'))e.disabled=true;$('nl-knopf').textContent='Bald';info('Die Anmeldung öffnet in Kürze. Der Hof richtet gerade sein Postfach ein.')}
$('nl').addEventListener('submit',async e=>{e.preventDefault();$('nl-knopf').disabled=true;
 try{const r=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(e.target)).toString()});
  if(!r.ok)throw 0;e.target.reset();location.href='/danke/'}
 catch{info('Das hat nicht geklappt. Bitte versuch es in ein paar Minuten noch einmal.');$('nl-knopf').disabled=false}});

// Mobiles Menü nach Auswahl schließen
document.querySelector('.nav details').addEventListener('click',e=>{if(e.target.tagName==='A')e.currentTarget.open=false});
}
