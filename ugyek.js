"use strict";

/* Mentés és állapotkezelés */
const torol = r => { try { localStorage.removeItem("krimi-" + (r || "tv")); } catch (e) {} };
const mentes = { tv: null, mobil: null };
function olvas(r) {
  try {
    const a = JSON.parse(localStorage.getItem("krimi-" + r));
    const jo = a && typeof a == "object" && a.szerep == r && (r == "tv" ? a.ugy && Array.isArray(a.ugy.nyomok) && Array.isArray(a.ugy.boritekok) && Array.isArray(a.feloldott) && a.jatekosok && typeof a.jatekosok == "object" : a.kod && a.nev && Array.isArray(a.feloldott));
    if (jo) return a;
    torol(r);
  } catch (e) { torol(r); }
  return null;
}
try { localStorage.removeItem("krimi"); } catch (e) {}
const ment = () => { try { if (allapot) localStorage.setItem("krimi-" + allapot.szerep, JSON.stringify(allapot)); } catch (e) { console.error("Mentési hiba:", e); } };

/* Ügyek betöltése a GitHub-mappából */
const ugyek = [TESZT];
let ugyAllapot = "Ügyek betöltése a GitHubról…", ugyFrissit = () => {};

function ugyOlvas(t) {
  t = String(t).replace(/^\uFEFF/, "").trim();
  let u;
  try { u = dekod(t.replace(/\s+/g, "")); } catch (e) { if (t[0] != "{") throw e; u = JSON.parse(t); }
  if (!u || !u.cim || !Array.isArray(u.nyomok) || !Array.isArray(u.boritekok)) throw new Error("Az ügyből hiányzik a cim, nyomok vagy boritekok mező.");
  return u;
}

async function ugyBetoltes() {
  if (ugyBetoltes.fut) return;
  ugyBetoltes.fut = true;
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
        ugyek.push(ugyOlvas(await r.text())); db++;
        ugyAllapot = `${db} GitHub-ügy betöltve…`; ugyFrissit();
      } catch (e) { console.error(`Az ügyfájl betöltése sikertelen (${f.name}):`, e); }
    }
    ugyAllapot = `${db} GitHub-ügy betöltve.`;
  } catch (e) {
    console.error("A GitHub ügymappa lekérdezése sikertelen:", e);
    ugyAllapot = "A GitHub-ügyek betöltése nem sikerült (a részletek a böngészőkonzolban).";
  }
  ugyBetoltes.fut = false; ugyFrissit();
}

/* Főmenü és Bűnügyi Archívum */
function menu() {
  mentes.tv = olvas("tv"); mentes.mobil = olvas("mobil");
  document.body.dataset.tema = szuro == "mind" ? "noir" : szuro;
  ho(); ugyFrissit = () => {};
  $("#app").innerHTML = `<h1>🕵️ Nyomozótábla</h1><div class="hub">${Object.entries(MUFAJ).map(([k, v]) => `<button data-m="${k}" class="${szuro == k ? "on" : ""}"><b>${v[1]}</b>${v[0]}<small>${v[2]}</small></button>`).join("")}<button data-m="mind" class="${szuro == "mind" ? "on" : ""}"><b>🗂️</b>Összes ügy<small>Szűrés nélkül</small></button></div>${["tv", "mobil"].filter(r => mentes[r]).map(r => `<p><button data-folyt="${r}">Félbehagyott nyomozás folytatása (${r == "tv" ? "TV" : "mobil"}, kód: ${esc(mentes[r].kod)})</button></p>`).join("")}<p><button id="tv">📺 TV / Központi képernyő</button> <button id="mob">📱 Mobil / Nyomozó terminál</button> <button data-zene="1">${zeneKi ? "🔇 Zene: KI" : "🎵 Zene: BE"}</button></p><div id="ap"></div>`;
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