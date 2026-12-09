"use strict";
const GITHUB_CONFIG = { user: "exemteste", repo: "Nyomozo-jatek", mappa: "ugyek" };
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "");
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
const avSvg = i => { const a = AVATAROK[i] || AVATAROK[0], ak = document.body.dataset.tema == "festive" ? '<path d="M16 24q16-26 32 0z" fill="#c62828"/><circle cx="32" cy="6" r="4" fill="#fff"/>' : a[2]; return `<svg viewBox="0 0 64 64" class="av av${i}" aria-label="${a[0]}"><g class="lebeg"><circle cx="32" cy="32" r="16" fill="#f1c9a5"/><path d="M8 64q0-16 24-16t24 16z" fill="${a[1]}"/><g class="szem"><circle cx="26" cy="33" r="2" fill="#222"/><circle cx="38" cy="33" r="2" fill="#222"/></g><g class="ak">${ak}</g></g></svg>`; };

/* Hang és rezgés */
let ac;
function sip(f, t) { try { ac = ac || new AudioContext(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = .15; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + t); } catch (e) {} }
function jelzes(ok) { navigator.vibrate && navigator.vibrate(ok ? [60, 40, 60] : [500]); sip(ok ? 880 : 160, ok ? .12 : .4); if (ok) setTimeout(() => sip(1175, .15), 150); }
function felolvas(sz) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(sz), v = speechSynthesis.getVoices().find(x => x.lang.startsWith("hu"));
  if (v) u.voice = v; u.lang = "hu-HU"; speechSynthesis.speak(u);
}
function sav(szoveg, av) {
  const e = $("#sav"); e.innerHTML = (av != null ? avSvg(av) : "") + esc(szoveg); e.hidden = false;
  clearTimeout(sav.t); sav.t = setTimeout(() => e.hidden = true, 6000);
}

/* Beépített tesztügy */
const TESZT = {
  cim: "A Gellért-hegyi órásmester utolsó éjszakája",
  leiras: "Pásztor Ödön órásmester holtan került elő gellért-hegyi műhelyéből, a híres zsebóra eltűnt. Derítsétek ki, ki tette! Első kód: ORA",
  nehezseg: "Közepes", jatekosok: "2–5", idotartam: "35 perc", boritekok_szama: 3, tema: "noir",
  gyanusitottak: [
    { nev: "Vörös Margit", leiras: "Az órásmester üzlettársa.", alap: "Az üzlet volt az életem, nem ölnék érte!", reakciok: { BLOKK: "Azt a blokkot... jó, aznap este ott voltam." }, toro: "BLOKK", vallomas: "Margit bevallja: éjjel a műhelyben járt, de már holtan találta Ödönt." },
    { nev: "Dr. Kerekes Gábor", leiras: "Gyűjtő, aki meg akarta venni a zsebórát.", alap: "Gyűjtő vagyok, nem gyilkos.", reakciok: { LEVEL: "Az a levél csak ijesztgetés volt!" }, toro: "LEVEL", vallomas: "Gábor elismeri a fenyegető levelet, de szerinte csak alkudozni akart." },
    { nev: "Fekete Tivadar", leiras: "A műhely segédje, évek óta háttérbe szorítva.", alap: "Én csak az órákat javítom.", reakciok: {} }
  ],
  megoldas: { tettes: 2 },
  nyomok: [
    { kod: "ORA", cim: "Hangposta a kapitánytól", tipus: "hangposta", szoveg: "Itt Szabó kapitány. Pásztor Ödönt éjfél körül ölték meg a műhelyében. A zsebóra eltűnt, a széf zárva. Nyissátok ki az egyes borítékot, és keressétek a helyszín kulcsszavát!", ertesites: "Nyissátok ki az 1-es borítékot!", boritek: 1, feladat: "Olvassátok el az 1-es borítékot, és keressétek a kulcsszavakat.", tippek: ["Nézd át az 1-es boríték iratait.", "A jegyzőkönyv végén van egy kulcsszó.", "A kód: MUHELY"] },
    { kod: "MUHELY", cim: "A műhely alaprajza", tipus: "helyszin", svg: "<svg viewBox='0 0 240 140'><rect x='4' y='4' width='232' height='132' fill='none' stroke='#333' stroke-width='3'/><rect x='4' y='4' width='80' height='60' fill='#fde7b0' stroke='#333'/><text x='14' y='38' font-size='11'>Iroda</text><rect x='84' y='4' width='80' height='60' fill='#cfe8ff' stroke='#333'/><text x='94' y='38' font-size='11'>Kiállítóterem</text><rect x='164' y='4' width='72' height='60' fill='#e0d0f0' stroke='#333'/><text x='174' y='38' font-size='11'>Raktár</text><rect x='4' y='76' width='120' height='60' fill='#ffd6d6' stroke='#333'/><text x='14' y='110' font-size='11'>Műhely ✖</text><rect x='124' y='76' width='112' height='60' fill='#d6f5d6' stroke='#333'/><text x='134' y='110' font-size='11'>Folyosó, hátsó ajtó</text><path d='M184 136v-8' stroke='#c00' stroke-width='4'/></svg>", szoveg: "A műhely az iroda és a raktár alatt áll, a hátsó ajtó nyitva volt. A falban zárt széf van.", ertesites: "Megvan a helyszínrajz, a széf elérhető!", szef: true, boritek: 2, feladat: "Nyissátok ki a 2-es borítékot: keressétek a széf kódját és a bizonyítékok kódjait.", tippek: ["A 2-es boríték naplójában van egy évszám.", "A széf kódja négyjegyű szám.", "A kód: 1893"] },
    { kod: "BLOKK", cim: "Kávézói pénztárgépszalag", tipus: "szoveg", szoveg: "A blokkon Vörös Margit kártyája szerepel, a műhely melletti kávézóban 23:41-kor fizetett.", ertesites: "Margit szembesíthető a blokkal!", feladat: "Szembesítsétek Vörös Margitot a blokkal.", tippek: ["Az 1-es boríték számláját nézd.", "A számla alján azonosító van.", "A kód: BLOKK"] },
    { kod: "LEVEL", cim: "Fenyegető levél", tipus: "szoveg", szoveg: "„Ha nem adja el az órát, megbánja.” – a levelet Kerekes Gábor írta.", ertesites: "Kerekes szembesíthető a levéllel!", feladat: "Szembesítsétek Kerekes Gábort a levéllel.", tippek: ["A chat Ödön telefonjáról származik.", "Kerekes üzenete végén kód áll.", "A kód: LEVEL"] },
    { kod: "1893", cim: "A széf tartalma", tipus: "szoveg", szoveg: "A széfben egy cetli van, UV-tintával írva.", uv: "Tivadar kulcsa! Kód: IDO", titok: "Te láttad: Fekete Tivadar éjjel a műhely felé sietett.", ertesites: "A széf kinyílt! UV-lámpa kell, és nyissátok ki a 3-as borítékot!", boritek: 3, feladat: "Világítsatok UV-lámpával a cetlire, és nyissátok ki a 3-as borítékot.", tippek: ["Az UV-lámpa a Kereső fülön van.", "Húzd az ujjad a cetli felett.", "A kód: IDO"] },
    { kod: "IDO", cim: "A rejtett cetli", tipus: "szoveg", szoveg: "A cetli szerint a zsebórát Tivadar kulcsával nyitották ki. Zárjátok le a nyomozást: tegyetek vádat!", ertesites: "Itt az utolsó bizonyíték, jöhet a vádemelés!", feladat: "Tegyetek vádat a telefonokon.", tippek: ["Gondoljátok végig, kinek volt kulcsa.", "Három gyanúsított közül egyet nem tudtatok megtörni.", "Tivadar a tettes."] }
  ],
  boritekok: [
    { dokumentumok: [
      { tipus: "jegyzokonyv", cim: "Helyszíni szemle – órásműhely", iktato: "BRFK/4521/2026", szoveg: "Időpont: éjfél körül\nÁldozat: Pásztor Ödön, órásmester\nTalálat: felfordított műhely, zárt széf, eltűnt zsebóra\nA hátsó ajtón nyomok.\nKulcsszó a helyszínrajzhoz: MUHELY" },
      { tipus: "szamla", cim: "Kávézó – pénztárgépszalag", szoveg: "Eszpresszó|650 Ft\nSüti|900 Ft\nVíz|300 Ft\nBlokk azonosító|BLOKK", vegosszeg: "1 850 Ft", kartya: "4417" }
    ] },
    { dokumentumok: [
      { tipus: "chat", cim: "Üzenetek Ödön telefonjáról", en: "Ödön", szoveg: "22:10|Kerekes: Utoljára kérdezem, eladja az órát?\n22:12|Ödön: Soha. Hagyjon békén.\n22:15|Kerekes: Akkor megkapja a levelemet. Kód: LEVEL\n23:05|Ödön: Tivadar, holnap beszélnünk kell." },
      { tipus: "naplo", cim: "Ödön naplója", szoveg: "Tivadar mostanában furcsán viselkedik.\nA széf kódja az óra készítési éve: 1893.\nHa velem történne valami, az óra a széfben marad." }
    ] },
    { dokumentumok: [
      { tipus: "ujsag", cim: "Különös halál a Gellért-hegyen", szoveg: "A rendőrség szerint az órásmester halála előtt valaki a hátsó ajtón járt.\nA szomszédok hangos vitát hallottak.\nA híres zsebóra értéke több millió forint.\nA nyomozók szerint a tettes ismerte a műhely rendjét." }
    ] }
  ]
};

/* Állapot és mentés */
let allapot = null, tvPeer, szerver; const kapcsolatok = {};
try { allapot = JSON.parse(localStorage.getItem("krimi")); } catch (e) {}
const ment = () => allapot && localStorage.setItem("krimi", JSON.stringify(allapot));

/* Főmenü */
function menu() {
  document.body.dataset.tema = "noir";
  ugyFrissit = () => {};
  $("#app").innerHTML = `<h1>🕵️ Nyomozótábla</h1>${allapot ? `<p><button id="folyt">Félbehagyott nyomozás folytatása (${allapot.szerep == "tv" ? "TV" : "mobil"}, kód: ${esc(allapot.kod)})</button></p>` : ""}<p><button id="tv">📺 TV / Központi képernyő</button> <button id="mob">📱 Mobil / Nyomozó terminál</button></p><div id="ap"></div>`;
  $("#tv").onclick = () => $("#ap").scrollIntoView({ behavior: "smooth" });
  $("#mob").onclick = belepes;
  if (allapot) $("#folyt").onclick = () => allapot.szerep == "tv" ? tvNyit() : mobilCsat();
  archivumPanel($("#ap"));
}

/* Bűnügyi Archívum – csak metaadatok jelennek meg */
function archivumPanel(c) {
  c.innerHTML = "<h2>Bűnügyi Archívum</h2><p id='st'></p><div id='kk' class='kartyak'></div><p><button id='kezi'>+ Kézi Base64 ügy betöltése</button><button id='frissit'>↻ GitHub-ügyek újratöltése</button></p>";
  const rajz = () => {
    const st = $("#st"), kk = $("#kk"); if (!st || !kk) return;
    st.textContent = ugyAllapot;
    kk.innerHTML = ugyek.map((u, i) => `<div class="kartya"><h3>${esc(u.cim)}</h3><p>${esc(u.leiras)}</p><small>Nehézség: ${esc(u.nehezseg)}, játékosok: ${esc(u.jatekosok)}, időtartam: ${esc(u.idotartam)}, borítékok: ${esc(u.boritekok_szama)}, téma: ${esc(u.tema || "noir")}</small><p><button data-i="${i}" data-a="j">Játék indítása (TV)</button><button data-i="${i}" data-a="n">Borítékok nyomtatása</button></p></div>`).join("");
  };
  ugyFrissit = rajz;
  $("#kk").onclick = e => { const b = e.target.closest("button"); if (!b) return; const u = ugyek[b.dataset.i]; b.dataset.a == "j" ? tvStart(u) : nyomtat(u); };
  $("#kezi").onclick = () => {
    try { const u = ugyOlvas(prompt("Illeszd be a Base64 ügyet:") || ""); u._kezi = true; ugyek.push(u); rajz(); }
    catch (e) { console.error("Kézi ügybetöltési hiba:", e); alert("Hibás Base64 vagy JSON: " + e.message); }
  };
  $("#frissit").onclick = () => {
    ugyek.splice(0, ugyek.length, ...ugyek.filter(u => u === TESZT || u._kezi));
    ugyAllapot = "Ügyek betöltése a GitHubról…"; rajz(); ugyBetoltes();
  };
  rajz();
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

/* TV mód */
function tvStart(ugy) {
  allapot = { szerep: "tv", kod: String(1000 + Math.floor(Math.random() * 9000)), ugy, feloldott: [], jatekosok: {} };
  ment(); tvNyit();
}
function tvNyit() {
  document.body.dataset.tema = allapot.ugy.tema || "noir";
  allapot.tipp = allapot.tipp || {}; allapot.szav = allapot.szav || {}; allapot.megtort = allapot.megtort || {}; allapot.naplo = allapot.naplo || []; kepernyo = "tabla";
  allapot.ido = allapot.ido ?? (parseInt(allapot.ugy.idotartam) * 60 || 900); ho();
  tvPeer = new Peer("krimijatek-" + allapot.kod);
  tvPeer.on("connection", c => c.on("data", m => tvUzenet(c, m)));
  tvPeer.on("error", e => sav("Hálózati hiba: " + e.type));
  tvRajz();
}
const nyomHtml = n => `<div class="nyom${n.tipus == "hangposta" ? " hp" : ""}"><h3>${n.tipus == "hangposta" ? "🎙️ " : ""}${esc(n.cim)}</h3>${n.svg || ""}<p>${esc(n.szoveg)}</p>${n.tipus == "hangposta" ? `<div class="hullam">${"<i></i>".repeat(28)}</div><button data-p="${esc(n.kod)}">▶ Újrajátszás</button>` : ""}</div>`;
function zaro() {
  clearInterval(ora); ora = null;
  const m = Object.values(allapot.jatekosok).sort((a, b) => b.pont - a.pont)[0];
  $("#app").innerHTML = `<div class="lap"><h1>KÜLÖNKIADÁS</h1><h2>${esc(allapot.ugy.cim)}</h2><p><b>MEGOLDVA!</b></p>${m ? `<p>Az Est Nyomozója (MVP): ${avSvg(m.av)} <b>${esc(m.nev)}</b>, ${m.pont} megoldott nyommal</p>` : ""}<button id="uj">Új ügy</button></div>`;
  localStorage.removeItem("krimi"); allapot = null; $("#uj").onclick = () => location.reload();
}
$("#app").addEventListener("click", e => {
  const b = e.target.closest("[data-p]");
  if (b && allapot && allapot.ugy) felolvas(allapot.ugy.nyomok.find(n => n.kod == b.dataset.p).szoveg);
});

/* Mobil mód */
function belepes() {
  let av = 0;
  $("#app").innerHTML = `<div class="mobil"><h1>Nyomozó terminál</h1><input id="kod" inputmode="numeric" maxlength="4" placeholder="4 jegyű szobakód"><input id="nev" maxlength="16" placeholder="A neved"><div class="avatarok">${AVATAROK.map((a, i) => `<button data-av="${i}" class="${i ? "" : "kivalasztott"}">${avSvg(i)}<b>${a[0]}</b><em>${a[3]}</em></button>`).join("")}</div><p><button id="be">Belépés</button></p></div>`;
  $(".avatarok").onclick = e => { const b = e.target.closest("button"); if (!b) return; av = +b.dataset.av; document.querySelectorAll(".avatarok button").forEach(x => x.classList.toggle("kivalasztott", x == b)); };
  $("#be").onclick = () => {
    const kod = $("#kod").value.trim(), nev = $("#nev").value.trim();
    if (!/^\d{4}$/.test(kod) || !nev) return alert("Add meg a 4 jegyű kódot és a neved!");
    allapot = { szerep: "mobil", kod, nev, av, feloldott: [], jegyzet: "" }; ment(); mobilCsat();
  };
}
function mobilCsat() {
  document.body.dataset.tema = "noir";
  const p = new Peer();
  p.on("open", () => {
    szerver = p.connect("krimijatek-" + allapot.kod, { reliable: true });
    szerver.on("open", () => szerver.send({ t: "hello", nev: allapot.nev, av: allapot.av }));
    szerver.on("data", m => {
      if (m.t == "ok") { document.body.dataset.tema = m.tema || "noir"; ho(); allapot.feloldott = m.feloldott; gyan = m.gy || []; allapot.szef = m.szef; allapot.uv = m.uv; ment(); mobilRajz("Csatlakozva."); }
      if (m.t == "rossz") { jelzes(false); $("#uz").textContent = "❌ Hibás kód."; }
      if (m.t == "jo") { allapot.feloldott.push(m.cim); allapot.szef = m.szef; allapot.uv = m.uv; ment(); jelzes(true); mobilRajz("✅ Új nyom: " + m.cim); }
      if (m.t == "reakcio") $("#uz").textContent = "💬 " + m.szoveg;
      if (m.t == "tipp") $("#uz").textContent = "💡 " + m.szoveg;
      if (m.t == "titok") { allapot.titkok = (allapot.titkok || []).concat(m.szoveg); ment(); jelzes(true); mobilRajz("🤫 Titkos üzenet érkezett, nézd a Jegyzetek fület."); }
      if (m.t == "eredmeny") { allapot.szavazott = false; ment(); mobilRajz("A csapat tévedett, szavazzatok újra."); }
    });
  });
  p.on("error", () => { $("#app").innerHTML = `<div class="mobil"><p>Nem sikerült csatlakozni (szobakód: ${esc(allapot.kod)}).</p><button onclick="location.reload()">Újrapróbálom</button></div>`; });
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
function vonalak() {
  const t = $(".tabla"); if (!t) return;
  const k = [...t.querySelectorAll(".nyom")], r = t.getBoundingClientRect(); let s = "";
  for (let i = 1; i < k.length; i++) {
    const a = k[i - 1].getBoundingClientRect(), b = k[i].getBoundingClientRect();
    s += `<line x1="${a.left + a.width / 2 - r.left}" y1="${a.top + 12 - r.top}" x2="${b.left + b.width / 2 - r.left}" y2="${b.top + 12 - r.top}" stroke="#c0392b" stroke-width="3"/>`;
  }
  t.insertAdjacentHTML("afterbegin", `<svg id="vonal">${s}</svg>`);
}
addEventListener("resize", () => { const v = $("#vonal"); if (v) { v.remove(); vonalak(); } });
let kepernyo = "tabla"; const bubik = {};
function nap(sz) { allapot.naplo.push({ ido: new Date().toLocaleTimeString("hu-HU"), sz }); allapot.naplo = allapot.naplo.slice(-30); ment(); }
function buborek(nev, t) { const j = allapot.jatekosok[nev]; if (!j) return; bubik[nev] = { sz: LAPOK[j.av][t], ts: Date.now() }; tvRajz(); setTimeout(tvRajz, 6100); }
function feloldas() { try { ac = ac || new AudioContext(); ac.resume(); } catch (e) {} if (window.speechSynthesis) speechSynthesis.getVoices(); }
["pointerdown", "keydown"].forEach(t => addEventListener(t, feloldas, { passive: true }));
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices();
function hangTeszt() { feloldas(); sip(660, .2); setTimeout(() => sip(990, .25), 220); felolvas("Hangteszt. A nyomozói központ hangja működik."); }
function tvRajz() {
  if (!allapot || !allapot.ugy || kepernyo != "tabla") return;
  const A = allapot, U = A.ugy, K = A.feloldott.map(k => U.nyomok.find(n => n.kod == k)), kov = U.nyomok.find(n => !A.feloldott.includes(n.kod));
  const bo = Math.max(0, ...K.map(n => n.boritek || 0));
  $("#app").innerHTML = `<div class="felso"><b>🕵️ PARANCSNOKI KÖZPONT</b><span>Szobakód: <b class="k">${A.kod}</b></span><button data-hang="1">🔊 Hang teszt</button><button data-o="1">${ora ? "⏸ Szünet" : "▶ Óra"}</button><span class="ora" id="ora">${mmss(A.ido)}</span></div>
<div class="ticker"><span>📻 ${esc(U.cim)} • Cél: ${esc(kov ? kov.feladat || kov.cim : "Vádemelés a telefonokon")} • ${A.naplo.slice(-3).map(x => esc(x.sz)).join(" • ")}</span></div>
<div class="kozpont"><div class="tabla">${(U.gyanusitottak || []).map(g => `<div class="nyom gy${A.megtort[g.nev] ? " tort" : ""}"><h3>🕵️ ${esc(g.nev)}</h3><p>${esc(g.leiras)}</p><p class="st">${A.megtort[g.nev] ? "🔓 MEGTÖRT: " + esc(A.megtort[g.nev]) : "🔒 Még tagad"}</p></div>`).join("")}${K.map(nyomHtml).join("")}</div>
<aside><div class="irany"><h3>🎯 Aktív nyomozási irány</h3><p>${esc(kov ? kov.feladat || kov.cim : "Tegyetek vádat a telefonokon!")}</p><p>Feloldott nyomok: <b>${K.length}/${U.nyomok.length}</b></p><p>Nyitva legyen: <b>${bo ? "BORÍTÉK #" + bo : "még egyik sem"}</b></p></div>${A.suga ? `<div class="suga">💡 Súgó: ${esc(A.suga)}</div>` : ""}<div class="log"><h3>🗒️ Eseménynapló</h3><ul>${A.naplo.slice(-8).reverse().map(x => `<li><time>${esc(x.ido)}</time> ${esc(x.sz)}</li>`).join("")}</ul></div></aside></div>
<div class="jatekosok">${Object.values(A.jatekosok).map(j => { const b = bubik[j.nev]; return `<div class="jatekos">${b && Date.now() - b.ts < 6000 ? `<div class="bubi">${esc(b.sz)}</div>` : ""}${avSvg(j.av)}<b>${esc(j.nev)}</b> ${j.pont} nyom</div>`; }).join("")}</div>`;
  vonalak();
}
function tvUzenet(c, m) {
  const A = allapot, j = A.jatekosok[c.nev], ny = k => A.ugy.nyomok.find(n => n.kod == k);
  const kep = () => ({ szef: A.feloldott.some(k => ny(k).szef), uv: (A.feloldott.map(ny).filter(n => n.uv).pop() || {}).uv });
  if (m.t == "hello") {
    A.jatekosok[m.nev] = A.jatekosok[m.nev] || { nev: m.nev, av: m.av, pont: 0 };
    kapcsolatok[m.nev] = c; c.nev = m.nev;
    c.send({ t: "ok", tema: A.ugy.tema, feloldott: A.feloldott.map(k => ny(k).cim), gy: (A.ugy.gyanusitottak || []).map(g => ({ nev: g.nev, leiras: g.leiras })), ...kep() });
    nap(`${m.nev} belépett a nyomozásba.`); buborek(m.nev, 0); ment();
  } else if (!j) return;
  else if (m.t == "kod") {
    const n = A.ugy.nyomok.find(n => norm(n.kod) == norm(m.kod) && !A.feloldott.includes(n.kod));
    if (!n) { nap(`${j.nev} hibás kódot próbált.`); buborek(j.nev, 2); return c.send({ t: "rossz" }); }
    A.feloldott.push(n.kod); j.pont++; ment();
    mind({ t: "jo", cim: n.cim, ...kep() });
    if (n.titok) { const o = Object.values(kapcsolatok).filter(k => k.open); if (o.length) o[Math.random() * o.length | 0].send({ t: "titok", szoveg: n.titok }); }
    jelzes(true); sav(`${j.nev} feltörte a kódot! ${n.ertesites || ""}`, j.av); nap(`${j.nev} feloldotta: ${n.cim}`); buborek(j.nev, 1);
    if (n.tipus == "hangposta") felolvas(n.szoveg);
    if (n.megoldas) setTimeout(zaro, 6000);
  } else if (m.t == "mutat") {
    const g = (A.ugy.gyanusitottak || [])[m.gy], b = A.ugy.nyomok.find(n => n.cim == m.nyom); if (!g || !b) return;
    const r = (g.reakciok || {})[b.cim] || (g.reakciok || {})[b.kod] || g.alap || "…";
    c.send({ t: "reakcio", szoveg: `${g.nev}: ${r}` });
    nap(`${j.nev} szembesítette ${g.nev} nevű gyanúsítottat.`);
    if (g.toro == b.kod && !A.megtort[g.nev]) { A.megtort[g.nev] = g.vallomas || "Megtört."; nap(`${g.nev} megtört!`); sav(`${g.nev} megtört: ${A.megtort[g.nev]}`, j.av); }
    buborek(j.nev, 3); ment(); jelzes(true); sav(`${j.nev} szembesítette ${g.nev} nevű gyanúsítottat: „${r}”`, j.av);
  } else if (m.t == "tipp") {
    const n = A.ugy.nyomok.find(n => !A.feloldott.includes(n.kod)); if (!n) return;
    const s = A.tipp[n.kod] = Math.min((A.tipp[n.kod] || 0) + 1, 3), t = `${s}/3: ${(n.tippek || [])[s - 1] || "Nincs több tipp."}`;
    A.suga = t; mind({ t: "tipp", szoveg: t }); sav(`${j.nev} tippet kért (${s}/3)`, j.av); tvRajz();
  } else if (m.t == "vad") {
    A.szav[c.nev] = m; ment(); sav(`${j.nev} leadta a szavazatát.`, j.av);
    if (Object.keys(A.szav).length >= Object.keys(A.jatekosok).length) eredmeny();
  }
}
function eredmeny() {
  kepernyo = "vege";
  const A = allapot, gy = A.ugy.gyanusitottak, jo = A.ugy.megoldas.tettes, v = Object.entries(A.szav);
  const igaz = v.filter(([, x]) => x.tettes == jo).length;
  $("#app").innerHTML = `<h1>Eredményhirdetés</h1>${v.map(([n, x]) => `<div class="kartya"><b>${esc(n)}</b> szerint: ${esc(gy[x.tettes].nev)}<br>Indíték: ${esc(x.indok)}<br>Módszer: ${esc(x.modszer)}</div>`).join("")}<h2>A tettes: ${esc(gy[jo].nev)}</h2>`;
  A.szav = {}; ment(); jelzes(igaz * 2 > v.length);
  if (igaz * 2 > v.length) setTimeout(zaro, 8000);
  else { mind({ t: "eredmeny" }); setTimeout(() => { kepernyo = "tabla"; tvRajz(); }, 8000); }
}
const SZEF = `<div class="szef">${[0, 1, 2, 3].map(i => `<div><button data-w="${i}" data-d="1">▲</button><b id="w${i}">0</b><button data-w="${i}" data-d="-1">▼</button></div>`).join("")}</div><button id="szk">Széf kinyitása</button>`;
function uvLampa() {
  const c = $("#uvc"), x = c.getContext("2d"); x.fillStyle = "#111"; x.fillRect(0, 0, 300, 120);
  c.onpointermove = e => {
    if (!e.buttons) return; const r = c.getBoundingClientRect();
    x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc((e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 120 / r.height, 22, 0, 7); x.fill();
  };
}
function mobilRajz(uz) {
  const A = allapot, F = ["Kereső", "Gyanúsítottak", "Jegyzetek", "Vádemelés"];
  const T = [
    `<input id="k" placeholder="Írd be a kódot" autocomplete="off"><button id="kuld">Kód elküldése</button>${A.szef ? "<h3>Számzáras széf</h3>" + SZEF : ""}${A.uv ? `<h3>UV-lámpa</h3><div class="uv"><div class="uvt">${esc(A.uv)}</div><canvas id="uvc" width="300" height="120"></canvas></div>` : ""}<h3>Feloldott nyomok</h3><ul>${A.feloldott.map(c => `<li>${esc(c)}</li>`).join("")}</ul>`,
    `<select id="bz">${A.feloldott.map(c => `<option>${esc(c)}</option>`).join("")}</select>${gyan.map((g, i) => `<div class="kartya"><h3>${esc(g.nev)}</h3><p>${esc(g.leiras)}</p><button data-gy="${i}">Bizonyíték felmutatása</button></div>`).join("")}`,
    `<textarea id="jz" rows="6">${esc(A.jegyzet)}</textarea><button id="tipp">Tippet kérek</button><h3>Titkos üzenetek</h3>${(A.titkok || []).map(t => `<p>🤫 ${esc(t)}</p>`).join("")}`,
    A.szavazott ? "<p>Szavazatod leadtad, várjuk a többieket.</p>" : `<select id="vt">${gyan.map((g, i) => `<option value="${i}">${esc(g.nev)}</option>`).join("")}</select><input id="vi" placeholder="Indíték"><input id="vm" placeholder="Módszer"><button id="vad">Titkos szavazat leadása</button>`
  ];
  $("#app").innerHTML = `<div class="mobil"><h2>${avSvg(A.av)} ${esc(A.nev)}</h2><nav class="fulek">${F.map((f, i) => `<button data-f="${i}"${i == ful ? ' class="on"' : ""}>${f}</button>`).join("")}</nav><p id="uz">${esc(uz || "")}</p>${T[ful]}</div>`;
  if (ful == 2) $("#jz").oninput = e => { A.jegyzet = e.target.value; ment(); };
  if (ful == 0 && A.uv) uvLampa();
}
function mobilKlikk(e) {
  if (!allapot || allapot.szerep != "mobil") return;
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  navigator.vibrate && navigator.vibrate(30); b.classList.add("pulz"); setTimeout(() => b.classList.remove("pulz"), 400);
  const kuld = m => szerver && szerver.open ? szerver.send(m) : $("#uz").textContent = "Nincs kapcsolat a TV-vel.";
  if (d.f != null) { ful = +d.f; mobilRajz(); }
  else if (d.w != null) { const w = $("#w" + d.w); w.textContent = (+w.textContent + +d.d + 10) % 10; }
  else if (b.id == "kuld") { kuld({ t: "kod", kod: $("#k").value }); $("#k").value = ""; }
  else if (b.id == "szk") kuld({ t: "kod", kod: [0, 1, 2, 3].map(i => $("#w" + i).textContent).join("") });
  else if (d.gy != null) kuld({ t: "mutat", gy: +d.gy, nyom: $("#bz").value });
  else if (b.id == "tipp") kuld({ t: "tipp" });
  else if (b.id == "vad") { kuld({ t: "vad", tettes: +$("#vt").value, indok: $("#vi").value, modszer: $("#vm").value }); allapot.szavazott = true; ment(); mobilRajz("Titkos szavazatodat leadtad."); }
}
$("#app").addEventListener("click", e => {
  if (e.target.closest("[data-hang]")) hangTeszt();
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
  ugyFrissit();
}
ugyBetoltes();

menu();
