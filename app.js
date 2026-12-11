"use strict";
const PEER_OPT = { debug: 1, config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }], iceCandidatePoolSize: 4 } };
const GITHUB_CONFIG = { user: "exemteste", repo: "Nyomozo-jatek", mappa: "ugyek" };
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "");
const dekod = b => JSON.parse(new TextDecoder("utf-8").decode(Uint8Array.from(atob(b.trim()), c => c.charCodeAt(0))));

const AVATAROK = [
  ["Veterán Felügyelő", "#c9a227", '<path d="M14 20h36l-4-12H18z" fill="#222"/>', "A tapasztalat nem hazudik."],
  ["Kiber-nyomozó", "#26c6da", '<rect x="16" y="26" width="32" height="8" rx="3" fill="#0ff" opacity=".8"/>', "Minden nyom digitális."],
  ["Profilozó", "#ab47bc", '<path d="M14 28q18-26 36 0z" fill="#4a2c6b"/>', "Az emberek elárulják magukat."],
  ["Törvényszéki Szakértő", "#66bb6a", '<rect x="18" y="27" width="12" height="9" fill="none" stroke="#fff" stroke-width="2"/><rect x="34" y="27" width="12" height="9" fill="none" stroke="#fff" stroke-width="2"/><circle cx="52" cy="46" r="5" fill="none" stroke="#fff" stroke-width="2"/><path d="M55 50l5 6" stroke="#fff" stroke-width="2"/>', "A tárgyak nem hazudnak."],
  ["Oknyomozó Újságíró", "#ef5350", '<path d="M14 22h36v-7H14z" fill="#b71c1c"/><circle class="vill" cx="53" cy="14" r="5" fill="#ff0"/>', "Cím nélkül nincs sztori."],
  ["Titkosügynök", "#90a4ae", '<rect x="16" y="28" width="32" height="6" fill="#000"/>', "Ami látszik, az sosem az igazság."]
];
const LAPOK = [
  ["Még egy utolsó ügy...", "Ez a régi iskola!", "Hm, nem ez a lakat.", "Nézzen a szemembe!"],
  ["Rendszer online.", "Kód feltörve. Könnyű.", "Hozzáférés megtagadva.", "Az adatok szerint hazudik."],
  ["Mindenkit átlátok.", "Pont ezt sejtettem.", "Rossz mintázat.", "Ez a testbeszéd árulkodik."],
  ["Ujjlenyomat-por kész.", "A bizonyíték beszél.", "Ez nem egyezik.", "Ez a tárgy az öné?"],
  ["Címlapra kerül!", "Ebből sztori lesz!", "Ezt kihúzták...", "Idézhetem?"],
  ["Fedőnevem: csend.", "Küldetés teljesítve.", "Lebuktam?", "Mondja, mit tud?"]
];
const avSvg = i => { const a = AVATAROK[i] || AVATAROK[0], ak = document.body.dataset.tema == "festive" ? '<path d="M16 24q16-26 32 0z" fill="#c62828"/><circle cx="32" cy="6" r="4" fill="#fff"/>' : a[2]; return `<svg viewBox="0 0 64 64" class="av av${i}" aria-label="${a[0]}"><g class="lebeg"><circle class="aura" cx="32" cy="32" r="22" fill="none" stroke="${a[1]}" stroke-width="2"/><circle cx="32" cy="32" r="16" fill="#f1c9a5"/><path d="M8 64q0-16 24-16t24 16z" fill="${a[1]}"/><g class="szem"><circle cx="26" cy="33" r="2" fill="#222"/><circle cx="38" cy="33" r="2" fill="#222"/></g><g class="ak">${ak}</g></g></svg>`; };

/* Hang és rezgés */
let ac;
function sip(f, t, v) { try { ac = ac || new AudioContext(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = v || .15; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + t); } catch (e) {} }
function jelzes(ok) { navigator.vibrate && navigator.vibrate(ok ? [60, 40, 60] : [500]); sip(ok ? 880 : 160, ok ? .12 : .4); if (ok) setTimeout(() => sip(1175, .15), 150); }
function felolvas(sz) {
  try {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(sz), v = speechSynthesis.getVoices().find(x => x.lang && x.lang.startsWith("hu"));
    if (v) u.voice = v; u.lang = "hu-HU"; speechSynthesis.speak(u);
  } catch (e) { console.error("Felolvasási hiba:", e); }
}
function sav(szoveg, av) {
  const e = $("#sav"); e.innerHTML = (av != null ? avSvg(av) : "") + esc(szoveg); e.hidden = false;
  clearTimeout(sav.t); sav.t = setTimeout(() => e.hidden = true, 6000);
}

/* Beépített tesztügy */
const TESZT = {
  cim: "A Hetedik Szoba",
  leiras: "Dr. Hajnal Vera pszichiáter nyomtalanul eltűnt a ködös Hegyi Klinikáról. A recepción csak egy hangposta várt. Első kód: HETEDIK",
  nehezseg: "Nehéz", jatekosok: "1–5", idotartam: "45 perc", boritekok_szama: 2, tema: "thriller",
  gyanusitottak: [
    { nev: "Dr. Lakatos Ábel", leiras: "Vera kollégája, a klinika pénzügyi vezetője.", alap: "Korán elmentem, otthon voltam.", alibi: "21:50-kor hagyta el a klinikát.", inditek: "Hamis kórlapokkal csalt biztosítókat.", ellentmondas: ["NAPLO", "KAMERA"], vallomas: "Ábel összeomlik: visszament, mert Vera ellenőrizte a könyveit." },
    { nev: "Nagy Rebeka", leiras: "Éjszakás nővér, régóta háttérbe szorítva.", alap: "Én csak a gyógyszereket osztottam ki.", alibi: "Végig az ügyeletben volt.", inditek: "Vera elbocsáttatta volna.", reakciok: { KORLAP: "Az a kórlap... azt nem én írtam át!" }, toro: "KORLAP", vallomas: "Rebeka beismeri a kórlap-hamisítást, de Verához nem nyúlt." },
    { nev: "Márványi Elek", leiras: "Vera egykori, kiszámíthatatlan betege.", alap: "Csak segíteni akartam.", reakciok: { KAMERA: "Engem nem látott a kamera, én a pavilonban voltam!", "4096": "A széfről nem tudtam, Vera mindig titkolózott." }, alibi: "A kerti pavilonban aludt.", inditek: "Ismeri Vera titkait." }
  ],
  megoldas: { tettes: 0 },
  svg_cim: "A Hegyi Klinika alaprajza",
  svg: "<svg viewBox='0 0 240 130'><rect x='4' y='4' width='232' height='122' fill='none' stroke='#333' stroke-width='3'/><rect x='4' y='4' width='80' height='56' fill='#dde'/><text x='14' y='36' font-size='11'>Recepció</text><rect x='84' y='4' width='70' height='56' fill='#edd'/><text x='92' y='36' font-size='11'>Archívum</text><rect x='154' y='4' width='82' height='56' fill='#fdd' stroke='#c00'/><text x='162' y='36' font-size='11'>7. szoba</text><rect x='4' y='60' width='232' height='20' fill='#eee'/><text x='100' y='74' font-size='10'>Folyosó</text><rect x='4' y='80' width='110' height='46' fill='#ded'/><text x='14' y='106' font-size='11'>Portaszolgálat</text><rect x='114' y='80' width='122' height='46' fill='#dee'/><text x='124' y='106' font-size='11'>Parkolóház</text></svg>",
  fonalak: [
    { tol: "KAMERA", ig: "Dr. Lakatos Ábel", cimke: "HELYSZÍNEN VOLT", szin: "red" },
    { tol: "NAPLO", ig: "Dr. Lakatos Ábel", cimke: "HAMIS ALIBI", szin: "red" },
    { tol: "KORLAP", ig: "Nagy Rebeka", cimke: "MOTÍVUM", szin: "green" }
  ],
  nyomok: [
    { kod: "HETEDIK", cim: "Vera hangpostája", tipus: "hangposta", szoveg: "Ha ezt hallod, én már nem vagyok itt. Az utolsó adásom a rádióban hagytam. Keresd a frekvenciát, a borítékban megtalálod.", radio: { f: 94.7, szoveg: "Itt Vera. A hetedik szoba ajtajának kulcsszava: ARNYEK" }, ido: "19:40", hely: "Recepció", ertesites: "Nyissátok ki az 1-es borítékot!", boritek: 1, feladat: "Keressétek meg Vera rádióadását.", tippek: ["Nézd meg az ügy leírását.", "Az első kód a leírás végén áll.", "A kód: HETEDIK"] },
    { kod: "ARNYEK", cim: "A hetedik szoba ajtaja", tipus: "szoveg", szoveg: "Az ajtón számzár, mellette összefirkált üzenet: a szoba titka színek mögött rejtőzik.", szef: true, rgb: { szin: "b", szoveg: "SZÉF: 4096" }, ido: "21:05", hely: "Hetedik szoba", ertesites: "Az ajtó kódja rejtett!", feladat: "Olvassátok el a színekbe rejtett üzenetet.", tippek: ["Vera hangpostája rádióadásra utal.", "A Rádióhangoló 94,7 MHz körül tisztul ki (a frekvencia az 1-es borítékban van).", "A kód: ARNYEK"] },
    { kod: "4096", cim: "Vera széfje", tipus: "szoveg", szoveg: "A széfben Vera kézírása: „Él vagyok. Csapdát állítottam: aki ma éjjel a hetedik szobába jött, az a tettes.”", plot_twist: { cim: "Vera csapdája", cel: "Leplezzétek le, ki járt a hetedik szobában!", statusz: { "Márványi Elek": "Kizárva: Vera informátora volt", "Nagy Rebeka": "Gyanús: kamerafelvétel", "Dr. Lakatos Ábel": "Fő gyanúsított" } }, titok: "Te láttad: Lakatos Ábel kabátja vizes volt, pedig azt mondta, hazament.", ido: "23:30", hely: "Vera széfje", ertesites: "PLOT TWIST! Vera él, és csapdát állított!", boritek: 2, feladat: "Keressétek a csapdába esett embert.", tippek: ["Az ajtó kódja színekbe rejtett üzenet.", "Az RGB-szűrő kék lencséje mutatja meg, a számzárat a széfnél kell beírni.", "A kód: 4096"] },
    { kod: "NAPLO", cim: "Portanapló", tipus: "szoveg", szoveg: "A portanapló szerint Dr. Lakatos Ábel 21:50-kor elhagyta a klinikát.", ido: "22:10", hely: "Portaszolgálat", ertesites: "Megvan a portanapló!", feladat: "Vessétek össze a naplót a kamerafelvétellel.", tippek: ["Vera üzenetében kód van.", "A chat végén keresd.", "A kód: NAPLO"] },
    { kod: "KAMERA", cim: "Parkolóházi kamera", tipus: "szoveg", szoveg: "A felvételen Dr. Lakatos Ábel 22:40-kor lép be a klinika hátsó ajtaján.", ido: "22:40", hely: "Parkolóház", ertesites: "Megvan a kamerafelvétel!", feladat: "Ütköztessétek a kamerát a portanaplóval.", tippek: ["A parkolójegy hátoldalán azonosító.", "A jegy alján van.", "A kód: KAMERA"] },
    { kod: "KORLAP", cim: "Átírt kórlap", tipus: "szoveg", szoveg: "Egy kórlapot hamisítottak: Nagy Rebeka kézírásával javították. A margón rejtjelezett szó áll: ODNDWRV.", rejtjel: { titkos: "ODNDWRV" }, ido: "20:30", hely: "Archívum", ertesites: "Megvan az átírt kórlap!", feladat: "Szembesítsétek Rebekát a kórlappal.", tippek: ["Vera naplójában van egy kulcsszó.", "Az utolsó sorban keresd.", "A kód: KORLAP"] }
  ],
  boritekok: [
    { dokumentumok: [
      { tipus: "jegyzokonyv", cim: "Recepciós jegyzőkönyv", iktato: "BRFK/7312/2026", szoveg: "Utolsó rádióhívás: 94,7 MHz\nVera kabátja a fogason maradt\nA hetedik szoba ajtaja zárva\nAz ajtón számzár, kódot senki nem tud" },
      { tipus: "chat", cim: "Vera üzenetei", en: "Vera", szoveg: "19:32|Vera: Ma este mindent lezárok.\n19:35|Rebeka: Doktornő, mi a baj?\n19:40|Vera: Ellenőrizd a portanaplót. Kód: NAPLO" }
    ] },
    { dokumentumok: [
      { tipus: "szamla", cim: "Parkolóház-jegy", szoveg: "Beléptetés|21:05\nKiléptetés|22:55\nKamera-azonosító|KAMERA", vegosszeg: "1 200 Ft", kartya: "5521" },
      { tipus: "naplo", cim: "Vera naplója", szoveg: "Valaki hamisít.\nCsak egy kórlap hiányzik.\nA kórlap kulcsszava: KORLAP\nA rejtjelezett szavakat hármas eltolással kell olvasni." },
      { tipus: "ujsag", cim: "Köd a Hegyi Klinikán", szoveg: "A klinika körül sűrű köd ül.\nAz éjszakás személyzet szerint semmi szokatlan nem történt.\nA kamerarendszer egy része aznap este nem működött." }
    ] }
  ]
};

/* Állapot és mentés */
let allapot = null, tvPeer, szerver; const kapcsolatok = {};
const torol = r => { try { localStorage.removeItem("krimi-" + (r || "tv")); } catch (e) {} };
const mentes = { tv: null, mobil: null };
function olvas(r) {
  try {
    const a = JSON.parse(localStorage.getItem("krimi-" + r));
    const jo = a && typeof a == "object" && a.szerep == r && (r == "tv" ? a.ugy && Array.isArray(a.ugy.nyomok) && Array.isArray(a.ugy.boritekok) && Array.isArray(a.feloldott) && a.jatekosok && typeof a.jatekosok == "object" : a.kod && a.nev && Array.isArray(a.feloldott));
    if (jo) return a; torol(r);
  } catch (e) { torol(r); }
  return null;
}
try { localStorage.removeItem("krimi"); } catch (e) {}
const ment = () => { try { if (allapot) localStorage.setItem("krimi-" + allapot.szerep, JSON.stringify(allapot)); } catch (e) { console.error("Mentési hiba:", e); } };

/* Vak borítéknyomtatás */
function dok(d, n) {
  const L = String(d.szoveg).split("\n"), P = a => a.map(l => `<p>${esc(l)}</p>`).join(""), c = esc(d.cim);
  if (d.tipus == "jegyzokonyv") return `<div class="jegyzokonyv"><div class="belyeg">BIZALMAS</div><h3>RENDŐRSÉGI JEGYZŐKÖNYV</h3><p>Iktatószám: ${esc(d.iktato || "BRFK/" + (4000 + n * 7) + "/2026")}</p><h4>${c}</h4>${P(L)}<p class="alairas">Aláírás: ____________________</p></div>`;
  if (d.tipus == "szamla") return `<div class="szamla"><h3>${c}</h3><table>${L.map(l => `<tr>${l.split("|").map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</table><p class="vegosszeg">ÖSSZESEN: ${esc(d.vegosszeg || "")}</p><p>Bankkártya: **** **** **** ${esc(d.kartya || "0000")}</p><p>*** KÖSZÖNJÜK A VÁSÁRLÁST ***</p></div>`;
  if (d.tipus == "chat") return `<div class="chat"><h3>${c}</h3>${L.map(l => { const [t, ...r] = l.split("|"), sz = r.join("|"); return `<p class="${sz.split(":")[0] == d.en ? "jobb" : "bal"}"><small>${esc(t)}</small> ${esc(sz)}</p>`; }).join("")}</div>`;
  if (d.tipus == "ujsag") return `<div class="ujsag"><h2>${c}</h2><div class="hasab">${P(L)}</div></div>`;
  return `<div class="naplo"><h3>${c}</h3>${P(L)}</div>`;
}
function nyomtat(ugy) {
  $("#nyomtat").innerHTML = ugy.boritekok.map((b, i) => `<section class="boritek"><h1>BORÍTÉK #${i + 1}</h1>${b.dokumentumok.map(dok).join("")}</section>`).join("");
  window.print();
}

/* TV mód */
function tvStart(ugy) {
  allapot = { szerep: "tv", kod: String(1000 + Math.floor(Math.random() * 9000)), ugy, feloldott: [], jatekosok: {} };
  (ugy.nyomok || []).forEach(n => { if (n && n.tipus == "helyszin" && clueKey(n)) allapot.feloldott.push(clueKey(n)); });
  ment(); tvNyit();
}
function tvNyit() {
  document.body.dataset.tema = allapot.ugy.tema || "noir";
  (allapot.ugy.nyomok || []).forEach(n => { if (n && n.tipus == "helyszin" && clueKey(n) && !isClueUnlocked(n)) allapot.feloldott.unshift(clueKey(n)); });
  allapot.tipp = allapot.tipp || {}; allapot.szav = allapot.szav || {}; allapot.megtort = allapot.megtort || {}; allapot.naplo = allapot.naplo || []; kepernyo = "tabla";
  allapot.ido = allapot.ido ?? (parseInt(allapot.ugy.idotartam) * 60 || 900); ho(); ambient(allapot.ugy.tema || "noir");
  try { if (tvPeer) tvPeer.destroy(); } catch (e) {}
  if (typeof Peer == "undefined") { netKi("🔴 A PeerJS könyvtár nem töltődött be (hálózat vagy reklámblokkoló?)."); tvRajz(); return; }
  netKi("⏳ Csatlakozás a jelzőszerverhez…");
  const p = tvPeer = new Peer("krimijatek-" + allapot.kod, PEER_OPT);
  p.on("open", () => { tvPr = 0; netKi("🟢 A szoba nyitva, jöhetnek a játékosok"); });
  p.on("connection", c => {
    c.on("data", m => { try { tvUzenet(c, m); } catch (e) { console.error("TV üzenetkezelési hiba:", e); try { c.send({ t: "uz", szoveg: "A TV hibát jelzett: " + e.message }); } catch (_) {} } });
    c.on("close", () => {
      if (c.nev && kapcsolatok[c.nev] === c) delete kapcsolatok[c.nev];
      const be = Object.keys(allapot.jatekosok).filter(n => kapcsolatok[n] && kapcsolatok[n].open);
      if (kepernyo == "tabla" && be.length && Object.keys(allapot.szav || {}).length && be.every(n => allapot.szav[n])) eredmeny();
    });
    c.on("error", err => console.error("Kapcsolati hiba (" + (c.nev || c.peer) + "):", err));
  });
  p.on("disconnected", () => { netKi("🟡 Megszakadt a jelzőszerver-kapcsolat, újracsatlakozás…"); try { p.reconnect(); } catch (e) {} });
  p.on("error", e => {
    netKi("🔴 Hálózati hiba: " + e.type + (e.message ? " – " + e.message : "")); console.error("TV PeerJS hiba:", e);
    if (e.type == "unavailable-id") {
      if (!Object.keys(allapot.jatekosok).length) { allapot.kod = String(1000 + Math.floor(Math.random() * 9000)); ment(); tvNyit(); }
      else if (++tvPr < 12) setTimeout(() => { if (allapot && allapot.szerep == "tv" && kepernyo == "tabla") tvNyit(); }, 4000);
    }
  });
  tvRajz();
}
const nyomHtml = n => `<div class="nyom${n.tipus == "hangposta" ? " hp" : ""}" data-id="n:${esc(clueKey(n))}"><h3>${n.tipus == "hangposta" ? "🎙️ " : ""}${esc(n.cim)}</h3>${n.svg || ""}<p>${esc(n.szoveg)}</p>${n.tipus == "hangposta" ? `<div class="hullam">${"<i></i>".repeat(28)}</div><button data-p="${esc(clueKey(n))}">▶ Újrajátszás</button>` : ""}</div>`;
function zaro() {
  clearInterval(ora); ora = null; mind({ t: "vege", ok: true });
  const m = Object.values(allapot.jatekosok).sort((a, b) => b.pont - a.pont)[0];
  $("#app").innerHTML = `<div class="lap"><h1>KÜLÖNKIADÁS</h1><h2>${esc(allapot.ugy.cim)}</h2><p><b>MEGOLDVA!</b></p>${m ? `<p>Az Est Nyomozója (MVP): ${avSvg(m.av)} <b>${esc(m.nev)}</b>, ${m.pont} megoldott nyommal</p>` : ""}<button id="uj">Új ügy</button></div>`;
  torol(); allapot = null; $("#uj").onclick = () => location.reload();
}
$("#app").addEventListener("click", e => {
  const b = e.target.closest("[data-p]");
  if (b && allapot && allapot.ugy) {
    const talalt = allapot.ugy.nyomok.find(n => norm(clueKey(n)) == norm(b.dataset.p));
    if (talalt) felolvas(talalt.szoveg);
  }
});

/* Mobil mód */
function belepes() {
  ambient(null);
  let av = 0;
  $("#app").innerHTML = `<div class="mobil"><h1>Nyomozó terminál</h1><input id="kod" inputmode="numeric" maxlength="4" placeholder="4 jegyű szobakód"><input id="nev" maxlength="16" placeholder="A neved"><div class="avatarok">${AVATAROK.map((a, i) => `<button data-av="${i}" class="${i ? "" : "kivalasztott"}">${avSvg(i)}<b>${a[0]}</b><em>${a[3]}</em></button>`).join("")}</div><div id="aleir"></div><p><button id="be">Belépés</button></p></div>`;
  leirKi(0);
  $(".avatarok").onclick = e => { const b = e.target.closest("button"); if (!b) return; av = +b.dataset.av; document.querySelectorAll(".avatarok button").forEach(x => x.classList.toggle("kivalasztott", x == b)); leirKi(av); };
  $("#be").onclick = () => {
    const kod = $("#kod").value.trim(), nev = $("#nev").value.trim();
    if (!/^\d{4}$/.test(kod) || !nev) return alert("Add meg a 4 jegyű kódot és a neved!");
    allapot = { szerep: "mobil", kod, nev, av, feloldott: [], jegyzet: "" }; ment(); mobilCsat();
  };
}
function mobilCsat(csendes) {
  if (!csendes) document.body.dataset.tema = "noir";
  try { if (mp) mp.destroy(); } catch (e) {}
  if (typeof Peer == "undefined") return hibaKi("peerjs-hianyzik", "A PeerJS könyvtár nem töltődött be (hálózat vagy reklámblokkoló?).", "");
  cs("Kapcsolódás a jelzőszerverhez…", csendes);
  let ok2 = false, proba = 0, csatolt = false;
  const p = mp = new Peer(undefined, PEER_OPT);
  const diag = () => `Jelzőszerver: ${p.open ? "kész" : "nincs"}; adatcsatorna: ${szerver ? (szerver.open ? "nyitva" : "nem nyílt meg") : "nincs"}; ICE: ${szerver && szerver.peerConnection ? szerver.peerConnection.iceConnectionState : "n/a"}; hálózat: ${navigator.onLine ? "online" : "offline"}`;
  const hello = () => { if (szerver && szerver.open) szerver.send({ t: "hello", nev: allapot.nev, av: allapot.av }); };
  const rt = setInterval(() => { if (ok2 || mp !== p || ++proba > 4) return clearInterval(rt); hello(); }, 4000);
  setTimeout(() => { if (!ok2 && mp === p) { if (csendes) ujra(); else hibaKi("idotullepes", "A TV nem válaszolt időben.", diag()); } }, 15000);
  p.on("disconnected", () => { try { p.reconnect(); } catch (e) {} });
  p.on("open", () => {
    if (csatolt) return; csatolt = true;
    cs("A TV keresése (szobakód: " + allapot.kod + ")…", csendes);
    szerver = p.connect("krimijatek-" + allapot.kod, { reliable: true });
    szerver.on("open", () => { cs("Kapcsolat kész, szinkronizálás…", csendes); hello(); });
    szerver.on("close", () => { if (mp !== p) return; if (!ok2 && !csendes) hibaKi("close", "Az adatcsatorna lezárult, mielőtt a TV válaszolt volna.", diag()); else ujra(); });
    szerver.on("error", err => { if (mp !== p) return; if (!ok2 && !csendes) hibaKi((err && err.type) || "conn-error", (err && err.message) || "", diag()); else ujra(); });
    szerver.on("data", m => {
      try {
      const CAP = { szef: m.szef, uv: m.uv, rad: m.rad, rgb: m.rgb, rej: m.rej, uvId: m.uvId };
      if (m.t == "ok") { ok2 = true; ujraN = 0; document.body.dataset.tema = m.tema || "noir"; ho(); allapot.imp = m.tema == "impostor"; allapot.feloldott = m.feloldott; allapot.szavazott = !!m.szavazott; allapot.tippSzint = m.szint || 0; allapot.tippMax = m.max || 3; allapot.utolsoTipp = m.utolsoTipp || ""; gyan = m.gy || []; Object.assign(allapot, CAP); ment(); mobilRajz("Csatlakozva."); }
      if (m.t == "rossz") { jelzes(false); $("#uz").textContent = "❌ Hibás kód."; }
      if (m.t == "jo") { allapot.tippSzint = 0; allapot.tippMax = 3; allapot.utolsoTipp = ""; if (!allapot.feloldott.includes(m.cim)) allapot.feloldott.push(m.cim); Object.assign(allapot, CAP); ment(); jelzes(true); mobilRajz("✅ Új nyom: " + m.cim); }
      if (m.t == "reakcio") $("#uz").textContent = "💬 " + m.szoveg;
      if (m.t == "tipp") { allapot.tippSzint = m.szint || 0; allapot.tippMax = m.max || 3; allapot.utolsoTipp = m.szoveg || ""; ment(); const u = $("#uz"), b = $("#tipp"), ts = $("#tippsz"); if (u) u.textContent = "💡 " + m.szoveg; if (ts) ts.textContent = m.szoveg ? "💡 " + m.szoveg : ""; if (b) b.textContent = "Tippet kérek (" + allapot.tippSzint + "/" + allapot.tippMax + ")"; }
      if (m.t == "uz") $("#uz").textContent = m.szoveg;
      if (m.t == "titok") { allapot.titkok = (allapot.titkok || []).concat(m.szoveg); ment(); jelzes(true); mobilRajz("🤫 Titkos üzenet érkezett, nézd a Jegyzetek fület."); }
      if (m.t == "eredmeny") { allapot.szavazott = false; ment(); mobilRajz("A csapat tévedett, szavazzatok újra."); }
      if (m.t == "vege") { torol("mobil"); mobilRajz(m.ok ? "🎉 Az ügy megoldva! Köszönjük a játékot." : "A játék véget ért."); }
      if (m.t == "n") { const regiN = allapot.n || 1; allapot.nevek = m.nevek; allapot.avs = m.avs || []; allapot.n = m.nevek.length; ment(); if ((regiN <= 2) !== (allapot.n <= 2)) mobilRajz(); }
      if (m.t == "cel") { allapot.cel = m.szoveg; ment(); }
      if (m.t == "en") { allapot.en = m.e; const e = $("#en"); if (e) e.textContent = m.e; }
      if (m.t == "pulzus") { allapot.pul = { nev: m.nev, bpm: m.bpm }; if (ful == 1) mobilRajz("🫀 " + m.nev + ": " + m.bpm + " BPM"); }
      if (m.t == "szerep") { allapot.rol = m.szerep; allapot.tcel = m.cel; allapot.pult = false; ment(); mobilRajz("🕶️ Szereped: " + (m.szerep == "tegla" ? "Beépített Elkövető (Tégla). Célod: " + (m.cel || "félrevezetni a csapatot") : "Tiszta Nyomozó")); setTimeout(() => { const u = $("#uz"); if (u && u.textContent.startsWith("🕶️")) u.textContent = ""; }, 7000); }
      } catch (e) { console.error("Üzenetkezelési hiba:", e); }
    });
  });
  p.on("error", err => { if (mp !== p) return; console.error("PeerJS hiba:", err); if (csendes) { cs("Hiba: " + err.type, true); return ujra(); } hibaKi(err.type, err.message || "", diag()); });
}

/* Bővítések: óra, hóesés, vonalak, TV-logika, mobil fülek */
let ora = null, ful = 0, gyan = [];
const mind = x => Object.values(kapcsolatok).forEach(k => k.open && k.send(x));
const mmss = t => String(Math.floor(Math.max(t, 0) / 60)).padStart(2, "0") + ":" + String(Math.max(t, 0) % 60).padStart(2, "0");
function oraToggle() {
  if (ora) { clearInterval(ora); ora = null; return; }
  ora = setInterval(() => {
    allapot.ido--; ment(); const e = $("#ora"); if (e) e.textContent = mmss(allapot.ido);
    if (allapot.ido <= 0) { clearInterval(ora); ora = null; sip(160, 1); sav("Lejárt az idő!"); }
  }, 1000);
}
function ho() {
  document.querySelectorAll(".hopehely").forEach(e => e.remove());
  if (document.body.dataset.tema != "festive") return;
  for (let i = 0; i < 30; i++) {
    const e = document.createElement("i"); e.className = "hopehely"; e.textContent = "❄";
    e.style.cssText = `left:${Math.random() * 100}vw;font-size:${10 + Math.random() * 14}px;animation-duration:${6 + Math.random() * 8}s;animation-delay:-${Math.random() * 10}s`;
    document.body.appendChild(e);
  }
}
addEventListener("resize", () => { const v = $("#vonal"); if (v) { v.remove(); vonalak(); } });
let kepernyo = "tabla"; const bubik = {};
function nap(sz) { allapot.naplo.push({ ido: new Date().toLocaleTimeString("hu-HU"), sz }); allapot.naplo = allapot.naplo.slice(-30); ment(); }
function buborek(nev, t) { const j = allapot.jatekosok[nev]; if (!j) return; bubik[nev] = { sz: LAPOK[j.av][t], ts: Date.now() }; tvRajz(); setTimeout(tvRajz, 6100); }
function feloldas() { try { ac = ac || new AudioContext(); ac.resume(); } catch (e) {} if (window.speechSynthesis) speechSynthesis.getVoices(); }
["pointerdown", "keydown"].forEach(t => addEventListener(t, feloldas, { passive: true }));
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices();
function hangTeszt() { feloldas(); sip(660, .2); setTimeout(() => sip(990, .25), 220); felolvas("Hangteszt. A nyomozói központ hangja működik."); }
const SZEF = `<div class="szef">${[0, 1, 2, 3].map(i => `<div><button data-w="${i}" data-d="1">▲</button><b id="w${i}">0</b><button data-w="${i}" data-d="-1">▼</button></div>`).join("")}</div><button id="szk">Széf kinyitása</button>`;
$("#app").addEventListener("click", e => {
  if (e.target.closest("[data-hang]")) hangTeszt();
  if (e.target.closest("[data-szerep]")) szerepek();
  if (e.target.closest("[data-lezar]")) eredmeny();
  if (e.target.closest("[data-o]") && allapot && allapot.ugy) { oraToggle(); tvRajz(); }
  mobilKlikk(e);
});

/* Ügyek betöltése a GitHub-mappából az oldal betöltésekor */
const ugyek = [TESZT]; let ugyAllapot = "Ügyek betöltése a GitHubról…", ugyFrissit = () => {};
function ugyOlvas(t) {
  t = String(t).replace(/^\uFEFF/, "").trim();
  let u;
  try { u = dekod(t.replace(/\s+/g, "")); } catch (e) { if (t[0] != "{") throw e; u = JSON.parse(t); }
  if (!u || !u.cim || !Array.isArray(u.nyomok) || !Array.isArray(u.boritekok)) throw new Error("Az ügyből hiányzik a cim, nyomok vagy boritekok mező.");
  return u;
}
async function ugyBetoltes() {
  if (ugyBetoltes.fut) return; ugyBetoltes.fut = true;
  const G = GITHUB_CONFIG, vegpont = `https://api.github.com/repos/${G.user}/${G.repo}/contents/${G.mappa}`;
  try {
    const v = await fetch(vegpont, { cache: "no-store" });
    if (!v.ok) throw new Error(`GitHub API hiba: ${v.status} ${v.statusText} (${vegpont})${v.status == 403 ? " – valószínűleg elérted az API-korlátot, próbáld később" : ""}`);
    const fl = await v.json();
    if (!Array.isArray(fl)) throw new Error("A GitHub nem fájllistát adott vissza: " + JSON.stringify(fl).slice(0, 200));
    let db = 0;
    for (const f of fl.filter(f => f.type == "file" && /\.(txt|json)$/i.test(f.name))) {
      try {
        const r = await fetch(f.download_url, { cache: "no-store" });
        if (!r.ok) throw new Error(`HTTP ${r.status} ${r.statusText}`);
        ugyek.push(ugyOlvas(await r.text())); db++; ugyAllapot = `${db} GitHub-ügy betöltve…`; ugyFrissit();
      } catch (e) { console.error(`Az ügyfájl betöltése sikertelen (${f.name}):`, e); }
    }
    ugyAllapot = `${db} GitHub-ügy betöltve.`;
  } catch (e) {
    console.error("A GitHub ügymappa lekérdezése sikertelen:", e);
    ugyAllapot = "A GitHub-ügyek betöltése nem sikerült (a részletek a böngészőkonzolban).";
  }
  ugyBetoltes.fut = false; ugyFrissit();
}
ugyBetoltes();

/* 3.0: műfajok, hangulatzene, impostor mód, műszerek, TV-központ */
const MUFAJ = { thriller: ["Pszichológiai Thriller", "🧠", "Feszült, fordulatos, időre menő."], impostor: ["Beépített Tégla", "🔪", "Egyikőtök titokban az elkövető."], noir: ["Klasszikus Noir", "🌧️", "Módszeres dedukció, nyomás nélkül."], party: ["Parti-rejtély", "🎉", "Vicces titkos mellékcélok."], festive: ["Ünnepi Különkiadás", "🎄", "Meghitt, hóesős nyomozás."] };
let szuro = "mind", amb = null, fejT = [], radN = null, ekgT = null;
const ESZK = { rad: [1], szef: [1], uv: [3], rgb: [3], rej: [1], pol: [2], ell: [0, 4] }, KOLT = { 1: 4, 2: 5, 3: 3, 4: 3 };
const EXTRA = [["Ez mindent megváltoztat!", "Valaki piszkálja a rendszert!"], ["Anomália a hálózatban!", "Szabotázs! A rendszer sérült!"], ["Én ezt éreztem!", "Valaki hazudik a rendszerben."], ["Ez nem a bizonyíték műve!", "A nyomokat meghamisították!"], ["Ez címlap lesz!", "Ezt nem írhatom meg így!"], ["Ez az igazi csavar...", "Ezt nem tervezték így."]];
LAPOK.forEach((l, i) => l.push(...EXTRA[i]));
function ambient(t) { try { ambientX(t); } catch (e) { console.error("Hangulatzene-hiba:", e); } }
function ambientX(t) {
  if (amb) { amb.forEach(x => { try { x.stop ? x.stop() : clearInterval(x); } catch (e) {} }); amb = null; }
  if (!t) return;
  try { ac = ac || new AudioContext(); ac.resume(); } catch (e) { return; }
  const g = ac.createGain(); g.gain.value = .04; g.connect(ac.destination); amb = [];
  const osc = (f, ty) => { const o = ac.createOscillator(); o.type = ty; o.frequency.value = f; o.connect(g); o.start(); amb.push(o); };
  const tik = (ms, fn) => amb.push(setInterval(fn, ms));
  if (t == "thriller") { osc(55, "sawtooth"); osc(58, "sine"); tik(1000, () => { sip(62, .15, .25); setTimeout(() => sip(62, .15, .25), 200); }); }
  else if (t == "impostor") { osc(82, "square"); tik(500, () => sip(180, .06, .08)); }
  else if (t == "noir") { tik(70, () => sip(2500 + Math.random() * 3000, .01, .02)); tik(7000, () => [220, 277, 330].forEach(f => sip(f, 1.5, .05))); }
  else if (t == "party") tik(450, () => { sip(140, .1, .25); setTimeout(() => sip(620, .04, .08), 225); });
  else if (t == "festive") tik(3600, () => [784, 659, 523, 659].forEach((f, i) => setTimeout(() => sip(f, .4, .06), i * 380)));
}
function menu() {
  mentes.tv = olvas("tv"); mentes.mobil = olvas("mobil");
  document.body.dataset.tema = szuro == "mind" ? "noir" : szuro; ho(); ugyFrissit = () => {};
  $("#app").innerHTML = `<h1>🕵️ Nyomozótábla</h1><div class="hub">${Object.entries(MUFAJ).map(([k, v]) => `<button data-m="${k}" class="${szuro == k ? "on" : ""}"><b>${v[1]}</b>${v[0]}<small>${v[2]}</small></button>`).join("")}<button data-m="mind" class="${szuro == "mind" ? "on" : ""}"><b>🗂️</b>Összes ügy<small>Szűrés nélkül</small></button></div>${["tv", "mobil"].filter(r => mentes[r]).map(r => `<p><button data-folyt="${r}">Félbehagyott nyomozás folytatása (${r == "tv" ? "TV" : "mobil"}, kód: ${esc(mentes[r].kod)})</button></p>`).join("")}<p><button id="tv">📺 TV / Központi képernyő</button> <button id="mob">📱 Mobil / Nyomozó terminál</button></p><div id="ap"></div>`;
  $(".hub").onclick = e => { const b = e.target.closest("button"); if (!b) return; szuro = b.dataset.m; ambient(szuro == "mind" ? null : szuro); menu(); };
  $("#tv").onclick = () => $("#ap").scrollIntoView({ behavior: "smooth" });
  $("#mob").onclick = belepes;
  document.querySelectorAll("[data-folyt]").forEach(b => b.onclick = () => { allapot = mentes[b.dataset.folyt]; allapot.szerep == "tv" ? tvNyit() : mobilCsat(); });
  archivumPanel($("#ap"));
}
function archivumPanel(c) {
  c.innerHTML = "<h2>Bűnügyi Archívum</h2><p id='st'></p><div id='kk' class='kartyak'></div><p><button id='kezi'>+ Kézi Base64 ügy betöltése</button><button id='frissit'>↻ GitHub-ügyek újratöltése</button></p>";
  const rajz = () => {
    const st = $("#st"), kk = $("#kk"); if (!st || !kk) return;
    st.textContent = ugyAllapot;
    const l = ugyek.map((u, i) => [u, i]).filter(([u]) => szuro == "mind" || (u.tema || "noir") == szuro);
    kk.innerHTML = l.length ? l.map(([u, i]) => `<div class="kartya"><h3>${esc(u.cim)}</h3><p>${esc(u.leiras)}</p><small>Nehézség: ${esc(u.nehezseg)}, játékosok: ${esc(u.jatekosok)}, időtartam: ${esc(u.idotartam)}, borítékok: ${esc(u.boritekok_szama)}, műfaj: ${esc((MUFAJ[u.tema || "noir"] || [u.tema])[0])}</small><p><button data-i="${i}" data-a="j">Játék indítása (TV)</button><button data-i="${i}" data-a="n">Borítékok nyomtatása</button></p></div>`).join("") : "<p>Ebben a műfajban még nincs ügy.</p>";
  };
  ugyFrissit = rajz;
  $("#kk").onclick = e => { const b = e.target.closest("button"); if (!b) return; const u = ugyek[b.dataset.i]; b.dataset.a == "j" ? tvStart(u) : nyomtat(u); };
  $("#kezi").onclick = () => {
    try { const u = ugyOlvas(prompt("Illeszd be a Base64 ügyet:") || ""); u._kezi = true; ugyek.push(u); rajz(); }
    catch (e) { console.error("Kézi ügybetöltési hiba:", e); alert("Hibás Base64 vagy JSON: " + e.message); }
  };
  $("#frissit").onclick = () => { ugyek.splice(0, ugyek.length, ...ugyek.filter(u => u === TESZT || u._kezi)); ugyAllapot = "Ügyek betöltése a GitHubról…"; rajz(); ugyBetoltes(); };
  rajz();
}
function bonusz(k) {
  const A = allapot; if (!A || !A.szerepek) return;
  Object.keys(A.szerepek).forEach(n => { if (A.szerepek[n] == "tegla") { A.en[n] = Math.min(10, (A.en[n] || 0) + k); const t = kapcsolatok[n]; t && t.open && t.send({ t: "en", e: A.en[n] }); } });
}
setInterval(() => bonusz(1), 6000);
function szerepek() {
  const A = allapot, n = Object.keys(A.jatekosok);
  if (n.length < 2) return sav("A Beépített Tégla módhoz legalább 2 játékos kell!");
  const db = n.length >= 5 ? 2 : 1; A.szerepek = {}; A.en = {};
  n.sort(() => Math.random() - .5).forEach((x, i) => { A.szerepek[x] = i < db ? "tegla" : "tiszta"; const k = kapcsolatok[x]; k && k.open && k.send({ t: "szerep", szerep: A.szerepek[x], cel: A.ugy.tegla_cel }); });
  ment(); sav("A szerepeket kiosztottuk. Senki ne áruljon el semmit!"); tvRajz();
}
function twist() {
  $("#app").classList.add("glitch"); sip(120, .6); setTimeout(() => sip(90, .8), 700);
  setTimeout(() => $("#app") && $("#app").classList.remove("glitch"), 2500);
  sav("⚠ PLOT TWIST! " + allapot.cimOver);
}
function vonalak() {
  const t = $(".tabla"); if (!t || !allapot) return;
  const r = t.getBoundingClientRect(); let s = "";
  (allapot.ugy.fonalak || []).forEach(f => {
    const q = id => [...t.querySelectorAll("[data-id]")].find(e => e.getAttribute("data-id") == id), a = q("n:" + f.tol), b = q("g:" + f.ig); if (!a || !b) return;
    const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), x1 = A.left + A.width / 2 - r.left, y1 = A.top + 14 - r.top, x2 = B.left + B.width / 2 - r.left, y2 = B.top + 14 - r.top;
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${f.szin == "green" ? "#2ecc71" : "#e74c3c"}" stroke-width="3"/><text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2}" fill="#fff" class="fl">${esc(f.cimke)}</text>`;
  });
  t.insertAdjacentHTML("afterbegin", `<svg id="vonal">${s}</svg>`);
}
function tvRajz() {
  if (!allapot || !allapot.ugy || kepernyo != "tabla") return;
  const A = allapot, U = A.ugy, ny = k => U.nyomok.find(n => norm(clueKey(n)) == norm(k));
  const K = A.feloldott.map(ny).filter(Boolean), kov = U.nyomok.find(n => !isClueUnlocked(n));
  const as = U.svg ? { cim: U.svg_cim || "Helyszínrajz", svg: U.svg } : U.nyomok.find(n => n.svg && !isClueUnlocked(n)), ar = as && { tipus: "helyszin", kod: "alaprajz", cim: as.cim, svg: as.svg, szoveg: "" };
  const bo = Math.max(0, ...K.map(n => n.boritek || 0)), cel = A.celOver || (!kov ? "Vádemelés a telefonokon" : (K.filter(n => n.feladat).pop() || { feladat: U.kezdo_feladat || "Írjátok be az első kódot a telefonon." }).feladat), st = A.statOver || {}, G = U.gyanusitottak || [];
  const ido = K.filter(n => n.ido).map((n, i) => { const [h, mi] = n.ido.split(":").map(Number), p = Math.max(0, Math.min(100, ((h < 12 ? h + 24 : h) * 60 + mi - 1140) / 4.2)); return `<span class="pt" style="left:${p}%;top:${(i % 2) * 24}px">▼ ${esc(n.ido)} ${esc(n.hely || "")}</span>`; }).join("");
  $("#app").innerHTML = `<div class="felso"><b>🕵️ PARANCSNOKI KÖZPONT</b><span>Szobakód: <b class="k">${A.kod}</b></span><span id="net">${esc(tvNet)}</span><button data-hang="1">🔊 Hang teszt</button><button data-o="1">${ora ? "⏸ Szünet" : "▶ Óra"}</button>${Object.keys(A.szav || {}).length ? `<button data-lezar="1">🗳️ Szavazás lezárása (${Object.keys(A.szav).length})</button>` : ""}${U.tema == "impostor" && !A.szerepek ? '<button data-szerep="1">🎭 Szerepek kiosztása</button>' : ""}<span class="ora" id="ora">${mmss(A.ido)}</span></div>
<div class="ticker"><span>📻 ${esc(A.cimOver || U.cim)} • Cél: ${esc(cel)} • ${A.naplo.slice(-3).map(x => esc(x.sz)).join(" • ")}</span></div>
<div class="idoszalag"><i>19:00</i><i>22:30</i><i>02:00</i>${ido}</div>
<div class="kozpont"><aside><div class="irany"><h3>📋 Eligazítás</h3><p>${esc(U.leiras)}</p><p>🎯 <b>${esc(cel)}</b></p><p>Nyomok: <b>${K.length}/${U.nyomok.length}</b> • Nyitva: <b>${bo ? "BORÍTÉK #" + bo : "egyik sem"}</b></p></div><div class="log"><h3>📻 Rádióforgalmazás</h3><ul>${A.naplo.slice(-8).reverse().map(x => `<li><time>${esc(x.ido)}</time> ${esc(x.sz)}</li>`).join("")}</ul></div></aside>
<div class="tabla">${G.map(g => `<div class="nyom gy${A.megtort[g.nev] ? " tort" : ""}" data-id="g:${esc(g.nev)}"><h3>🕵️ ${esc(g.nev)}</h3><p>${esc(g.leiras)}</p></div>`).join("")}${ar ? nyomHtml(ar) : ""}${K.map(nyomHtml).join("")}${(A.hamis || []).map(h => nyomHtml({ tipus: "szoveg", ...h })).join("")}</div>
<aside><h3>🗂️ Gyanúsított-akták</h3>${G.map(g => `<div class="akta${A.megtort[g.nev] ? " tort" : ""}"><b>${esc(g.nev)}</b><br>Alibi: ${esc(g.alibi || "—")}<br>Indíték: ${esc(g.inditek || "—")}<br>Poligráf: ${A.pol && A.pol[g.nev] ? A.pol[g.nev] + " BPM" : "—"}<br>${A.megtort[g.nev] ? "🔓 " + esc(A.megtort[g.nev]) : esc(st[g.nev] || "🔒 Még tagad")}</div>`).join("")}${A.suga ? `<div class="suga">💡 Súgó: ${esc(A.suga)}</div>` : ""}</aside></div>
<div class="jatekosok">${Object.values(A.jatekosok).map(j => { const b = bubik[j.nev]; return `<div class="jatekos">${b && Date.now() - b.ts < 6000 ? `<div class="bubi">${esc(b.sz)}</div>` : ""}${avSvg(j.av)}<b>${esc(j.nev)}</b> ${j.pont} nyom</div>`; }).join("")}</div>`;
  vonalak();
}
function tvUzenet(c, m) {
  if (!allapot || !allapot.ugy) return c.send({ t: "uz", szoveg: "A játék már véget ért, vagy még nem indult el." });
  const A = allapot, U = A.ugy, j = A.jatekosok[c.nev], ny = k => U.nyomok.find(n => norm(clueKey(n)) == norm(k)), T = U.tema || "noir";
  const kep = () => { const K = A.feloldott.map(ny).filter(Boolean), f = x => K.filter(n => n[x]).pop(); return { szef: K.some(n => n.szef), uv: f("uv") && f("uv").uv, uvId: f("uv") && clueKey(f("uv")), rad: f("radio") && f("radio").radio, rgb: f("rgb") && f("rgb").rgb, rej: f("rejtjel") && f("rejtjel").rejtjel }; };
  if (m.t == "hello") {
    A.jatekosok[m.nev] = A.jatekosok[m.nev] || { nev: m.nev, av: m.av, pont: 0 };
    if (kapcsolatok[m.nev] && kapcsolatok[m.nev] !== c) { try { kapcsolatok[m.nev].close(); } catch (e) {} }
    kapcsolatok[m.nev] = c; c.nev = m.nev;
    if (A.szerepek && !A.szerepek[m.nev]) A.szerepek[m.nev] = "tiszta";
    const hatra = U.nyomok.filter(n => !isClueUnlocked(n));
    const aktNyom = hatra[Math.min(A.tippCel || 0, Math.max(hatra.length - 1, 0))];
    const kovKulcs = aktNyom ? clueKey(aktNyom) : null;
    c.send({ t: "ok", szint: (kovKulcs && A.tipp[kovKulcs]) || 0, max: 3, utolsoTipp: A.suga || "", szavazott: !!(A.szav && A.szav[m.nev]), tema: T, feloldott: A.feloldott.map(k => (ny(k) || {}).cim || k), gy: (U.gyanusitottak || []).map(g => ({ nev: g.nev, leiras: g.leiras })), ...kep() });
    if (A.szerepek && A.szerepek[m.nev]) c.send({ t: "szerep", szerep: A.szerepek[m.nev], cel: U.tegla_cel });
    if (T == "party" && U.mellekcelok) { A.cel = A.cel || {}; A.cel[m.nev] = A.cel[m.nev] || U.mellekcelok[Object.keys(A.cel).length % U.mellekcelok.length]; c.send({ t: "cel", szoveg: A.cel[m.nev] }); }
    mind({ t: "n", nevek: Object.keys(A.jatekosok), avs: Object.values(A.jatekosok).map(x => x.av) });
    nap(`${m.nev} belépett a nyomozásba.`); buborek(m.nev, 0); ment();
  } else if (!j) return;
  else if (m.t == "kod") {
    const n = U.nyomok.find(n => norm(clueKey(n)) == norm(m.kod) && !isClueUnlocked(n));
    if (!n) { nap(`${j.nev} hibás kódot próbált.`); bonusz(2); buborek(j.nev, 2); return c.send({ t: "rossz" }); }
    A.feloldott.push(clueKey(n)); j.pont++; A.tipp = {}; A.tippCel = 0; A.suga = null; A.celOver = n.plot_twist ? n.plot_twist.cel : null;
    if (n.plot_twist) { A.cimOver = n.plot_twist.cim; A.statOver = n.plot_twist.statusz || {}; }
    mind({ t: "jo", cim: n.cim, szint: 0, utolsoTipp: "", ...kep() });
    if (n.titok) { const o = Object.values(kapcsolatok).filter(k => k.open); if (o.length) (o.find(k => A.jatekosok[k.nev] && A.jatekosok[k.nev].av == 5) || o[Math.random() * o.length | 0]).send({ t: "titok", szoveg: A.eltert ? (U.hamis_titok || "Valaki más a tettes, ne bízz a csapatban.") : n.titok }); A.eltert = false; }
    ment(); jelzes(true); sav(`${j.nev} feltörte a kódot! ${n.ertesites || ""}`, j.av); nap(`${j.nev} feloldotta: ${n.cim}`);
    if (n.plot_twist) twist();
    buborek(j.nev, n.plot_twist ? 4 : 1);
    if (n.tipus == "hangposta") felolvas(n.szoveg);
    if (n.megoldas) setTimeout(zaro, 6000);
  } else if (m.t == "mutat") {
    const g = (U.gyanusitottak || [])[m.gy], b = U.nyomok.find(n => n.cim == m.nyom); if (!g || !b) return c.send({ t: "uz", szoveg: "Előbb válassz ki egy feloldott bizonyítékot." });
    const sp = (g.reakciok || {})[clueKey(b)], r = sp || g.alap || "…", bpm = A.hamisPulzus ? 62 : Math.round(sp ? 105 + Math.random() * 20 : 70 + Math.random() * 8);
    A.hamisPulzus = false; A.pol = A.pol || {}; A.pol[g.nev] = bpm; mind({ t: "pulzus", nev: g.nev, bpm });
    c.send({ t: "reakcio", szoveg: `${g.nev}: ${r}` }); nap(`${j.nev} szembesítette ${g.nev} nevű gyanúsítottat.`);
    jelzes(true); sav(`${j.nev} szembesítette ${g.nev} gyanúsítottat: „${r}”`, j.av);
    if (g.toro == clueKey(b) && !A.megtort[g.nev]) { A.megtort[g.nev] = g.vallomas || "Megtört."; nap(`${g.nev} megtört!`); sav(`${g.nev} megtört: ${A.megtort[g.nev]}`, j.av); }
    buborek(j.nev, 3);
  } else if (m.t == "ellent") {
    const g = (U.gyanusitottak || [])[m.gy]; if (!g) return;
    if (!m.a || !m.b) return c.send({ t: "uz", szoveg: "Előbb válassz ki két feloldott bizonyítékot." });
    const p = g.ellentmondas || [], ok = p.length == 2 && m.a != m.b && [m.a, m.b].every(x => { const talalt = U.nyomok.find(n => n.cim == x); return talalt && p.includes(clueKey(talalt)); });
    c.send({ t: "reakcio", szoveg: ok ? `${g.nev} megrendül az ellentmondás láttán!` : `${g.nev}: Ez nem mond ellent semminek.` });
    nap(`${j.nev} ellentmondást ütköztetett: ${g.nev}.`);
    if (ok && !A.megtort[g.nev]) { A.megtort[g.nev] = g.vallomas || "Megtört."; nap(`${g.nev} megtört!`); sav(`${g.nev} megtört: ${A.megtort[g.nev]}`, j.av); }
    jelzes(ok); buborek(j.nev, 3);
  } else if (m.t == "tipp") {
    const hatra = U.nyomok.map((n, idx) => ({ n, idx })).filter(({ n }) => !isClueUnlocked(n));
    if (!hatra.length) {
      const z = "Minden nyomot feloldottatok! Menjetek a Vádemelés fülre.";
      A.suga = z; ment(); mind({ t: "tipp", szoveg: z, szint: 0, max: 3 }); return tvRajz();
    }
    A.tippCel = A.tippCel || 0;
    if (A.tippCel >= hatra.length) A.tippCel = 0;
    let { n, idx } = hatra[A.tippCel];
    let kulcs = clueKey(n) || ("idx_" + idx);
    if ((A.tipp[kulcs] || 0) >= 3 && hatra.length > 1) {
      A.tippCel = (A.tippCel + 1) % hatra.length;
      ({ n, idx } = hatra[A.tippCel]);
      kulcs = clueKey(n) || ("idx_" + idx);
    }
    const lista = tippLista(U, n, idx);
    const s = A.tipp[kulcs] = Math.min((A.tipp[kulcs] || 0) + 1, 3);
    let t = `${s}/3: ${lista[s - 1]}`;
    if (A.eltert) { t = `${s}/3: ${U.hamis_tipp || "A megoldás egészen máshol van, hagyjátok a nyomokat."}`; A.eltert = false; }
    A.suga = t; ment(); mind({ t: "tipp", szoveg: t, szint: s, max: 3 }); sav(`${j.nev} tippet kért (${s}/3)`, j.av); tvRajz();
  } else if (m.t == "vad") {
    A.szav[c.nev] = m; ment(); sav(`${j.nev} leadta a szavazatát.`, j.av);
    const be = Object.keys(A.jatekosok).filter(n => kapcsolatok[n] && kapcsolatok[n].open); if (kepernyo == "tabla" && be.every(n => A.szav[n])) eredmeny();
  } else if (m.t == "szab") {
    if (!A.szerepek || A.szerepek[c.nev] != "tegla") return;
    const k = KOLT[m.tip]; if (!k || (A.en[c.nev] || 0) < k) return c.send({ t: "uz", szoveg: "Nincs elég energiád." });
    A.en[c.nev] -= k; c.send({ t: "en", e: A.en[c.nev] });
    if (m.tip == 1) { const h = U.hamis_nyomok || []; A.hamis = A.hamis || []; if (h.length) A.hamis.push(h[A.hamis.length % h.length]); }
    if (m.tip == 2) { $("#app").classList.add("glitch"); sip(90, .8); setTimeout(() => $("#app") && $("#app").classList.remove("glitch"), 30000); }
    if (m.tip == 3) A.eltert = true;
    if (m.tip == 4) A.hamisPulzus = true;
    ment(); sav("⚠ Rendszeranomália észlelve!"); const e = Object.values(A.jatekosok)[0]; if (e) buborek(e.nev, 5); else tvRajz();
  }
}
function eredmeny() {
  if (kepernyo != "tabla") return;
  kepernyo = "vege";
  const A = allapot, gy = A.ugy.gyanusitottak || [], jo = (A.ugy.megoldas || {}).tettes, v = Object.entries(A.szav), imp = A.ugy.tema == "impostor" && A.szerepek;
  const ok1 = v.filter(([, x]) => x.tettes == jo).length * 2 > v.length; let ok2 = true, tg = [];
  if (imp) { tg = Object.keys(A.szerepek).filter(n => A.szerepek[n] == "tegla"); const db = {}; v.forEach(([, x]) => db[x.tegla] = (db[x.tegla] || 0) + 1); ok2 = tg.includes(Object.keys(db).sort((a, b) => db[b] - db[a])[0]); }
  $("#app").innerHTML = `<h1>Eredményhirdetés</h1>${v.map(([n, x]) => `<div class="kartya"><b>${esc(n)}</b> szerint: ${esc((gy[x.tettes] || { nev: "?" }).nev)}${imp ? `, Tégla: ${esc(x.tegla)}` : ""}<br>Indíték: ${esc(x.indok)}<br>Módszer: ${esc(x.modszer)}</div>`).join("")}<h2>A tettes: ${esc((gy[jo] || { nev: "?" }).nev)}</h2>${imp ? `<h2>A Tégla: ${esc(tg.join(", "))}</h2>` : ""}`;
  A.szav = {}; ment(); jelzes(ok1 && ok2);
  if (ok1 && ok2) setTimeout(zaro, 8000);
  else if (imp && !ok2) setTimeout(teglaVege, 6000, tg[0]);
  else { mind({ t: "eredmeny" }); setTimeout(() => { kepernyo = "tabla"; tvRajz(); }, 8000); }
}
function teglaVege(nev) {
  mind({ t: "vege", ok: false });
  const j = allapot.jatekosok[nev]; document.body.style.background = "#7a0000"; ambient("thriller");
  $("#app").innerHTML = `<div class="lap vervoros"><h1>JÁTÉK VÉGE</h1><p>${j ? avSvg(j.av) : ""}</p><h2>${esc(nev)} volt a Tégla!</h2><p>${esc(allapot.ugy.tegla_monolog || "Azt hittétek, ti játsztok? Én voltam a játékmester.")}</p><button id="uj">Új ügy</button></div>`;
  torol(); $("#uj").onclick = () => location.reload();
}
function rgbHtml(r) {
  const z = c => { let s = ""; for (let i = 0; i < 14; i++) s += `<path d="M${Math.random() * 300 | 0} ${Math.random() * 120 | 0}L${Math.random() * 300 | 0} ${Math.random() * 120 | 0}" stroke="${c}" stroke-width="3" opacity=".6"/>`; return s; };
  const t = (k, col) => r.szin == k ? `<text x="150" y="68" text-anchor="middle" font-size="20" font-weight="700" fill="${col}">${esc(r.szoveg)}</text>` : "";
  return `<h3>🔬 RGB fényszűrő</h3><svg id="rgbs" viewBox="0 0 300 120" class="rgb"><g class="gr">${z("#d33")}${t("r", "#c00")}</g><g class="gg">${z("#3a3")}${t("g", "#080")}</g><g class="gb">${z("#33d")}${t("b", "#00c")}</g></svg><p><button data-l="r">🔴</button><button data-l="g">🟢</button><button data-l="b">🔵</button><button data-l="0">⚪</button></p>`;
}
function radioInit() {
  const r = $("#fr"); if (!r) return; let g = null;
  r.oninput = () => {
    const f = +r.value, d = Math.abs(f - allapot.rad.f); $("#fv").textContent = f.toFixed(1) + " MHz";
    try {
      ac = ac || new AudioContext(); ac.resume();
      if (!radN) { const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; radN = ac.createBufferSource(); radN.buffer = b; radN.loop = true; g = ac.createGain(); radN.connect(g); g.connect(ac.destination); radN.start(); radN.g = g; }
      radN.g.gain.value = d < .15 ? 0 : Math.min(.2, d / 10);
    } catch (e) {}
    $("#ft").textContent = d < .15 ? "📡 " + allapot.rad.szoveg : "…zzzzsss…";
  };
}
function ekg() {
  clearInterval(ekgT); const c = $("#ekg"); if (!c || !allapot.pul) return;
  const x = c.getContext("2d"), per = 60 / allapot.pul.bpm * 50; let p = 0, last = 40;
  x.fillStyle = "#001a0a"; x.fillRect(0, 0, 300, 80);
  ekgT = setInterval(() => {
    if (!$("#ekg")) return clearInterval(ekgT);
    const ph = p % per, y = ph < 2 ? 10 : ph < 4 ? 70 : 40 + Math.sin(p / 3) * 2;
    x.drawImage(c, -2, 0); x.fillStyle = "#001a0a"; x.fillRect(298, 0, 2, 80); x.strokeStyle = "#0f0"; x.beginPath(); x.moveTo(297, last); x.lineTo(299, y); x.stroke(); last = y; p++;
  }, 20);
}
function mobilRajz(uz) {
  const A = allapot, F = ["Kereső", "Gyanúsítottak", "Jegyzetek", "Vádemelés"], van = k => (A.n || 1) <= 2 || ESZK[k].includes(A.av) || !ESZK[k].some(x => (A.avs || []).includes(x));
  const opt = A.feloldott.map(c => `<option>${esc(c)}</option>`).join(""), gyo = gyan.map((g, i) => `<option value="${i}">${esc(g.nev)}</option>`).join("");
  const uc = $("#uvc"); if (uc) { try { uvKep = { id: allapot.uvId, url: uc.toDataURL() }; } catch (e) {} }
  const ae = document.activeElement, keep = ae && /^(k|jz|vi|vm)$/.test(ae.id || "") ? { id: ae.id, v: ae.value, p: ae.selectionStart } : null;
  if (radN) { try { radN.stop(); } catch (e) {} radN = null; }
  clearInterval(ekgT);
  const T = [
    `<input id="k" placeholder="Írd be a kódot" autocomplete="off"><button id="kuld">Kód elküldése</button>${A.szef && van("szef") ? "<h3>Számzáras széf</h3>" + SZEF : ""}${A.uv && van("uv") ? `<h3>UV-lámpa</h3><div class="uv"><div class="uvt">${esc(A.uv)}</div>${(A.uvScratched || {})[A.uvId] ? "" : '<canvas id="uvc"></canvas>'}</div>` : ""}${A.rad && van("rad") ? `<h3>📻 Rádióhangoló</h3><input type="range" id="fr" min="88" max="108" step="0.1" value="88"><b id="fv">88.0 MHz</b><p id="ft"></p>` : ""}${A.rgb && van("rgb") ? rgbHtml(A.rgb) : ""}${A.rej && van("rej") ? rejHtml() : ""}<h3>Feloldott nyomok</h3><ul>${A.feloldott.map(c => `<li>${esc(c)}</li>`).join("")}</ul>`,
    `<select id="bz">${opt}</select>${gyan.map((g, i) => `<div class="kartya"><h3>${esc(g.nev)}</h3><p>${esc(g.leiras)}</p><button data-gy="${i}">Bizonyíték felmutatása</button></div>`).join("")}${van("ell") ? `<h3>⚔️ Ellentmondás-ütköztető</h3><select id="bz2">${opt}</select><select id="gz">${gyo}</select><button id="ell">Ütköztetés</button>` : ""}${van("pol") ? `<h3>🫀 Poligráf</h3><canvas id="ekg" width="300" height="80"></canvas><p>${A.pul ? esc(A.pul.nev) + ": " + A.pul.bpm + " BPM" : "Szembesítésre vár."}</p>` : ""}`,
    `<textarea id="jz" rows="6">${esc(A.jegyzet)}</textarea><button id="tipp">Tippet kérek (${A.tippSzint || 0}/${A.tippMax || 3})</button><p id="tippsz">${A.utolsoTipp ? "💡 " + esc(A.utolsoTipp) : ""}</p>${A.cel ? `<p>🎯 Titkos mellékcél: ${esc(A.cel)}</p>` : ""}<h3>Titkos üzenetek</h3>${(A.titkok || []).map(t => `<p>🤫 ${esc(t)}</p>`).join("")}`,
    A.szavazott ? "<p>Szavazatod leadtad, várjuk a többieket.</p>" : `<select id="vt">${gyo}</select>${A.imp ? `<select id="vg">${(A.nevek || []).filter(n => n != A.nev).map(n => `<option>${esc(n)}</option>`).join("")}</select>` : ""}<input id="vi" placeholder="Indíték"><input id="vm" placeholder="Módszer"><button id="vad">Titkos szavazat leadása</button>`
  ];
  const pult = A.rol == "tegla" && A.pult ? `<h3>🛠️ Szabotázs-pult</h3><p>Energia: <b id="en">${A.en || 0}</b>/10</p><button data-sz="1">Hamis nyom (4)</button><button data-sz="2">TV-glitch (5)</button><button data-sz="3">Súgó-eltérítés (3)</button><button data-sz="4">Poligráf-hamisítás (3)</button><p>${esc(A.tcel || "")}</p>` : "";
  $("#app").innerHTML = `<div class="mobil"><h2 id="fej">${avSvg(A.av)} ${esc(A.nev)}</h2><nav class="fulek">${F.map((f, i) => `<button data-f="${i}"${i == ful ? ' class="on"' : ""}>${f}</button>`).join("")}</nav><p id="uz">${esc(uz || "")}</p>${pult || T[ful]}</div>`;
  if (keep) { const el = $("#" + keep.id); if (el) { el.value = keep.v; try { el.focus(); el.setSelectionRange(keep.p, keep.p); } catch (e) {} } }
  if (pult) return;
  if (ful == 2) $("#jz").oninput = e => { A.jegyzet = e.target.value; ment(); };
  if (ful == 0 && A.uv && van("uv")) uvLampa();
  if (ful == 0 && A.rad && van("rad")) radioInit();
  if (ful == 0 && A.rej && van("rej")) rejFrissit();
  if (ful == 1 && van("pol")) ekg();
}
function mobilKlikk(e) {
  if (!allapot || allapot.szerep != "mobil") return;
  if (e.target.closest("#fej")) { const t = Date.now(); fejT = fejT.filter(x => t - x < 900).concat(t); if (fejT.length >= 3) { fejT = []; if (allapot.rol == "tegla") { allapot.pult = !allapot.pult; mobilRajz(); } } return; }
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  navigator.vibrate && navigator.vibrate(30); b.classList.add("pulz"); setTimeout(() => b.classList.remove("pulz"), 400);
  const kuld = m => {
    if (szerver && szerver.open) return szerver.send(m);
    $("#uz").textContent = "🔄 Kapcsolat megszakadt, újracsatlakozás…";
    mobilCsat(true);
  };
  if (b.id == "ujbe") return mobilCsat();
  if (b.id == "vissza") return menu();
  if (d.f != null) { ful = +d.f; mobilRajz(); }
  else if (d.w != null) { const w = $("#w" + d.w); w.textContent = (+w.textContent + +d.d + 10) % 10; }
  else if (d.sz != null) kuld({ t: "szab", tip: +d.sz });
  else if (d.r != null) { allapot.rk = ((allapot.rk || 0) + +d.r + 26) % 26; ment(); rejFrissit(); }
  else if (d.l != null) $("#rgbs").setAttribute("class", d.l == "0" ? "rgb" : "rgb l-" + d.l);
  else if (b.id == "kuld") { kuld({ t: "kod", kod: $("#k").value }); $("#k").value = ""; }
  else if (b.id == "szk") kuld({ t: "kod", kod: [0, 1, 2, 3].map(i => $("#w" + i).textContent).join("") });
  else if (d.gy != null) kuld({ t: "mutat", gy: +d.gy, nyom: $("#bz").value });
  else if (b.id == "ell") kuld({ t: "ellent", gy: +$("#gz").value, a: $("#bz").value, b: $("#bz2").value });
  else if (b.id == "tipp") kuld({ t: "tipp" });
  else if (b.id == "vad") { kuld({ t: "vad", tettes: +$("#vt").value, tegla: $("#vg") ? $("#vg").value : "", indok: $("#vi").value, modszer: $("#vm").value }); allapot.szavazott = true; ment(); mobilRajz("Titkos szavazatodat leadtad."); }
}

/* Kiegészítések: rejtjelző tárcsa, karakterleírások */
const LEIRAS = [
  ["Kihallgatás és ellentmondások", "Harminc év a rendőrségnél: az embereket és a hazugságaikat is ismeri.", "Ellentmondás-ütköztető"],
  ["Digitális nyomok, rádió és jelek", "Hacker volt, aki a törvény oldalára állt, és minden jelet hall.", "Rádióhangoló, számzáras széf, rejtjelző tárcsa"],
  ["Viselkedéselemzés", "Hangból és mozdulatból olvas, a gyanúsított pulzusa elárulja.", "Élő poligráf"],
  ["Fizikai bizonyítékok", "Szeme előtt egyetlen szál, folt vagy tintanyom sem marad rejtve.", "UV-lámpa, RGB kriminalisztikai fényszűrő"],
  ["Források és ellentmondások", "Addig kérdez, amíg a válaszok össze nem akadnak.", "Ellentmondás-ütköztető"],
  ["Fedett akciók és informátorok", "Ismeretlen múlt, rengeteg kapcsolat, titkos üzenetek.", "Nincs külön műszere, de az informátori üzenetek elsőként hozzá érkeznek"]
];
function leirKi(i) {
  const e = $("#aleir"); if (e) e.innerHTML = `<h3>${esc(AVATAROK[i][0])}</h3><p><i>${esc(AVATAROK[i][3])}</i></p><p><b>Szakterület:</b> ${esc(LEIRAS[i][0])}</p><p>${esc(LEIRAS[i][1])}</p><p><b>Műszerei:</b> ${esc(LEIRAS[i][2])}</p>`;
}
function rejHtml() {
  let ki = "", be = "";
  for (let i = 0; i < 26; i++) {
    const a = i * Math.PI * 2 / 26, c = String.fromCharCode(65 + i), d = i * 360 / 26;
    const x1 = 100 + 84 * Math.sin(a), y1 = 100 - 84 * Math.cos(a), x2 = 100 + 58 * Math.sin(a), y2 = 100 - 58 * Math.cos(a);
    ki += `<text x="${x1}" y="${y1}" text-anchor="middle" font-size="12" transform="rotate(${d} ${x1} ${y1})">${c}</text>`;
    be += `<text x="${x2}" y="${y2}" text-anchor="middle" font-size="11" fill="var(--acc)" transform="rotate(${d} ${x2} ${y2})">${c}</text>`;
  }
  return `<h3>🔐 Rejtjelző tárcsa</h3><svg viewBox="0 0 200 200" class="rej"><circle cx="100" cy="100" r="95" fill="none" stroke="currentColor"/><circle cx="100" cy="100" r="70" fill="none" stroke="currentColor"/><g id="rko" fill="currentColor">${ki}</g>${be}</svg><p><button data-r="-1">◀ Tekerés</button><button data-r="1">Tekerés ▶</button></p><p id="rt"></p>`;
}
function rejFrissit() {
  const o = $("#rko"), t = $("#rt"); if (!o || !t || !allapot.rej) return;
  const k = allapot.rk || 0;
  o.style.transform = `rotate(${-k * 360 / 26}deg)`;
  t.textContent = `Eltolás: ${k} → ` + allapot.rej.titkos.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 - k + 26) % 26 + 65));
}

/* Hibajavítások: újracsatlakozás, UV-lámpa */
let mp = null, ujraT = null, tvPr = 0;
document.addEventListener("visibilitychange", () => { if (!document.hidden && allapot && allapot.szerep == "mobil" && szerver && !szerver.open) mobilCsat(true); });
function uvLampa() {
  const c = $("#uvc"); if (!c) return;
  const b = c.parentNode; c.width = b.clientWidth || 300; c.height = b.clientHeight || 160;
  const x = c.getContext("2d"); x.globalCompositeOperation = "source-over"; x.fillStyle = "#111"; x.fillRect(0, 0, c.width, c.height);
  if (uvKep && uvKep.id == allapot.uvId) {
    const im = new Image();
    im.onload = () => { if (!$("#uvc")) return; x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); };
    im.src = uvKep.url;
  }
  const kesz = () => { try { const d = x.getImageData(0, 0, c.width, c.height).data; let t = 0, n = 0; for (let i = 3; i < d.length; i += 16) { t++; if (d[i] < 128) n++; } return n / t >= .45; } catch (e) { return false; } };
  const veglegesit = () => {
    if (kesz()) {
      (allapot.uvScratched = allapot.uvScratched || {})[allapot.uvId] = true;
      uvKep = null; ment(); c.remove();
    }
  };
  c.onpointerdown = e => { try { c.setPointerCapture(e.pointerId); } catch (_) {} };
  c.onpointermove = e => {
    if (!e.buttons) return;
    const r = c.getBoundingClientRect();
    x.globalCompositeOperation = "destination-out";
    x.beginPath();
    x.arc((e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height, 24, 0, 7);
    x.fill();
  };
  c.onpointerup = c.onpointercancel = veglegesit;
}

/* Kapcsolat-diagnosztika és állapotjelzés */
let ujraN = 0, tvNet = "⏳ Csatlakozás a jelzőszerverhez…";
function netKi(t) { tvNet = t; const e = $("#net"); if (e) e.textContent = t; }
function cs(t, csendes) {
  if (csendes) { const u = $("#uz"); if (u) u.textContent = "🔄 " + t; return; }
  $("#app").innerHTML = `<div class="mobil"><h2>🔌 Csatlakozás a szobához</h2><p id="cs">${esc(t)}</p></div>`;
}
function hibaKi(tipus, uzenet, diag) {
  const M = { "peer-unavailable": "A TV nem található ezzel a szobakóddal. Ellenőrizd a kódot, és hogy a TV oldala nyitva van-e.", network: "Hálózati hiba: a jelzőszerver nem érhető el.", "server-error": "A jelzőszerver hibát jelzett.", "socket-error": "Megszakadt a jelzőszerver-kapcsolat.", "socket-closed": "A jelzőszerver lezárta a kapcsolatot.", webrtc: "WebRTC hiba: a két eszköz között nem épült fel közvetlen kapcsolat (más hálózat vagy tűzfal?).", "browser-incompatible": "Ez a böngésző nem támogatja a WebRTC-t.", idotullepes: "Nem jött válasz a TV-től. Más hálózaton (pl. mobilnet) szigorú NAT esetén TURN-szerver is kellhet.", "peerjs-hianyzik": "A PeerJS nem töltődött be." };
  console.error("Csatlakozási hiba:", tipus, uzenet, diag);
  $("#app").innerHTML = `<div class="mobil"><h2>❌ Nem sikerült csatlakozni</h2><p><b>Hiba típusa:</b> ${esc(tipus)}</p><p>${esc(M[tipus] || "")}</p><p>${esc(uzenet)}</p><p><small>${esc(diag)}</small></p><p><button id="ujbe">Újrapróbálom</button> <button id="vissza">Vissza</button></p></div>`;
}
function ujra() {
  clearTimeout(ujraT);
  ujraT = setTimeout(() => {
    if (allapot && allapot.szerep == "mobil" && !(szerver && szerver.open)) { ujraN++; cs("Újracsatlakozás (" + ujraN + ". próba)…", true); mobilCsat(true); }
  }, Math.min(1500 * 2 ** ujraN, 20000));
}
setInterval(() => {
  if (!allapot || allapot.szerep != "tv" || !tvPeer || kepernyo == "vege") return;
  if (tvPeer.destroyed) tvNyit(); else if (tvPeer.disconnected) { try { tvPeer.reconnect(); } catch (e) {} }
}, 10000);
addEventListener("unhandledrejection", e => console.error("Kezeletlen Promise-hiba:", e.reason));
addEventListener("error", e => console.error("Futásidejű hiba:", e.message, (e.filename || "") + ":" + (e.lineno || "")));

/* Segédfüggvények: nyom feloldottsága, 3 lépcsős súgó, UV-kép */
let uvKep = null;
const clueKey = n => { const k = n && (n.kod ?? n.id ?? n.code); return k != null && String(k).trim() !== "" ? String(k).trim() : ""; };
function isClueUnlocked(n) {
  if (!n || n.tipus == "helyszin") return true;
  const k = clueKey(n);
  if (!k) return true;
  if (!allapot) return false;
  const nk = norm(k), nc = n.cim ? norm(n.cim) : "";
  return (allapot.feloldott || []).some(x => {
    if (x == null) return false;
    const val = norm(typeof x == "object" ? (x.kod ?? x.id ?? x.code ?? x.cim) : x);
    return val === nk || (nc && val === nc);
  });
}
function tippLista(U, n, idx) {
  let nyers = [];
  if (Array.isArray(n.tippek)) nyers = n.tippek;
  else if (typeof n.tippek == "string" && n.tippek.trim()) nyers = n.tippek.split(/\n+/);
  else nyers = [n.tipp, n.sugo].filter(x => typeof x == "string" && x.trim());
  const l = nyers.map(x => typeof x == "object" && x ? String(x.szoveg ?? x.tipp ?? x.text ?? "").trim() : String(x || "").trim()).filter(Boolean).slice(0, 3);
  const kod = clueKey(n);
  const cim = String(n.cim || "a következő nyom").trim();
  if (l.length < 1) {
    if (Array.isArray(U.tippek) && U.tippek[idx]) l.push(String(U.tippek[idx]).trim());
    else if (n.boritek) l.push(`Nézzétek át alaposan a(z) ${n.boritek}. boríték iratait!`);
    else if (n.hely) l.push(`Vizsgáljátok meg a(z) ${n.hely} helyszínhez kapcsolódó adatokat!`);
    else l.push("Nézzétek át az eddig feloldott nyomokat és a nyitott borítékok iratait!");
  }
  if (l.length < 2) l.push(`A keresett nyom címe: „${cim}”${n.feladat ? " — " + n.feladat : "."}`);
  if (l.length < 3) l.push(kod ? `A következő nyomkód: ${kod}` : "Ellenőrizzétek a gyanúsítottak vallomásait és a tábla nyomait!");
  return l;
}

menu();