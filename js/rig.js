// Animated exercise illustrations: a 2D figure driven by inverse kinematics,
// with the machine drawn around its joints. Side view unless `front: true`.

const LEN = { torso: 50, ua: 28, fa: 26, th: 40, sh: 38, foot: 13 };
const FLOOR = 188;
const FAR = [4, -3]; // offset of the far-side limbs, to suggest depth

/* ---------- vector helpers ---------- */
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mul = (a, s) => [a[0] * s, a[1] * s];
const len = (a) => Math.hypot(a[0], a[1]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const rad = (d) => (d * Math.PI) / 180;
const dirOf = (deg) => [Math.cos(rad(deg)), Math.sin(rad(deg))];
const lerp = (a, b, t) => a + (b - a) * t;
const arc = (c, r, deg) => add(c, mul(dirOf(deg), r));

// Two-bone IK. Picks the bend whose joint lies most toward `hint`.
function ik(a, t, l1, l2, hint) {
  const v = sub(t, a);
  let d = len(v);
  const ang = Math.atan2(v[1], v[0]);
  d = Math.min(Math.max(d, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const al = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const mid = add(a, mul(norm(v), d / 2));
  const cands = [ang + al, ang - al].map((g) => add(a, [l1 * Math.cos(g), l1 * Math.sin(g)]));
  const score = (j) => { const o = sub(j, mid); return o[0] * hint[0] + o[1] * hint[1]; };
  const j = score(cands[0]) >= score(cands[1]) ? cands[0] : cands[1];
  const end = add(j, mul(norm(sub(t, j)), l2));
  return [j, end];
}

/* ---------- svg helpers ---------- */
const f1 = (n) => Math.round(n * 10) / 10;
const ln = (p, q, w, c, o) => `<line x1="${f1(p[0])}" y1="${f1(p[1])}" x2="${f1(q[0])}" y2="${f1(q[1])}" stroke-width="${w}" class="${c}"${o != null ? ` opacity="${o}"` : ""}/>`;
const ci = (p, r, c, o) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" class="${c}"${o != null ? ` opacity="${o}"` : ""}/>`;
const rc = (x, y, w, h, c, r = 3) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${r}" class="${c}"/>`;
const ring = (p, r, w) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" stroke-width="${w}" class="ring"/>`;

// Weight stack that rises with effort u (0..1).
function stack(x, top, w, u) {
  const lift = u * 16;
  let s = rc(x - 3, top - 6, w + 6, FLOOR - top + 6, "frame", 4);
  for (let i = 0; i < 7; i++) {
    const y = FLOOR - 12 - i * 9 - (i >= 4 ? lift : 0);
    s += rc(x, y, w, 7, i >= 4 ? "plateS" : "plateS dim", 2);
  }
  return s;
}
const seat = (hip, w = 30) => ln([hip[0] - w / 2, hip[1] + 12], [hip[0] + w / 2, hip[1] + 12], 8, "pad") + ln([hip[0], hip[1] + 16], [hip[0], FLOOR], 5, "mach");
const back = (J, a = 0.05, b = 1.0, off = 12) => {
  const n = J.n;
  return ln(add(add(J.hip, mul(J.d, a * 50)), mul(n, -off)), add(add(J.hip, mul(J.d, b * 50)), mul(n, -off)), 9, "pad");
};
const dumbbell = (p, vertical) =>
  vertical
    ? ln(add(p, [0, -8]), add(p, [0, 8]), 3, "mach") + ci(add(p, [0, -9]), 5, "plate") + ci(add(p, [0, 9]), 5, "plate")
    : ci(p, 6.5, "plate") + ci(p, 2, "mach");

/* ---------- pose solving ---------- */
function solve(pose, spec) {
  const t = pose.t || 0;
  const d = [Math.sin(rad(t)), -Math.cos(rad(t))]; // hip -> shoulder
  const n = [Math.cos(rad(t)), Math.sin(rad(t))]; // chest-facing normal
  const hip = pose.hip;
  const sh = add(hip, mul(d, LEN.torso));
  const head = add(sh, mul(d, 17));
  const handOf = (h) => h;
  let hand = pose.hand;
  if (pose.handRel) hand = add(add(sh, mul(n, pose.handRel[0])), mul(d, -pose.handRel[1]));
  if (pose.handW) hand = add(sh, pose.handW);
  if (pose.handH) hand = add(hip, pose.handH);
  const foot = pose.foot;
  const J = { t, d, n, hip, sh, head };
  [J.el, J.ha] = ik(sh, handOf(hand), LEN.ua, LEN.fa, spec.eh || [0, 1]);
  [J.kn, J.an] = ik(hip, foot, LEN.th, LEN.sh, spec.kh || [1, -0.3]);
  const fa = pose.fa != null ? pose.fa : spec.fa != null ? spec.fa : 4;
  J.toe = pose.toe ? pose.toe : add(J.an, mul(dirOf(fa), LEN.foot));
  // far side
  const sh2 = add(sh, FAR), hip2 = add(hip, FAR);
  const hand2 = pose.farHand ? pose.farHand : add(hand, FAR);
  const foot2 = pose.farFoot ? pose.farFoot : add(foot, FAR);
  [J.el2, J.ha2] = ik(sh2, hand2, LEN.ua, LEN.fa, spec.eh2 || spec.eh || [0, 1]);
  [J.kn2, J.an2] = ik(hip2, foot2, LEN.th, LEN.sh, spec.kh2 || spec.kh || [1, -0.3]);
  J.toe2 = pose.farFoot ? add(J.an2, mul(dirOf(fa), LEN.foot)) : add(J.toe, FAR);
  J.sh2 = sh2; J.hip2 = hip2;
  return J;
}

function interp(keys, u) {
  if (keys.length === 1) return keys[0];
  const x = u * (keys.length - 1);
  const i = Math.min(keys.length - 2, Math.floor(x));
  const t = x - i, A = keys[i], B = keys[i + 1], out = {};
  for (const k in A) {
    const a = A[k], b = B[k];
    out[k] = Array.isArray(a) ? [lerp(a[0], b[0], t), lerp(a[1], b[1], t)] : typeof a === "number" ? lerp(a, b, t) : a;
  }
  return out;
}

/* ---------- drawing the figure ---------- */
function torsoHL(J, from, to, side, o) {
  const off = mul(J.n, side * 5.5);
  return ln(add(add(J.hip, mul(J.d, from * 50)), off), add(add(J.hip, mul(J.d, to * 50)), off), 9, "hl", o);
}
function drawFigure(J, spec, eq, effort) {
  const hl = spec.hl || [];
  const o = 0.55 + 0.45 * effort;
  let s = "";
  // far limbs
  s += ln(J.sh2, J.el2, 9, "far") + ln(J.el2, J.ha2, 7.5, "far");
  s += ln(J.hip2, J.kn2, 13, "far") + ln(J.kn2, J.an2, 10, "far") + ln(J.an2, J.toe2, 6, "far");
  s += eq.mid || "";
  // torso, pelvis, head
  s += ln(J.hip, J.sh, 19, "body") + ci(J.hip, 9.5, "body") + ln(J.sh, add(J.sh, mul(J.d, 8)), 7, "body") + ci(J.head, 10, "body");
  if (hl.includes("pecs")) s += torsoHL(J, 0.62, 0.86, 1, o);
  if (hl.includes("abs")) s += torsoHL(J, 0.12, 0.55, 1, o);
  if (hl.includes("lats")) s += torsoHL(J, 0.4, 0.82, -1, o);
  if (hl.includes("traps")) s += torsoHL(J, 0.78, 0.96, -1, o);
  if (hl.includes("glutes")) s += ci(add(J.hip, mul(J.n, -3)), 8, "hl", o);
  // near leg
  s += ln(J.hip, J.kn, 18, "halo") + ln(J.kn, J.an, 15, "halo");
  s += ln(J.hip, J.kn, 14, "body") + ln(J.kn, J.an, 11, "body") + ln(J.an, J.toe, 6.5, "body");
  if (hl.includes("quads") || hl.includes("hams")) s += ln(lerp2(J.hip, J.kn, 0.2), lerp2(J.hip, J.kn, 0.85), 8, "hl", o);
  if (hl.includes("calves")) s += ln(lerp2(J.kn, J.an, 0.15), lerp2(J.kn, J.an, 0.7), 7, "hl", o);
  s += eq.legFront || "";
  // near arm
  s += ln(J.sh, J.el, 14, "halo") + ln(J.el, J.ha, 12, "halo");
  s += ln(J.sh, J.el, 10, "body") + ln(J.el, J.ha, 8, "body") + ci(J.ha, 4.5, "body");
  if (hl.includes("biceps") || hl.includes("triceps")) s += ln(lerp2(J.sh, J.el, 0.25), lerp2(J.sh, J.el, 0.85), 6, "hl", o);
  if (hl.includes("delts")) s += ci(J.sh, 7, "hl", o);
  return s;
}
const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/* front view (lateral raise) */
function drawFront(P, spec, effort) {
  const o = 0.55 + 0.45 * effort;
  const cx = 120, shL = [103, 66], shR = [137, 66], hipL = [111, 116], hipR = [129, 116];
  const [elL, haL] = ik(shL, P.hand, LEN.ua, LEN.fa, [-0.2, 1]);
  const handR = [2 * cx - P.hand[0], P.hand[1]];
  const [elR, haR] = ik(shR, handR, LEN.ua, LEN.fa, [0.2, 1]);
  let s = "";
  s += ln(hipL, [109, 152], 14, "body") + ln([109, 152], [108, 184], 11, "body") + ln([108, 184], [100, 187], 6.5, "body");
  s += ln(hipR, [131, 152], 14, "body") + ln([131, 152], [132, 184], 11, "body") + ln([132, 184], [140, 187], 6.5, "body");
  s += `<path d="M98 62 L142 62 L134 118 L106 118 Z" class="bodyF" stroke-linejoin="round" stroke-width="10"/>`;
  s += ln([cx, 60], [cx, 52], 7, "body") + ci([cx, 43], 10, "body");
  s += ln(shL, elL, 10, "body") + ln(elL, haL, 8, "body") + ln(shR, elR, 10, "body") + ln(elR, haR, 8, "body");
  s += ci(shL, 7.5, "hl", o) + ci(shR, 7.5, "hl", o);
  s += dumbbell(haL, true) + dumbbell(haR, true);
  return s;
}

/* ---------- exercise animations ---------- */
const arcKeys = (center, r, a0, a1, n, extra = {}) =>
  Array.from({ length: n }, (_, i) => ({ ...extra, foot: arc(center, r, lerp(a0, a1, i / (n - 1))) }));
const arcHands = (center, r, a0, a1, n, extra = {}) =>
  Array.from({ length: n }, (_, i) => ({ ...extra, hand: arc(center, r, lerp(a0, a1, i / (n - 1))) }));

const pushDir = norm([0.94, -0.34]);
export const ANIM = {
  "leg-press": {
    cap: ["Pousse avec les talons", "Reviens lentement"], hl: ["quads", "glutes"], kh: [0, -1], eh: [0, 1], fa: -110,
    keys: [
      { hip: [92, 140], t: -60, hand: [96, 134], foot: add([92, 140], mul(pushDir, 44)) },
      { hip: [92, 140], t: -60, hand: [96, 134], foot: add([92, 140], mul(pushDir, 75)) },
    ],
    eq(J, u) {
      const perp = [0.34, 0.94];
      const c = add(add(J.an, mul(pushDir, 5)), mul(perp, -4));
      const plat = ln(add(c, mul(perp, 16)), add(c, mul(perp, -26)), 7, "mach");
      const railA = [120, 176], railB = add(railA, mul(pushDir, 120));
      const plateC = add(add(c, mul(pushDir, 16)), mul(perp, 12));
      return {
        mid: ln(railA, railB, 6, "frame") + ln([70, FLOOR], [120, 176], 6, "frame") + back({ ...J }, -0.05, 1.05) +
          ln([J.hip[0] - 16, J.hip[1] + 10], [J.hip[0] + 12, J.hip[1] + 8], 8, "pad") + ln([86, 154], [80, FLOOR], 5, "mach"),
        legFront: plat + ring(plateC, 11, 5) + ci(J.ha, 3, "mach"),
      };
    },
  },
  "chest-press": {
    cap: ["Pousse en soufflant", "Reviens lentement"], hl: ["pecs"], kh: [1, -1], eh: [-0.6, 1],
    keys: [
      { hip: [100, 142], t: -6, hand: [113, 96], foot: [142, 184] },
      { hip: [100, 142], t: -6, hand: [150, 96], foot: [142, 184] },
    ],
    eq(J, u) {
      return {
        mid: stack(26, 40, 24, u) + ln([62, 30], [62, FLOOR], 6, "frame") + ln([62, 30], [96, 30], 6, "frame") +
          back(J, 0.0, 1.05) + seat(J.hip, 34) + ln([62, J.ha[1]], [J.ha[0] - 2, J.ha[1]], 4, "mach"),
        legFront: "",
        top: ln([J.ha[0], J.ha[1] - 8], [J.ha[0], J.ha[1] + 8], 5, "grip"),
      };
    },
  },
  "lat-pulldown": {
    cap: ["Tire les coudes vers le bas", "Remonte lentement"], hl: ["lats"], kh: [1, -1], eh: [-0.4, 1],
    keys: [
      { hip: [112, 146], t: -10, hand: [118, 44], foot: [150, 184] },
      { hip: [112, 146], t: -12, hand: [118, 92], foot: [150, 184] },
    ],
    eq(J, u) {
      const pul = [118, 16];
      return {
        mid: stack(26, 40, 24, u) + ln([60, 10], [60, FLOOR], 6, "frame") + ln([60, 10], [128, 10], 6, "frame") + ci(pul, 5, "mach") +
          ln(pul, J.ha, 1.5, "cable") + seat(J.hip, 32),
        legFront: ln(add(J.kn, [-4, -12]), add(J.kn, [8, -12]), 9, "pad") + ln(add(J.kn, [2, -12]), [146, 150], 4, "mach"),
        top: ln([J.ha[0] - 16, J.ha[1] - 2], [J.ha[0] + 16, J.ha[1] + 2], 4, "grip"),
      };
    },
  },
  "seated-row": {
    cap: ["Tire vers le nombril", "Allonge les bras lentement"], hl: ["lats", "traps"], kh: [0.2, -1], eh: [-1, 0.2], fa: -75,
    keys: [
      { hip: [78, 160], t: 12, hand: [130, 134], foot: [150, 172] },
      { hip: [78, 160], t: -4, hand: [98, 140], foot: [150, 172] },
    ],
    eq(J, u) {
      const pul = [172, 146];
      return {
        mid: ln([50, J.hip[1] + 12], [104, J.hip[1] + 12], 8, "pad") + ln([60, J.hip[1] + 14], [60, FLOOR], 5, "mach") +
          ln([157, 150], [157, FLOOR], 6, "mach") + stack(190, 50, 24, u) + ln([180, 50], [180, FLOOR], 6, "frame") + ci(pul, 5, "mach") +
          ln(pul, J.ha, 1.5, "cable"),
        top: dumbbell(J.ha, false).replace(/plate/g, "grip"),
      };
    },
  },
  "shoulder-press": {
    cap: ["Pousse vers le haut", "Redescends lentement"], hl: ["delts"], kh: [1, -1], eh: [0.6, 1],
    keys: [
      { hip: [100, 142], t: -4, hand: [108, 82], foot: [142, 184] },
      { hip: [100, 142], t: -4, hand: [104, 40], foot: [142, 184] },
    ],
    eq(J, u) {
      return {
        mid: stack(26, 40, 24, u) + ln([62, 16], [62, FLOOR], 6, "frame") + back(J, 0.0, 1.15) + seat(J.hip, 34) +
          ln([62, J.ha[1] + 10], [J.ha[0], J.ha[1] + 2], 4, "mach"),
        top: ln([J.ha[0] - 9, J.ha[1]], [J.ha[0] + 9, J.ha[1]], 5, "grip"),
      };
    },
  },
  "leg-curl": {
    cap: ["Plie les genoux", "Reviens lentement"], hl: ["hams"], kh: [1, -1], eh: [0, 1], fa: -10,
    keys: arcKeys([140, 140], 38, 8, 100, 5, { hip: [100, 140], t: -14, handH: [14, -8] }),
    eq(J) {
      const s = norm(sub(J.an, J.kn)), post = [-s[1], s[0]];
      const pad = add(add(J.an, mul(post, 9)), mul(s, -4));
      return {
        mid: back(J, 0.0, 1.0) + seat(J.hip, 34) + ln([140, 140], pad, 4, "mach"),
        legFront: ci(pad, 7, "padC") + ci(add(J.kn, [-10, -12]), 6, "padC") + ci([140, 140], 3, "axis"),
      };
    },
  },
  "leg-extension": {
    cap: ["Tends les jambes", "Redescends lentement"], hl: ["quads"], kh: [1, -1], eh: [0, 1], fa: -10,
    keys: arcKeys([140, 140], 38, 95, 8, 5, { hip: [100, 140], t: -10, handH: [14, -8] }),
    eq(J) {
      const s = norm(sub(J.an, J.kn)), ant = [s[1], -s[0]];
      const pad = add(add(J.an, mul(ant, 9)), mul(s, -4));
      return {
        mid: back(J, 0.0, 1.0) + seat(J.hip, 34) + ln([140, 140], pad, 4, "mach"),
        legFront: ci(pad, 7, "padC") + ci([140, 140], 3, "axis"),
      };
    },
  },
  "goblet-squat": {
    cap: ["Descends, fesses en arrière", "Remonte en poussant le sol"], hl: ["quads", "glutes"], kh: [1, -0.1], eh: [0, 1],
    keys: [
      { hip: [126, 111], t: 3, handRel: [13, 14], foot: [128, 182] },
      { hip: [100, 146], t: 32, handRel: [13, 14], foot: [128, 182] },
    ],
    concentricBack: true,
    eq(J) { return { top: dumbbell(add(J.ha, [3, -2]), true) }; },
  },
  "rdl": {
    cap: ["Fesses en arrière, dos plat", "Remonte en serrant les fesses"], hl: ["hams", "glutes"], kh: [1, 0], eh: [-0.3, 1],
    keys: [
      { hip: [124, 110], t: 2, handW: [3, 51], foot: [126, 182] },
      { hip: [104, 115], t: 76, handW: [2, 51], foot: [126, 182] },
    ],
    concentricBack: true,
    eq(J) { return { top: dumbbell(J.ha, false) }; },
  },
  "hip-thrust": {
    cap: ["Monte les hanches, serre les fesses", "Redescends lentement"], hl: ["glutes"], kh: [0.3, -1], eh: [0.2, -1],
    keys: [
      { hip: [118, 168], t: -60, handH: [4, -14], foot: [160, 182] },
      { hip: [130, 138], t: -88, handH: [4, -14], foot: [160, 182] },
    ],
    eq(J) {
      return {
        mid: rc(46, 146, 42, FLOOR - 146, "bench", 4),
        top: ring(add(J.hip, [0, -13]), 13, 5) + ci(add(J.hip, [0, -13]), 3, "mach"),
      };
    },
  },
  "incline-db-press": {
    cap: ["Pousse vers le haut", "Redescends lentement"], hl: ["pecs"], kh: [1, -1], eh: [-0.4, 1],
    keys: [
      { hip: [122, 150], t: -58, hand: [92, 116], foot: [162, 184] },
      { hip: [122, 150], t: -58, hand: [84, 70], foot: [162, 184] },
    ],
    eq(J) {
      return {
        mid: back(J, -0.1, 1.15) + ln([J.hip[0] - 10, J.hip[1] + 12], [J.hip[0] + 18, J.hip[1] + 12], 8, "pad") +
          ln([J.hip[0], J.hip[1] + 14], [J.hip[0], FLOOR], 5, "mach") + ln([70, 150], [70, FLOOR], 5, "mach"),
        top: dumbbell(J.ha, false),
      };
    },
  },
  "lateral-raise": {
    front: true, cap: ["Monte les bras sur les côtés", "Redescends lentement"], hl: ["delts"],
    keys: Array.from({ length: 5 }, (_, i) => ({ hand: arc([103, 66], 52, lerp(100, 178, i / 4), 0) })),
  },
  "db-curl": {
    cap: ["Monte en serrant le biceps", "Redescends lentement"], hl: ["biceps"], kh: [1, -0.2], eh: [-0.6, 1],
    keys: arcHands([121, 88], 26, 85, -55, 5, { hip: [120, 108], t: 0, foot: [122, 182] }),
    eq(J) { return { top: dumbbell(J.ha, false) }; },
  },
  "pushdown": {
    cap: ["Pousse vers le bas", "Remonte doucement"], hl: ["triceps"], kh: [1, -0.2], eh: [-1, 0.4],
    keys: arcHands([120, 88], 26, -20, 82, 5, { hip: [108, 108], t: 10, foot: [112, 182] }),
    eq(J, u) {
      const pul = [168, 16];
      return {
        mid: stack(196, 40, 24, u) + ln([184, 10], [184, FLOOR], 6, "frame") + ln([150, 10], [184, 10], 6, "frame") + ci(pul, 5, "mach"),
        top: ln(pul, J.ha, 1.5, "cable") + ln(J.ha, add(J.ha, [2, 9]), 4, "grip"),
      };
    },
  },
  "calf-raise": {
    cap: ["Monte sur la pointe des pieds", "Descends les talons bas"], hl: ["calves"], kh: [1, -0.2], eh: [0.4, 1],
    keys: [
      { hip: [126, 107], t: 0, handW: [12, -6], foot: [128.2, 181.5], toe: [140, 176] },
      { hip: [128, 93], t: 0, handW: [12, -6], foot: [130, 167.6], toe: [140, 176] },
    ],
    eq(J) {
      return {
        mid: rc(132, 176, 46, 12, "bench", 2) + ln([88, 24], [88, FLOOR], 6, "frame") + ln([88, J.sh[1] - 6], [J.sh[0] + 4, J.sh[1] - 6], 4, "mach"),
        top: ln([J.sh[0] - 9, J.sh[1] - 5], [J.sh[0] + 12, J.sh[1] - 5], 8, "pad"),
      };
    },
  },
  "ab-crunch": {
    cap: ["Enroule le buste en soufflant", "Remonte lentement"], hl: ["abs"], kh: [1, -1], eh: [0.6, 1],
    keys: [
      { hip: [100, 142], t: -4, handRel: [9, -4], foot: [140, 184] },
      { hip: [100, 142], t: 36, handRel: [9, -4], foot: [140, 184] },
    ],
    eq(J, u) {
      const pul = [62, 24];
      return {
        mid: stack(26, 40, 24, u) + ln([62, 18], [62, FLOOR], 6, "frame") + ln([84, 150], [84, 96], 9, "pad") + seat(J.hip, 34) +
          ln(pul, J.ha, 1.5, "cable") + ci(pul, 4, "mach"),
        legFront: ci(add(J.an, [5, -7]), 6, "padC"),
        top: ln([J.ha[0] - 7, J.ha[1]], [J.ha[0] + 7, J.ha[1]], 5, "grip"),
      };
    },
  },
  "plank": {
    static: true, cap: ["Corps bien droit, ventre serré", "Respire normalement"], hl: ["abs"], kh: [0, -1], eh: [-1, 1],
    keys: [
      { hip: [128, 160], t: 92, hand: [204, 186], foot: [52, 176], toe: [55, 188] },
      { hip: [128, 158.5], t: 92, hand: [204, 186], foot: [52, 176], toe: [55, 188] },
    ],
    eq() { return { mid: rc(30, FLOOR - 3, 200, 5, "mat", 2) }; },
  },
  "dead-bug": {
    cap: ["Allonge bras et jambe opposés", "Reviens, puis change de côté"], hl: ["abs"], kh: [-1, -1], kh2: [-1, -1], eh: [1, 0],
    keys: Array.from({ length: 5 }, (_, i) => {
      const s = i / 4;
      return { hip: [142, 174], t: -90, hand: arc([92, 174], 52, lerp(-88, -172, s)), farHand: [96, 120], foot: [180, 134], farFoot: [lerp(184, 218, s), lerp(131, 162, s)] };
    }),
    eq() { return { mid: rc(30, FLOOR - 3, 200, 5, "mat", 2) }; },
  },
};

/* ---------- frame rendering ---------- */
const CYCLE = [1.3, 0.35, 1.9, 0.55]; // effort, hold, return, rest (seconds)
const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
function phaseAt(sec, lowerFirst) {
  const T = CYCLE.reduce((a, b) => a + b, 0);
  let x = sec % T;
  if (lowerFirst) {
    // squat-like: slow descent first, then the effort back up
    if (x < CYCLE[2]) return { u: ease(x / CYCLE[2]), effort: 0.2, cap: 0 };
    x -= CYCLE[2];
    if (x < CYCLE[1]) return { u: 1, effort: 0.6, cap: 0 };
    x -= CYCLE[1];
    if (x < CYCLE[0]) return { u: 1 - ease(x / CYCLE[0]), effort: 1, cap: 1 };
    return { u: 0, effort: 0, cap: 1 };
  }
  if (x < CYCLE[0]) return { u: ease(x / CYCLE[0]), effort: 1, cap: 0 };
  x -= CYCLE[0];
  if (x < CYCLE[1]) return { u: 1, effort: 1, cap: 0 };
  x -= CYCLE[1];
  if (x < CYCLE[2]) return { u: 1 - ease(x / CYCLE[2]), effort: 0.2, cap: 1 };
  return { u: 0, effort: 0, cap: 1 };
}

export function frame(id, sec) {
  const spec = ANIM[id];
  if (!spec) return { svg: "", cap: "" };
  let ph = phaseAt(sec, spec.concentricBack);
  if (spec.static) {
    const b = (Math.sin(sec * 1.6) + 1) / 2;
    ph = { u: b, effort: 0.6 + 0.4 * b, cap: Math.floor(sec / 3) % 2 };
  }
  const P = interp(spec.keys, ph.u);
  let svg = `<line x1="0" y1="${FLOOR + 1}" x2="240" y2="${FLOOR + 1}" class="floor" stroke-width="2"/>`;
  if (spec.front) svg += drawFront(P, spec, ph.effort);
  else {
    const J = solve(P, spec);
    const eq = spec.eq ? spec.eq(J, ph.u) : {};
    svg += drawFigure(J, spec, eq, ph.effort) + (eq.top || "");
  }
  return { svg, cap: spec.cap[ph.cap] };
}

/* ---------- mounting & loop ---------- */
const live = new Set();
let running = false;
const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const io = typeof IntersectionObserver !== "undefined"
  ? new IntersectionObserver((es) => es.forEach((e) => { const r = e.target.__rig; if (r) r.vis = e.isIntersecting; }))
  : null;

export function mountRig(el, id, opts = {}) {
  el.innerHTML = `<svg viewBox="0 0 240 200" class="rig" role="img" aria-label="Animation du mouvement"><g></g></svg>`;
  const r = { el, g: el.querySelector("g"), id, cap: opts.cap || null, vis: true, last: "", offset: opts.offset || 0, lastT: 0, fps: opts.fps ?? 60 };
  el.__rig = r;
  live.add(r);
  if (io) io.observe(el);
  draw(r, reduce || r.fps === 0 ? 1.2 : performance.now() / 1000 + r.offset);
  if (!running && !reduce) { running = true; requestAnimationFrame(loop); }
  return r;
}
function draw(r, sec) {
  const f = frame(r.id, sec);
  r.g.innerHTML = f.svg;
  if (r.cap && f.cap !== r.last) { r.cap.textContent = f.cap; r.last = f.cap; }
}
function loop(now) {
  for (const r of live) {
    if (!r.el.isConnected) { live.delete(r); if (io) io.unobserve(r.el); continue; }
    if (!r.vis || document.hidden) continue;
    if (now - r.lastT < 1000 / r.fps - 2) continue;
    r.lastT = now;
    draw(r, now / 1000 + r.offset);
  }
  if (live.size) requestAnimationFrame(loop); else running = false;
}
export function staticRig(id, sec = 0.9) {
  return `<svg viewBox="0 0 240 200" class="rig" role="img" aria-hidden="true"><g>${frame(id, sec).svg}</g></svg>`;
}
