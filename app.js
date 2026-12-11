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
  if (e.target.closest("[data-hang]")) hangTeszt();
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