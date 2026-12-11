"use strict";

/* Alap segédfüggvények és megosztott állapot */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "");
const dekod = b => JSON.parse(new TextDecoder("utf-8").decode(Uint8Array.from(atob(b.trim()), c => c.charCodeAt(0))));

let allapot = null, tvPeer = null, szerver = null, szuro = "mind";
const kapcsolatok = {};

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

/* Dinamikus relevancia-vizsgálat: átugrott köztes nyomok kiszűrése */
function isClueRelevant(U, n, idx) {
  if (!U || !Array.isArray(U.nyomok)) return true;
  const maxUnlockedIdx = U.nyomok.reduce((m, x, i) => isClueUnlocked(x) ? i : m, -1);
  if (idx >= maxUnlockedIdx) return true;

  const k = clueKey(n);
  const nk = norm(k);
  const szoveg = norm([n.szoveg, n.radio && n.radio.szoveg, n.rgb && n.rgb.szoveg, n.uv, n.feladat].filter(Boolean).join(" "));

  // 1. Ha ez a nyom egy olyan következő kódra mutat, amit a csapat már magától feloldott, már nem releváns
  const mutatFeloldottra = U.nyomok.some(m => {
    if (m === n || !isClueUnlocked(m)) return false;
    const mk = norm(clueKey(m));
    return mk.length >= 3 && szoveg.includes(mk);
  });
  if (mutatFeloldottra) return false;

  // 2. Ha önálló bizonyíték gyanúsítotthoz, megoldás, vagy még megoldatlan nyomot rejtő borítékot nyit, releváns marad
  const gyanBizonyitek = (U.gyanusitottak || []).some(g =>
    norm(g.toro) === nk ||
    (Array.isArray(g.ellentmondas) && g.ellentmondas.some(e => norm(e) === nk)) ||
    Object.keys(g.reakciok || {}).some(rk => norm(rk) === nk)
  );
  if (gyanBizonyitek || n.megoldas) return true;

  if (n.boritek && Array.isArray(U.boritekok) && U.boritekok[n.boritek - 1]) {
    const bSzoveg = norm((U.boritekok[n.boritek - 1].dokumentumok || []).map(d => d.szoveg).join(" "));
    const vanUjABoritekban = U.nyomok.some(m => {
      if (m === n || isClueUnlocked(m)) return false;
      const mk = norm(clueKey(m));
      return mk.length >= 3 && bSzoveg.includes(mk);
    });
    if (vanUjABoritekban) return true;
  }

  return false;
}

/* Globális eseménykezelők */
["pointerdown", "keydown"].forEach(t => addEventListener(t, feloldas, { passive: true }));
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices();
addEventListener("resize", () => { const v = $("#vonal"); if (v) { v.remove(); vonalak(); } });

$("#app").addEventListener("click", e => {
  const p = e.target.closest("[data-p]");
  if (p && allapot && allapot.ugy) {
    const talalt = allapot.ugy.nyomok.find(n => norm(clueKey(n)) == norm(p.dataset.p));
    if (talalt) felolvas(talalt.szoveg);
  }
  if (e.target.closest("[data-zene]")) zeneToggle();
  if (e.target.closest("[data-szerep]")) szerepek();
  if (e.target.closest("[data-lezar]")) eredmeny();
  if (e.target.closest("[data-o]") && allapot && allapot.ugy) { oraToggle(); tvRajz(); }
  mobilKlikk(e);
});

addEventListener("unhandledrejection", e => console.error("Kezeletlen Promise-hiba:", e.reason));
addEventListener("error", e => console.error("Futásidejű hiba:", e.message, (e.filename || "") + ":" + (e.lineno || "")));

/* Indítás */
ugyBetoltes();
menu();