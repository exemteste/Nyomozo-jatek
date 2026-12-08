"use strict";
const GITHUB_CONFIG = { user: "", repo: "", mappa: "ugyek" };
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "");
const dekod = b => JSON.parse(new TextDecoder("utf-8").decode(Uint8Array.from(atob(b.trim()), c => c.charCodeAt(0))));

const AVATAROK = [
  ["Veterán Felügyelő", "#c9a227", '<path d="M14 20h36l-4-12H18z" fill="#222"/>'],
  ["Kiber-nyomozó", "#26c6da", '<rect x="16" y="26" width="32" height="8" rx="3" fill="#0ff" opacity=".8"/>'],
  ["Profilozó", "#ab47bc", '<path d="M14 28q18-26 36 0z" fill="#4a2c6b"/>'],
  ["Törvényszéki Szakértő", "#66bb6a", '<rect x="18" y="27" width="12" height="9" fill="none" stroke="#fff" stroke-width="2"/><rect x="34" y="27" width="12" height="9" fill="none" stroke="#fff" stroke-width="2"/>'],
  ["Oknyomozó Újságíró", "#ef5350", '<path d="M14 22h36v-7H14z" fill="#b71c1c"/>'],
  ["Titkosügynök", "#90a4ae", '<rect x="16" y="28" width="32" height="6" fill="#000"/>']
];
const avSvg = i => { const a = AVATAROK[i] || AVATAROK[0]; return `<svg viewBox="0 0 64 64" aria-label="${a[0]}"><circle cx="32" cy="32" r="16" fill="#f1c9a5"/><path d="M8 64q0-16 24-16t24 16z" fill="${a[1]}"/>${document.body.dataset.tema == "festive" ? '<path d="M16 24q16-26 32 0z" fill="#c62828"/><circle cx="32" cy="6" r="4" fill="#fff"/>' : a[2]}</svg>`; };

/* Hang és rezgés */
let ac;
function sip(f, t) { try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = .15; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + t); } catch (e) {} }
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
  cim: "Ki itta meg az utolsó adag kávét a szerkesztőségben?",
  leiras: "A szerkesztőség kávéfőzője üres. Derítsétek ki, ki a tettes! Első kód: KAVE",
  nehezseg: "Könnyű", jatekosok: "1–5", idotartam: "15 perc", boritekok_szama: 2, tema: "noir",
  gyanusitottak: [
    { nev: "Pisti, a rovatvezető", leiras: "Mindig kávézik, de ma teát ivott.", alap: "Nekem ehhez semmi közöm!", reakciok: { FANK: "Fánk? Én cukorbeteg vagyok!" } },
    { nev: "Gizi, a korrektor", leiras: "Éjszakás műszak után érkezett.", alap: "Én csak a szövegeket javítom.", reakciok: { FANK: "A fánk az enyém, de a kávéhoz nem nyúltam...", "A széf tartalma": "Jaj, ezt honnan tudjátok?!" } }
  ],
  megoldas: { tettes: 1 },
  nyomok: [
    { kod: "KAVE", cim: "Hangposta a főszerkesztőtől", tipus: "hangposta", szoveg: "Halló! A kancsó üres, a pulton fánkmorzsa. Valaki itt reggel óta nagyon elégedett. Nyissátok ki az egyes borítékot!", ertesites: "Nyissátok ki az 1-es borítékot!", tippek: ["Nézd meg az ügy leírását.", "Az első kód a leírás végén van.", "A kód: KAVE"] },
    { kod: "FANK", cim: "A szerkesztőség alaprajza", tipus: "helyszin", svg: "<svg viewBox='0 0 200 100'><rect x='4' y='4' width='192' height='92' fill='none' stroke='#333' stroke-width='3'/><rect x='10' y='10' width='60' height='40' fill='#fc9'/><text x='16' y='35' font-size='11'>Konyha</text><rect x='130' y='10' width='60' height='40' fill='#9cf'/><text x='136' y='35' font-size='11'>Korrektúra</text><path d='M70 30H130' stroke='#c00' stroke-dasharray='4'/></svg>", szoveg: "A morzsanyom a konyhától a korrektúráig vezet. Nyissátok ki a 2-es borítékot!", ertesites: "Nyissátok ki a 2-es borítékot!", szef: true, titok: "Te láttad: Gizi reggel a konyha felé sietett.", tippek: ["A 2-es boríték naplójában egy számsor van.", "Négyjegyű számot keress, használd a széfet.", "A kód: 4711"] },
    { kod: "4711", cim: "A széf tartalma", tipus: "szoveg", szoveg: "A széfben egy cetli van, UV-tintával írva.", uv: "A tettes kódja: GIZI", ertesites: "A széf kinyílt, UV-lámpa kell!", tippek: ["Húzd az ujjad az UV-lámpán.", "A cetlin egy kód rejtőzik.", "A kód: GIZI"] },
    { kod: "GIZI", cim: "Beismerő vallomás", tipus: "szoveg", szoveg: "Gizi, a korrektor bevallja: ő itta meg az utolsó adag kávét. Az ügy lezárva!", ertesites: "Megvan a tettes!", megoldas: true, tippek: ["Kinek van köze a fánkhoz?", "Gizi vásárolta a fánkot.", "A kód: GIZI"] }
  ],
  boritekok: [
    { dokumentumok: [
      { tipus: "jegyzokonyv", cim: "Helyszíni szemle", szoveg: "Dátum: ma, 07:45\nHelyszín: szerkesztőségi konyha\nTalálat: üres kávéfőző, fánkmorzsa\nMegjegyzés: a nyomozás kulcsszava: FANK" },
      { tipus: "chat", cim: "Csoportchat", szoveg: "Pisti: Ki ivott kávét?\nAnna: Én nem, én teát iszom.\nGizi: Fánkot hoztam, ki kér?" }
    ] },
    { dokumentumok: [
      { tipus: "szamla", cim: "Pékség számla", szoveg: "Tétel|Ár\nFánk 12 db|3600 Ft\nVevő|Gizi (korrektúra)" },
      { tipus: "naplo", cim: "Gizi naplója", szoveg: "Ma korán bejöttem. Az éjszakai műszak után kávé nélkül nem megy. A kancsóban maradt egy adag... a széf kódja: 4711." }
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
  $("#app").innerHTML = `<h1>🕵️ Nyomozótábla</h1>${allapot ? `<p><button id="folyt">Félbehagyott nyomozás folytatása (${allapot.szerep == "tv" ? "TV" : "mobil"}, kód: ${esc(allapot.kod)})</button></p>` : ""}<button id="tv">📺 TV / Központi képernyő</button> <button id="mob">📱 Mobil / Nyomozó terminál</button>`;
  $("#tv").onclick = archivum; $("#mob").onclick = belepes;
  if (allapot) $("#folyt").onclick = () => allapot.szerep == "tv" ? tvNyit() : mobilCsat();
}

/* Bűnügyi Archívum – csak metaadatok jelennek meg */
async function archivum() {
  $("#app").innerHTML = "<h1>Bűnügyi Archívum</h1><p id='st'>Ügyek betöltése…</p><div id='kk' class='kartyak'></div><p><button id='kezi'>+ Kézi Base64 ügy betöltése</button><button id='vissza'>Vissza</button></p>";
  const lista = [TESZT];
  const rajz = () => { $("#kk").innerHTML = lista.map((u, i) => `<div class="kartya"><h3>${esc(u.cim)}</h3><p>${esc(u.leiras)}</p><small>Nehézség: ${esc(u.nehezseg)}, játékosok: ${esc(u.jatekosok)}, időtartam: ${esc(u.idotartam)}, borítékok: ${esc(u.boritekok_szama)}, téma: ${esc(u.tema || "noir")}</small><p><button data-i="${i}" data-a="j">Játék indítása</button><button data-i="${i}" data-a="n">Borítékok nyomtatása</button></p></div>`).join(""); };
  $("#kk").onclick = e => { const b = e.target.closest("button"); if (!b) return; const u = lista[b.dataset.i]; b.dataset.a == "j" ? tvStart(u) : nyomtat(u); };
  $("#kezi").onclick = () => { try { lista.push(dekod(prompt("Illeszd be a Base64 ügyet:"))); rajz(); } catch (e) { alert("Hibás Base64 vagy JSON."); } };
  $("#vissza").onclick = menu;
  rajz();
  try {
    const h = location.hostname, u = GITHUB_CONFIG.user || (h.endsWith(".github.io") ? h.split(".")[0] : ""), r = GITHUB_CONFIG.repo || location.pathname.split("/")[1];
    if (u && r) {
      const fl = await (await fetch(`https://api.github.com/repos/${u}/${r}/contents/${GITHUB_CONFIG.mappa}`)).json();
      for (const f of fl.filter(f => f.name.endsWith(".txt"))) lista.push(dekod(await (await fetch(f.download_url)).text()));
    }
  } catch (e) {}
  $("#st").textContent = ""; rajz();
}

/* Vak borítéknyomtatás */
function dok(d) {
  const L = String(d.szoveg).split("\n");
  if (d.tipus == "szamla") return `<table class="szamla"><caption>${esc(d.cim)}</caption>${L.map(l => `<tr>${l.split("|").map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table>`;
  const fej = d.tipus == "jegyzokonyv" ? "RENDŐRSÉGI JEGYZŐKÖNYV – " : "";
  return `<div class="${esc(d.tipus)}"><h3>${fej}${esc(d.cim)}</h3>${L.map(l => `<p>${esc(l)}</p>`).join("")}</div>`;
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
  allapot.tipp = allapot.tipp || {}; allapot.szav = allapot.szav || {};
  allapot.ido = allapot.ido ?? (parseInt(allapot.ugy.idotartam) * 60 || 900); ho();
  tvPeer = new Peer("krimijatek-" + allapot.kod);
  tvPeer.on("connection", c => c.on("data", m => tvUzenet(c, m)));
  tvPeer.on("error", e => sav("Hálózati hiba: " + e.type));
  tvRajz();
}
const nyomHtml = n => `<div class="nyom"><h3>${esc(n.cim)}</h3>${n.svg || ""}<p>${esc(n.szoveg)}</p>${n.tipus == "hangposta" ? `<div class="hullam">${"<i></i>".repeat(20)}</div><button data-p="${esc(n.kod)}">▶ Újrajátszás</button>` : ""}</div>`;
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
  $("#app").innerHTML = `<div class="mobil"><h1>Nyomozó terminál</h1><input id="kod" inputmode="numeric" maxlength="4" placeholder="4 jegyű szobakód"><input id="nev" maxlength="16" placeholder="A neved"><div class="avatarok">${AVATAROK.map((a, i) => `<button data-av="${i}" class="${i ? "" : "kivalasztott"}">${avSvg(i)}${a[0]}</button>`).join("")}</div><p><button id="be">Belépés</button></p></div>`;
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
function tvRajz() {
  const A = allapot;
  $("#app").innerHTML = `<p>Csatlakozás: telefonon nyisd meg ezt az oldalt → Mobil mód → szobakód:</p><div class="kod">${A.kod}</div><h2>${esc(A.ugy.cim)}</h2><div class="ora" id="ora">${mmss(A.ido)}</div><button data-o="1">${ora ? "⏸ Szünet" : "▶ Indítás"}</button><div class="tabla">${(A.ugy.gyanusitottak || []).map(g => `<div class="nyom"><h3>🕵️ ${esc(g.nev)}</h3><p>${esc(g.leiras)}</p></div>`).join("")}${A.feloldott.map(k => nyomHtml(A.ugy.nyomok.find(n => n.kod == k))).join("")}</div>${A.suga ? `<div class="suga">💡 Súgó: ${esc(A.suga)}</div>` : ""}<div class="jatekosok">${Object.values(A.jatekosok).map(j => `<div class="jatekos">${avSvg(j.av)}<b>${esc(j.nev)}</b> ${j.pont} nyom</div>`).join("")}</div>`;
  vonalak();
}
function tvUzenet(c, m) {
  const A = allapot, j = A.jatekosok[c.nev], ny = k => A.ugy.nyomok.find(n => n.kod == k);
  const kep = () => ({ szef: A.feloldott.some(k => ny(k).szef), uv: (A.feloldott.map(ny).filter(n => n.uv).pop() || {}).uv });
  if (m.t == "hello") {
    A.jatekosok[m.nev] = A.jatekosok[m.nev] || { nev: m.nev, av: m.av, pont: 0 };
    kapcsolatok[m.nev] = c; c.nev = m.nev;
    c.send({ t: "ok", tema: A.ugy.tema, feloldott: A.feloldott.map(k => ny(k).cim), gy: (A.ugy.gyanusitottak || []).map(g => ({ nev: g.nev, leiras: g.leiras })), ...kep() });
    ment(); tvRajz();
  } else if (!j) return;
  else if (m.t == "kod") {
    const n = A.ugy.nyomok.find(n => norm(n.kod) == norm(m.kod) && !A.feloldott.includes(n.kod));
    if (!n) return c.send({ t: "rossz" });
    A.feloldott.push(n.kod); j.pont++; ment();
    mind({ t: "jo", cim: n.cim, ...kep() });
    if (n.titok) { const o = Object.values(kapcsolatok).filter(k => k.open); if (o.length) o[Math.random() * o.length | 0].send({ t: "titok", szoveg: n.titok }); }
    jelzes(true); sav(`${j.nev} feltörte a kódot! ${n.ertesites || ""}`, j.av); tvRajz();
    if (n.tipus == "hangposta") felolvas(n.szoveg);
    if (n.megoldas) setTimeout(zaro, 6000);
  } else if (m.t == "mutat") {
    const g = (A.ugy.gyanusitottak || [])[m.gy], b = A.ugy.nyomok.find(n => n.cim == m.nyom); if (!g || !b) return;
    const r = (g.reakciok || {})[b.cim] || (g.reakciok || {})[b.kod] || g.alap || "…";
    c.send({ t: "reakcio", szoveg: `${g.nev}: ${r}` }); jelzes(true); sav(`${j.nev} szembesítette ${g.nev} nevű gyanúsítottat: „${r}”`, j.av);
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
  const A = allapot, gy = A.ugy.gyanusitottak, jo = A.ugy.megoldas.tettes, v = Object.entries(A.szav);
  const igaz = v.filter(([, x]) => x.tettes == jo).length;
  $("#app").innerHTML = `<h1>Eredményhirdetés</h1>${v.map(([n, x]) => `<div class="kartya"><b>${esc(n)}</b> szerint: ${esc(gy[x.tettes].nev)}<br>Indíték: ${esc(x.indok)}<br>Módszer: ${esc(x.modszer)}</div>`).join("")}<h2>A tettes: ${esc(gy[jo].nev)}</h2>`;
  A.szav = {}; ment(); jelzes(igaz * 2 > v.length);
  if (igaz * 2 > v.length) setTimeout(zaro, 8000);
  else { mind({ t: "eredmeny" }); setTimeout(tvRajz, 8000); }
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
  if (e.target.closest("[data-o]") && allapot && allapot.ugy) { oraToggle(); tvRajz(); }
  mobilKlikk(e);
});

menu();
