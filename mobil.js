"use strict";

let ful = 0, gyan = [], fejT = [], radN = null, ekgT = null, mp = null, ujraT = null, ujraN = 0, uvKep = null;

/* Műszerek HTML és vezérlés */
const SZEF = `<div class="szef">${[0, 1, 2, 3].map(i => `<div><button data-w="${i}" data-d="1">▲</button><b id="w${i}">0</b><button data-w="${i}" data-d="-1">▼</button></div>`).join("")}</div><button id="szk">Széf kinyitása</button>`;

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

/* Mobil belépés, csatlakozás és felület */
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

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && typeof allapot != "undefined" && allapot && allapot.szerep == "mobil" && szerver && !szerver.open) mobilCsat(true);
});