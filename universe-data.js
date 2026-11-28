// =====================================================================
// NEUE KÄMPFER: 40 eigene, frei erfundene Sammelkarten-Figuren (nur Karten, kein Training)
// Jede Gruppe hat einen Kämpfer pro Seltenheit (r: 1=C, 2=UC, 3=R, 4=SR, 5=SCR).
// Gezeichnet werden sie als Comic-Figur (drawFighter). Eigenes Bild nachliefern:
// Datei "k_<id>.png" (oder .jpg) in den App-Ordner legen, z. B. k_volta.png.
// =====================================================================
const UNIVERSE_PREFIX = "k_";

const UNIVERSE_GROUPS = [
  { id: "sturm",    name: "STURM-CLAN",     mark: "✦" },
  { id: "flamme",   name: "FLAMMEN-ORDEN",  mark: "✸" },
  { id: "frost",    name: "FROST-WÄCHTER",  mark: "❄" },
  { id: "schatten", name: "SCHATTEN-BUND",  mark: "☾" },
  { id: "stahl",    name: "STAHL-LEGION",   mark: "⬢" },
  { id: "wald",     name: "WALD-HÜTER",     mark: "♣" },
  { id: "sterne",   name: "STERNEN-RAT",    mark: "★" },
  { id: "bestien",  name: "WILDE BESTIEN",  mark: "◆" }
];

// Aussehen: build slim|strong|big · pose guard|power|cross|fist
// hair: mohawk|pony|bun|long|braid|horns|helmet|hood|crest|short|bald|ears
// acc: Liste aus scarf|mask|visor|cape|armor|staff|tail|wings|glow
const UNIVERSE = [
  // Sturm-Clan
  { id: "brisa", name: "BRISA", g: "sturm", r: 1, color: "#8ecae6", skin: "#f1c9a5", hair: "pony", hairCol: "#2b4c7e", top: "#3a86ff", pants: "#1d3557", build: "slim", pose: "guard", acc: ["scarf"], bio: "Läuft schneller als jeder Windstoß." },
  { id: "zephira", name: "ZEPHIRA", g: "sturm", r: 2, color: "#a2d2ff", skin: "#c68b59", hair: "long", hairCol: "#e0fbfc", top: "#4895ef", pants: "#22223b", build: "slim", pose: "power", acc: ["cape"], bio: "Ruft mit einem Pfiff kleine Wirbelstürme." },
  { id: "volta", name: "VOLTA", g: "sturm", r: 3, color: "#ffe066", skin: "#f3d2b3", hair: "mohawk", hairCol: "#ffd60a", top: "#14213d", pants: "#fca311", build: "strong", pose: "fist", acc: ["glow"], bio: "Seine Fäuste knistern vor Blitzenergie." },
  { id: "donnerklaue", name: "DONNERKLAUE", g: "sturm", r: 4, color: "#4cc9f0", skin: "#8d5a3b", hair: "crest", hairCol: "#4361ee", top: "#3a0ca3", pants: "#240046", build: "strong", pose: "power", acc: ["armor", "glow"], bio: "Springt von Wolke zu Wolke wie ein Blitz." },
  { id: "sturmfaust", name: "KAIRO STURMFAUST", g: "sturm", r: 5, color: "#90e0ef", skin: "#e8b58f", hair: "braid", hairCol: "#f8f9fa", top: "#0077b6", pants: "#03045e", build: "big", pose: "cross", acc: ["cape", "armor", "glow"], bio: "Großmeister des Sturm-Clans. Ein Atemzug, ein Orkan." },

  // Flammen-Orden
  { id: "asha", name: "ASHA", g: "flamme", r: 1, color: "#ffb4a2", skin: "#d4a373", hair: "bun", hairCol: "#9d0208", top: "#e85d04", pants: "#370617", build: "slim", pose: "guard", acc: [], bio: "Lehrling, die Kerzen mit Blicken entzündet." },
  { id: "brandor", name: "BRANDOR", g: "flamme", r: 2, color: "#f48c06", skin: "#f1c9a5", hair: "short", hairCol: "#6a040f", top: "#dc2f02", pants: "#3d0c02", build: "big", pose: "fist", acc: ["armor"], bio: "Schmied mit Fäusten heiß wie Lava." },
  { id: "pyra", name: "PYRA", g: "flamme", r: 3, color: "#ff7b00", skin: "#ffe5d9", hair: "long", hairCol: "#ff5400", top: "#9d0208", pants: "#370617", build: "slim", pose: "power", acc: ["glow"], bio: "Ihr Haar lodert, wenn sie wütend wird." },
  { id: "glutschwinge", name: "GLUTSCHWINGE", g: "flamme", r: 4, color: "#ffba08", skin: "#a26b45", hair: "crest", hairCol: "#ff7b00", top: "#d00000", pants: "#1b1b1e", build: "strong", pose: "power", acc: ["wings", "glow"], bio: "Fliegt auf Flügeln aus reiner Glut." },
  { id: "inferno_rex", name: "INFERNO-REX", g: "flamme", r: 5, color: "#ff4800", skin: "#7f4f24", hair: "horns", hairCol: "#2b2d42", top: "#6a040f", pants: "#03071e", build: "big", pose: "cross", acc: ["cape", "armor", "glow"], bio: "Herrscher des Vulkans. Sein Brüllen schmilzt Stein." },

  // Frost-Wächter
  { id: "niva", name: "NIVA", g: "frost", r: 1, color: "#caf0f8", skin: "#fde2e4", hair: "bun", hairCol: "#adb5bd", top: "#90e0ef", pants: "#023e8a", build: "slim", pose: "guard", acc: ["scarf"], bio: "Baut in Sekunden Schutzmauern aus Schnee." },
  { id: "gletschera", name: "GLETSCHERA", g: "frost", r: 2, color: "#ade8f4", skin: "#c68b59", hair: "braid", hairCol: "#e0fbfc", top: "#48cae4", pants: "#03045e", build: "strong", pose: "cross", acc: ["armor"], bio: "Hält jedem Angriff stand wie ein Eisberg." },
  { id: "frostklinge", name: "FROSTKLINGE", g: "frost", r: 3, color: "#bde0fe", skin: "#f1c9a5", hair: "pony", hairCol: "#1d3557", top: "#0096c7", pants: "#14213d", build: "slim", pose: "fist", acc: ["mask", "staff"], bio: "Kämpft mit einem Stab aus ewigem Eis." },
  { id: "silberfrost", name: "SILBERFROST", g: "frost", r: 4, color: "#e0fbfc", skin: "#e8b58f", hair: "long", hairCol: "#f8f9fa", top: "#5e60ce", pants: "#240046", build: "slim", pose: "power", acc: ["cape", "glow"], bio: "Lässt Schneeflocken wie Sterne tanzen." },
  { id: "eiskoenig", name: "EISKÖNIG BOREAL", g: "frost", r: 5, color: "#a9def9", skin: "#9ad1d4", hair: "helmet", hairCol: "#caf0f8", top: "#023e8a", pants: "#03045e", build: "big", pose: "cross", acc: ["cape", "armor", "glow"], bio: "Uralter Wächter des Nordens mit Kristallkrone." },

  // Schatten-Bund
  { id: "veil", name: "VEIL", g: "schatten", r: 1, color: "#9d8189", skin: "#f1c9a5", hair: "hood", hairCol: "#2b2d42", top: "#3c3c50", pants: "#1b1b25", build: "slim", pose: "guard", acc: ["mask"], bio: "Taucht auf und verschwindet im Nebel." },
  { id: "umbro", name: "UMBRO", g: "schatten", r: 2, color: "#7b2cbf", skin: "#8d5a3b", hair: "short", hairCol: "#10002b", top: "#240046", pants: "#10002b", build: "strong", pose: "fist", acc: ["scarf"], bio: "Sein Schatten kämpft immer mit." },
  { id: "nocta", name: "NOCTA", g: "schatten", r: 3, color: "#c77dff", skin: "#e0c3fc", hair: "long", hairCol: "#3c096c", top: "#5a189a", pants: "#240046", build: "slim", pose: "power", acc: ["cape"], bio: "Sieht im Dunkeln wie eine Eule." },
  { id: "schattenstich", name: "SCHATTENSTICH", g: "schatten", r: 4, color: "#e0aaff", skin: "#c68b59", hair: "hood", hairCol: "#1b1b1e", top: "#2b2d42", pants: "#14141c", build: "slim", pose: "fist", acc: ["mask", "staff", "glow"], bio: "Meister der lautlosen Schritte." },
  { id: "daemmerkoenig", name: "DÄMMERKÖNIG", g: "schatten", r: 5, color: "#9d4edd", skin: "#b8b8d1", hair: "horns", hairCol: "#10002b", top: "#3c096c", pants: "#10002b", build: "big", pose: "cross", acc: ["cape", "armor", "glow"], bio: "Herrscht über die Stunde zwischen Tag und Nacht." },

  // Stahl-Legion
  { id: "rivet", name: "RIVET", g: "stahl", r: 1, color: "#adb5bd", skin: "#ced4da", hair: "helmet", hairCol: "#6c757d", top: "#495057", pants: "#343a40", build: "strong", pose: "guard", acc: ["visor"], bio: "Kleiner Reparatur-Roboter mit großem Mut." },
  { id: "chroma", name: "CHROMA", g: "stahl", r: 2, color: "#80ffdb", skin: "#f1c9a5", hair: "mohawk", hairCol: "#72efdd", top: "#343a40", pants: "#212529", build: "slim", pose: "fist", acc: ["visor", "armor"], bio: "Hackt jede Maschine in drei Sekunden." },
  { id: "mecha_bruno", name: "MECHA-BRUNO", g: "stahl", r: 3, color: "#ffd166", skin: "#8d5a3b", hair: "short", hairCol: "#212529", top: "#f77f00", pants: "#495057", build: "big", pose: "power", acc: ["armor"], bio: "Pilot mit hydraulischen Kampf-Armen." },
  { id: "titan7", name: "TITAN-7", g: "stahl", r: 4, color: "#4cc9f0", skin: "#adb5bd", hair: "helmet", hairCol: "#343a40", top: "#1d3557", pants: "#212529", build: "big", pose: "guard", acc: ["visor", "armor", "glow"], bio: "Kampf-Roboter mit Reaktor-Herz." },
  { id: "omega_waechter", name: "OMEGA-WÄCHTER", g: "stahl", r: 5, color: "#f72585", skin: "#dee2e6", hair: "crest", hairCol: "#f72585", top: "#212529", pants: "#0b090a", build: "big", pose: "cross", acc: ["visor", "armor", "wings", "glow"], bio: "Letzte Verteidigungslinie der Stahl-Legion." },

  // Wald-Hüter
  { id: "farn", name: "FARN", g: "wald", r: 1, color: "#b7e4c7", skin: "#f1c9a5", hair: "short", hairCol: "#2d6a4f", top: "#52b788", pants: "#5c4033", build: "slim", pose: "guard", acc: [], bio: "Spricht mit Bäumen und Vögeln." },
  { id: "liana", name: "LIANA", g: "wald", r: 2, color: "#95d5b2", skin: "#a26b45", hair: "braid", hairCol: "#1b4332", top: "#40916c", pants: "#3a2a1a", build: "slim", pose: "power", acc: ["scarf"], bio: "Schwingt sich an Ranken durch den Wald." },
  { id: "dornwald", name: "DORNWALD", g: "wald", r: 3, color: "#74c69d", skin: "#7f5539", hair: "crest", hairCol: "#2d6a4f", top: "#1b4332", pants: "#3a2a1a", build: "strong", pose: "fist", acc: ["armor"], bio: "Seine Rüstung wächst aus Dornen." },
  { id: "moosbart", name: "MOOSBART", g: "wald", r: 4, color: "#52b788", skin: "#d4a373", hair: "long", hairCol: "#606c38", top: "#283618", pants: "#3a2a1a", build: "big", pose: "guard", acc: ["staff", "glow"], bio: "Weiser Druide mit hundert Jahren Erfahrung." },
  { id: "urwald_ahn", name: "URWALD-AHN", g: "wald", r: 5, color: "#2dc653", skin: "#8b5e34", hair: "horns", hairCol: "#3a2a1a", top: "#1b4332", pants: "#081c15", build: "big", pose: "cross", acc: ["cape", "armor", "glow"], bio: "Geist des ältesten Baums der Welt." },

  // Sternen-Rat
  { id: "orbit", name: "ORBIT", g: "sterne", r: 1, color: "#cdb4db", skin: "#f1c9a5", hair: "helmet", hairCol: "#e9ecef", top: "#6d6875", pants: "#22223b", build: "slim", pose: "guard", acc: ["visor"], bio: "Junger Raumpilot auf seiner ersten Mission." },
  { id: "kometa", name: "KOMETA", g: "sterne", r: 2, color: "#ffc8dd", skin: "#c68b59", hair: "pony", hairCol: "#ff70a6", top: "#7209b7", pants: "#240046", build: "slim", pose: "fist", acc: ["scarf", "glow"], bio: "Zieht einen Schweif aus Sternenstaub hinter sich." },
  { id: "pulsar", name: "PULSAR", g: "sterne", r: 3, color: "#a0c4ff", skin: "#bdb2ff", hair: "bald", hairCol: "#000", top: "#3a0ca3", pants: "#10002b", build: "strong", pose: "power", acc: ["glow"], bio: "Sein Herz schlägt im Takt der Sterne." },
  { id: "nova", name: "NOVA", g: "sterne", r: 4, color: "#ffd6ff", skin: "#ffe5d9", hair: "long", hairCol: "#ffd60a", top: "#4361ee", pants: "#240046", build: "slim", pose: "power", acc: ["cape", "glow"], bio: "Leuchtet heller als eine Supernova." },
  { id: "galaxor", name: "GALAXOR", g: "sterne", r: 5, color: "#b8c0ff", skin: "#5e548e", hair: "crest", hairCol: "#ffd60a", top: "#231942", pants: "#10002b", build: "big", pose: "cross", acc: ["cape", "armor", "wings", "glow"], bio: "Hüter aller Galaxien und Vorsitzender des Rats." },

  // Wilde Bestien
  { id: "falko", name: "FALKO", g: "bestien", r: 1, color: "#ddb892", skin: "#e6ccb2", hair: "crest", hairCol: "#7f5539", top: "#b08968", pants: "#3a2a1a", build: "slim", pose: "guard", acc: ["wings"], bio: "Sieht Beute aus drei Kilometern Höhe." },
  { id: "tigra", name: "TIGRA", g: "bestien", r: 2, color: "#ffb703", skin: "#f4a261", hair: "ears", hairCol: "#e76f51", top: "#264653", pants: "#1b1b1e", build: "slim", pose: "fist", acc: ["tail"], bio: "Springt schneller als ein Tiger." },
  { id: "wolfram", name: "WOLFRAM", g: "bestien", r: 3, color: "#adb5bd", skin: "#ced4da", hair: "ears", hairCol: "#6c757d", top: "#343a40", pants: "#212529", build: "strong", pose: "guard", acc: ["tail", "scarf"], bio: "Heult den Mond an und rennt durch die Nacht." },
  { id: "baerenfaust", name: "BÄRENFAUST", g: "bestien", r: 4, color: "#bc6c25", skin: "#8b5e34", hair: "ears", hairCol: "#5c4033", top: "#283618", pants: "#3a2a1a", build: "big", pose: "power", acc: ["armor", "glow"], bio: "Stark wie zehn Bären zusammen." },
  { id: "drakos", name: "DRAKOS", g: "bestien", r: 5, color: "#38b000", skin: "#70e000", hair: "horns", hairCol: "#ffd60a", top: "#004b23", pants: "#002611", build: "big", pose: "cross", acc: ["wings", "tail", "armor", "glow"], bio: "Halb Mensch, halb Drache. Spuckt grünes Feuer." }
];

// ---------------------------------------------------------------------
// Comic-Zeichnung eines Kämpfers (SVG, viewBox 0 0 100 120)
// ---------------------------------------------------------------------
function drawFighter(f) {
  const OUT = "#14141c";
  const has = (a) => (f.acc || []).includes(a);
  const half = f.build === "big" ? 17 : f.build === "strong" ? 14 : 11;
  const arm = f.build === "big" ? 8 : f.build === "strong" ? 7 : 6;
  const legW = f.build === "big" ? 9 : 7.5;
  const shade = (c, p) => `color-mix(in srgb, ${c} ${p}%, #000)`;
  const sleeve = f.top;
  let back = "", front = "";

  // Aura hinter der Figur
  back += `<path d="M50 6 C58 20 66 22 70 34 C76 26 80 20 80 12 C90 30 92 48 86 64 C94 60 98 54 98 46 C102 72 92 96 72 112 L28 112 C8 96 -2 72 2 46 C2 54 6 60 14 64 C8 48 10 30 20 12 C20 20 24 26 30 34 C34 22 42 20 50 6Z" fill="${f.color}" opacity="0.38"/>`;
  if (has("glow")) back += `<ellipse cx="50" cy="66" rx="34" ry="46" fill="${f.color}" opacity="0.35"/>`;
  back += `<ellipse cx="50" cy="113" rx="28" ry="4" fill="#000" opacity="0.45"/>`;

  // Flügel, Umhang, Schwanz (hinter dem Körper)
  if (has("wings")) back += `<path d="M38 50 C20 34 8 40 4 30 C8 52 18 60 36 62 Z" fill="${shade(f.color, 70)}" stroke="${OUT}" stroke-width="1.2"/>
    <path d="M62 50 C80 34 92 40 96 30 C92 52 82 60 64 62 Z" fill="${shade(f.color, 70)}" stroke="${OUT}" stroke-width="1.2"/>`;
  if (has("cape")) back += `<path d="M${50 - half} 46 L${50 + half} 46 L${62 + half} 106 Q50 100 ${38 - half} 106 Z" fill="${shade(f.top, 55)}" stroke="${OUT}" stroke-width="1.2"/>`;
  if (has("tail")) back += `<path d="M58 74 C76 78 84 92 74 104" fill="none" stroke="${f.hairCol}" stroke-width="5" stroke-linecap="round"/>`;
  if (has("staff")) back += `<line x1="${50 + half + 10}" y1="20" x2="${50 + half + 6}" y2="112" stroke="#8d6e63" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="${50 + half + 10}" cy="20" r="5" fill="${f.color}" stroke="${OUT}" stroke-width="1"/>`;

  // Beine (breiter Stand) + Stiefel
  const legs = [[50 - 6, 72, 50 - 15, 108], [50 + 6, 72, 50 + 15, 108]];
  legs.forEach(([x1, y1, x2, y2]) => {
    front += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${OUT}" stroke-width="${legW + 2.4}" stroke-linecap="round"/>
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${f.pants}" stroke-width="${legW}" stroke-linecap="round"/>
      <path d="M${x2 - 6} ${y2 + 3} Q${x2} ${y2 - 9} ${x2 + 6} ${y2 + 3} Z" fill="${shade(f.pants, 45)}" stroke="${OUT}" stroke-width="1"/>`;
  });

  // Oberkörper
  front += `<path d="M${50 - half} 44 Q50 39 ${50 + half} 44 L${50 + half * 0.7} 74 L${50 - half * 0.7} 74 Z" fill="${f.top}" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M50 46 L50 72" stroke="${shade(f.top, 70)}" stroke-width="1"/>
    <rect x="${50 - half * 0.72}" y="70" width="${half * 1.44}" height="5" rx="1.5" fill="${shade(f.pants, 60)}" stroke="${OUT}" stroke-width="1"/>`;

  // Arme je nach Pose
  const limb = (pts) => `<polyline points="${pts}" fill="none" stroke="${OUT}" stroke-width="${arm + 2.4}" stroke-linecap="round" stroke-linejoin="round"/>
    <polyline points="${pts}" fill="none" stroke="${sleeve}" stroke-width="${arm}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fist = (x, y) => `<circle cx="${x}" cy="${y}" r="${arm * 0.62}" fill="${f.skin}" stroke="${OUT}" stroke-width="1.2"/>`;
  const L = 50 - half + 2, R = 50 + half - 2;
  if (f.pose === "power") {
    front += limb(`${L},47 ${L - 10},34 ${L - 8},18`) + fist(L - 8, 17) + limb(`${R},47 ${R + 10},34 ${R + 8},18`) + fist(R + 8, 17);
  } else if (f.pose === "cross") {
    front += limb(`${L},48 ${L - 3},60 ${R - 2},56`) + fist(R - 1, 56) + limb(`${R},48 ${R + 3},60 ${L + 2},58`) + fist(L + 1, 58);
  } else if (f.pose === "fist") {
    front += limb(`${L},48 ${L - 6},62 ${L - 2},72`) + fist(L - 2, 72) + limb(`${R},48 ${R + 14},44 ${R + 26},42`) + fist(R + 27, 42)
      + `<path d="M${R + 33} 36 L${R + 42} 32 M${R + 34} 42 L${R + 45} 42 M${R + 33} 48 L${R + 42} 52" stroke="${f.color}" stroke-width="2" stroke-linecap="round"/>`;
  } else {
    front += limb(`${L},48 ${L - 9},60 ${L + 2},62`) + fist(L + 3, 62) + limb(`${R},48 ${R + 9},60 ${R - 2},62`) + fist(R - 3, 62);
  }

  // Schulterpanzer, Schal
  if (has("armor")) front += `<ellipse cx="${50 - half}" cy="46" rx="7" ry="5" fill="${shade(f.color, 75)}" stroke="${OUT}" stroke-width="1.2"/>
    <ellipse cx="${50 + half}" cy="46" rx="7" ry="5" fill="${shade(f.color, 75)}" stroke="${OUT}" stroke-width="1.2"/>`;
  if (has("scarf")) front += `<path d="M41 40 Q50 46 59 40 L60 45 Q50 51 40 45 Z" fill="${f.color}" stroke="${OUT}" stroke-width="1"/>
    <path d="M56 45 L64 58 L58 58 Z" fill="${f.color}" stroke="${OUT}" stroke-width="1"/>`;

  // Kopf
  const hx = 50, hy = 30;
  let hairBack = "", hairFront = "";
  const hc = f.hairCol;
  switch (f.hair) {
    case "mohawk": hairFront = `<path d="M47 22 L46 6 L50 12 L52 3 L54 12 L58 8 L54 22 Z" fill="${hc}" stroke="${OUT}" stroke-width="1"/>`; break;
    case "pony": hairFront = `<path d="M41 28 Q42 18 50 18 Q59 18 59 28 Q54 23 41 28 Z" fill="${hc}" stroke="${OUT}" stroke-width="1"/>`;
      hairBack = `<path d="M57 22 Q70 24 66 44 Q62 34 56 30 Z" fill="${hc}" stroke="${OUT}" stroke-width="1"/>`; break;
    case "bun": hairFront = `<path d="M41 29 Q41 19 50 19 Q59 19 59 29 Q50 24 41 29 Z" fill="${hc}" stroke="${OUT}" stroke-width="1"/><circle cx="50" cy="16" r="5" fill="${hc}" stroke="${OUT}" stroke-width="1"/>`; break;
    case "long": hairBack = `<path d="M40 26 Q38 18 50 17 Q62 18 60 26 L64 52 Q50 48 36 52 Z" fill="${hc}" stroke="${OUT}" stroke-width="1"/>`;
      hairFront = `<path d="M41 28 Q44 19 50 19 Q57 19 59 28 Q52 22 41 28 Z" fill="${hc}"/>`; break;
    case "braid": hairFront = `<path d="M41 29 Q41 18 50 18 Q59 18 59 29 Q50 23 41 29 Z" fill="${hc}" stroke="${OUT}" stroke-width="1"/>`;
      hairBack = [0, 1, 2, 3].map(i => `<ellipse cx="${60 + i * 0.5}" cy="${34 + i * 6}" rx="3.2" ry="3.8" fill="${hc}" stroke="${OUT}" stroke-width="0.8"/>`).join(""); break;
    case "horns": hairFront = `<path d="M43 23 C38 16 36 10 40 4 C41 12 44 16 47 20 Z" fill="${hc}" stroke="${OUT}" stroke-width="1"/>
      <path d="M57 23 C62 16 64 10 60 4 C59 12 56 16 53 20 Z" fill="${hc}" stroke="${OUT}" stroke-width="1"/>`; break;
    case "helmet": hairFront = `<path d="M39 31 Q39 17 50 17 Q61 17 61 31 L58 31 Q58 22 50 22 Q42 22 42 31 Z" fill="${hc}" stroke="${OUT}" stroke-width="1.2"/>
      <rect x="48" y="14" width="4" height="6" rx="1" fill="${f.color}"/>`; break;
    case "hood": hairBack = `<path d="M37 34 Q36 14 50 14 Q64 14 63 34 L60 42 L40 42 Z" fill="${hc}" stroke="${OUT}" stroke-width="1.2"/>`; break;
    case "crest": hairFront = `<path d="M44 21 Q50 2 56 21 Q52 16 50 20 Q48 16 44 21 Z" fill="${hc}" stroke="${OUT}" stroke-width="1"/>
      <path d="M41 27 Q43 20 50 20 Q57 20 59 27 Q50 23 41 27 Z" fill="${hc}"/>`; break;
    case "short": hairFront = `<path d="M41 28 Q41 19 50 19 Q59 19 59 28 L56 24 L52 26 L48 24 L44 26 Z" fill="${hc}" stroke="${OUT}" stroke-width="1"/>`; break;
    case "ears": hairFront = `<path d="M42 24 L40 12 L48 20 Z" fill="${hc}" stroke="${OUT}" stroke-width="1"/><path d="M58 24 L60 12 L52 20 Z" fill="${hc}" stroke="${OUT}" stroke-width="1"/>
      <path d="M42 27 Q44 20 50 20 Q56 20 58 27 Q50 24 42 27 Z" fill="${hc}"/>`; break;
    default: break; // bald
  }
  const eyeCol = has("glow") ? f.color : "#ffffff";
  let face = `<circle cx="${hx}" cy="${hy}" r="9.5" fill="${f.skin}" stroke="${OUT}" stroke-width="1.5"/>
    <path d="M44.5 29 L48.5 30 L48 32 L45 31.4 Z" fill="${eyeCol}" stroke="${OUT}" stroke-width="0.6"/>
    <path d="M55.5 29 L51.5 30 L52 32 L55 31.4 Z" fill="${eyeCol}" stroke="${OUT}" stroke-width="0.6"/>
    <circle cx="47" cy="30.8" r="0.8" fill="${OUT}"/><circle cx="53" cy="30.8" r="0.8" fill="${OUT}"/>
    <path d="M44 27.2 L48.6 28.4 M56 27.2 L51.4 28.4" stroke="${OUT}" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M47.5 35.5 Q50 36.6 52.5 35.5" stroke="${OUT}" stroke-width="1" fill="none" stroke-linecap="round"/>`;
  if (has("mask")) face += `<path d="M41.5 32.5 Q50 31 58.5 32.5 L57 38 Q50 41 43 38 Z" fill="${shade(f.top, 60)}" stroke="${OUT}" stroke-width="1"/>`;
  if (has("visor")) face += `<rect x="42" y="27.5" width="16" height="5" rx="2.5" fill="${f.color}" stroke="${OUT}" stroke-width="1"/>
    <rect x="44" y="28.5" width="6" height="1.4" rx="0.7" fill="#fff" opacity="0.8"/>`;
  front += hairBack + `<rect x="47" y="37" width="6" height="6" fill="${f.skin}" stroke="${OUT}" stroke-width="1"/>` + face + hairFront;

  return `<svg class="zk-crest zk-fighter" viewBox="0 0 100 120" aria-hidden="true">${back}${front}</svg>`;
}
