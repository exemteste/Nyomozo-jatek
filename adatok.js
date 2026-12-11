"use strict";

const PEER_OPT = { debug: 1, config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }], iceCandidatePoolSize: 4 } };
const GITHUB_CONFIG = { user: "exemteste", repo: "Nyomozo-jatek", mappa: "ugyek" };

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

const EXTRA = [
  ["Ez mindent megváltoztat!", "Valaki piszkálja a rendszert!"],
  ["Anomália a hálózatban!", "Szabotázs! A rendszer sérült!"],
  ["Én ezt éreztem!", "Valaki hazudik a rendszerben."],
  ["Ez nem a bizonyíték műve!", "A nyomokat meghamisították!"],
  ["Ez címlap lesz!", "Ezt nem írhatom meg így!"],
  ["Ez az igazi csavar...", "Ezt nem tervezték így."]
];
LAPOK.forEach((l, i) => l.push(...EXTRA[i]));

const LEIRAS = [
  ["Kihallgatás és ellentmondások", "Harminc év a rendőrségnél: az embereket és a hazugságaikat is ismeri.", "Ellentmondás-ütköztető"],
  ["Digitális nyomok, rádió és jelek", "Hacker volt, aki a törvény oldalára állt, és minden jelet hall.", "Rádióhangoló, számzáras széf, rejtjelző tárcsa"],
  ["Viselkedéselemzés", "Hangból és mozdulatból olvas, a gyanúsított pulzusa elárulja.", "Élő poligráf"],
  ["Fizikai bizonyítékok", "Szeme előtt egyetlen szál, folt vagy tintanyom sem marad rejtve.", "UV-lámpa, RGB kriminalisztikai fényszűrő"],
  ["Források és ellentmondások", "Addig kérdez, amíg a válaszok össze nem akadnak.", "Ellentmondás-ütköztető"],
  ["Fedett akciók és informátorok", "Ismeretlen múlt, rengeteg kapcsolat, titkos üzenetek.", "Nincs külön műszere, de az informátori üzenetek elsőként hozzá érkeznek"]
];

const MUFAJ = {
  thriller: ["Pszichológiai Thriller", "🧠", "Feszült, fordulatos, időre menő."],
  impostor: ["Beépített Tégla", "🔪", "Egyikőtök titokban az elkövető."],
  noir: ["Klasszikus Noir", "🌧️", "Módszeres dedukció, nyomás nélkül."],
  party: ["Parti-rejtély", "🎉", "Vicces titkos mellékcélok."],
  festive: ["Ünnepi Különkiadás", "🎄", "Meghitt, hóesős nyomozás."]
};

const ESZK = { rad: [1], szef: [1], uv: [3], rgb: [3], rej: [1], pol: [2], ell: [0, 4] };
const KOLT = { 1: 4, 2: 5, 3: 3, 4: 3 };

const avSvg = i => {
  const a = AVATAROK[i] || AVATAROK[0];
  const ak = document.body.dataset.tema == "festive" ? '<path d="M16 24q16-26 32 0z" fill="#c62828"/><circle cx="32" cy="6" r="4" fill="#fff"/>' : a[2];
  return `<svg viewBox="0 0 64 64" class="av av${i}" aria-label="${a[0]}"><g class="lebeg"><circle class="aura" cx="32" cy="32" r="22" fill="none" stroke="${a[1]}" stroke-width="2"/><circle cx="32" cy="32" r="16" fill="#f1c9a5"/><path d="M8 64q0-16 24-16t24 16z" fill="${a[1]}"/><g class="szem"><circle cx="26" cy="33" r="2" fill="#222"/><circle cx="38" cy="33" r="2" fill="#222"/></g><g class="ak">${ak}</g></g></svg>`;
};

function leirKi(i) {
  const e = $("#aleir");
  if (e) e.innerHTML = `<h3>${esc(AVATAROK[i][0])}</h3><p><i>${esc(AVATAROK[i][3])}</i></p><p><b>Szakterület:</b> ${esc(LEIRAS[i][0])}</p><p>${esc(LEIRAS[i][1])}</p><p><b>Műszerei:</b> ${esc(LEIRAS[i][2])}</p>`;
}

/* Hang, beszéd, hangulatzene és vizuális jelzések */
let ac = null, amb = null, aktTema = null;
let zeneKi = (() => { try { return localStorage.getItem("krimi-zene") === "0"; } catch (e) { return false; } })();

function sip(f, t, v) {
  try {
    ac = ac || new AudioContext(); ac.resume();
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = f; g.gain.value = v || .15;
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + t);
  } catch (e) {}
}
function jelzes(ok) {
  navigator.vibrate && navigator.vibrate(ok ? [60, 40, 60] : [500]);
  sip(ok ? 880 : 160, ok ? .12 : .4);
  if (ok) setTimeout(() => sip(1175, .15), 150);
}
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
function feloldas() {
  try { ac = ac || new AudioContext(); ac.resume(); } catch (e) {}
  if (window.speechSynthesis) speechSynthesis.getVoices();
}
function zeneToggle() {
  zeneKi = !zeneKi;
  try { localStorage.setItem("krimi-zene", zeneKi ? "0" : "1"); } catch (e) {}
  if (zeneKi) ambientX(null);
  else ambientX(aktTema || (typeof szuro != "undefined" && szuro != "mind" ? szuro : "noir"));
  document.querySelectorAll("[data-zene]").forEach(b => b.textContent = zeneKi ? "🔇 Zene: KI" : "🎵 Zene: BE");
  if (typeof tvRajz == "function" && typeof allapot != "undefined" && allapot && allapot.szerep == "tv") tvRajz();
}
function ambient(t) {
  if (t !== undefined) aktTema = t;
  try { ambientX(zeneKi ? null : t); } catch (e) { console.error("Hangulatzene-hiba:", e); }
}
function ambientX(t) {
  if (amb) { amb.forEach(x => { try { x.stop ? x.stop() : clearInterval(x); } catch (e) {} }); amb = null; }
  if (!t || zeneKi) return;
  try { ac = ac || new AudioContext(); ac.resume(); } catch (e) { return; }
  const g = ac.createGain(); g.gain.value = .04; g.connect(ac.destination); amb = [];
  const osc = (f, ty) => { const o = ac.createOscillator(); o.type = ty; o.frequency.value = f; o.connect(g); o.start(); amb.push(o); };
  const tik = (ms, fn) => amb.push(setInterval(fn, ms));
  if (t == "thriller") { osc(55, "sawtooth"); osc(58, "sine"); tik(1000, () => { sip(62, .15, .25); setTimeout(() => sip(62, .15, .25), 200); }); }
  else if (t == "impostor") { osc(82, "square"); tik(500, () => sip(180, .06, .08)); }
  else if (t == "noir") {
    const flt = ac.createBiquadFilter(); flt.type = "lowpass"; flt.frequency.value = 520; flt.connect(ac.destination);
    const akkordok = [
      [146.83, 174.61, 220.00, 261.63, 329.63],
      [130.81, 174.61, 220.00, 246.94, 329.63],
      [130.81, 164.81, 196.00, 246.94, 293.66],
      [110.00, 174.61, 196.00, 277.18, 329.63]
    ];
    let step = 0;
    const pad = () => {
      if (zeneKi || !amb) return;
      const now = ac.currentTime, ak = akkordok[step++ % akkordok.length];
      ak.forEach((f, idx) => {
        const o = ac.createOscillator(), eg = ac.createGain();
        o.type = idx == 0 ? "triangle" : "sine";
        o.frequency.value = f;
        eg.gain.setValueAtTime(0.0001, now);
        eg.gain.linearRampToValueAtTime(idx == 0 ? 0.028 : 0.016, now + 0.8);
        eg.gain.exponentialRampToValueAtTime(0.0001, now + 6.2);
        o.connect(eg); eg.connect(flt);
        o.start(now); o.stop(now + 6.3);
      });
    };
    pad();
    tik(6500, pad);
  }
  else if (t == "party") tik(450, () => { sip(140, .1, .25); setTimeout(() => sip(620, .04, .08), 225); });
  else if (t == "festive") tik(3600, () => [784, 659, 523, 659].forEach((f, i) => setTimeout(() => sip(f, .4, .06), i * 380)));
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