// Content: muscles, exercises, sessions, guide.

export const MUSCLES = {
  pecs: "Pectoraux", delts: "Épaules", biceps: "Biceps", triceps: "Triceps", abs: "Abdos", obliques: "Obliques",
  quads: "Cuisses (avant)", hams: "Cuisses (arrière)", glutes: "Fessiers", lats: "Dos", traps: "Haut du dos",
  lowerback: "Bas du dos", calves: "Mollets",
};

/* unit: kg = poids affiché sur la machine, db = kg par haltère, bw = poids du corps, s = secondes
   f = poids de départ en fraction du poids du corps (m/f), inc = augmentation, step = arrondi */
export const EX = {
  "leg-press": {
    name: "Presse à cuisses", en: "Leg Press", enAlt: "Seated Leg Press, Leg Press 45°", where: "Grand siège penché en arrière. Tu pousses une plaque avec les pieds.",
    zone: "legs", plates: true, unit: "kg", rest: 120, inc: 5, step: 5, f: { m: 0.6, f: 0.45 }, p: ["quads", "glutes"], s: ["hams"],
    steps: ["Dos et fesses collés au siège.", "Pieds au milieu de la plaque, écartés comme tes épaules.", "Pousse avec les talons, sans bloquer les genoux en haut.", "Redescends lentement jusqu'à ce que les genoux fassent un angle droit."],
    bad: ["Les fesses qui décollent en bas.", "Les genoux qui rentrent vers l'intérieur."],
    note: "Sur les presses à disques, compte seulement les disques que tu ajoutes. On monte de 5 kg à la fois : 2,5 kg de chaque côté.",
  },
  "chest-press": {
    name: "Développé couché machine", en: "Chest Press", enAlt: "Seated Chest Press, Vertical Chest", where: "Assis, dos droit, deux poignées devant ta poitrine.",
    zone: "chest", unit: "kg", rest: 90, inc: 2.5, step: 5, f: { m: 0.3, f: 0.15 }, p: ["pecs"], s: ["delts", "triceps"],
    steps: ["Règle le siège : les poignées arrivent au milieu de ta poitrine.", "Dos collé, épaules en arrière.", "Pousse devant toi en soufflant.", "Reviens lentement, sans laisser les poids claquer."],
    bad: ["Les épaules qui montent vers les oreilles.", "Les poignées trop hautes."],
  },
  "lat-pulldown": {
    name: "Tirage vertical", en: "Lat Pulldown", enAlt: "Lat Machine, Pulldown", where: "Assis, cuisses bloquées sous un boudin. Une longue barre pend au-dessus de toi.",
    zone: "back", unit: "kg", rest: 90, inc: 2.5, step: 5, f: { m: 0.4, f: 0.25 }, p: ["lats"], s: ["biceps", "traps"],
    steps: ["Bloque tes cuisses sous le boudin.", "Prends la barre un peu plus large que tes épaules.", "Tire la barre vers le haut de ta poitrine, coudes vers le bas.", "Remonte lentement, bras tendus."],
    bad: ["Tirer derrière la tête.", "Se balancer pour aider."],
  },
  "seated-row": {
    name: "Tirage horizontal assis", en: "Seated Row", enAlt: "Low Row, Cable Row", where: "Assis sur un banc bas, pieds sur des cales, un câble qui part de devant toi.",
    zone: "back", unit: "kg", rest: 90, inc: 2.5, step: 5, f: { m: 0.4, f: 0.25 }, p: ["lats", "traps"], s: ["biceps"],
    steps: ["Pieds sur les cales, genoux un peu pliés.", "Dos bien droit.", "Tire la poignée vers ton nombril et serre les omoplates.", "Allonge les bras lentement."],
    bad: ["Se jeter en arrière.", "Arrondir le dos."],
  },
  "shoulder-press": {
    name: "Développé épaules machine", en: "Shoulder Press", enAlt: "Overhead Press", where: "Assis, dos droit, poignées à hauteur de tes oreilles.",
    zone: "shoulders", unit: "kg", rest: 90, inc: 2.5, step: 5, f: { m: 0.2, f: 0.1 }, p: ["delts"], s: ["triceps"],
    steps: ["Règle le siège : les poignées partent à hauteur des oreilles.", "Dos collé, ventre serré.", "Pousse vers le haut sans bloquer les coudes.", "Redescends lentement."],
    bad: ["Creuser le bas du dos."],
  },
  "leg-curl": {
    name: "Leg curl", en: "Leg Curl", enAlt: "Seated Leg Curl", where: "Assis, jambes tendues sur un boudin placé derrière tes chevilles.",
    zone: "legs", unit: "kg", rest: 75, inc: 2.5, step: 5, f: { m: 0.25, f: 0.15 }, p: ["hams"], s: [],
    steps: ["Aligne tes genoux avec l'axe de la machine (le point jaune).", "Boudin juste au-dessus des talons.", "Plie les genoux à fond.", "Reviens lentement."],
    bad: ["Aller trop vite."],
  },
  "leg-extension": {
    name: "Leg extension", en: "Leg Extension", enAlt: "Quad Extension", where: "Assis, un boudin devant tes chevilles que tu soulèves en tendant les jambes.",
    zone: "legs", unit: "kg", rest: 75, inc: 2.5, step: 5, f: { m: 0.3, f: 0.2 }, p: ["quads"], s: [],
    steps: ["Aligne tes genoux avec l'axe de la machine (le point jaune).", "Boudin juste au-dessus des chevilles.", "Tends les jambes et serre 1 seconde.", "Redescends lentement."],
    bad: ["Donner un coup de pied pour lancer le poids."],
  },
  "goblet-squat": {
    name: "Squat avec haltère", en: "Goblet Squat", enAlt: "Dumbbell Squat", where: "Debout, un haltère tenu contre la poitrine. Prends-le au rack des haltères.",
    zone: "legs", unit: "db", rest: 120, inc: 2, step: 2, f: { m: 0.15, f: 0.1 }, p: ["quads", "glutes"], s: ["abs"],
    steps: ["Haltère contre la poitrine.", "Pieds un peu plus larges que les épaules.", "Descends comme pour t'asseoir, talons au sol.", "Remonte en poussant le sol."],
    bad: ["Les talons qui décollent.", "Les genoux qui rentrent vers l'intérieur."],
  },
  "rdl": {
    name: "Soulevé de terre roumain", en: "Romanian Deadlift", enAlt: "RDL, Dumbbell Deadlift", where: "Debout, un haltère dans chaque main.",
    zone: "legs", unit: "db", rest: 120, inc: 2, step: 2, f: { m: 0.15, f: 0.1 }, p: ["hams", "glutes"], s: ["lowerback"],
    steps: ["Debout, genoux un peu pliés.", "Pousse les fesses en arrière, les haltères glissent le long des jambes.", "Descends jusqu'à sentir l'étirement derrière les cuisses.", "Remonte en serrant les fesses."],
    bad: ["Le dos rond : garde-le toujours plat.", "Plier les genoux comme un squat."], note: "Poids par haltère.",
  },
  "hip-thrust": {
    name: "Hip thrust", en: "Hip Thrust", enAlt: "Glute Drive, Glute Bridge", where: "Haut du dos sur un banc, une barre ou une ceinture sur les hanches.",
    zone: "glutes", plates: true, unit: "kg", rest: 90, inc: 5, step: 5, f: { m: 0.4, f: 0.35 }, p: ["glutes"], s: ["hams"],
    steps: ["Haut du dos contre le banc, pieds à plat.", "Barre sur les hanches (avec une mousse).", "Monte les hanches et serre fort les fesses.", "Redescends lentement."],
    bad: ["Creuser le dos en haut."],
  },
  "incline-db-press": {
    name: "Développé incliné haltères", en: "Incline Dumbbell Press", enAlt: "Adjustable Bench", where: "Banc incliné, un haltère dans chaque main.",
    zone: "chest", unit: "db", rest: 90, inc: 2, step: 2, f: { m: 0.12, f: 0.06 }, p: ["pecs"], s: ["delts", "triceps"],
    steps: ["Banc incliné au 2e ou 3e cran.", "Haltères au niveau de la poitrine.", "Pousse vers le haut.", "Redescends lentement."],
    bad: ["Lâcher les haltères sur les côtés à la fin : ramène-les sur tes cuisses."], note: "Poids par haltère.",
  },
  "lateral-raise": {
    name: "Élévations latérales", en: "Lateral Raise", enAlt: "Side Raise", where: "Debout, un petit haltère dans chaque main.",
    zone: "shoulders", unit: "db", rest: 60, inc: 1, step: 1, f: { m: 0.05, f: 0.03 }, p: ["delts"], s: [],
    steps: ["Bras le long du corps, coudes un peu pliés.", "Monte les bras sur les côtés jusqu'aux épaules.", "Redescends lentement."],
    bad: ["Prendre trop lourd : ici, tout le monde utilise des petits poids."], note: "Poids par haltère.",
  },
  "db-curl": {
    name: "Curl biceps", en: "Dumbbell Curl", enAlt: "Biceps Curl", where: "Debout, un haltère dans chaque main.",
    zone: "arms", unit: "db", rest: 60, inc: 1, step: 1, f: { m: 0.1, f: 0.05 }, p: ["biceps"], s: [],
    steps: ["Coudes collés au corps.", "Monte l'haltère vers l'épaule.", "Redescends lentement, bras presque tendu."],
    bad: ["Balancer le buste.", "Avancer les coudes."], note: "Poids par haltère.",
  },
  "pushdown": {
    name: "Triceps à la poulie", en: "Triceps Pushdown", enAlt: "Cable Pushdown, Rope Pushdown", where: "Debout face à une poulie haute, avec une corde.",
    zone: "arms", unit: "kg", rest: 60, inc: 2.5, step: 2.5, f: { m: 0.2, f: 0.1 }, p: ["triceps"], s: [],
    steps: ["Coudes collés aux côtes.", "Pousse vers le bas jusqu'à bras tendus.", "Remonte doucement, les coudes ne bougent pas."],
    bad: ["Les coudes qui partent devant."],
  },
  "calf-raise": {
    name: "Mollets", en: "Calf Raise", enAlt: "Standing Calf Raise", where: "Debout sur une marche, épaules sous des coussins. Sinon, fais-le sur la presse à cuisses.",
    zone: "legs", unit: "kg", rest: 60, inc: 5, step: 5, f: { m: 0.5, f: 0.35 }, p: ["calves"], s: [],
    steps: ["Avant du pied sur la marche, talons dans le vide.", "Monte le plus haut possible.", "Descends les talons le plus bas possible."],
    bad: ["Faire des petits rebonds rapides."],
  },
  "ab-crunch": {
    name: "Crunch à la machine", en: "Abdominal Crunch", enAlt: "Ab Crunch, Abdominal", rx: [10, 15],
    where: "Assis, des poignées au niveau des épaules et les pieds bloqués sous des boudins.",
    zone: "abs", unit: "kg", rest: 60, inc: 2.5, step: 5, f: { m: 0.25, f: 0.15 }, p: ["abs"], s: ["obliques"],
    steps: ["Règle le siège : les poignées arrivent au niveau de tes épaules.", "Pieds bloqués sous les boudins, dos contre le dossier.", "Enroule le buste vers l'avant en soufflant, comme pour rapprocher ta poitrine de ton nombril.", "Remonte lentement."],
    bad: ["Tirer avec les bras : ils tiennent juste les poignées.", "Prendre trop lourd et donner des à-coups."],
  },
  "plank": {
    name: "Gainage", rx: [20, 40], en: "Plank", enAlt: "Front Plank", where: "Au sol, sur un tapis.",
    zone: "abs", unit: "s", rest: 60, inc: 0, step: 5, f: { m: 0, f: 0 }, p: ["abs"], s: ["obliques"],
    steps: ["Avant-bras au sol, coudes sous les épaules.", "Corps bien droit, de la tête aux talons.", "Serre le ventre et les fesses, respire."],
    bad: ["Les fesses trop hautes ou le ventre qui tombe."],
  },
  "dead-bug": {
    name: "Dead bug", rx: [8, 10], en: "Dead Bug", enAlt: "", where: "Allongé sur le dos, sur un tapis. On compte par côté.",
    zone: "abs", unit: "bw", rest: 60, inc: 0, step: 1, f: { m: 0, f: 0 }, p: ["abs"], s: ["obliques"],
    steps: ["Bras vers le plafond, genoux pliés au-dessus des hanches.", "Colle le bas du dos au sol.", "Allonge un bras et la jambe opposée, lentement.", "Reviens, puis change de côté."],
    bad: ["Le bas du dos qui se décolle."],
  },
};

// Replacements that work the same muscles (offered in the workout).
export const ALT = {
  "plank": ["ab-crunch", "dead-bug"], "dead-bug": ["ab-crunch", "plank"], "ab-crunch": ["plank", "dead-bug"],
  "leg-press": ["goblet-squat"], "goblet-squat": ["leg-press"], "leg-extension": ["leg-press", "goblet-squat"],
  "leg-curl": ["rdl"], "rdl": ["leg-curl", "hip-thrust"], "hip-thrust": ["rdl", "leg-press"],
  "chest-press": ["incline-db-press"], "incline-db-press": ["chest-press"],
  "lat-pulldown": ["seated-row"], "seated-row": ["lat-pulldown"],
  "shoulder-press": ["lateral-raise"], "lateral-raise": ["shoulder-press"],
  "db-curl": [], "pushdown": [], "calf-raise": ["leg-press"],
};

export const ZONES = [
  ["all", "Tout"], ["legs", "Jambes"], ["chest", "Pecs"], ["back", "Dos"], ["shoulders", "Épaules"], ["arms", "Bras"], ["glutes", "Fessiers"], ["abs", "Abdos"],
];

// [exercise, sets, reps min, reps max]
export const SESSIONS = {
  // A and B alternate. One leg exercise in A (gentle start), two in B (front + back of the thigh).
  A: { name: "Corps complet A", items: [["leg-press", 3, 10, 12], ["chest-press", 3, 8, 12], ["lat-pulldown", 3, 10, 12], ["lateral-raise", 2, 12, 15], ["db-curl", 2, 10, 12], ["ab-crunch", 2, 10, 15]] },
  B: { name: "Corps complet B", items: [["goblet-squat", 3, 8, 12], ["seated-row", 3, 10, 12], ["shoulder-press", 3, 8, 12], ["leg-curl", 2, 10, 15], ["pushdown", 2, 10, 12], ["dead-bug", 2, 8, 10]] },
  H1: { name: "Haut du corps A", items: [["chest-press", 3, 8, 12], ["lat-pulldown", 3, 10, 12], ["shoulder-press", 3, 8, 12], ["seated-row", 3, 10, 12], ["db-curl", 2, 10, 12], ["pushdown", 2, 10, 12]] },
  L1: { name: "Bas du corps A", items: [["leg-press", 3, 10, 12], ["leg-curl", 3, 10, 15], ["leg-extension", 2, 12, 15], ["calf-raise", 3, 12, 15], ["plank", 3, 20, 40]] },
  H2: { name: "Haut du corps B", items: [["incline-db-press", 3, 8, 12], ["seated-row", 3, 10, 12], ["lat-pulldown", 3, 10, 12], ["lateral-raise", 3, 12, 15], ["pushdown", 2, 10, 12], ["db-curl", 2, 10, 12]] },
  L2: { name: "Bas du corps B", items: [["goblet-squat", 3, 8, 12], ["rdl", 3, 8, 12], ["hip-thrust", 3, 10, 12], ["calf-raise", 3, 12, 15], ["dead-bug", 2, 8, 10]] },
};
export const ROT = { 2: ["A", "B"], 3: ["A", "B"], 4: ["H1", "L1", "H2", "L2"] };
// planned weekdays, 0 = Monday
export const PLAN_DAYS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4] };

export const GUIDE_SLIDES = [
  { t: "Personne ne te regarde", b: ["Tout le monde a commencé un jour.", "Les habitués pensent à leur propre séance.", "Avec cette appli, tu sais exactement quoi faire. C'est ça qui enlève le stress."] },
  { t: "Quoi emporter", b: ["Des baskets propres (une paire pour l'intérieur).", "Une serviette, à poser sur les bancs.", "Une bouteille d'eau.", "Un cadenas pour le casier."] },
  { t: "Quand y aller", b: ["Les premières fois, va aux heures calmes : 10 h–12 h, 14 h–16 h ou après 20 h 30.", "Les pires heures : 18 h–20 h en semaine."] },
  { t: "Demande au coach", b: ["Il y a presque toujours un coach dans la salle.", "Dis-lui : « C'est ma première fois, tu peux me montrer comment régler cette machine ? »", "C'est son travail, il le fait avec plaisir."] },
  { t: "Le bon poids", b: ["Trop léger : tu pourrais faire encore 5 répétitions ou plus.", "Bon poids : les 2 dernières sont dures, mais propres.", "Trop lourd : tu triches ou tu n'arrives pas au minimum."] },
];

export const GLOSSARY = [
  ["Répétition", "Un mouvement complet, aller et retour."],
  ["Série", "Plusieurs répétitions à la suite, sans pause."],
  ["3 × 10", "3 séries de 10 répétitions."],
  ["Repos", "La pause entre deux séries. L'appli la chronomètre pour toi."],
  ["Haltère", "Un petit poids qu'on tient dans une main."],
  ["Poulie", "Une machine avec un câble et une poignée."],
  ["Courbatures", "Douleurs dans les muscles 1 à 3 jours après la séance. C'est normal au début."],
];
