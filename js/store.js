// State (saved on the phone) and coaching logic.
import { EX, SESSIONS, ROT } from "./data.js";

const KEY = "coachsalle.v2";
export function freshState() {
  return { v: 2, onboarded: false, profile: { sex: "m", age: 25, weight: 75, height: 175, goal: "muscle", days: 3, activity: "assis", health: null, healthOk: false, machineStep: 5 }, logs: [], rot: 0, current: null };
}
export let S = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.profile) { s.profile = { ...freshState().profile, ...s.profile }; return s; }
  } catch (e) {}
  return freshState();
}
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
export function replaceState(n) { S = n; save(); }

/* ---------- helpers ---------- */
export const fmt = (w) => (Math.round(w * 10) / 10).toString().replace(".", ",");
const roundTo = (x, st) => Math.round(x / st) * st;
export const hasWeight = (ex) => ex.unit === "kg" || ex.unit === "db";
// One "notch": dumbbells go 1 kg then 2 kg; plate-loaded machines +5 kg (2,5 per side);
// weight-stack machines use the notch the user set in the profile (most stacks: 5 kg).
export const weightStep = (ex, w) => (ex.unit === "db" ? (w < 10 ? 1 : 2) : ex.plates ? 5 : S.profile.machineStep || 5);

export function startWeight(ex) {
  const p = S.profile;
  const raw = (ex.f[p.sex] ?? ex.f.m) * p.weight;
  if (ex.unit === "db") return Math.max(2, roundTo(raw, raw < 10 ? 1 : 2));
  const st = weightStep(ex, raw);
  return Math.max(st, roundTo(raw, st));
}
export function lastSets(id) {
  for (let i = S.logs.length - 1; i >= 0; i--) { const s = S.logs[i].sets[id]; if (s && s.length) return s; }
  return null;
}
// Coach advice for the next time an exercise is done.
export function suggest(id, lo, hi) {
  const ex = EX[id], last = lastSets(id);
  const u = ex.unit === "s" ? "secondes" : "répétitions";
  if (!hasWeight(ex)) {
    if (!last) return { w: 0, r: lo, tag: "new", msg: `Vise ${lo} à ${hi} ${u}. Arrête-toi dès que tu perds la bonne position.` };
    if (last.every((s) => s.r >= hi)) return { w: 0, r: hi, tag: "up", msg: `Tu as réussi ${hi} partout la dernière fois. Essaie d'en faire encore un peu plus.` };
    return { w: 0, r: Math.max(...last.map((s) => s.r)), tag: "", msg: `La dernière fois : ${last.map((s) => s.r).join(" / ")}. Essaie de faire 1 de plus.` };
  }
  if (!last) {
    const w = startWeight(ex);
    return { w, r: lo, tag: "new", msg: `Première fois ! Commence vers ${fmt(w)} kg. Trop facile ? Monte d'un cran. Trop dur ? Baisse.` };
  }
  const w = Math.max(...last.map((s) => +s.w || 0));
  if (last.every((s) => +s.w === w && s.r >= hi)) {
    const st = weightStep(ex, w), nw = w + st;
    if (st / w > 0.15) return { w: nw, r: Math.max(6, lo - 2), tag: "up", msg: `Bravo, ${hi} répétitions partout ! On monte d'un cran à ${fmt(nw)} kg. C'est un gros saut : si tu fais seulement ${Math.max(5, lo - 3)} à ${Math.max(6, lo - 2)} répétitions, c'est normal. Garde ce poids jusqu'à revenir à ${hi}.` };
    return { w: nw, r: lo, tag: "up", msg: `Bravo, ${hi} répétitions partout la dernière fois. On monte d'un cran à ${fmt(nw)} kg !` };
  }
  if (last.every((s) => s.r < lo - 2)) {
    const st = weightStep(ex, w);
    const nw = Math.max(st, Math.min(w - st, roundTo(w * 0.9, st)));
    return { w: nw, r: lo, tag: "down", msg: `C'était un peu lourd la dernière fois. On baisse à ${fmt(nw)} kg pour bien faire le mouvement.` };
  }
  return { w, r: Math.min(hi, Math.max(...last.map((s) => s.r)) + 1), tag: "", msg: `Même poids que la dernière fois. Essaie de faire 1 répétition de plus.` };
}

export const isBreakIn = () => S.logs.length < 4;
export const setsFor = (n) => (isBreakIn() ? Math.min(2, n) : n);
export const nextKey = () => { const r = ROT[S.profile.days] || ROT[3]; return r[S.rot % r.length]; };
export const sessionMinutes = (key) => {
  const ss = SESSIONS[key];
  const sec = ss.items.reduce((a, [id, n]) => a + setsFor(n) * (45 + EX[id].rest), 0);
  return Math.round((sec + 10 * 60) / 300) * 5;
};

/* ---------- health & daily steps ---------- */
export const HEALTH = [
  ["coeur", "Problème de cœur ou de tension", "doctor"],
  ["malaise", "Douleur à la poitrine, vertige ou malaise pendant un effort", "doctor"],
  ["medic", "Enceinte, diabète ou traitement médical", "doctor"],
  ["dos", "Douleur ou blessure au dos", "zone"],
  ["genou", "Douleur ou blessure au genou", "zone"],
  ["epaule", "Douleur ou blessure à l'épaule", "zone"],
];
export const ZONE_EX = {
  dos: ["rdl", "goblet-squat", "leg-press", "hip-thrust", "seated-row"],
  genou: ["leg-press", "goblet-squat", "leg-extension", "leg-curl"],
  epaule: ["chest-press", "shoulder-press", "incline-db-press", "lat-pulldown", "lateral-raise"],
};
const ZONE_NAME = { dos: "au dos", genou: "au genou", epaule: "à l'épaule" };
export const needsDoctor = () => (S.profile.health || []).some((h) => ["coeur", "malaise", "medic"].includes(h));
export function caution(id) {
  const z = (S.profile.health || []).filter((h) => ZONE_EX[h] && ZONE_EX[h].includes(id));
  if (!z.length) return "";
  return `Tu as signalé une douleur ${z.map((x) => ZONE_NAME[x]).join(" et ")}. Prends plus léger, fais le mouvement moins loin, et arrête si ça fait mal dans l'articulation.`;
}
export function stepsGoal() {
  const g = S.profile.goal;
  return g === "perte" ? 10000 : g === "forme" ? 8000 : 7000;
}

/* ---------- nutrition ---------- */
export function nutrition() {
  const p = S.profile;
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === "m" ? 5 : -161);
  const tdee = bmr * ((p.activity === "actif" ? 1.5 : 1.3) + p.days * 0.035);
  const adj = { perte: -0.17, muscle: 0.08, forme: 0 }[p.goal];
  const kcal = Math.round((tdee * (1 + adj)) / 50) * 50;
  const h = p.height / 100, bmi = p.weight / (h * h), ref = bmi > 30 ? 25 * h * h : p.weight;
  const prot = Math.round((ref * (p.goal === "perte" ? 2 : 1.8)) / 5) * 5;
  const fat = Math.round((ref * 0.9) / 5) * 5;
  const carbs = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4 / 5) * 5);
  return { kcal, maint: Math.round(tdee / 50) * 50, prot, fat, carbs, bmi, water: Math.round(p.weight * 0.035 * 10) / 10 };
}

/* ---------- dates ---------- */
export const dayIndex = (d) => (d.getDay() + 6) % 7; // Monday = 0
export function startOfWeek(d = new Date()) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - dayIndex(x)); return x; }
