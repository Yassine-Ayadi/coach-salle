import { EX, MUSCLES, SESSIONS, ZONES, ALT, PLAN_DAYS, GUIDE_SLIDES, GLOSSARY } from "./data.js";
import { S, save, replaceState, freshState, fmt, hasWeight, weightStep, startWeight, lastSets, suggest, isBreakIn, setsFor, nextKey, sessionMinutes, nutrition, dayIndex, startOfWeek, HEALTH, needsDoctor, caution, stepsGoal } from "./store.js";
import { mountRig } from "./rig.js";

/* ================= icons ================= */
const P = {
  home: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  dumbbell: "M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11",
  food: "M7 3v8M4.5 3v5a2.5 2.5 0 005 0V3M7 11v10M18 3c-2.2 1.6-3.5 4.2-3.5 7.5H18V21",
  chart: "M4 20V11M10 20V5M16 20v-6M21 20H3",
  gear: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z",
  back: "M15 18l-6-6 6-6",
  close: "M18 6L6 18M6 6l12 12",
  check: "M20 6L9 17l-5-5",
  chev: "M9 18l6-6-6-6",
  fire: "M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z",
  arm: "M5 19c-1-5 1-9 5-12l2 1-1 3 2 1c3-1 6 0 7 3-1 3-4 5-9 5-2 0-4-.4-6-1z",
  heart: "M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 000-7.8z",
  chair: "M7 3v9h10M7 12v9M17 12v9",
  walk: "M13 5.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM10 21l2-6 3 3v3M7 12l3.5-3 3 2 3 1.5M11.5 9.5l-1 5",
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
  book: "M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5zM12 6v13.5",
  coach: "M21 12a8 8 0 01-11.6 7.1L4 21l1.9-5.4A8 8 0 1121 12z",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-4 4-6 8-6s7 2 8 6",
  skip: "M5 5l9 7-9 7zM18 5v14",
  swap: "M7 7h13l-3-3M17 17H4l3 3",
  list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
  water: "M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z",
  moon: "M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
};
const I = (n, cls = "") => `<svg viewBox="0 0 24 24" class="${cls}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const DAYS_LONG = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

/* ================= routing ================= */
let route = S.onboarded ? { name: S.current ? "wo" : "home" } : { name: "welcome" };
let history = [];
let obStep = 0, exZone = "all", sheet = null, summary = null, rest = null;
const TABS = [["home", "Accueil", "home"], ["exercises", "Exercices", "dumbbell"], ["food", "Manger", "food"], ["progress", "Progrès", "chart"]];
const TAB_ROUTES = new Set(["home", "exercises", "food", "progress", "exercise", "guide", "profile"]);

function go(name, param) { history.push(route); route = { name, param }; render(true); }
function back() { route = history.pop() || { name: "home" }; render(true); }
function tab(name) { history = []; route = { name }; render(true); }

const app = document.getElementById("app");
function render(top) {
  const v = VIEWS[route.name] || VIEWS.home;
  let html = v();
  if (TAB_ROUTES.has(route.name)) {
    const cur = ["exercise"].includes(route.name) ? "exercises" : ["guide", "profile"].includes(route.name) ? "home" : route.name;
    html += `<nav class="tabbar" aria-label="Navigation"><div class="in">${TABS.map(([k, l, ic]) => `<button data-tab="${k}" ${cur === k ? 'aria-current="page"' : ""}>${I(ic)}${l}</button>`).join("")}</div></nav>`;
  }
  if (sheet) html += sheet();
  if (rest) html += restView();
  app.innerHTML = html;
  app.querySelectorAll("[data-rig]").forEach((el) => {
    const cap = el.closest(".rigbox")?.querySelector(".capt span");
    mountRig(el, el.dataset.rig, { cap, fps: el.dataset.fps ? +el.dataset.fps : 60, offset: +(el.dataset.off || 0) });
  });
  if (rest) tickRest();
  if (top) window.scrollTo(0, 0);
  const sl = app.querySelector(".slides");
  if (sl) sl.addEventListener("scroll", () => {
    const i = Math.round(sl.scrollLeft / (sl.firstElementChild.offsetWidth + 12));
    app.querySelectorAll(".dots i").forEach((d, k) => d.classList.toggle("on", k === i));
  }, { passive: true });
}
const rigBox = (id, cap = true, fps, off) => `<div class="rigbox"><div data-rig="${id}"${fps ? ` data-fps="${fps}"` : ""}${off ? ` data-off="${off}"` : ""}></div>${cap ? `<div class="capt"><span></span></div>` : ""}</div>`;

/* ================= body map ================= */
function bodyMap(p, s = []) {
  const c = (id) => (p.includes(id) ? "m p" : s.includes(id) ? "m s" : "m");
  const base = `<circle class="base" cx="50" cy="16" r="11"/><rect class="base" x="44" y="25" width="12" height="12" rx="4"/>
    <rect class="base" x="27" y="35" width="46" height="80" rx="16"/>
    <rect class="base" x="12" y="40" width="14" height="48" rx="7"/><rect class="base" x="74" y="40" width="14" height="48" rx="7"/>
    <rect class="base" x="9" y="84" width="12" height="40" rx="6"/><rect class="base" x="79" y="84" width="12" height="40" rx="6"/>
    <rect class="base" x="29" y="108" width="20" height="64" rx="10"/><rect class="base" x="51" y="108" width="20" height="64" rx="10"/>
    <rect class="base" x="31" y="166" width="16" height="42" rx="8"/><rect class="base" x="53" y="166" width="16" height="42" rx="8"/>`;
  const two = (f) => f(0) + f(1);
  const front = `<g>${base}
    ${two((i) => `<ellipse class="${c("delts")}" cx="${i ? 76 : 24}" cy="47" rx="8" ry="8.5"/>`)}
    ${two((i) => `<ellipse class="${c("pecs")}" cx="${i ? 60 : 40}" cy="55" rx="10.5" ry="8"/>`)}
    ${two((i) => `<ellipse class="${c("biceps")}" cx="${i ? 81 : 19}" cy="67" rx="5" ry="12"/>`)}
    <rect class="${c("abs")}" x="42" y="66" width="16" height="40" rx="6"/>
    ${two((i) => `<ellipse class="${c("obliques")}" cx="${i ? 66 : 34}" cy="87" rx="4" ry="14"/>`)}
    ${two((i) => `<ellipse class="${c("quads")}" cx="${i ? 61 : 39}" cy="139" rx="8.5" ry="26"/>`)}
    <text x="50" y="222">FACE</text></g>`;
  const backV = `<g transform="translate(118 0)">${base}
    <polygon class="${c("traps")}" points="50,30 66,43 50,64 34,43"/>
    ${two((i) => `<ellipse class="${c("delts")}" cx="${i ? 76 : 24}" cy="47" rx="8" ry="8.5"/>`)}
    ${two((i) => `<ellipse class="${c("lats")}" cx="${i ? 62 : 38}" cy="73" rx="9.5" ry="16"/>`)}
    ${two((i) => `<ellipse class="${c("triceps")}" cx="${i ? 81 : 19}" cy="67" rx="5" ry="12"/>`)}
    <rect class="${c("lowerback")}" x="43" y="86" width="14" height="20" rx="5"/>
    ${two((i) => `<ellipse class="${c("glutes")}" cx="${i ? 60 : 40}" cy="120" rx="10" ry="9.5"/>`)}
    ${two((i) => `<ellipse class="${c("hams")}" cx="${i ? 61 : 39}" cy="148" rx="8" ry="20"/>`)}
    ${two((i) => `<ellipse class="${c("calves")}" cx="${i ? 61 : 39}" cy="186" rx="6.5" ry="14"/>`)}
    <text x="50" y="222">DOS</text></g>`;
  return `<svg class="bodymap" viewBox="0 0 218 228" role="img" aria-label="Muscles travaillés">${front}${backV}</svg>`;
}

/* ================= onboarding ================= */
const OB = ["goal", "sex", "body", "days", "activity", "health", "ready"];
function vWelcome() {
  return `<div class="screen fade" style="padding-bottom:calc(env(safe-area-inset-bottom,0px) + 130px)">
    <div style="height:8px"></div>
    ${rigBox("leg-press")}
    <div class="stack" style="gap:12px">
      <h1>Ton coach de salle, dans ta poche</h1>
      <p class="ink2">Jamais fait de muscu ? Parfait. Je te montre chaque machine, chaque mouvement et le poids à mettre.</p>
    </div>
    <div class="card tight">
      ${[["dumbbell", "Des animations pour chaque exercice", "Tu vois exactement quoi faire."], ["clock", "Une séance guidée pas à pas", "Séries, répétitions, repos : je chronomètre."], ["food", "Tes calories et ton assiette", "Calculées pour toi, sans prise de tête."]]
        .map(([i, a, b]) => `<div class="tip"><div class="ic">${I(i)}</div><div><b>${a}</b><div class="small muted">${b}</div></div></div>`).join("")}
    </div>
  </div>
  <div class="cta"><div class="in"><button class="btn" data-act="ob-start">Commencer</button><span class="small muted">1 minute, 6 questions</span></div></div>`;
}
function vOb() {
  const p = S.profile, step = OB[obStep];
  const head = `<div class="row"><button class="iconbtn" data-act="ob-back" aria-label="Retour">${I("back")}</button><div class="progress grow"><i style="width:${((obStep + 1) / OB.length) * 100}%"></i></div></div>`;
  const choice = (key, val, icon, title, sub) => `<button class="choice" data-pf="${key}" data-v="${val}" aria-pressed="${p[key] == val}">${icon ? `<span class="ic">${I(icon)}</span>` : ""}<span><b>${title}</b>${sub ? `<small>${sub}</small>` : ""}</span></button>`;
  let body = "", cta = `<button class="btn" data-act="ob-next">Continuer</button>`;
  if (step === "goal") body = `<h1>Quel est ton objectif ?</h1><div class="stack" style="gap:10px">
      ${choice("goal", "perte", "fire", "Perdre du ventre", "Brûler du gras, garder le muscle")}
      ${choice("goal", "muscle", "arm", "Prendre du muscle", "Devenir plus fort et plus costaud")}
      ${choice("goal", "forme", "heart", "Être en forme", "Me sentir mieux dans mon corps")}</div>`;
  if (step === "sex") body = `<h1>Tu es…</h1><p class="ink2">Ça sert à calculer tes poids de départ et tes calories.</p><div class="stack" style="gap:10px">
      ${choice("sex", "m", "user", "Un homme")}${choice("sex", "f", "user", "Une femme")}</div>`;
  if (step === "body") body = `<h1>Parle-moi de toi</h1><p class="ink2">Appuie sur + ou −. Garde le doigt appuyé pour aller plus vite.</p><div class="stack" style="gap:10px">
      ${numField("Âge", "age", "ans")}${numField("Taille", "height", "cm")}${numField("Poids", "weight", "kg")}</div>`;
  if (step === "days") body = `<h1>Combien de séances par semaine ?</h1><p class="ink2">Mieux vaut 3 séances tenues que 5 abandonnées.</p><div class="stack" style="gap:10px">
      ${choice("days", 2, "", "2 séances", "Pour démarrer en douceur")}${choice("days", 3, "", "3 séances", "Le meilleur choix pour débuter")}${choice("days", 4, "", "4 séances", "Si tu es motivé et as le temps")}</div>`;
  if (step === "activity") body = `<h1>Ta journée type ?</h1><div class="stack" style="gap:10px">
      ${choice("activity", "assis", "chair", "Plutôt assis", "Bureau, études, voiture")}${choice("activity", "actif", "walk", "Plutôt actif", "Debout, en mouvement, travail physique")}</div>`;
  if (step === "health") {
    body = `<h1>Ta santé</h1><p class="ink2">Coche ce qui te concerne. Ça reste sur ton téléphone.</p><div class="stack" style="gap:10px">
      ${HEALTH.map(([k, l]) => healthChoice(k, l)).join("")}${healthChoice("none", "Aucun de ces problèmes")}</div>`;
    if (p.health === null) cta = `<button class="btn" disabled>Continuer</button>`;
  }
  if (step === "ready") {
    const n = nutrition(), k = nextKey();
    body = `<div class="trophy pop">${I("check")}</div><h1 class="center">Ton programme est prêt</h1>
      <div class="card"><div class="list">
        <div><b>Séances</b><span>${p.days} par semaine · ~${sessionMinutes(k)} min</span></div>
        <div><b>Jours conseillés</b><span>${PLAN_DAYS[p.days].map((d) => DAYS_LONG[d]).join(", ")}</span></div>
        <div><b>Calories par jour</b><span>${n.kcal} kcal</span></div>
        <div><b>Protéines par jour</b><span>${n.prot} g</span></div>
        <div><b>Pas par jour</b><span>${stepsGoal().toLocaleString("fr-FR")}</span></div></div></div>
      ${needsDoctor() ? doctorBox(false) : ""}
      <p class="ink2 center">Les 4 premières séances sont plus légères : tu apprends les mouvements.</p>`;
    cta = `<button class="btn" data-act="ob-done">C'est parti</button>`;
  }
  return `<div class="ob"><div class="screen fade">${head}${body}</div></div><div class="cta"><div class="in">${cta}</div></div>`;
}
function healthChoice(k, label) {
  const h = S.profile.health;
  const on = k === "none" ? Array.isArray(h) && h.length === 0 : (h || []).includes(k);
  return `<button class="choice" data-health="${k}" aria-pressed="${on}"><span class="ic">${on ? I("check") : ""}</span><span><b style="font-size:16px">${label}</b></span></button>`;
}
function doctorBox(withBtn) {
  return `<div class="stop"><b>Avant de forcer, demande l'avis de ton médecin.</b> Dis-lui que tu veux commencer la musculation sur machines, 2 à 3 fois par semaine. En attendant, garde des poids très légers.${withBtn ? `<div style="margin-top:10px"><button class="btn sm soft" data-act="health-ok">Mon médecin est d'accord</button></div>` : ""}</div>`;
}
// Name written on the machine (gyms label machines in English).
const enTag = (ex) => `<span class="en" lang="en">${ex.en}</span>`;
const enLine = (ex) => `<span class="enl" lang="en">${ex.en}</span>`;
const cautionBox = (id) => { const c = caution(id); return c ? `<div class="stop">${c}</div>` : ""; };
const LIMITS = { age: [14, 90, 1], height: [130, 225, 1], weight: [35, 220, 1] };
function numField(label, key, unit) {
  return `<div class="numfield"><b>${label}</b><div class="stepper"><button data-inc="${key}" data-d="-1" aria-label="Moins">−</button><span class="v" data-val="${key}">${S.profile[key]}<small>${unit}</small></span><button data-inc="${key}" data-d="1" aria-label="Plus">+</button></div></div>`;
}

/* ================= home ================= */
function vHome() {
  const now = new Date(), k = nextKey(), ss = SESSIONS[k];
  const wk = startOfWeek(now), doneDays = new Set(S.logs.filter((l) => new Date(l.date) >= wk).map((l) => dayIndex(new Date(l.date))));
  const plan = PLAN_DAYS[S.profile.days], today = dayIndex(now);
  const thisWeek = doneDays.size;
  const items = ss.items;
  const totalSets = S.logs.reduce((a, l) => a + Object.values(l.sets).reduce((b, s) => b + s.length, 0), 0);
  let h = `<div class="screen fade">
    <div class="hello"><div><div class="label">${DAYS_LONG[today]} ${now.getDate()} ${now.toLocaleDateString("fr-FR", { month: "long" })}</div><h1>${S.logs.length ? "Prêt pour ta séance ?" : "Bienvenue !"}</h1></div>
      <button class="iconbtn" data-go="profile" aria-label="Mon profil">${I("gear")}</button></div>
    <div class="week">${DAYS.map((d, i) => `<div class="day ${doneDays.has(i) ? "done" : plan.includes(i) ? "plan" : ""} ${i === today ? "today" : ""}"><i>${doneDays.has(i) ? I("check").replace('class=""', 'width="18" height="18"') : new Date(wk.getTime() + i * 864e5).getDate()}</i>${d}</div>`).join("")}</div>`;
  if (S.current) {
    const c = S.current, done = c.items.filter((it) => it.sets.some((s) => s.done)).length;
    h += `<div class="hero"><div class="label">Séance en cours</div><h2>${SESSIONS[c.key].name}</h2><div class="meta"><span>${done} / ${c.items.length} exercices faits</span></div>
      <button class="btn white" data-act="resume">${I("dumbbell")} Reprendre</button></div>`;
  } else {
    h += `<div class="hero"><div class="label">Séance n°${S.logs.length + 1}${isBreakIn() ? " · rodage" : ""}</div><h2>${ss.name}</h2>
      <div class="meta"><span class="row" style="gap:6px">${I("clock").replace("<svg", '<svg width="18" height="18"')}~${sessionMinutes(k)} min</span><span class="row" style="gap:6px">${I("dumbbell").replace("<svg", '<svg width="18" height="18"')}${items.length} exercices</span></div>
      <div class="thumbs">${items.slice(0, 3).map(([id], i) => `<div class="t">${rigBox(id, false, 30, i * 0.7)}</div>`).join("")}${items.length > 3 ? `<div class="t more">+${items.length - 3}</div>` : ""}</div>
      <button class="btn white" data-act="start">${I("dumbbell")} Démarrer la séance</button></div>`;
  }
  if (needsDoctor() && !S.profile.healthOk) h += doctorBox(true);
  h += `<div class="card tight"><div class="tip"><div class="ic">${I("walk")}</div><div class="grow"><b>Objectif : ${stepsGoal().toLocaleString("fr-FR")} pas par jour</b><div class="small muted">${S.profile.goal === "perte" ? "Marcher, c'est ce qui aide le plus à perdre du ventre, en plus de la muscu." : "Bouger tous les jours aide à récupérer entre les séances."} Ton iPhone compte tes pas dans l'app Santé.</div></div></div></div>`;
  h += `<button class="card tight tap" data-go="guide" style="text-align:left"><div class="tip"><div class="ic">${I("book")}</div><div class="grow"><b>Première fois à la salle ?</b><div class="small muted">5 conseils pour être à l'aise dès le premier jour</div></div>${I("chev", "chev")}</div></button>
    <div class="stats"><div class="stat"><b>${S.logs.length}</b><span>séances</span></div><div class="stat"><b>${thisWeek}/${S.profile.days}</b><span>cette semaine</span></div><div class="stat"><b>${totalSets}</b><span>séries</span></div></div>
    <div class="card tight"><div class="label">Au programme</div>${items.map(([id, n, lo, hi]) => `<button class="row tap" data-go="exercise" data-p="${id}" style="text-align:left;padding:4px 0"><div class="rigbox" style="width:58px;flex:none;border-radius:12px"><div data-rig="${id}" data-fps="0"></div></div><div class="grow"><b style="font-size:16px">${EX[id].name}</b>${enLine(EX[id])}<div class="small muted">${setsFor(n)} séries × ${lo}–${hi} ${EX[id].unit === "s" ? "secondes" : "répétitions"}</div></div>${I("chev", "chev")}</button>`).join("")}</div>
  </div>`;
  return h;
}

/* ================= exercises ================= */
function vExercises() {
  const list = Object.entries(EX).filter(([, e]) => exZone === "all" || e.zone === exZone);
  return `<div class="screen fade"><h1>Exercices</h1><p class="ink2" style="margin-top:-8px">Touche un exercice pour voir comment le faire.</p>
    <div class="scrollx">${ZONES.map(([k, l]) => `<button class="filter" data-zone="${k}" aria-pressed="${exZone === k}">${l}</button>`).join("")}</div>
    <div class="exgrid">${list.map(([id, e], i) => `<button class="excard tap" data-go="exercise" data-p="${id}">${rigBox(id, false, 30, i * 0.4)}<div class="txt"><b>${e.name}</b>${enLine(e)}<span>${e.p.map((m) => MUSCLES[m]).join(", ")}</span></div></button>`).join("")}</div></div>`;
}
function vExercise() {
  const id = route.param, ex = EX[id], last = lastSets(id);
  const sw = hasWeight(ex) ? startWeight(ex) : 0;
  return `<div class="screen fade">
    <div class="topbar"><button class="iconbtn" data-act="back" aria-label="Retour">${I("back")}</button></div>
    ${rigBox(id)}
    <div class="stack"><h1>${ex.name}</h1>
      <div class="machine-name"><span class="label">Écrit sur la machine</span>${enTag(ex)}${ex.enAlt ? `<span class="small muted" lang="en">ou : ${ex.enAlt}</span>` : ""}</div>
      <div class="chips">${ex.p.map((m) => `<span class="chip hot">${MUSCLES[m]}</span>`).join("")}${ex.s.map((m) => `<span class="chip">${MUSCLES[m]}</span>`).join("")}</div></div>
    ${cautionBox(id)}
    <div class="card"><div class="label">Où la trouver</div><p>${ex.where}</p></div>
    <div class="card"><div class="label">Comment faire</div><ol class="steps">${ex.steps.map((s) => `<li>${s}</li>`).join("")}</ol></div>
    <div class="card"><div class="label">À éviter</div><ul class="bad">${ex.bad.map((s) => `<li>${s}</li>`).join("")}</ul></div>
    ${sw ? `<div class="startw"><div class="grow"><b>${fmt(sw)} kg</b><div class="small ink2">Ton poids de départ${ex.unit === "db" ? " (par haltère)" : ""}${last ? ` · dernière fois ${fmt(Math.max(...last.map((s) => s.w)))} kg` : ""}</div></div></div>` : ""}
    ${ex.note ? `<p class="small muted">${ex.note}</p>` : ""}
    <div class="card"><div class="label">Muscles travaillés</div>${bodyMap(ex.p, ex.s)}</div>
  </div>`;
}

/* ================= workout ================= */
let wakeLock = null, actx = null;
async function keepAwake() { try { if (navigator.wakeLock) wakeLock = await navigator.wakeLock.request("screen"); } catch (e) {} }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && route.name === "wo") keepAwake(); });
function unlockAudio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume?.(); } catch (e) {} }
function beep() {
  try {
    if (!actx) return;
    [0, 0.28, 0.56].forEach((t, i) => {
      const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = i === 2 ? 1175 : 880;
      o.connect(g); g.connect(actx.destination); const s = actx.currentTime + t;
      g.gain.setValueAtTime(0.3, s); g.gain.exponentialRampToValueAtTime(0.001, s + 0.22); o.start(s); o.stop(s + 0.24);
    });
  } catch (e) {}
}
function startWorkout() {
  const k = nextKey();
  S.current = {
    key: k, startedAt: Date.now(), warm: true, idx: 0,
    items: SESSIONS[k].items.map(([id, n, lo, hi]) => { const sg = suggest(id, lo, hi); return { id, lo, hi, n: setsFor(n), msg: sg.msg, tag: sg.tag, cur: { w: sg.w, r: sg.r }, sets: [] }; }),
  };
  save(); keepAwake(); history = []; route = { name: "wo" }; render(true);
}
function vWorkout() {
  const c = S.current;
  if (!c) return vHome();
  const close = `<button class="iconbtn" data-act="quit" aria-label="Arrêter">${I("close")}</button>`;
  const segs = `<div class="segs">${c.items.map((it, i) => `<i class="${isDone(it) ? "done" : i === c.idx && !c.warm && !c.review ? "cur" : it.skipped ? "skip" : ""}"></i>`).join("")}</div>`;
  const listBtn = `<button class="listbtn" data-act="ex-list" aria-label="Liste des exercices">${c.review ? "Liste" : `${c.idx + 1}/${c.items.length}`}${I("list")}</button>`;
  if (c.review) {
    const left = leftovers();
    return `<div class="screen full fade"><div class="wo-top">${close}${segs}${listBtn}</div>
      <div class="stack"><h1>Il te reste ${left.length > 1 ? `${left.length} exercices` : "1 exercice"}</h1><p class="ink2">Tu les as passés tout à l'heure. La machine est peut-être libre maintenant.</p></div>
      <div class="card tight">${left.map((i) => { const it = c.items[i], ex = EX[it.id]; return `<div class="row"><div class="rigbox" style="width:64px;flex:none;border-radius:12px"><div data-rig="${it.id}" data-fps="0"></div></div><div class="grow"><b style="font-size:16px">${ex.name}</b><div class="small muted">${it.sets.length ? `${it.sets.length} série${it.sets.length > 1 ? "s" : ""} sur ${it.n} faite${it.sets.length > 1 ? "s" : ""}` : `${it.n} séries à faire`}</div></div><button class="btn sm" data-jump="${i}">Faire</button></div>`; }).join("")}</div>
    </div><div class="cta"><div class="in"><button class="btn soft" data-act="finish">Terminer sans ${left.length > 1 ? "ces exercices" : "cet exercice"}</button></div></div>`;
  }
  if (c.warm) {
    return `<div class="screen full fade"><div class="wo-top">${close}${segs}</div>
      <div class="card" style="align-items:center;text-align:center;padding:28px 18px"><div class="tip"><div class="ic" style="width:72px;height:72px;border-radius:22px">${I("fire").replace("<svg", '<svg style="width:38px;height:38px"')}</div></div>
      <div class="label">Étape 1</div><h1>Échauffement</h1><p class="ink2">5 minutes pour réveiller ton corps et éviter les blessures.</p></div>
      <div class="card"><ol class="steps"><li>5 min de vélo, de rameur ou de marche rapide sur le tapis. Tranquille : tu dois pouvoir parler.</li><li>Sur le premier exercice, fais d'abord une série très légère, juste pour t'habituer.</li></ol></div>
    </div><div class="cta"><div class="in"><button class="btn" data-act="warm-go">${I("clock")} Lancer 5 minutes</button><button class="link" data-act="warm-skip">Passer l'échauffement</button></div></div>`;
  }
  const it = c.items[c.idx], ex = EX[it.id], si = it.sets.length, wt = hasWeight(ex);
  const unit = ex.unit === "s" ? "secondes" : ex.unit === "bw" ? "répétitions par côté" : "répétitions";
  return `<div class="screen full fade">
    <div class="wo-top">${close}${segs}${listBtn}</div>
    ${rigBox(it.id)}
    <div class="stack" style="gap:8px"><h1>${ex.name}</h1><div class="row wrap" style="gap:8px">${enTag(ex)}${ex.enAlt ? `<span class="small muted" lang="en">ou ${ex.enAlt}</span>` : ""}</div><div class="chips">${ex.p.map((m) => `<span class="chip hot">${MUSCLES[m]}</span>`).join("")}</div></div>
    ${cautionBox(it.id)}
    ${!si && swapOptions().length ? `<button class="swapbtn" data-act="swap">${I("swap")} Je ne veux pas faire cet exercice</button>` : ""}
    <details class="how card tight"><summary>Comment faire ?<span class="plus">+</span></summary><p class="ink2 small">${ex.where}</p><ol class="steps">${ex.steps.map((s) => `<li>${s}</li>`).join("")}</ol></details>
    <div class="card">
      <div class="row between"><div><div class="label">Série ${si + 1} sur ${it.n}</div><b style="font-size:19px">Fais ${it.lo} à ${it.hi} ${unit}</b></div>
      <div class="setdots">${Array.from({ length: it.n }, (_, k) => `<i class="${k < si ? "done" : k === si ? "cur" : ""}"></i>`).join("")}</div></div>
      <div class="big2" ${wt ? "" : 'style="grid-template-columns:1fr"'}>
        ${wt ? `<div class="bigstep"><span class="label">Poids${ex.unit === "db" ? " / haltère" : ""}</span><span class="v" data-val="w">${fmt(it.cur.w)}<small>kg</small></span><div class="btns"><button data-inc="w" data-d="-1" aria-label="Moins de poids">−</button><button data-inc="w" data-d="1" aria-label="Plus de poids">+</button></div></div>` : ""}
        <div class="bigstep"><span class="label">${ex.unit === "s" ? "Secondes" : "Répétitions"}</span><span class="v" data-val="r">${it.cur.r}</span><div class="btns"><button data-inc="r" data-d="-1" aria-label="Moins">−</button><button data-inc="r" data-d="1" aria-label="Plus">+</button></div></div>
      </div>
      <div class="coach"><span class="av">${I("coach")}</span><span>${esc(it.msg)}</span></div>
      ${si ? `<div class="donesets">${it.sets.map((s, k) => `<div><span>Série ${k + 1}</span><b>${wt ? `${fmt(s.w)} kg × ` : ""}${s.r}${ex.unit === "s" ? " s" : ""} ✓</b></div>`).join("")}</div>` : ""}
    </div>
  </div>
  <div class="cta"><div class="in"><button class="btn good" data-act="set-done">${I("check")} Série terminée</button><button class="link" data-act="skip-ex">Machine prise ? Passer et revenir plus tard</button></div></div>`;
}
function setDone() {
  unlockAudio();
  const c = S.current, it = c.items[c.idx], ex = EX[it.id];
  it.sets.push({ w: hasWeight(ex) ? it.cur.w : 0, r: it.cur.r, done: true });
  save();
  if (it.sets.length < it.n) { startRest(ex.rest, "set"); return; }
  it.skipped = false;
  const nxt = nextTodo();
  if (nxt !== -1) { c.idx = nxt; save(); startRest(ex.rest, "next"); return; }
  if (leftovers().length) { c.review = true; save(); render(true); return; }
  finishWorkout();
}
// Exercises not finished yet; skipped ones wait until the end (or until the user picks them).
const isDone = (it) => it.sets.length >= it.n;
const leftovers = () => S.current.items.map((it, i) => i).filter((i) => !isDone(S.current.items[i]));
function nextTodo() {
  const c = S.current, n = c.items.length;
  for (let k = 1; k <= n; k++) { const i = (c.idx + k) % n, it = c.items[i]; if (!isDone(it) && !it.skipped && i !== c.idx) return i; }
  return -1;
}
function skipExercise() {
  const c = S.current;
  c.items[c.idx].skipped = true;
  const nxt = nextTodo();
  if (nxt !== -1) c.idx = nxt; else c.review = true;
  save(); render(true);
}
function jumpTo(i) {
  const c = S.current;
  if (!c || !c.items[i] || isDone(c.items[i])) return;
  stopRest(); sheet = null; c.idx = i; c.review = false; c.warm = false; c.items[i].skipped = false;
  save(); render(true);
}
function finishWorkout() {
  const c = S.current; stopRest();
  const sets = {}; let n = 0, vol = 0;
  c.items.forEach((it) => { if (it.sets.length) { const ex = EX[it.id]; sets[it.id] = it.sets.map((s) => ({ w: s.w, r: s.r })); n += it.sets.length; it.sets.forEach((s) => { if (hasWeight(ex)) vol += s.w * s.r * (ex.unit === "db" ? 2 : 1); }); } });
  const min = Math.max(1, Math.round((Date.now() - c.startedAt) / 60000));
  if (n) { S.logs.push({ date: new Date().toISOString(), key: c.key, sets, min }); S.rot++; }
  S.current = null; save();
  try { wakeLock?.release(); } catch (e) {}
  if (!n) { history = []; route = { name: "home" }; render(true); return; }
  summary = { n, vol: Math.round(vol), min, muscles: [...new Set(Object.keys(sets).flatMap((id) => EX[id].p))], name: SESSIONS[c.key].name };
  history = []; route = { name: "done" }; render(true);
}
function vDone() {
  const s = summary || { n: 0, vol: 0, min: 0, muscles: [], name: "" };
  return `<div class="screen full fade" style="text-align:center"><div class="trophy pop">${I("check")}</div>
    <h1>Séance terminée !</h1><p class="ink2">${S.logs.length === 1 ? "Ta toute première séance. Le plus dur est fait." : `Ça fait ${S.logs.length} séances. Continue comme ça.`}</p>
    <div class="stats"><div class="stat"><b>${s.min}</b><span>minutes</span></div><div class="stat"><b>${s.n}</b><span>séries</span></div><div class="stat"><b>${s.vol >= 1000 ? fmt(Math.round(s.vol / 100) / 10) + " t" : s.vol}</b><span>${s.vol >= 1000 ? "soulevées" : "kg soulevés"}</span></div></div>
    <div class="card"><div class="label">Muscles travaillés aujourd'hui</div>${bodyMap(s.muscles)}</div>
    <div class="card" style="text-align:left"><div class="label">Et maintenant</div>
      ${[["water", "Bois de l'eau", "Au moins un grand verre maintenant."], ["food", "Mange des protéines", "Un vrai repas dans les 2 heures."], ["moon", "Dors bien", "C'est la nuit que tes muscles se construisent."]].map(([i, a, b]) => `<div class="tip"><div class="ic">${I(i)}</div><div><b>${a}</b><div class="small muted">${b}</div></div></div>`).join("")}</div>
  </div><div class="cta"><div class="in"><button class="btn" data-act="home">Retour à l'accueil</button></div></div>`;
}

/* rest timer */
let restInt = null;
function startRest(sec, kind) {
  rest = { end: Date.now() + sec * 1000, total: sec, kind, beeped: false };
  clearInterval(restInt); restInt = setInterval(tickRest, 250);
  render(kind === "next");
}
function stopRest() { clearInterval(restInt); rest = null; }
function restView() {
  const c = S.current, warm = rest.kind === "warm";
  let next = "";
  if (!warm && c) {
    const it = c.items[c.idx], ex = EX[it.id];
    next = `<div class="next">${rigBox(it.id, false, 30)}<div class="grow" style="text-align:left"><div class="label">${rest.kind === "set" ? `Ensuite : série ${it.sets.length + 1}` : "Exercice suivant"}</div><b>${ex.name}</b>${enLine(ex)}<div class="small muted">${hasWeight(ex) ? `${fmt(it.cur.w)} kg · ` : ""}${it.lo}–${it.hi} ${ex.unit === "s" ? "s" : "répétitions"}</div></div></div>`;
  }
  return `<div class="overlay fade" role="dialog" aria-label="${warm ? "Échauffement" : "Repos"}"><div class="screen" style="text-align:center;gap:22px">
    <div><div class="label" id="restLabel">${warm ? "Échauffement" : "Repos"}</div><h2 id="restTitle">${warm ? "Marche ou pédale tranquillement" : "Respire, bois un peu d'eau"}</h2></div>
    <div class="ringwrap"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="54" stroke-width="9"/><circle class="fg" id="restRing" cx="60" cy="60" r="54" stroke-width="9" stroke-dasharray="339.3" stroke-dashoffset="0"/></svg>
      <div class="mid"><div><b id="restT">0:00</b><div class="small muted" id="restSub">restantes</div></div></div></div>
    <div class="row" style="justify-content:center"><button class="btn soft sm" data-act="rest-plus">+15 s</button><button class="btn sm" data-act="rest-skip" id="restGo">${warm ? "Terminer" : "Passer"} ${I("skip")}</button></div>
    ${next}
  </div></div>`;
}
function tickRest() {
  if (!rest) return;
  const left = Math.max(0, Math.ceil((rest.end - Date.now()) / 1000));
  const t = document.getElementById("restT"), ring = document.getElementById("restRing");
  if (!t) return;
  t.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  ring.style.strokeDashoffset = String(339.3 * (1 - left / rest.total));
  if (left === 0 && !rest.beeped) {
    rest.beeped = true; beep();
    document.getElementById("restSub").textContent = "C'est reparti !";
    document.getElementById("restTitle").textContent = rest.kind === "warm" ? "Échauffement terminé" : "À toi de jouer";
    const g = document.getElementById("restGo"); g.innerHTML = `Go ${I("skip")}`; g.classList.add("good");
  }
}

/* sheets */
function swapOptions() {
  const c = S.current, it = c.items[c.idx];
  const used = new Set(c.items.map((x) => x.id));
  return (ALT[it.id] || []).filter((id) => !used.has(id));
}
function swapSheet() {
  const c = S.current, it = c.items[c.idx], opts = swapOptions();
  return `<div class="sheetbg" data-act="sheet-close"><div class="sheet" role="dialog" aria-label="Remplacer l'exercice"><h2>Remplacer « ${EX[it.id].name} »</h2>
    <p class="ink2 small">Ces exercices travaillent les mêmes muscles. Le changement vaut pour cette séance.</p>
    <div class="exlist">${opts.map((id) => { const ex = EX[id]; return `<button class="exitem" data-swap="${id}"><div class="rigbox" style="width:72px;flex:none;border-radius:10px"><div data-rig="${id}" data-fps="30"></div></div><div class="grow" style="text-align:left"><b>${ex.name}</b>${enLine(ex)}<div class="small muted">${ex.where}</div></div></button>`; }).join("")}</div>
    <button class="link" data-act="sheet-close">Garder ${EX[it.id].name.toLowerCase()}</button></div></div>`;
}
function swapTo(id) {
  const c = S.current, it = c.items[c.idx], ex = EX[id];
  const [lo, hi] = ex.rx || (EX[it.id].rx ? [10, 12] : [it.lo, it.hi]);
  const sg = suggest(id, lo, hi);
  Object.assign(it, { id, lo, hi, msg: sg.msg, tag: sg.tag, cur: { w: sg.w, r: sg.r }, sets: [], skipped: false });
  sheet = null; save(); render(true);
}
function listSheet() {
  const c = S.current;
  return `<div class="sheetbg" data-act="sheet-close"><div class="sheet" role="dialog" aria-label="Exercices de la séance"><h2>Exercices de la séance</h2>
    <div class="exlist">${c.items.map((it, i) => {
      const ex = EX[it.id], done = isDone(it), cur = i === c.idx && !c.warm && !c.review;
      const st = done ? `<span class="pill ok">Fait</span>` : cur ? `<span class="pill cur">En cours</span>` : it.skipped ? `<span class="pill skip">Passé</span>` : `<span class="pill">À faire</span>`;
      return `<button class="exitem" ${done || cur ? "disabled" : `data-jump="${i}"`}><div class="rigbox" style="width:52px;flex:none;border-radius:10px"><div data-rig="${it.id}" data-fps="0"></div></div><div class="grow" style="text-align:left"><b>${ex.name}</b>${enLine(ex)}<div class="small muted">${it.sets.length}/${it.n} séries</div></div>${st}</button>`;
    }).join("")}</div>
    <p class="small muted">Touche un exercice pour y aller. Les séries déjà faites sont gardées.</p>
    <button class="link" data-act="sheet-close">Fermer</button></div></div>`;
}
function quitSheet() {
  const any = S.current && S.current.items.some((it) => it.sets.length);
  return `<div class="sheetbg" data-act="sheet-close"><div class="sheet" role="dialog" aria-label="Arrêter la séance"><h2>Arrêter la séance ?</h2>
    ${any ? `<button class="btn" data-act="quit-save">Enregistrer ce que j'ai fait</button>` : ""}
    <button class="btn soft" data-act="quit-drop">Abandonner sans enregistrer</button><button class="link" data-act="sheet-close">Continuer la séance</button></div></div>`;
}
function resetSheet() {
  return `<div class="sheetbg" data-act="sheet-close"><div class="sheet" role="dialog" aria-label="Tout effacer"><h2>Tout effacer ?</h2><p class="ink2">Ton profil et tout ton historique seront supprimés de ce téléphone.</p>
    <button class="btn" style="background:#D92D20;box-shadow:none" data-act="reset-yes">Tout effacer</button><button class="link" data-act="sheet-close">Annuler</button></div></div>`;
}

/* ================= food ================= */
function vFood() {
  const n = nutrition(), p = S.profile;
  const kc = { P: n.prot * 4, G: n.carbs * 4, L: n.fat * 9 }, tot = kc.P + kc.G + kc.L, C = 339.3;
  let off = 0;
  const seg = (v, col) => { const len = (v / tot) * C - 3; const s = `<circle cx="60" cy="60" r="54" stroke-width="11" fill="none" stroke="${col}" stroke-linecap="round" stroke-dasharray="${len} ${C}" stroke-dashoffset="${-off}"/>`; off += (v / tot) * C; return s; };
  const goal = { perte: "perdre du ventre", muscle: "prendre du muscle", forme: "être en forme" }[p.goal];
  const pm = Math.round(n.prot / 4 / 5) * 5;
  const sc = (x) => Math.round((x * n.kcal) / 2400 / 10) * 10;
  return `<div class="screen fade"><h1>Manger</h1><p class="ink2" style="margin-top:-8px">Tes repères pour ${goal}.</p>
    <div class="card"><div class="kcal"><div class="ringwrap"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="54" stroke-width="11"/>${seg(kc.P, "var(--accent)")}${seg(kc.G, "var(--yellow)")}${seg(kc.L, "var(--blue)")}</svg><div class="mid"><div><b>${n.kcal}</b><div class="small muted">kcal / jour</div></div></div></div>
      <p class="ink2 small">${p.goal === "perte" ? `Un peu moins que ce que tu dépenses (${n.maint} kcal) : tu perds du gras doucement, sans perdre ton muscle.` : p.goal === "muscle" ? `Un peu plus que ce que tu dépenses (${n.maint} kcal) : juste assez pour construire du muscle.` : `Autant que ce que tu dépenses : ton corps se transforme sans faim.`}</p></div></div>
    <div class="macros">
      <div class="macro"><i class="bar" style="background:var(--accent)"></i><b>${n.prot} g</b><span>Protéines</span></div>
      <div class="macro"><i class="bar" style="background:var(--yellow)"></i><b>${n.carbs} g</b><span>Glucides</span></div>
      <div class="macro"><i class="bar" style="background:var(--blue)"></i><b>${n.fat} g</b><span>Lipides</span></div></div>
    <div class="card"><div class="label">Ton assiette idéale</div><div class="plate">
      <svg viewBox="0 0 132 132" aria-hidden="true"><circle cx="66" cy="66" r="64" fill="var(--card2)"/><path d="M66 10 A56 56 0 0 1 66 122 Z" fill="var(--green)"/><path d="M66 66 L66 10 A56 56 0 0 0 10 66 Z" fill="var(--accent)"/><path d="M66 66 L10 66 A56 56 0 0 0 66 122 Z" fill="var(--yellow)"/><line x1="66" y1="10" x2="66" y2="122" stroke="var(--card)" stroke-width="3"/><line x1="10" y1="66" x2="66" y2="66" stroke="var(--card)" stroke-width="3"/></svg>
      <div class="legend"><span><i style="background:var(--green)"></i><b>½ légumes</b></span><span><i style="background:var(--accent)"></i><b>¼ protéines</b><br><small class="muted">viande, poisson, œufs</small></span><span><i style="background:var(--yellow)"></i><b>¼ féculents</b><br><small class="muted">riz, pâtes, patates, pain</small></span></div></div></div>
    <div class="card"><div class="label">≈ ${pm} g de protéines par repas, c'est…</div><div class="list">
      ${[["Poulet ou dinde", "150 g"], ["Steak haché 5 %", "150 g"], ["Thon en boîte", "1 boîte et demie"], ["Œufs", "5 œufs"], ["Skyr ou fromage blanc", "300 g"], ["Poisson", "180 g"], ["Lentilles + 2 œufs", "200 g + 2"]].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join("")}</div></div>
    <div class="card"><div class="label">Une journée type</div>
      ${[["Matin", `Skyr 250 g, ${sc(60)} g de flocons d'avoine, 1 fruit`], ["Midi", `Poulet 150 g, ${sc(200)} g de riz cuit, légumes, 1 c. d'huile d'olive`], ["Goûter", "2 œufs durs ou un shaker de whey, 1 banane"], ["Soir", `Poisson ou bœuf 150 g, ${sc(300)} g de pommes de terre, légumes`]].map(([t, b]) => `<div class="meal"><span class="t">${t}</span><span>${b}</span></div>`).join("")}</div>
    <div class="card"><div class="label">Les 5 règles d'or</div>
      ${[["arm", "Des protéines à chaque repas", "C'est ce qui construit le muscle."], ["walk", `${stepsGoal().toLocaleString("fr-FR")} pas par jour`, "La marche brûle des calories sans fatiguer tes muscles."], ["water", `${String(n.water).replace(".", ",")} L d'eau par jour`, "Un peu plus les jours de séance."], ["moon", "7 à 9 h de sommeil", "Sans sommeil, pas de progrès."], ["star", "80 % sérieux, 20 % plaisir", "Rien n'est interdit. La régularité compte plus que la perfection."]].map(([i, a, b]) => `<div class="tip"><div class="ic">${I(i)}</div><div><b>${a}</b><div class="small muted">${b}</div></div></div>`).join("")}</div>
    <p class="small muted">Pèse-toi le matin, 3 fois par semaine, et regarde la moyenne. Si rien ne bouge en 2 semaines, ajuste d'environ 150 kcal. En cas de problème de santé, demande l'avis d'un médecin.</p>
  </div>`;
}

/* ================= progress ================= */
function vProgress() {
  const L = S.logs;
  if (!L.length) return `<div class="screen fade"><h1>Progrès</h1><div class="card" style="text-align:center;align-items:center">${rigBox("db-curl", false)}<h2>Tes progrès s'afficheront ici</h2><p class="ink2">Après ta première séance, tu verras tes records et ta régularité.</p><button class="btn" data-tab="home">Voir ma séance</button></div></div>`;
  const wk0 = startOfWeek();
  const weeks = Array.from({ length: 8 }, (_, i) => { const a = new Date(wk0.getTime() - (7 - i) * 7 * 864e5), b = new Date(a.getTime() + 7 * 864e5); return { a, n: L.filter((l) => { const d = new Date(l.date); return d >= a && d < b; }).length }; });
  const mx = Math.max(S.profile.days, ...weeks.map((w) => w.n));
  const rec = {};
  L.forEach((l) => Object.entries(l.sets).forEach(([id, ss]) => ss.forEach((s) => {
    const r = rec[id] || (rec[id] = { first: s, best: s });
    if ((+s.w > +r.best.w) || (+s.w === +r.best.w && s.r > r.best.r)) r.best = s;
  })));
  const show = (ex, v) => (ex.unit === "s" ? `${v.r} s` : ex.unit === "bw" ? `${v.r} reps` : `${fmt(v.w)} kg × ${v.r}`);
  return `<div class="screen fade"><h1>Progrès</h1>
    <div class="stats"><div class="stat"><b>${L.length}</b><span>séances</span></div><div class="stat"><b>${weeks[7].n}</b><span>cette semaine</span></div><div class="stat"><b>${L.reduce((a, l) => a + (l.min || 0), 0)}</b><span>minutes</span></div></div>
    <div class="card"><div class="label">Séances par semaine</div><div class="bars">${weeks.map((w, i) => `<div><i class="${w.n ? "" : "zero"}" style="height:${Math.max(4, (w.n / mx) * 92)}px" title="${w.n}"></i><span>${i === 7 ? "Cette" : w.a.getDate() + "/" + (w.a.getMonth() + 1)}</span></div>`).join("")}</div></div>
    <div class="card"><div class="label">Tes records</div><div>${Object.entries(rec).map(([id, r]) => { const ex = EX[id]; if (!ex) return ""; const up = hasWeight(ex) ? +r.best.w > +r.first.w : r.best.r > r.first.r; return `<div class="rec"><div class="rigbox"><div data-rig="${id}" data-fps="0"></div></div><div class="grow"><b style="font-size:16px">${ex.name}</b><div class="small muted">Début : ${show(ex, r.first)}</div></div><div style="text-align:right"><b>${show(ex, r.best)}</b>${up ? `<div class="up">↑ progrès</div>` : ""}</div></div>`; }).join("")}</div></div>
    <div class="card"><div class="label">Historique</div><div class="list">${L.slice().reverse().slice(0, 15).map((l) => `<div><b>${SESSIONS[l.key]?.name || ""}</b><span>${new Date(l.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}${l.min ? ` · ${l.min} min` : ""}</span></div>`).join("")}</div></div>
  </div>`;
}

/* ================= guide & profile ================= */
function vGuide() {
  return `<div class="screen fade"><div class="topbar"><button class="iconbtn" data-act="back" aria-label="Retour">${I("back")}</button></div>
    <h1>Première fois à la salle</h1><p class="ink2" style="margin-top:-8px">Fais glisser les cartes.</p>
    <div class="slides">${GUIDE_SLIDES.map((s, i) => `<div class="slide"><span class="n">${i + 1}</span><h2>${s.t}</h2><ul>${s.b.map((x) => `<li>${x}</li>`).join("")}</ul></div>`).join("")}</div>
    <div class="dots">${GUIDE_SLIDES.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>
    <details class="faq"><summary>Régler une machine</summary><div class="b"><p>La hauteur du siège se règle avec une manette ou une goupille. Ton genou ou ton épaule doit être en face de l'axe qui tourne (souvent un point de couleur).</p><p>Pour le poids, enfonce la goupille sous la plaque voulue : tout ce qui est au-dessus est soulevé. Chaque machine a aussi un dessin explicatif collé dessus.</p></div></details>
    <details class="faq"><summary>Douleur ou courbature ?</summary><div class="b"><div class="ok"><b>Normal :</b> ça brûle dans le muscle pendant l'effort, et tu as des courbatures le lendemain.</div><div class="stop"><b>Arrête :</b> douleur vive dans une articulation (genou, épaule, dos), vertige. Si ça dure, va voir un médecin.</div></div></details>
    <details class="faq"><summary>Les règles de politesse</summary><div class="b"><p>Range tes poids après usage. Essuie la machine avec ta serviette. Si quelqu'un attend, propose d'alterner : c'est normal et bien vu.</p></div></details>
    <details class="faq"><summary>Quand vais-je voir des résultats ?</summary><div class="b"><p><b>2 à 3 semaines :</b> tu te sens plus à l'aise et plus fort.<br><b>1 à 2 mois :</b> plus d'énergie, meilleur sommeil.<br><b>2 à 3 mois :</b> ça se voit dans le miroir, si tu es régulier.</p></div></details>
    <details class="faq"><summary>Les mots de la salle</summary><div class="b"><dl class="gl">${GLOSSARY.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></div></details>
  </div>`;
}
function vProfile() {
  const p = S.profile;
  const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-pf="${key}" data-v="${v}" aria-pressed="${p[key] == v}">${l}</button>`).join("")}</div>`;
  return `<div class="screen fade"><div class="topbar"><button class="iconbtn" data-act="back" aria-label="Retour">${I("back")}</button></div>
    <h1>Mon profil</h1>
    <div class="stack"><div class="label">Objectif</div>${seg("goal", [["perte", "Perdre"], ["muscle", "Muscle"], ["forme", "Forme"]])}</div>
    <div class="stack"><div class="label">Séances par semaine</div>${seg("days", [[2, "2"], [3, "3"], [4, "4"]])}</div>
    <div class="stack"><div class="label">Je suis</div>${seg("sex", [["m", "Un homme"], ["f", "Une femme"]])}</div>
    <div class="stack"><div class="label">Ma journée</div>${seg("activity", [["assis", "Plutôt assis"], ["actif", "Plutôt actif"]])}</div>
    <div class="stack">${numField("Âge", "age", "ans")}${numField("Taille", "height", "cm")}${numField("Poids", "weight", "kg")}</div>
    <div class="stack"><div class="label">Crans de tes machines</div>${seg("machineStep", [[2.5, "2,5 kg"], [5, "5 kg"], [7, "7 kg"]])}
      <p class="small muted">Regarde la pile de plaques d'une machine : de combien augmente chaque plaque ? Le plus courant est 5 kg.</p></div>
    <div class="stack"><div class="label">Ma santé</div>${HEALTH.map(([k, l]) => healthChoice(k, l)).join("")}</div>
    ${needsDoctor() ? doctorBox(!S.profile.healthOk) : ""}
    <p class="small muted">Tes données restent sur ce téléphone. Mets ton poids à jour de temps en temps : les calories suivent.</p>
    <button class="btn soft" data-act="reset">Tout effacer</button>
  </div>`;
}

const VIEWS = { welcome: vWelcome, ob: vOb, home: vHome, exercises: vExercises, exercise: vExercise, food: vFood, progress: vProgress, guide: vGuide, profile: vProfile, wo: vWorkout, done: vDone };

/* ================= events ================= */
function setPF(key, v) {
  const p = S.profile;
  if (key === "machineStep") v = +v;
  if (key === "days") { v = +v; const was = p.days; if ((was === 4) !== (v === 4)) S.rot = 0; }
  p[key] = v; save();
}
app.addEventListener("click", (e) => {
  const t = e.target.closest("button,[data-act]");
  if (!t) return;
  const d = t.dataset;
  if (d.inc) { if (e.detail === 0) bump(d.inc, +d.d); return; } // pointer handled below; keyboard here
  if (d.tab) return tab(d.tab);
  if (d.go) return go(d.go, d.p);
  if (d.zone) { exZone = d.zone; return render(); }
  if (d.pf) { setPF(d.pf, d.v); return render(); }
  if (d.jump != null) return jumpTo(+d.jump);
  if (d.swap) return swapTo(d.swap);
  if (d.health) {
    const p = S.profile;
    if (d.health === "none") p.health = [];
    else { const h = new Set(p.health || []); h.has(d.health) ? h.delete(d.health) : h.add(d.health); p.health = [...h]; }
    p.healthOk = false; save(); return render();
  }
  switch (d.act) {
    case "back": return back();
    case "ob-start": obStep = 0; route = { name: "ob" }; return render(true);
    case "health-ok": S.profile.healthOk = true; save(); return render();
    case "ob-next": if (OB[obStep] === "health" && S.profile.health === null) return; obStep = Math.min(OB.length - 1, obStep + 1); return render(true);
    case "ob-back": if (obStep === 0) { route = { name: "welcome" }; } else obStep--; return render(true);
    case "ob-done": S.onboarded = true; save(); history = []; route = { name: "home" }; return render(true);
    case "start": unlockAudio(); return startWorkout();
    case "resume": unlockAudio(); keepAwake(); route = { name: "wo" }; return render(true);
    case "warm-go": unlockAudio(); S.current.warm = false; save(); rest = null; startRest(300, "warm"); return;
    case "warm-skip": S.current.warm = false; save(); return render(true);
    case "set-done": return setDone();
    case "skip-ex": return skipExercise();
    case "rest-plus": if (rest) { rest.end += 15000; rest.total += 15; rest.beeped = false; tickRest(); } return;
    case "rest-skip": stopRest(); return render(true);
    case "quit": sheet = quitSheet; return render();
    case "ex-list": sheet = listSheet; return render();
    case "swap": sheet = swapSheet; return render();
    case "finish": return finishWorkout();
    case "sheet-close": if (e.target === t) { sheet = null; render(); } return;
    case "quit-save": sheet = null; return finishWorkout();
    case "quit-drop": sheet = null; stopRest(); S.current = null; save(); history = []; route = { name: "home" }; return render(true);
    case "home": history = []; route = { name: "home" }; return render(true);
    case "reset": sheet = resetSheet; return render();
    case "reset-yes": sheet = null; stopRest(); replaceState(freshState()); obStep = 0; history = []; route = { name: "welcome" }; return render(true);
  }
});

// steppers with press-and-hold
function bump(key, dir) {
  if (key === "w" || key === "r") {
    const it = S.current.items[S.current.idx], ex = EX[it.id];
    if (key === "w") { const st = weightStep(ex, dir > 0 ? it.cur.w : Math.max(0, it.cur.w - 0.01)); it.cur.w = Math.max(0, Math.round((it.cur.w + dir * st) * 10) / 10); }
    else it.cur.r = Math.max(0, it.cur.r + dir * (ex.unit === "s" ? 5 : 1));
    const el = app.querySelector(`[data-val="${key}"]`);
    if (el) el.innerHTML = key === "w" ? `${fmt(it.cur.w)}<small>kg</small>` : String(it.cur.r);
    save(); return;
  }
  const [lo, hi] = LIMITS[key];
  S.profile[key] = Math.min(hi, Math.max(lo, S.profile[key] + dir));
  const el = app.querySelector(`[data-val="${key}"]`);
  if (el) el.innerHTML = `${S.profile[key]}<small>${{ age: "ans", height: "cm", weight: "kg" }[key]}</small>`;
  save();
}
let holdT = null, holdI = null;
const stopHold = () => { clearTimeout(holdT); clearInterval(holdI); };
app.addEventListener("pointerdown", (e) => {
  const t = e.target.closest("[data-inc]"); if (!t) return;
  e.preventDefault(); bump(t.dataset.inc, +t.dataset.d);
  stopHold(); holdT = setTimeout(() => { holdI = setInterval(() => bump(t.dataset.inc, +t.dataset.d), 90); }, 450);
});
["pointerup", "pointercancel", "pointerleave"].forEach((ev) => app.addEventListener(ev, stopHold));
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && sheet) { sheet = null; render(); } });

/* ================= demo (screenshots only: ?demo=screen) ================= */
const demo = new URLSearchParams(location.search).get("demo");
if (demo) {
  const st = freshState(); st.onboarded = true;
  if (demo !== "empty") {
    const base = Date.now() - 20 * 864e5;
    st.logs = [0, 2, 5, 7, 9, 12, 14, 16].map((dd, i) => ({ date: new Date(base + dd * 864e5).toISOString(), key: i % 2 ? "B" : "A", min: 48, sets: i % 2 ? { "goblet-squat": [{ w: 12 + i, r: 10 }, { w: 12 + i, r: 9 }], "seated-row": [{ w: 30 + i * 2.5, r: 12 }] } : { "leg-press": [{ w: 45 + i * 5, r: 12 }, { w: 45 + i * 5, r: 11 }], "chest-press": [{ w: 20 + i * 2.5, r: 10 }] } }));
    st.rot = 8;
  }
  if (new URLSearchParams(location.search).has("h")) st.profile.health = ["genou", "coeur"];
  replaceState(st);
  const [name, param] = demo.split(":");
  if (name === "wo" || name === "rest") { startWorkout(); S.current.warm = false; if (name === "rest") startRest(90, "set"); }
  else if (name === "ob") { st.onboarded = false; obStep = +(param || 0); route = { name: "ob" }; render(); }
  else if (name !== "empty") { route = { name, param }; render(); }
  else render();
} else render();

if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
