/* W4astudy: Musik (für alle Designs)
   Neues Stück: MP3 in den Ordner musik/ legen und hier in die passende Stimmung eintragen: ["datei.mp3","Titel","Musiker"].
   Die Stücke sind alle gleich laut abgemischt, weil iPhones die Lautstärke nicht von einer Website regeln lassen. */
(function(){
"use strict";
const H="HoliznaCC0", K="Komiku", B="John Bartmann", L="Loyalty Freak Music"; /* alle CC0, also für alle frei */
const STIMMUNGEN=[
  {id:"lofi", name:"Lofi", liste:[["everything-you-ever-dreamed.mp3","Everything You Ever Dreamed",H], ["spring-at-last.mp3","Spring At Last",H], ["something-in-the-air.mp3","Something In the Air",H],
    ["day-trips.mp3","Day Trips",H], ["sense-of-purpose.mp3","Sense Of Purpose",H], ["quiet-houses.mp3","Quiet Houses",H],
    ["studio-apartment.mp3","Studio Apartment",H], ["first-snow.mp3","First Snow",H], ["whatever.mp3","Whatever",H],
    ["small-towns-smaller-lives.mp3","Small Towns Smaller Lives",H]]},
  {id:"jazz", name:"Jazz", liste:[["jazz-2.mp3","Jazz 2",H], ["keeping-cool.mp3","Keeping Cool",H], ["jazz-4.mp3","Jazz 4",H],
    ["jazz-1.mp3","Jazz 1",H], ["busted-jazz.mp3","Busted Jazz",H], ["jazz-3.mp3","Jazz 3",H]]},
  {id:"ruhig", name:"Ruhig", liste:[["time.mp3","Time",K], ["african-moon.mp3","African Moon",B], ["chill-out-theme.mp3","Chill Out Theme",K],
    ["champ-de-tournesol.mp3","Champ de tournesol",K], ["balance.mp3","Balance",K], ["dreaming-of-you.mp3","Dreaming of you",K]]},
  {id:"froh", name:"Fröhlich", liste:[["picnic-on-the-seine.mp3","Picnic On The Seine",B], ["west-in-africa.mp3","West in Africa",B], ["go-to-the-picnic.mp3","Go to the Picnic",L],
    ["a-kwela-fella.mp3","A Kwela Fella",B], ["unwind.mp3","Unwind",H], ["nova-serenade.mp3","Nova Serenade",B],
    ["happy-african-village.mp3","Happy African Village",B], ["yippee.mp3","Yippee!",L], ["mellow-cafe-vibe.mp3","Mellow Cafe Vibe",B]]},
  {id:"regen", name:"Regen", liste:[["foggy-headed.mp3","Foggy Headed",H], ["home-at-last.mp3","Home At Last",B], ["glad-to-be-stuck-inside.mp3","Glad To Be Stuck Inside",H],
    ["2-hour-delay.mp3","2 Hour Delay",H]]},
  {id:"nurregen", name:"Nur Regen", liste:[["nur-regen.mp3","Nur Regen","inuetc, guidofm"]]}
];

const mus=document.getElementById("bgMusic"), knopf=document.getElementById("musicBtn");
if(!mus||!knopf) return;
const lies=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }, merke=(k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){} };
const svg=p=>'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';
const element=(art,klasse)=>{ const e=document.createElement(art); e.className=klasse; if(art==="button") e.type="button"; return e; };

/* Bedienung: Stimmung wählen, an/aus, nächstes Stück, Titel */
const dock=element("div","music-dock"), wahl=element("select","music-select"), vor=element("button","musik-weiter"), zeile=element("div","musik-zeile"), titel=element("span","musik-titel");
dock.setAttribute("role","group"); dock.setAttribute("aria-label","Musik");
wahl.setAttribute("aria-label","Musik wählen");
STIMMUNGEN.forEach(s=>wahl.add(new Option("♪ "+s.name,s.id)));
vor.setAttribute("aria-label","Nächstes Stück"); vor.title="Nächstes Stück";
vor.innerHTML=svg('<path d="M6 5.500v13l9.500-6.500z" fill="currentColor"/><path d="M18.500 6v12" stroke-width="3"/>');
knopf.classList.add("visible");
dock.append(wahl,knopf,vor); zeile.append(titel); document.body.append(dock,zeile);

/* Welche Stimmung zuletzt? (Dateinamen stammen von der ersten Musikauswahl) */
const FRUEHER={"musik.mp3":"ruhig","musik-froh.mp3":"froh","musik-regen.mp3":"regen"};
const gemerkt=lies("w4a_track"), finde=id=>STIMMUNGEN.find(s=>s.id===id);
let stimmung=finde(FRUEHER[gemerkt]||gemerkt)||STIMMUNGEN[0], nr=0, fehler=0, angefasst=false, soll=false, quelle=""; /* soll: jemand will Musik hören; quelle: Datei, die im Player steckt */

function lade(i){
  const n=stimmung.liste.length; nr=(i%n+n)%n;
  titel.textContent=titel.title=dock.title=stimmung.liste[nr][1];
  vor.disabled=n<2;
}
function an(){ /* geladen wird erst hier, damit niemand Daten verbraucht, der keine Musik will */
  const datei="musik/"+stimmung.liste[nr][0]; soll=true;
  if(quelle!==datei||mus.error) mus.src=quelle=datei;
  const p=mus.play(); if(p) p.catch(()=>{}); }
function aus(){ soll=false; mus.pause(); }
function selbst(){ angefasst=true; fehler=0; merke("w4a_musik","an"); }
function weiter(schritt){ selbst(); lade(nr+schritt); an(); }
function zufall(){ lade(Math.floor(Math.random()*stimmung.liste.length)); }

wahl.value=stimmung.id; zufall(); /* jedes Mal ein anderer Anfang */
wahl.addEventListener("change",()=>{ stimmung=finde(wahl.value); merke("w4a_track",stimmung.id); selbst(); zufall(); an(); });
vor.addEventListener("click",()=>weiter(1));
knopf.addEventListener("click",()=>{ if(mus.paused){ selbst(); an(); } else{ angefasst=true; aus(); merke("w4a_musik","aus"); } });

/* Der Knopf zeigt immer, was wirklich läuft, auch wenn das iPhone die Musik selbst anhält */
function zeig(){
  if(mus.ended) return;
  const laeuft=!mus.paused; knopf.classList.toggle("playing",laeuft);
  knopf.setAttribute("aria-pressed",String(laeuft)); knopf.setAttribute("aria-label",laeuft?"Musik ausschalten":"Musik einschalten"); knopf.title=laeuft?"Musik ausschalten":"Musik einschalten";
}
["play","pause"].forEach(e=>mus.addEventListener(e,zeig)); zeig();
mus.addEventListener("playing",()=>{ fehler=0; });
mus.addEventListener("ended",()=>{ lade(nr+1); an(); });
mus.addEventListener("error",()=>{
  if(!soll) return;
  if(++fehler<=3){ lade(nr+1); an(); return; }
  fehler=0; aus(); lade(nr); zeig(); if(typeof toast==="function") toast("Die Musik lädt gerade nicht. Versuch es später nochmal.");
});

/* Der erste Klick irgendwo startet die Musik (Browser erlauben kein echtes Autoplay).
   Wer sie einmal ausschaltet oder Daten spart, hat beim nächsten Besuch Ruhe. */
const STILLE="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
document.addEventListener("click",()=>{
  if(angefasst) return;
  if(lies("w4a_musik")!=="aus"&&!(navigator.connection&&navigator.connection.saveData)) return an();
  mus.src=STILLE; mus.load(); /* lädt nichts, aber iPhones erlauben der Auswahl danach das Abspielen */
},{once:true});

/* Lautstärke, wo der Browser sie regeln lässt (iPhones setzen den Wert gleich wieder zurück) */
const laut=element("input","musik-laut"), probe=new Audio();
laut.type="range"; laut.min=0; laut.max=100; laut.step=5; laut.value=lies("w4a_laut")||70; laut.setAttribute("aria-label","Lautstärke der Musik"); laut.title="Lautstärke";
const stelle=()=>{ mus.volume=Math.pow(laut.value/100,2); laut.style.setProperty("--wert",laut.value+"%"); };
laut.addEventListener("input",()=>{ stelle(); merke("w4a_laut",laut.value); });
stelle(); laut.hidden=true; zeile.append(laut);
probe.volume=.5; setTimeout(()=>{ laut.hidden=probe.volume!==.5; },60);

/* Sperrbildschirm und Kopfhörertasten: Titel, Bild, nächstes Stück */
if("mediaSession" in navigator&&window.MediaMetadata){
  const m=navigator.mediaSession, tasten={play:()=>{ selbst(); an(); },pause:aus,nexttrack:()=>weiter(1),previoustrack:()=>weiter(-1)};
  const sperrbild=ein=>{
    const s=stimmung.liste[nr];
    m.metadata=ein?new MediaMetadata({title:s[1],artist:s[2],album:"W4astudy, "+stimmung.name,artwork:[{src:"musik/bild.jpg",sizes:"512x512",type:"image/jpeg"}]}):null;
    Object.keys(tasten).forEach(t=>{ try{ m.setActionHandler(t,ein?tasten[t]:null); }catch(e){} });
  };
  mus.addEventListener("play",()=>sperrbild(true));
  document.addEventListener("play",e=>{ if(e.target.tagName==="VIDEO") sperrbild(false); },true);
}
})();
