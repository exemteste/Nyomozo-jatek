"use strict";

let ora = null, kepernyo = "tabla", tvPr = 0, tvNet = "⏳ Csatlakozás a jelzőszerverhez…";
const bubik = {};
const mind = x => Object.values(kapcsolatok).forEach(k => k.open && k.send(x));
const mmss = t => String(Math.floor(Math.max(t, 0) / 60)).padStart(2, "0") + ":" + String(Math.max(t, 0) % 60).padStart(2, "0");

function netKi(t) { tvNet = t; const e = $("#net"); if (e) e.textContent = t; }
function oraToggle() {
  if (ora) { clearInterval(ora); ora = null; return; }
  ora = setInterval(() => {
    allapot.ido--; ment(); const e = $("#ora"); if (e) e.textContent = mmss(allapot.ido);
    if (allapot.ido <= 0) { clearInterval(ora); ora = null; sip(160, 1); sav("Lejárt az idő!"); }
  }, 1000);
}
function nap(sz) { allapot.naplo.push({ ido: new Date().toLocaleTimeString("hu-HU"), sz }); allapot.naplo = allapot.naplo.slice(-30); ment(); }
function buborek(nev, t) { const j = allapot.jatekosok[nev]; if (!j) return; bubik[nev] = { sz: LAPOK[j.av][t], ts: Date.now() }; tvRajz(); setTimeout(tvRajz, 6100); }

function bonusz(k) {
  if (typeof allapot == "undefined" || !allapot || !allapot.szerepek) return;
  const A = allapot;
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

const nyomHtml = n => `<div class="nyom${n.tipus == "hangposta" ? " hp" : ""}" data-id="n:${esc(clueKey(n))}"><h3>${n.tipus == "hangposta" ? "🎙️ " : ""}${esc(n.cim)}</h3>${n.svg || ""}<p>${esc(n.szoveg)}</p>${n.tipus == "hangposta" ? `<div class="hullam">${"<i></i>".repeat(28)}</div><button data-p="${esc(clueKey(n))}">▶ Újrajátszás</button>` : ""}</div>`;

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

function tvRajz() {
  if (!allapot || !allapot.ugy || kepernyo != "tabla") return;
  const A = allapot, U = A.ugy, ny = k => U.nyomok.find(n => norm(clueKey(n)) == norm(k));
  const K = A.feloldott.map(ny).filter(Boolean), kov = U.nyomok.find(n => !isClueUnlocked(n));
  const as = U.svg ? { cim: U.svg_cim || "Helyszínrajz", svg: U.svg } : U.nyomok.find(n => n.svg && !isClueUnlocked(n)), ar = as && { tipus: "helyszin", kod: "alaprajz", cim: as.cim, svg: as.svg, szoveg: "" };
  const bo = Math.max(0, ...K.map(n => n.boritek || 0)), cel = A.celOver || (!kov ? "Vádemelés a telefonokon" : (K.filter(n => n.feladat).pop() || { feladat: U.kezdo_feladat || "Írjátok be az első kódot a telefonon." }).feladat), st = A.statOver || {}, G = U.gyanusitottak || [];
  const ido = K.filter(n => n.ido).map((n, i) => { const [h, mi] = n.ido.split(":").map(Number), p = Math.max(0, Math.min(100, ((h < 12 ? h + 24 : h) * 60 + mi - 1140) / 4.2)); return `<span class="pt" style="left:${p}%;top:${(i % 2) * 24}px">▼ ${esc(n.ido)} ${esc(n.hely || "")}</span>`; }).join("");
  $("#app").innerHTML = `<div class="felso"><b>🕵️ PARANCSNOKI KÖZPONT</b><span>Szobakód: <b class="k">${A.kod}</b></span><span id="net">${esc(tvNet)}</span><button data-zene="1">${zeneKi ? "🔇 Zene: KI" : "🎵 Zene: BE"}</button><button data-o="1">${ora ? "⏸ Szünet" : "▶ Óra"}</button>${Object.keys(A.szav || {}).length ? `<button data-lezar="1">🗳️ Szavazás lezárása (${Object.keys(A.szav).length})</button>` : ""}${U.tema == "impostor" && !A.szerepek ? '<button data-szerep="1">🎭 Szerepek kiosztása</button>' : ""}<span class="ora" id="ora">${mmss(A.ido)}</span></div>
<div class="ticker"><span>📻 ${esc(A.cimOver || U.cim)} • Cél: ${esc(cel)} • ${A.naplo.slice(-3).map(x => esc(x.sz)).join(" • ")}</span></div>
<div class="idoszalag"><i>19:00</i><i>22:30</i><i>02:00</i>${ido}</div>
<div class="kozpont"><aside><div class="irany"><h3>📋 Eligazítás</h3><p>${esc(U.leiras)}</p><p>🎯 <b>${esc(cel)}</b></p><p>Nyomok: <b>${K.length}/${U.nyomok.length}</b> • Nyitva: <b>${bo ? "BORÍTÉK #" + bo : "egyik sem"}</b></p></div><div class="log"><h3>📻 Rádióforgalmazás</h3><ul>${A.naplo.slice(-8).reverse().map(x => `<li><time>${esc(x.ido)}</time> ${esc(x.sz)}</li>`).join("")}</ul></div></aside>
<div class="tabla">${G.map(g => `<div class="nyom gy${A.megtort[g.nev] ? " tort" : ""}" data-id="g:${esc(g.nev)}"><h3>🕵️ ${esc(g.nev)}</h3><p>${esc(g.leiras)}</p></div>`).join("")}${ar ? nyomHtml(ar) : ""}${K.map(nyomHtml).join("")}${(A.hamis || []).map(h => nyomHtml({ tipus: "szoveg", ...h })).join("")}</div>
<aside><h3>🗂️ Gyanúsított-akták</h3>${G.map(g => `<div class="akta${A.megtort[g.nev] ? " tort" : ""}"><b>${esc(g.nev)}</b><br>Alibi: ${esc(g.alibi || "—")}<br>Indíték: ${esc(g.inditek || "—")}<br>Poligráf: ${A.pol && A.pol[g.nev] ? A.pol[g.nev] + " BPM" : "—"}<br>${A.megtort[g.nev] ? "🔓 " + esc(A.megtort[g.nev]) : esc(st[g.nev] || "🔒 Még tagad")}</div>`).join("")}${A.suga ? `<div class="suga">💡 Súgó: ${esc(A.suga)}</div>` : ""}</aside></div>
<div class="jatekosok">${Object.values(A.jatekosok).map(j => { const b = bubik[j.nev]; return `<div class="jatekos">${b && Date.now() - b.ts < 6000 ? `<div class="bubi">${esc(b.sz)}</div>` : ""}${avSvg(j.av)}<b>${esc(j.nev)}</b> ${j.pont} nyom</div>`; }).join("")}</div>`;
  vonalak();
}

function aktivNyomok(U) {
  const hatra = (U.nyomok || []).map((n, idx) => ({ n, idx })).filter(({ n }) => !isClueUnlocked(n));
  const rel = hatra.filter(({ n, idx }) => isClueRelevant(U, n, idx));
  return rel.length ? rel : hatra;
}

function tippLista(U, n, idx) {
  let nyers = [];
  if (Array.isArray(n.tippek)) nyers = n.tippek;
  else if (typeof n.tippek == "string" && n.tippek.trim()) nyers = n.tippek.split(/\n+/);
  else nyers = [n.tipp, n.sugo].filter(x => typeof x == "string" && x.trim());
  const l = nyers.map(x => typeof x == "object" && x ? String(x.szoveg ?? x.tipp ?? x.text ?? "").trim() : String(x || "").trim()).filter(Boolean).slice(0, 3);
  const kod = clueKey(n), cim = String(n.cim || "a következő nyom").trim();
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

function tvUzenet(c, m) {
  if (!allapot || !allapot.ugy) return c.send({ t: "uz", szoveg: "A játék már véget ért, vagy még nem indult el." });
  const A = allapot, U = A.ugy, j = A.jatekosok[c.nev], ny = k => U.nyomok.find(n => norm(clueKey(n)) == norm(k)), T = U.tema || "noir";
  const kep = () => { const K = A.feloldott.map(ny).filter(Boolean), f = x => K.filter(n => n[x]).pop(); return { szef: K.some(n => n.szef), uv: f("uv") && f("uv").uv, uvId: f("uv") && clueKey(f("uv")), rad: f("radio") && f("radio").radio, rgb: f("rgb") && f("rgb").rgb, rej: f("rejtjel") && f("rejtjel").rejtjel }; };

  if (m.t == "hello") {
    A.jatekosok[m.nev] = A.jatekosok[m.nev] || { nev: m.nev, av: m.av, pont: 0 };
    if (kapcsolatok[m.nev] && kapcsolatok[m.nev] !== c) { try { kapcsolatok[m.nev].close(); } catch (e) {} }
    kapcsolatok[m.nev] = c; c.nev = m.nev;
    if (A.szerepek && !A.szerepek[m.nev]) A.szerepek[m.nev] = "tiszta";
    const hatra = aktivNyomok(U);
    const akt = hatra[Math.min(A.tippCel || 0, Math.max(hatra.length - 1, 0))];
    const kovKulcs = akt ? clueKey(akt.n) : null;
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
    const hatra = aktivNyomok(U);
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

function zaro() {
  clearInterval(ora); ora = null; mind({ t: "vege", ok: true });
  const m = Object.values(allapot.jatekosok).sort((a, b) => b.pont - a.pont)[0];
  $("#app").innerHTML = `<div class="lap"><h1>KÜLÖNKIADÁS</h1><h2>${esc(allapot.ugy.cim)}</h2><p><b>MEGOLDVA!</b></p>${m ? `<p>Az Est Nyomozója (MVP): ${avSvg(m.av)} <b>${esc(m.nev)}</b>, ${m.pont} megoldott nyommal</p>` : ""}<button id="uj">Új ügy</button></div>`;
  torol(); allapot = null; $("#uj").onclick = () => location.reload();
}

setInterval(() => {
  if (typeof allapot == "undefined" || !allapot || allapot.szerep != "tv" || !tvPeer || kepernyo == "vege") return;
  if (tvPeer.destroyed) tvNyit(); else if (tvPeer.disconnected) { try { tvPeer.reconnect(); } catch (e) {} }
}, 10000);