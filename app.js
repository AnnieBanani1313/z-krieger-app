(function loadAppFonts() {
  const host = Array.of("fonts", "googleapis", "com").join(".");
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = `https://${host}/css2?family=Anton&family=Rajdhani:wght@600;700&display=swap`;
  document.head.appendChild(link);
})();

// Linien-Icon aus dem Icon-Set in index.html (#i-name)
function icon(name, cls = "ico") {
  return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
}

// =====================================================================
// Drache im Hintergrund der Kriegerauswahl – chinesischer Drache in weißen Konturlinien.
// Körper entlang einer geschwungenen Linie, Schuppen/Bauchplatten/Rückenflossen werden
// automatisch entlang des Körpers erzeugt; Kopf, Mähne, Beine und Schwanzquaste dazu.
// =====================================================================
(function drawSelectDragon() {
  const svg = document.querySelector(".dragon-svg");
  if (!svg) return;
  const f1 = (v) => Math.round(v * 10) / 10;
  const P = [[74, 66], [146, 60], [186, 104], [140, 160], [66, 196], [56, 254], [134, 286], [182, 334], [140, 384]];
  const N = 240, SEG = P.length - 1;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const tt = (i / N) * SEG, k = Math.min(SEG - 1, Math.floor(tt)), u = tt - k;
    const p0 = P[Math.max(0, k - 1)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(SEG, k + 2)];
    const cr = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
    pts.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]);
  }
  const tan = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  });
  const nor = tan.map(([x, y]) => [-y, x]); // +nor = Bauchseite, −nor = Rücken
  const W = pts.map((_, i) => {
    const s = i / N;
    if (s < 0.05) return 15 + (s / 0.05) * 8;
    if (s < 0.28) return 23 + ((s - 0.05) / 0.23) * 4;
    return 25 * Math.pow(1 - (s - 0.28) / 0.72, 0.6) + 2.5;
  });
  // Punkt quer über den Körper: a = −0.5 (Rücken) … +0.5 (Bauch)
  const at = (i, a, along = 0) => [pts[i][0] + nor[i][0] * a * W[i] + tan[i][0] * along, pts[i][1] + nor[i][1] * a * W[i] + tan[i][1] * along];
  const poly = (arr) => "M" + arr.map(p => `${f1(p[0])} ${f1(p[1])}`).join(" L");
  const thick = [], thin = [], fine = [];

  // Körperumriss (Rücken- und Bauchlinie) + innere Bauchlinie
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
  const body = range(6, N);
  thick.push(poly(body.map(i => at(i, -0.5))));
  thick.push(poly(body.map(i => at(i, 0.5))));
  thin.push(poly(body.map(i => at(i, 0.2))));
  // Bauchplatten
  for (let i = 10; i < N - 6; i += 5) fine.push(poly([at(i, 0.2), at(i, 0.5)]));
  // Schuppen (versetzte Reihen, Bögen zeigen zum Schwanz)
  const rows = [-0.34, -0.13, 0.08];
  rows.forEach((a, r) => {
    for (let i = 10 + (r % 2) * 3; i < N - 10; i += 6) {
      const rr = W[i] * 0.11;
      if (rr < 0.9) continue;
      const c = at(i, a);
      const p1 = [c[0] + nor[i][0] * rr, c[1] + nor[i][1] * rr];
      const p2 = [c[0] - nor[i][0] * rr, c[1] - nor[i][1] * rr];
      const q = [c[0] + tan[i][0] * rr * 1.9, c[1] + tan[i][1] * rr * 1.9];
      fine.push(`M${f1(p1[0])} ${f1(p1[1])} Q${f1(q[0])} ${f1(q[1])} ${f1(p2[0])} ${f1(p2[1])}`);
    }
  });
  // Rückenflossen (flammenartig, nach hinten geschwungen)
  for (let i = 14; i < N - 22; i += 8) {
    const len = W[i] * 0.75 + 3;
    const b1 = at(i - 3, -0.5), b2 = at(i + 3, -0.5), mid = at(i, -0.5);
    const tip = [mid[0] - nor[i][0] * len + tan[i][0] * len * 0.7, mid[1] - nor[i][1] * len + tan[i][1] * len * 0.7];
    const c1 = [mid[0] - nor[i][0] * len * 0.9 - tan[i][0] * len * 0.2, mid[1] - nor[i][1] * len * 0.9 - tan[i][1] * len * 0.2];
    thin.push(`M${f1(b1[0])} ${f1(b1[1])} Q${f1(c1[0])} ${f1(c1[1])} ${f1(tip[0])} ${f1(tip[1])} Q${f1(mid[0] - nor[i][0] * len * 0.3)} ${f1(mid[1] - nor[i][1] * len * 0.3)} ${f1(b2[0])} ${f1(b2[1])}`);
    const tip2 = [mid[0] - nor[i][0] * len * 0.6 + tan[i][0] * len * 0.25, mid[1] - nor[i][1] * len * 0.6 + tan[i][1] * len * 0.25];
    fine.push(poly([mid, tip2]));
  }
  // Beine mit Klauen und Fell-Büscheln
  [0.16, 0.36, 0.58, 0.78].forEach((s, li) => {
    const i = Math.round(s * N);
    const b = at(i, 0.45), n = nor[i], t = tan[i];
    const knee = [b[0] + n[0] * 15 - t[0] * 9, b[1] + n[1] * 15 - t[1] * 9];
    const foot = [knee[0] + n[0] * 10 - t[0] * 15, knee[1] + n[1] * 10 - t[1] * 15];
    const off = (p, d) => [p[0] + t[0] * d, p[1] + t[1] * d];
    thick.push(`M${f1(off(b, -5)[0])} ${f1(off(b, -5)[1])} Q${f1(off(knee, -3)[0])} ${f1(off(knee, -3)[1])} ${f1(off(foot, -2)[0])} ${f1(off(foot, -2)[1])}`);
    thick.push(`M${f1(off(b, 5)[0])} ${f1(off(b, 5)[1])} Q${f1(off(knee, 4)[0])} ${f1(off(knee, 4)[1])} ${f1(off(foot, 3)[0])} ${f1(off(foot, 3)[1])}`);
    for (let k = -1.5; k <= 1.5; k += 1) {
      const ang = Math.atan2(n[1] * 0.6 - t[1], n[0] * 0.6 - t[0]) + k * 0.42;
      const d = [Math.cos(ang), Math.sin(ang)];
      const tip = [foot[0] + d[0] * 9, foot[1] + d[1] * 9];
      const cc = [foot[0] + d[0] * 6 + d[1] * 3, foot[1] + d[1] * 6 - d[0] * 3];
      thin.push(`M${f1(foot[0])} ${f1(foot[1])} Q${f1(cc[0])} ${f1(cc[1])} ${f1(tip[0])} ${f1(tip[1])}`);
    }
    for (let k = 0; k < 3; k++) {
      const e = [knee[0] + t[0] * (10 + k * 3) + n[0] * (2 + k * 3), knee[1] + t[1] * (10 + k * 3) + n[1] * (2 + k * 3)];
      fine.push(`M${f1(knee[0])} ${f1(knee[1])} Q${f1(knee[0] + t[0] * 6)} ${f1(knee[1] + t[1] * 6)} ${f1(e[0])} ${f1(e[1])}`);
    }
    if (li < 2) fine.push(poly([at(i, 0.5), knee]));
  });
  // Schwanzquaste
  const e = pts[N], te = tan[N], ne = nor[N];
  for (let k = -4; k <= 4; k++) {
    const spread = k * 4.5, len = 26 - Math.abs(k) * 1.5;
    const end = [e[0] + te[0] * len + ne[0] * spread, e[1] + te[1] * len + ne[1] * spread];
    const cc = [e[0] + te[0] * len * 0.5 + ne[0] * (spread * 0.3 + 6), e[1] + te[1] * len * 0.5 + ne[1] * (spread * 0.3 + 6)];
    thin.push(`M${f1(e[0])} ${f1(e[1])} Q${f1(cc[0])} ${f1(cc[1])} ${f1(end[0])} ${f1(end[1])}`);
  }
  // Kopf in eigenem Koordinatensystem: x = nach vorn, y = nach oben
  const H = pts[6], fw = [-tan[6][0], -tan[6][1]], up = [nor[6][0] * -1, nor[6][1] * -1];
  const L = (x, y) => [H[0] + fw[0] * x + up[0] * y, H[1] + fw[1] * x + up[1] * y];
  const pth = (cmds) => cmds.map(([c, ...xy]) => {
    const out = [];
    for (let k = 0; k < xy.length; k += 2) { const p = L(xy[k], xy[k + 1]); out.push(`${f1(p[0])} ${f1(p[1])}`); }
    return c + out.join(" ");
  }).join(" ");
  thick.push(pth([["M", -2, 12], ["Q", 10, 18, 20, 15], ["Q", 30, 12, 40, 11], ["Q", 50, 10, 52, 4], ["Q", 52, -1, 45, 0], ["L", 18, -1]]));
  thick.push(pth([["M", 16, -3], ["Q", 30, -9, 44, -14], ["Q", 47, -11, 42, -7], ["L", 22, -4]]));
  thick.push(pth([["M", -2, -10], ["Q", 6, -6, 16, -3]]));
  thin.push(pth([["M", 22, -1], ["L", 25, -4], ["L", 28, -1], ["L", 31, -4], ["L", 34, -1], ["L", 37, -4], ["L", 40, -1]]));
  thin.push(pth([["M", 28, -8], ["Q", 44, -16, 58, -12], ["M", 58, -12], ["L", 62, -9], ["M", 58, -12], ["L", 61, -16]]));
  thin.push(pth([["M", 14, 13], ["Q", 20, 17, 27, 14]]));
  thick.push(pth([["M", 18, 8], ["Q", 21, 11, 24, 8], ["Q", 21, 6, 18, 8]]));
  thin.push(pth([["M", 44, 7], ["Q", 48, 10, 46, 5]]));
  thin.push(pth([["M", 10, 15], ["Q", 0, 30, -16, 36], ["M", 2, 26], ["Q", 0, 34, -4, 40], ["M", 6, 14], ["Q", -6, 24, -20, 26], ["M", -10, 23], ["Q", -14, 30, -12, 34]]));
  thin.push(pth([["M", 48, 6], ["Q", 66, 18, 52, 30], ["Q", 40, 42, 58, 52], ["M", 42, -4], ["Q", 58, -26, 44, -36], ["Q", 32, -46, 46, -58]]));
  for (let k = 0; k < 11; k++) {
    const sx = 6 - k * 1.5, sy = 12 - k * 2.4;
    const ex = -26 - k * 2.5, ey = 22 - k * 6;
    fine.push(pth([["M", sx, sy], ["Q", (sx + ex) / 2 + 2, sy + 8 - k, ex, ey]]));
  }
  for (let k = 0; k < 5; k++) fine.push(pth([["M", 34 - k * 3, -12], ["Q", 30 - k * 4, -22, 24 - k * 5, -30 - k * 2]]));

  const grp = (d, w) => `<path d="${d.join(" ")}" stroke-width="${w}"/>`;
  svg.innerHTML = `<g fill="none" stroke="#ffffff" stroke-linecap="round" stroke-linejoin="round">${grp(thick, 2.4)}${grp(thin, 1.5)}${grp(fine, 0.9)}</g>`;
})();

(function injectGameUI() {
  const style = document.createElement("style");
  style.textContent = `
    @keyframes kiShake {
      0%, 100% { transform: translate(0, 0); }
      25% { transform: translate(-6px, 4px); }
      50% { transform: translate(6px, -4px); }
      75% { transform: translate(-4px, -2px); }
    }
    @keyframes auraPulse {
      0%, 100% { filter: drop-shadow(0 0 10px var(--aura-color, #ff9900)); }
      50% { filter: drop-shadow(0 0 26px var(--aura-color, #ff9900)); }
    }
    .shake-active { animation: kiShake 0.45s ease; }
    .aura-active { animation: auraPulse 1.8s infinite; }
    .comic-stage {
      background: #101015; border: 2px solid #ff9900;
      border-radius: 12px; padding: 12px; position: relative; overflow: hidden;
    }
    .comic-badge {
      position: absolute; top: 8px; left: 8px; background: #ff9900; color: #0b0b0d;
      font-family: 'Anton', sans-serif; font-size: 0.78rem; padding: 2px 8px; border-radius: 5px;
    }
    .timer-box {
      font-family: 'Anton', sans-serif; font-size: 2.2rem; color: #ffb703;
      letter-spacing: 2px; margin: 4px 0;
    }
    .timer-btn {
      background: #1c1c24; border: 1.5px solid #ff9900; color: #ff9900;
      font-family: 'Anton', sans-serif; font-size: 1rem; padding: 6px 14px;
      border-radius: 8px; cursor: pointer;
    }
    /* .hud-strip / .hud-chip: Styles stehen jetzt in style.css */
    .trophy-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; text-align: left; }
    .trophy-item {
      background: #101015; border: 1px solid #2c2c38; border-radius: 8px; padding: 8px; opacity: 0.4;
    }
    .trophy-item.unlocked { border-color: #ffb703; opacity: 1; }
  `;
  document.head.appendChild(style);

  const modal = document.createElement("div");
  modal.id = "exercise-modal";
  modal.className = "levelup-overlay hidden";
  modal.innerHTML = `
    <div class="levelup-card" style="max-width: 360px;">
      <span id="ex-modal-tag" class="orange-tag">TECHNIK-GUIDE</span>
      <h2 id="ex-modal-title" class="tall-orange-title small">ÜBUNG</h2>
      <div class="comic-stage">
        <span class="comic-badge">COMIC-VORSCHAU</span>
        <img id="ex-comic-img" style="width:100%;height:135px;object-fit:contain;display:none;" alt="" />
        <div id="ex-comic-svg" style="height:135px;display:grid;place-items:center;"></div>
      </div>
      <p id="ex-modal-tip" class="poster-copy center" style="color:#fff;"></p>
      <div id="ex-timer-area" class="hidden">
        <div id="ex-timer-display" class="timer-box">00:20</div>
        <button id="ex-timer-start" class="timer-btn">TIMER STARTEN</button>
      </div>
      <button id="ex-complete-btn" class="tall-orange-btn">GESCHAFFT (+25 XP)</button>
      <button id="ex-close-btn" class="reset-link">Abbrechen</button>
    </div>
  `;
  document.body.appendChild(modal);

  const trophyModal = document.createElement("div");
  trophyModal.id = "trophy-modal";
  trophyModal.className = "levelup-overlay hidden";
  trophyModal.innerHTML = `
    <div class="levelup-card" style="max-width: 360px;">
      <span class="orange-tag">RUHMESHALLE</span>
      <h2 class="tall-orange-title small">TROPHÄEN</h2>
      <div id="trophy-list" class="trophy-grid"></div>
      <button id="close-trophy" class="tall-orange-btn">SCHLIESSEN</button>
    </div>
  `;
  document.body.appendChild(trophyModal);

  // HUD (Streak, Senzu, Boss, Trophäen) steht jetzt direkt in index.html.
  const stage = document.querySelector(".arena-poster-stage");
  if (stage && !document.getElementById("senzu-btn")) {
    const hud = document.createElement("div");
    hud.className = "hud-strip";
    hud.innerHTML = `
      <span id="streak-chip" class="hud-chip">🔥 0 TAGE</span>
      <button id="senzu-btn" class="hud-chip senzu-ready">🌱 SENZU (2x KI)</button>
      <button id="boss-btn" class="hud-chip">👹 BOSS-KAMPF</button>
      <button id="trophy-btn" class="hud-chip">🏆 TROPHÄEN</button>
    `;
    stage.prepend(hud);
  }
})();

const CHARACTERS = Array.of(
  { id: 1, name: "SON GOKU", attack: "SONNEN-KAMEHA", focus: "GANZKÖRPER", bio: "Furchtloser Saiyajin-Krieger.", color: "#ffb703" },
  { id: 2, name: "VEGETA", attack: "FINALER BLITZ", focus: "ARME & BRUST", bio: "Meister der Schwerkraft.", color: "#5ce1e6" },
  { id: 3, name: "KUROGANE", attack: "FLAMMEN-HIEB", focus: "REAKTION & BAUCH", bio: "High-Tech-Rüstung & Reflexe.", color: "#ff5c77" },
  { id: 4, name: "BEERUS", attack: "PHANTOM-SALVE", focus: "BAUCH & BALANCE", bio: "Lautlos wie der Wind.", color: "#c77dff" },
  { id: 5, name: "MUTEN ROSHI", attack: "SUPERNOVA", focus: "GANZKÖRPER", bio: "Seine goldene Energie strahlt.", color: "#ffe66d" },
  { id: 6, name: "PICCOLO", attack: "TITANEN-WALL", focus: "ARME & BAUCH", bio: "Verteidiger mit Ki-Schild.", color: "#48cae4" },
  { id: 7, name: "KRILLIN", attack: "DONNER-SPRINT", focus: "BEINE & SPEED", bio: "Extrem wendig & schnell.", color: "#ff9e5e" },
  { id: 8, name: "BOJACK", attack: "GLETSCHER-STRAHL", focus: "BAUCH-KRAFT", bio: "Bleibt unter Druck eiskalt.", color: "#72efdd" },
  { id: 9, name: "JIREN", attack: "MAGMA-FAUST", focus: "BRUST & SCHULTERN", bio: "Glühende Kampf-Aura.", color: "#ff6b6b" },
  { id: 10, name: "SON GOHAN", attack: "KOMETEN-REGEN", focus: "GANZKÖRPER", bio: "Kosmische Sprungkraft.", color: "#b8c0ff" },
  { id: 11, name: "GOLDEN FREEZER", attack: "HELIOS-WELLE", focus: "AUSDAUER", bio: "Zieht Kraft aus der Sonne.", color: "#ffd166" },
  { id: 12, name: "BROLY", attack: "ECLIPSE-SCHLAG", focus: "ARME & RÜCKEN", bio: "Einzelgänger mit Wucht.", color: "#80ffdb" },
  { id: 13, name: "TRUNKS", attack: "WIRBELSTURM", focus: "BEINE & AGILITÄT", bio: "Beherrscht den Himmel.", color: "#64dfdf" },
  { id: 14, name: "GOGETA", attack: "OMEGA-URKNALL", focus: "ALLE BEREICHE", bio: "Meister aller Techniken.", color: "#ff758f" },
  { id: 15, name: "TENSHINHAN", attack: "OMEGA-STURM", focus: "BEINE & KRAFT", bio: "Smaragdgrüne Natur-Energie.", color: "#52e588" }
);

const STAGE_RULES = Array.of(
  { stage: 1, minLevel: 1 }, { stage: 2, minLevel: 2 },
  { stage: 3, minLevel: 4 }, { stage: 4, minLevel: 6 }, { stage: 5, minLevel: 8 }
);

const BOSS_CHALLENGES = Array.of(
  { title: "BOSS: SCHWERKRAFT 50x G", sub: "Kombi-Prüfung · Doppel-XP", xp: 120, power: 3000, pose: "plank", sec: 30, isBoss: true, tip: "10 Kniebeugen + 30 Sek. Plank!" },
  { title: "BOSS: MEISTER-PRÜFUNG", sub: "Endboss · Doppel-XP", xp: 140, power: 3500, pose: "benchpress", sec: 25, isBoss: true, tip: "10x Hantelbank-Drücken + 25s Boxen!" },
  { title: "BOSS: GALAXIE-TURNIER", sub: "Finale · Doppel-XP", xp: 160, power: 4000, pose: "jump", sec: 30, isBoss: true, tip: "15 Ausfallschritte + 30s Sprünge!" }
);

const TROPHIES = Array.of(
  { id: "t1", icon: "bolt", name: "ERWACHEN", desc: "Stufe 2 erreicht" },
  { id: "t2", icon: "flame", name: "10.000 KI", desc: "10.000 Ki gesammelt" },
  { id: "t3", icon: "boss", name: "BOSS-JÄGER", desc: "Ersten Boss besiegt" },
  { id: "t4", icon: "calendar", name: "DISZIPLIN", desc: "3 Tage Streak" },
  { id: "t5", icon: "core", name: "BAUCH-STAHL", desc: "Bauch Level 3" },
  { id: "t6", icon: "crown", name: "TEAM-LEADER", desc: "5 Krieger trainiert" }
);
   const BODY_WORKOUTS = {
  arms: {
    label: "TRAINING: ARME & HANTELBANK",
    easy: Array.of(
      { title: "12x Kurzhantel-Curls", sub: "Einfach · Hantel-Power", xp: 25, power: 450, pose: "dumbbellcurl", tip: "Hantel ruhig beugen & strecken." },
      { title: "10x Knie-Liegestütze", sub: "Einfach · Basis", xp: 25, power: 400, pose: "kneepushup", tip: "Knie auf Boden, Rücken gerade." },
      { title: "20 Sek. Schattenboxen", sub: "Einfach · Ki-Fäuste", xp: 20, power: 350, pose: "punch", sec: 20, tip: "Schnelle Schläge nach vorn!" }
    ),
    advanced: Array.of(
      { title: "12x Hantelbank-Drücken", sub: "Profi · Brust & Arme", xp: 50, power: 1000, pose: "benchpress", tip: "Gewicht über der Brust hochdrücken!" },
      { title: "12x Echte Liegestütze", sub: "Profi · Kamehameha", xp: 45, power: 900, pose: "pushup", tip: "Körper wie ein Brett spannen." },
      { title: "10x Dips am Stuhl", sub: "Profi · Trizeps", xp: 45, power: 950, pose: "dips", tip: "Po dicht am Stuhl absenken." }
    ),
    master: Array.of(
      { title: "16x Schweres Bankdrücken", sub: "Meister · 100x G Hantel", xp: 90, power: 2400, pose: "benchpress", tip: "Kontrolliert absenken & hoch!" },
      { title: "22x Tiefe Liegestütze", sub: "Meister · 100x G", xp: 80, power: 2000, pose: "pushup", tip: "Kurz vor Boden abstoppen." },
      { title: "15x Hantel-Schulterdrücken", sub: "Meister · Final-Ki", xp: 85, power: 2200, pose: "dumbbellcurl", tip: "Hanteln über den Kopf stemmen!" }
    )
  },
  core: {
    label: "TRAINING: BAUCH & RUMPF",
    easy: Array.of(
      { title: "20 Sek. Plank", sub: "Einfach · Bauch-Schild", xp: 25, power: 450, pose: "plank", sec: 20, tip: "Bauch und Po fest anspannen!" },
      { title: "10x Crunches", sub: "Einfach · Körpermitte", xp: 25, power: 400, pose: "situp", tip: "Schultern kontrolliert rollen." }
    ),
    advanced: Array.of(
      { title: "40 Sek. Plank", sub: "Profi · Goldene Aura", xp: 45, power: 950, pose: "plank", sec: 40, tip: "Ruhig weiteratmen & halten." },
      { title: "16x Hantel-Russian-Twists", sub: "Profi · Saiyajin-Bauch", xp: 50, power: 1000, pose: "dumbbellcurl", tip: "Mit Gewicht von links nach rechts drehen." }
    ),
    master: Array.of(
      { title: "70 Sek. Plank", sub: "Meister · Abwehr", xp: 85, power: 2200, pose: "plank", sec: 70, tip: "Unzerstörbare Bauch-Spannung!" },
      { title: "25x Beinheben", sub: "Meister · Götter-Bauch", xp: 80, power: 2100, pose: "legraise", tip: "Beine gestreckt langsam heben." }
    )
  },
  legs: {
    label: "TRAINING: BEINE & SPRUNGKRAFT",
    easy: Array.of(
      { title: "15x Kniebeugen", sub: "Einfach · Fester Stand", xp: 25, power: 450, pose: "squat", tip: "Po weit nach hinten schieben." },
      { title: "25 Sek. Hampelmänner", sub: "Einfach · Speed", xp: 20, power: 350, pose: "jump", sec: 25, tip: "Leichtfüßig auf Fußballen." }
    ),
    advanced: Array.of(
      { title: "20x Hantel-Kniebeugen", sub: "Profi · 10x Schwerkraft", xp: 50, power: 1000, pose: "squat", tip: "Hantel vor der Brust halten & tief beugen." },
      { title: "14x Ausfallschritte", sub: "Profi · Ausweichen", xp: 45, power: 900, pose: "lunge", tip: "Großer Schritt nach vorn." }
    ),
    master: Array.of(
      { title: "15x Sprung-Kniebeugen", sub: "Meister · Raketen-Start", xp: 85, power: 2300, pose: "jump", tip: "Explosiv abspringen!" },
      { title: "45 Sek. Wandsitzen", sub: "Meister · 100x G", xp: 80, power: 2100, pose: "wallsit", sec: 45, tip: "Knie im 90-Grad-Winkel." }
    )
  }
};

let state = JSON.parse(localStorage.getItem("zwarriors_neon_v10")) || {
  level: 1, xp: 0, powerLevel: 0,
  carouselIndex: 0, selectedChar: 1,
  selectedStage: 1, selectedPart: "arms",
  difficulty: "easy",
  partXP: { arms: 0, core: 0, legs: 0 },
  streak: 0, lastTrainDate: "",
  senzuDate: "", senzuActive: false,
  bossCounter: 0, bossWins: 0,
  testedChars: Array.of()
};

let activeExercise = null;
let timerInterval = null;

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function showScreen(id) {
  Array.of("intro-screen", "select-screen", "detail-screen", "arena-screen").forEach(s => {
    document.getElementById(s).classList.toggle("hidden", s !== id);
  });
}

let sharedAudioCtx = null;
function getAudioCtx() {
  if (!sharedAudioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx && sharedAudioCtx.state === "suspended") sharedAudioCtx.resume();
  return sharedAudioCtx;
}

document.addEventListener("touchstart", getAudioCtx, { passive: true });
document.addEventListener("click", getAudioCtx, { passive: true });

function playSound(mode = "click") {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (mode === "select") {
      Array.of(780, 1180).forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        gain.gain.setValueAtTime(0.18, now + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.005, now + idx * 0.06 + 0.08);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + idx * 0.06); osc.stop(now + idx * 0.06 + 0.09);
      });
      return;
    }
    if (mode === "done" || mode === "stageup" || mode === "levelup") {
      if (navigator.vibrate) navigator.vibrate(Array.of(50, 30, 90));
      const freqs = mode === "stageup" ? Array.of(220, 330, 440, 660, 990) : Array.of(330, 440, 660, 880);
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);
        gain.gain.setValueAtTime(0.22, now + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.07 + 0.28);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + idx * 0.07); osc.stop(now + idx * 0.07 + 0.3);
      });
      return;
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.16);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.19);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.2);
  } catch (e) {}
}
// Aussehen der Krieger für die Übungs-Animationen (nach den Figuren-Bildern c*_s1)
// hair: spiky | flame | wild | smooth | bald | ears | turban | bandana | dome
// face: Extras am Kopf (dots, thirdEye, beard, shades) · body: Extras am Körper (cape, shell, pads)
const FIGHTER_LOOKS = {
  1:  { hair: "spiky",  hairCol: "#1a1a1f", top: "#ff8c1a", top2: "#e8650a", belt: "#1d3fa0", pants: "#ff8c1a", shoe: "#2a54c8", band: "#2a54c8" },
  2:  { hair: "flame",  hairCol: "#15151c", top: "#24357a", top2: "#16204d", belt: "#d9b450", pants: "#24357a", shoe: "#f2f2f2", shoeLen: 24, arm: "#24357a", glove: "#f4f4f4" },
  3:  { hair: "spiky",  hairCol: "#cfc6ee", top: "#b01e35", top2: "#6b1020", belt: "#2a2a33", pants: "#b01e35", shoe: "#eeeeee", shoeLen: 20, arm: "#2a2a33", glove: "#2a2a33", band: "#eeeeee" },
  4:  { hair: "ears",   skin: "#9b7fd1", top: "#9b7fd1", top2: "#7e64b8", belt: "#2a3f8f", pants: "#3d8fd1", shoe: "#6b4a2b", arm: "#9b7fd1", band: "#d4a72c" },
  5:  { hair: "bald",   face: ["beard", "shades"], body: ["shell"], skin: "#f1c7a0", top: "#ff9a2e", top2: "#e5771a", belt: null, pants: "#e8e8e8", shin: ["#f1c7a0", 42, 46], shoe: "#3aa84a", shoeLen: 10 },
  6:  { hair: "turban", body: ["cape"], skin: "#6fbf4a", top: "#4b2f86", top2: "#3a2370", belt: "#3d8fd1", pants: "#4b2f86", shoe: "#8a5a2b", arm: "#6fbf4a", band: "#c0392b" },
  8:  { hair: "bandana", hairCol: "#f07a2a", skin: "#3fb8a8", top: "#5a3a2a", top2: "#3d4a63", belt: "#1e1e22", pants: "#2f9e93", shoe: "#1f3a36", shoeLen: 22, arm: "#3fb8a8", band: "#e0782a" },
  9:  { hair: "bald",   skin: "#d4cfe0", top: "#1c1c22", top2: "#d42a2a", belt: "#1c1c22", pants: "#1c1c22", shoe: "#d42a2a", shoeLen: 24, arm: "#d42a2a", band: "#eeeeee", glove: "#eeeeee" },
  7:  { hair: "bald",   face: ["dots"], top: "#ff8c1a", top2: "#e8650a", belt: "#2a54c8", pants: "#ff8c1a", shoe: "#1a1a22", band: "#2a54c8" },
  10: { hair: "spiky",  hairCol: "#111114", top: "#4b3a9a", top2: "#3a2c80", belt: "#a82a2a", pants: "#4b3a9a", shoe: "#8a5a2b", band: "#7b3fb0" },
  12: { hair: "wild",   hairCol: "#15151a", body: ["pads"], top: "#5a2a7a", top2: "#43205c", belt: "#7bbf3a", beltW: 8, pants: "#5a2a7a", shoe: "#8a9a8a", shoeLen: 22, band: "#c0c0c8" },
  11: { hair: "dome",   skin: "#e2b445", top: "#f0cc5a", top2: "#b8862a", belt: null, pants: "#d9a93a", shin: ["#7b4fc0", 46, 8], shoe: "#c99a30", arm: "#e2b445", glove: "#9b6fd0" },
  14: { hair: "wild",   hairCol: "#d9381e", body: ["pads"], padsCol: "#f4a52a", top: "#e9b48a", top2: "#3a2a2a", belt: "#2a54c8", pants: "#e8e8e8", shin: ["#2a54c8", 70, 16], shoe: "#1a1a22", arm: "#7a2a26", band: "#1a1a22" },
  13: { hair: "smooth", hairCol: "#c4a8e8", top: "#3f7ac8", top2: "#2c5ea8", belt: "#d9a441", pants: "#3c434d", shoe: "#e0a830", shoeLen: 22, arm: "#3f7ac8" },
  15: { hair: "bald",   face: ["thirdEye"], top: "#2f8a3e", top2: "#23702f", belt: "#b5382c", pants: "#2f8a3e", shin: ["#eeeeee", 74, 12], shoe: "#1f2f6a", band: "#5a3a8a" }
};

function getFighterLook(charObj) {
  const base = {
    hair: "spiky", hairCol: "#1a1a1f", skin: "#f4c095",
    top: charObj.color || "#ff9900", top2: "#e85d04", belt: "#1d3557",
    pants: "#1d3557", shoe: "#141418", shoeLen: 15, beltW: 0,
    face: Array.of(), body: Array.of()
  };
  const look = Object.assign(base, Reflect.get(FIGHTER_LOOKS, charObj.id) || {});
  if (!look.arm) look.arm = look.skin;
  return look;
}

// Animierte Übungs-Figuren (SVG/SMIL) im Stil der bisherigen Comic-Bildchen.
// Jede Pose pendelt weich zwischen Startpose (a) und Endpose (b).
// Aussehen (Haare, Haut, Kleidung) richtet sich nach dem gewählten Krieger.
function getComicSVG(pose) {
  const cObj = CHARACTERS.find(c => c.id === state.selectedChar) || CHARACTERS.at(0);
  const auraCol = cObj.color || "#ff9900";
  const look = getFighterLook(cObj);
  const OUT = "#141418";
  const EASE = `calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"`;

  const anim = (attr, a, b, dur) => a === b ? "" :
    `<animate attributeName="${attr}" values="${a};${b};${a}" dur="${dur}" repeatCount="indefinite" ${EASE}/>`;
  const moveAnim = (a, b, dur) => (a[0] === b[0] && a[1] === b[1]) ? "" :
    `<animateTransform attributeName="transform" type="translate" values="${a[0]},${a[1]};${b[0]},${b[1]};${a[0]},${a[1]}" dur="${dur}" repeatCount="indefinite" ${EASE}/>`;

  // Linienzug, a/b müssen gleich viele Punkte haben.
  // Optional nur ein Abschnitt (in % der Länge) – für Schuhe, Gürtel, Handschuhe usw.
  const seg = (a, b, col, w, dur, from = null, len = null, cap = null) => {
    const part = from === null ? "" : ` pathLength="100" stroke-dasharray="${len} 200" stroke-dashoffset="${-from}"`;
    const lc = cap || (from === null ? "round" : "butt");
    return `<polyline points="${a}" stroke="${col}" stroke-width="${w}" stroke-linecap="${lc}" stroke-linejoin="round" fill="none"${part}>${anim("points", a, b, dur)}</polyline>`;
  };
  // Bein: Hose + Schuh (+ optional Unterschenkel-Farbe). footFirst = Linie beginnt am Fuß.
  const leg = (a, b, w, dur, footFirst = false) => {
    const sl = look.shoeLen;
    let out = seg(a, b, look.pants, w, dur);
    if (look.shin) {
      const [col, from, len] = look.shin;
      out += seg(a, b, col, w - 2, dur, footFirst ? 100 - from - len : from, len);
    }
    // Schuh mit runder Spitze: am Fußende runden Abschluss nachzeichnen
    return out + seg(a, b, look.shoe, w + 1, dur, footFirst ? 0 : 100 - sl, sl)
      + seg(a, b, look.shoe, w + 1, dur, footFirst ? 0 : 99.5, 0.5, "round");
  };
  // Oberkörper: Oberteil + Gürtel (+ Umhang/Panzer/Schulterpolster). hipFirst = Linie beginnt an der Hüfte.
  const torso = (a, b, w, dur, hipFirst = false) => {
    let out = "";
    if (look.body.includes("cape")) out += seg(a, b, "#e8eef5", w + 7, dur);
    if (look.body.includes("shell")) out += seg(a, b, "#7b4bb0", w + 9, dur);
    out += seg(a, b, "url(#giGrad)", w, dur);
    if (look.belt) {
      const bl = 10 + (look.beltW || 0);
      out += seg(a, b, look.belt, w + 1, dur, hipFirst ? 0 : 100 - bl, bl);
    }
    if (look.body.includes("pads")) out += seg(a, b, look.padsCol || "#9ad64a", w + 5, dur, hipFirst ? 86 : 0, 14);
    return out;
  };
  // Arm: Ärmel/Haut + Armband + Handschuh/Hand (Hand liegt immer am Linienende)
  const arm = (a, b, w, dur, dim = false) => {
    let out = seg(a, b, look.arm, w, dur);
    if (look.band) out += seg(a, b, look.band, w + 1, dur, 68, 10);
    out += seg(a, b, look.glove || look.skin, w, dur, 82, 18)
      + seg(a, b, look.glove || look.skin, w, dur, 99.5, 0.5, "round");
    return dim ? `<g opacity="0.78">${out}</g>` : out;
  };

  const faceFx = () => {
    let fx = "";
    if (look.face.includes("dots")) fx += Array.of(-1.5, 2, 5.5).map(x => `<circle cx="${x}" cy="-4" r="0.9" fill="#b5652e"/>`).join("");
    if (look.face.includes("thirdEye")) fx += `<ellipse cx="2" cy="-3.5" rx="2.2" ry="1.4" fill="#ffffff" stroke="${OUT}" stroke-width="0.6"/><circle cx="2" cy="-3.5" r="0.8" fill="${OUT}"/>`;
    if (look.face.includes("beard")) fx += `<path d="M-5,5 Q2,22 9,5 Z" fill="#e6e6e6" stroke="#9a9a9a" stroke-width="0.6"/><path d="M-5,-3 L-1,-4 M5,-4 L9,-3" stroke="#e6e6e6" stroke-width="1.6" stroke-linecap="round"/>`;
    if (look.face.includes("shades")) fx += `<rect x="-5" y="-0.5" width="14" height="4" rx="1" fill="#2a4fb0" stroke="#d62828" stroke-width="1.2"/>`;
    return fx;
  };
  const headShape = () => {
    const face = `<circle cx="2" cy="2" r="9" fill="${look.skin}" stroke="${OUT}" stroke-width="1.5"/>`;
    const hairPoly = (pts) => `<polygon points="${pts}" fill="${look.hairCol}" stroke="${auraCol}" stroke-width="1.2" stroke-linejoin="round"/>`;
    switch (look.hair) {
      case "flame":
        return hairPoly("-9,-2 -13,-18 -6,-13 -7,-31 0,-19 4,-36 8,-20 13,-28 13,-4") + face;
      case "wild":
        return hairPoly("-11,8 -21,-2 -13,-7 -23,-19 -9,-15 -11,-30 0,-18 6,-32 10,-17 23,-24 15,-7 23,3 13,6") + face;
      case "smooth":
        return face + `<path d="M-8,7 C-12,-7 -6,-11 2,-11 C11,-11 16,-6 12,7 L9,1 L3,-5 L-2,1 Z" fill="${look.hairCol}" stroke="${OUT}" stroke-width="1"/>`;
      case "ears":
        return `<polygon points="-7,-2 -12,-25 0,-6" fill="${look.skin}" stroke="${OUT}" stroke-width="1.2" stroke-linejoin="round"/>
          <polygon points="4,-6 15,-25 11,-1" fill="${look.skin}" stroke="${OUT}" stroke-width="1.2" stroke-linejoin="round"/>
          ${face}<circle cx="13.5" cy="-14" r="1.4" fill="#d4a72c"/>`;
      case "turban":
        return `<polygon points="-6,1 -15,-5 -6,-3" fill="${look.skin}" stroke="${OUT}" stroke-width="1"/>
          <polygon points="10,1 19,-5 10,-3" fill="${look.skin}" stroke="${OUT}" stroke-width="1"/>
          ${face}<path d="M-8,-1 C-8,-12 12,-12 12,-1 Z" fill="#f2f2f2" stroke="${OUT}" stroke-width="1"/>
          <circle cx="2" cy="-8.5" r="2.4" fill="#6a3fa0"/>`;
      case "bandana":
        return `<path d="M-7,-3 C-15,3 -13,12 -18,17 C-9,15 -7,9 -5,4 Z" fill="${look.hairCol}" stroke="${OUT}" stroke-width="0.8"/>
          <path d="M11,-3 C19,3 17,12 22,17 C13,15 11,9 9,4 Z" fill="${look.hairCol}" stroke="${OUT}" stroke-width="0.8"/>
          <polygon points="-6,1 -15,-5 -6,-3" fill="${look.skin}" stroke="${OUT}" stroke-width="1"/>
          <polygon points="10,1 19,-5 10,-3" fill="${look.skin}" stroke="${OUT}" stroke-width="1"/>
          ${face}<path d="M-8,-1 C-8,-12 12,-12 12,-1 Z" fill="#eeeeee" stroke="${OUT}" stroke-width="1"/>
          <path d="M11,-5 L20,-9 L18,-2 Z" fill="#eeeeee" stroke="${OUT}" stroke-width="0.8"/>`;
      case "dome": // goldener Kopf mit lila Kuppel und lila Mundpartie
        return `${face}<path d="M-7,-1 C-7,-11 11,-11 11,-1 C7,-4 -3,-4 -7,-1 Z" fill="#6a3fb0" stroke="${OUT}" stroke-width="0.8"/>
          <path d="M-3,6 Q2,11.5 7,6 Q2,8 -3,6 Z" fill="#9b6fd0"/>`;
      case "bald":
        return face;
      default: // spiky
        return hairPoly("-10,-6 -22,-18 -6,-13 -12,-28 0,-16 6,-30 10,-15 22,-22 12,-8 20,-2 8,2") + face;
    }
  };
  // Kopf: a/b = [x, y, drehung]
  const head = (a, b, dur) => {
    const ra = a[2] || 0, rb = b[2] || 0;
    const rot = ra === rb ? "" :
      `<animateTransform attributeName="transform" type="rotate" values="${ra};${rb};${ra}" dur="${dur}" repeatCount="indefinite" ${EASE}/>`;
    return `<g transform="translate(${a[0]},${a[1]})">${moveAnim(a, b, dur)}<g transform="rotate(${ra})">${rot}${headShape()}${faceFx()}</g></g>`;
  };
  // Gegenstand bewegen (Hantel usw.), Inhalt ist um (0,0) gezeichnet
  const mover = (a, b, content, dur) =>
    `<g transform="translate(${a[0]},${a[1]})">${moveAnim(a, b, dur)}${content}</g>`;
  // Zittern für Halte-Übungen
  const tremble = (content) =>
    `<g><animateTransform attributeName="transform" type="translate" values="0,0;0.8,-0.4;-0.7,0.3;0,0" dur="0.35s" repeatCount="indefinite"/>${content}</g>`;
  // Aufsteigende Ki-Funken für Halte-Übungen
  const sparks = Array.of([70, 0], [130, 0.6], [200, 1.2]).map(([x, delay]) =>
    `<circle cx="${x}" cy="100" r="2.2" fill="${auraCol}" opacity="0">
      <animate attributeName="cy" values="100;30" dur="1.8s" begin="${delay}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;0.9;0" dur="1.8s" begin="${delay}s" repeatCount="indefinite"/>
    </circle>`).join("");

  const dumbbell = `<line x1="-11" y1="0" x2="11" y2="0" stroke="#adb5bd" stroke-width="5"/>
    <rect x="-15" y="-8" width="7" height="16" rx="2" fill="${auraCol}"/><rect x="8" y="-8" width="7" height="16" rx="2" fill="${auraCol}"/>`;
  const barbell = `<line x1="-28" y1="0" x2="28" y2="0" stroke="#adb5bd" stroke-width="5" stroke-linecap="round"/>
    <rect x="-32" y="-12" width="10" height="24" rx="2" fill="${auraCol}"/><rect x="22" y="-12" width="10" height="24" rx="2" fill="${auraCol}"/>`;

  const bg = `<defs>
    <radialGradient id="kiAura" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${auraCol}" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="${auraCol}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="giGrad" gradientUnits="userSpaceOnUse" x1="60" y1="20" x2="200" y2="110">
      <stop offset="0%" stop-color="${look.top}"/>
      <stop offset="100%" stop-color="${look.top2}"/>
    </linearGradient>
  </defs>
  <ellipse cx="130" cy="70" rx="95" ry="48" fill="url(#kiAura)">
    <animate attributeName="opacity" values="0.65;1;0.65" dur="2.2s" repeatCount="indefinite"/>
    <animate attributeName="rx" values="92;102;92" dur="2.2s" repeatCount="indefinite"/>
  </ellipse>
  <line x1="20" y1="112" x2="240" y2="112" stroke="#3a3a48" stroke-width="3" stroke-linecap="round"/>`;

  // viewBox oben erweitert, damit die Haarspitzen nicht abgeschnitten werden
  const wrap = (inner) => `<svg viewBox="0 -16 260 141" width="235" height="128" role="img" aria-label="Übungs-Animation">${bg}${inner}</svg>`;

  const builders = {
    benchpress: () => { const d = "2s"; return wrap(`
      <rect x="65" y="84" width="115" height="10" rx="4" fill="#4a4e69"/>
      <line x1="80" y1="94" x2="80" y2="112" stroke="#8d99ae" stroke-width="6"/>
      <line x1="165" y1="94" x2="165" y2="112" stroke="#8d99ae" stroke-width="6"/>
      ${leg("155,80 185,84 195,110", "155,80 185,84 195,110", 12, d)}
      ${torso("95,78 155,78", "95,78 155,78", 15, d)}
      ${arm("116,74 121,54 126,36", "116,74 106,62 126,52", 9, d)}
      ${mover([126, 34], [126, 50], barbell, d)}
      ${head([78, 72, -80], [78, 72, -80], d)}`); },

    dumbbellcurl: () => { const d = "1.6s"; return wrap(`
      ${leg("120,76 112,108", "120,76 112,108", 13, d)}
      ${leg("132,76 140,108", "132,76 140,108", 13, d)}
      ${torso("126,40 126,76", "126,40 126,76", 18, d)}
      ${arm("130,46 134,70 138,92", "130,46 134,70 152,52", 9, d)}
      ${mover([139, 95], [154, 49], dumbbell, d)}
      ${head([126, 23, 0], [126, 22, 0], d)}`); },

    pushup: () => { const d = "1.8s"; return wrap(`
      ${leg("48,106 108,84", "48,106 108,98", 13, d, true)}
      ${torso("108,84 166,62", "108,98 168,92", 16, d, true)}
      ${arm("164,64 164,86 164,108", "166,92 150,98 164,108", 9, d)}
      ${head([184, 54, 18], [188, 86, 8], d)}`); },

    kneepushup: () => { const d = "1.8s"; return wrap(`
      ${leg("42,92 84,106 122,80", "42,92 84,106 124,94", 13, d, true)}
      ${torso("122,80 172,60", "124,94 176,90", 16, d, true)}
      ${arm("170,62 168,86 170,108", "174,90 156,98 170,108", 9, d)}
      ${head([188, 52, 18], [192, 84, 8], d)}`); },

    dips: () => { const d = "1.8s"; return wrap(`
      <polyline points="55,110 55,64 95,64 95,110" stroke="#555" stroke-width="5" fill="none"/>
      ${leg("124,84 162,86 184,108", "124,100 160,94 184,108", 13, d)}
      ${torso("116,46 124,84", "116,62 124,100", 16, d)}
      ${arm("116,48 104,56 92,64", "116,64 98,56 92,64", 8, d)}
      ${head([116, 30, 0], [116, 46, 0], d)}`); },

    plank: () => { const d = "2.6s"; return wrap(sparks + tremble(`
      ${leg("45,104 112,88", "45,104 112,86", 13, d, true)}
      ${torso("112,88 176,73", "112,86 176,72", 16, d, true)}
      ${arm("172,76 168,104 190,104", "172,75 168,104 190,104", 9, d)}
      ${head([194, 68, 12], [194, 67, 12], d)}`)); },

    situp: () => { const d = "1.8s"; return wrap(`
      ${leg("126,104 156,78 182,106", "126,104 156,78 182,106", 13, d)}
      ${torso("126,104 88,104", "126,104 106,62", 17, d, true)}
      ${head([74, 102, -85], [100, 46, -20], d)}`); },

    legraise: () => { const d = "2s"; return wrap(`
      ${arm("70,109 110,110", "70,109 110,110", 8, d)}
      ${torso("68,104 124,104", "68,104 124,104", 16, d)}
      ${leg("124,104 184,102", "124,104 166,46", 13, d)}
      ${head([52, 98, -75], [52, 98, -75], d)}`); },

    squat: () => { const d = "1.8s"; return wrap(`
      ${leg("130,70 132,90 130,110", "116,84 146,88 132,110", 13, d)}
      ${torso("130,36 130,70", "124,50 116,84", 17, d)}
      ${arm("130,44 156,48", "124,56 160,56", 9, d)}
      ${head([130, 20, 0], [127, 34, 8], d)}`); },

    lunge: () => { const d = "1.8s"; return wrap(`
      ${leg("124,70 108,90 98,110", "122,84 100,104 76,108", 12, d)}
      ${leg("124,70 142,90 150,110", "122,84 150,84 150,110", 13, d)}
      ${torso("124,38 124,70", "122,52 122,84", 17, d)}
      ${arm("124,44 118,62", "122,58 116,76", 8, d)}
      ${head([124, 22, 0], [122, 36, 0], d)}`); },

    wallsit: () => { const d = "2.6s"; return wrap(`
      <line x1="94" y1="-6" x2="94" y2="112" stroke="${auraCol}" stroke-width="5" stroke-linecap="round"/>
      ${sparks}${tremble(`
      ${leg("104,76 146,76 146,108", "104,77 146,77 146,108", 13, d)}
      ${torso("104,38 104,76", "104,39 104,77", 17, d)}
      ${arm("106,46 138,48", "106,47 138,49", 9, d)}
      ${head([106, 22, 0], [106, 23, 0], d)}`)}`); },

    punch: () => { const d = "0.9s"; return wrap(`
      ${leg("104,76 86,108", "104,76 86,108", 13, d)}
      ${leg("108,76 130,108", "108,76 130,108", 13, d)}
      ${arm("106,44 140,42 172,40", "106,44 122,54 130,40", 8, d, true)}
      ${torso("106,40 106,76", "106,40 106,76", 18, d)}
      ${arm("108,48 124,58 132,44", "108,48 141,47 174,46", 9, d)}
      <polygon points="188,44 218,34 208,44 218,54" fill="${auraCol}">
        <animate attributeName="opacity" values="1;0;1;0;1" keyTimes="0;0.25;0.5;0.75;1" dur="${d}" repeatCount="indefinite"/>
      </polygon>
      ${head([106, 24, 0], [108, 24, 3], d)}`); },

    jump: () => { const d = "0.9s"; return wrap(`
      ${leg("130,70 126,90 124,110", "130,64 114,86 104,108", 12, d)}
      ${leg("130,70 134,90 136,110", "130,64 146,86 156,108", 12, d)}
      ${torso("130,36 130,70", "130,30 130,64", 17, d)}
      ${arm("130,42 120,58 118,72", "130,36 114,22 104,8", 8, d)}
      ${arm("130,42 140,58 142,72", "130,36 146,22 156,8", 8, d)}
      ${head([130, 20, 0], [130, 14, 0], d)}`); },

    // ----- Weitere Bewegungen für den Übungs-Pool (signature-workouts.js) -----
    shoulderpress: () => { const d = "1.8s"; return wrap(`
      ${leg("122,76 116,108", "122,76 116,108", 13, d)}
      ${leg("132,76 138,108", "132,76 138,108", 13, d)}
      ${torso("127,40 127,76", "127,40 127,76", 18, d)}
      ${arm("123,46 108,46 108,30", "123,46 116,26 116,6", 8, d, true)}
      ${mover([108, 28], [116, 4], dumbbell, d)}
      ${arm("131,46 146,46 146,30", "131,46 138,26 138,6", 9, d)}
      ${mover([146, 28], [138, 4], dumbbell, d)}
      ${head([127, 23, 0], [127, 23, 0], d)}`); },

    lateralraise: () => { const d = "2s"; return wrap(`
      ${leg("122,76 116,108", "122,76 116,108", 13, d)}
      ${leg("132,76 138,108", "132,76 138,108", 13, d)}
      ${torso("127,40 127,76", "127,40 127,76", 18, d)}
      ${arm("123,46 118,66 116,86", "123,46 102,46 82,46", 8, d, true)}
      ${mover([116, 88], [80, 46], dumbbell, d)}
      ${arm("131,46 136,66 138,86", "131,46 152,46 172,46", 9, d)}
      ${mover([138, 88], [174, 46], dumbbell, d)}
      ${head([127, 23, 0], [127, 23, 0], d)}`); },

    armcircle: () => { const d = "0.7s"; return wrap(sparks + `
      ${leg("122,76 116,108", "122,76 116,108", 13, d)}
      ${leg("132,76 138,108", "132,76 138,108", 13, d)}
      ${torso("127,40 127,76", "127,40 127,76", 18, d)}
      ${arm("123,46 103,48 82,50", "123,46 103,42 82,36", 8, d, true)}
      ${arm("131,46 151,48 172,50", "131,46 151,42 172,36", 9, d)}
      ${head([127, 23, 0], [127, 23, 0], d)}`); },

    shouldertap: () => { const d = "1.2s"; return wrap(`
      ${leg("45,104 112,88", "45,104 112,88", 13, d, true)}
      ${torso("112,88 176,73", "112,88 176,74", 16, d, true)}
      ${arm("170,77 166,104 186,104", "170,77 166,104 186,104", 8, d, true)}
      ${arm("174,75 172,104 194,104", "174,75 160,88 166,76", 9, d)}
      ${head([194, 68, 12], [194, 69, 12], d)}`); },

    sideplank: () => { const d = "2.4s"; return wrap(sparks + tremble(`
      ${leg("52,108 116,88", "52,108 116,84", 13, d, true)}
      ${torso("116,88 168,64", "116,84 168,62", 16, d, true)}
      ${arm("166,66 168,88 170,108", "166,64 168,88 170,108", 9, d)}
      ${arm("168,64 170,42 172,20", "168,62 170,40 172,18", 8, d, true)}
      ${head([186, 56, 24], [186, 54, 24], d)}`)); },

    bicycle: () => { const d = "1.2s"; return wrap(`
      ${leg("126,104 152,82 178,96", "126,104 154,96 186,98", 13, d)}
      ${leg("126,104 156,96 188,98", "126,104 150,80 176,94", 12, d)}
      ${torso("126,104 98,90", "126,104 100,82", 17, d, true)}
      ${arm("102,86 116,80 128,86", "102,80 120,74 134,80", 8, d)}
      ${head([86, 84, -60], [88, 74, -45], d)}`); },

    twist: () => { const d = "1.4s"; return wrap(`
      ${leg("120,104 146,86 170,94", "120,104 146,86 170,94", 13, d)}
      ${torso("120,104 102,68", "120,104 102,68", 17, d, true)}
      ${arm("104,74 122,86 140,88", "104,74 92,90 80,96", 9, d)}
      ${mover([142, 88], [78, 96], dumbbell, d)}
      ${head([96, 52, -10], [94, 52, -22], d)}`); },

    flutter: () => { const d = "0.6s"; return wrap(`
      ${arm("70,109 110,110", "70,109 110,110", 8, d)}
      ${torso("68,104 124,104", "68,104 124,104", 16, d)}
      ${leg("124,104 184,98", "124,104 182,84", 13, d)}
      ${leg("124,104 182,86", "124,104 184,98", 12, d)}
      ${head([52, 98, -75], [52, 98, -75], d)}`); },

    hollow: () => { const d = "2.4s"; return wrap(sparks + tremble(`
      ${arm("72,98 50,90 30,84", "72,98 50,89 30,83", 8, d)}
      ${torso("72,100 124,106", "72,99 124,106", 16, d)}
      ${leg("124,106 184,94", "124,106 184,93", 13, d)}
      ${head([60, 92, -70], [60, 91, -70], d)}`)); },

    mountain: () => { const d = "0.7s"; return wrap(`
      ${leg("45,104 80,96 112,88", "128,104 142,92 112,88", 13, d, true)}
      ${leg("130,104 144,92 112,88", "45,104 80,96 112,88", 12, d, true)}
      ${torso("112,88 176,73", "112,88 176,73", 16, d, true)}
      ${arm("172,76 168,104 190,104", "172,76 168,104 190,104", 9, d)}
      ${head([194, 68, 12], [194, 68, 12], d)}`); },

    deadbug: () => { const d = "2s"; return wrap(`
      ${torso("72,106 124,106", "72,106 124,106", 16, d)}
      ${arm("80,102 82,80 84,58", "80,102 62,94 42,94", 8, d)}
      ${leg("124,106 132,80 158,80", "124,106 156,102 188,102", 13, d)}
      ${head([56, 100, -75], [56, 100, -75], d)}`); },

    superman: () => { const d = "2s"; return wrap(`
      ${torso("94,106 152,106", "94,104 152,106", 16, d)}
      ${leg("152,106 212,106", "152,106 210,92", 13, d)}
      ${arm("96,104 74,106 52,106", "96,102 74,96 52,88", 8, d)}
      ${head([82, 98, 85], [80, 92, 75], d)}`); },

    bridge: () => { const d = "2s"; return wrap(`
      ${arm("72,109 112,110", "72,109 112,110", 8, d)}
      ${torso("70,106 124,104", "70,106 124,82", 16, d)}
      ${leg("124,104 150,80 162,108", "124,82 152,72 162,108", 13, d)}
      ${head([54, 102, -80], [54, 102, -80], d)}`); },

    calfraise: () => { const d = "1.4s"; return wrap(`
      ${leg("122,76 120,108", "122,68 120,100", 13, d)}
      ${leg("132,76 134,108", "132,68 134,100", 13, d)}
      ${torso("127,40 127,76", "127,32 127,68", 18, d)}
      ${arm("123,46 120,64 118,80", "123,38 120,56 118,72", 8, d, true)}
      ${arm("131,46 134,64 136,80", "131,38 134,56 136,72", 9, d)}
      ${head([127, 23, 0], [127, 15, 0], d)}`); },

    sidelunge: () => { const d = "1.8s"; return wrap(`
      ${leg("124,70 112,90 104,110", "122,84 104,94 96,110", 13, d)}
      ${leg("128,70 140,90 148,110", "126,84 152,97 178,110", 12, d)}
      ${torso("126,38 126,70", "124,52 124,84", 17, d)}
      ${arm("126,46 140,58", "124,60 140,72", 9, d)}
      ${head([126, 22, 0], [124, 36, 0], d)}`); },

    highknees: () => { const d = "0.5s"; return wrap(`
      ${leg("126,72 124,92 124,110", "126,72 146,74 144,94", 13, d)}
      ${leg("132,72 148,74 146,94", "132,72 134,92 134,110", 12, d)}
      ${torso("129,38 129,72", "129,36 129,70", 17, d)}
      ${arm("127,44 116,58 126,66", "127,44 140,58 150,48", 8, d, true)}
      ${arm("131,44 144,58 152,48", "131,44 118,58 128,66", 9, d)}
      ${head([129, 22, 0], [129, 20, 0], d)}`); },

    stepup: () => { const d = "2s"; return wrap(`
      <rect x="140" y="86" width="64" height="26" rx="3" fill="#4a4e69"/>
      ${leg("116,76 114,94 112,110", "136,52 150,70 160,86", 13, d)}
      ${leg("122,76 132,82 156,86", "140,52 140,70 140,86", 13, d)}
      ${torso("118,40 118,76", "138,16 138,52", 17, d)}
      ${arm("118,46 112,62 112,76", "138,22 132,38 132,52", 8, d)}
      ${head([118, 23, 0], [138, -1, 0], d)}`); },

    hipplank: () => { const d = "2s"; return wrap(`
      ${leg("45,104 112,88", "45,104 116,62", 13, d, true)}
      ${torso("112,88 176,73", "116,62 176,73", 16, d, true)}
      ${arm("172,76 168,104 190,104", "172,76 168,104 190,104", 9, d)}
      ${head([194, 68, 12], [196, 74, 30], d)}`); },

    kneetuck: () => { const d = "1.6s"; return wrap(`
      ${torso("112,104 94,70", "112,104 98,68", 17, d, true)}
      ${leg("112,104 150,90 178,96", "112,104 130,78 142,92", 13, d)}
      ${arm("98,76 92,94 96,108", "100,74 94,92 98,108", 8, d)}
      ${head([88, 54, -15], [92, 52, -8], d)}`); }
  };
  return (Reflect.get(builders, pose) || builders.punch)();
}

const _croppedCache = new Map();

// Dauerhafter Speicher für fertig freigestellte Krieger-Bilder (IndexedDB):
// beim ersten Mal wird gerechnet, danach erscheinen die Bilder sofort.
// Nach Änderungen am Freistellen oder an den Bilddateien die Versionsnummer erhöhen.
const IMG_CACHE_DB = "zk-bilder-v1";
const _imgDb = new Promise(resolve => {
  // Antwortet der Speicher nicht (blockiert/kaputt), ohne ihn weitermachen
  setTimeout(() => resolve(null), 2000);
  try {
    const req = indexedDB.open(IMG_CACHE_DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore("imgs");
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    req.onerror = () => resolve(null);
    req.onblocked = () => resolve(null);
  } catch (e) { resolve(null); }
});
function _idbGet(key) {
  return _imgDb.then(db => new Promise(resolve => {
    if (!db) return resolve(null);
    setTimeout(() => resolve(null), 1500);
    try {
      const r = db.transaction("imgs").objectStore("imgs").get(key);
      r.onsuccess = () => resolve(r.result || null);
      r.onerror = () => resolve(null);
    } catch (e) { resolve(null); }
  }));
}
function _idbPut(key, blob) {
  _imgDb.then(db => {
    if (!db) return;
    try { db.transaction("imgs", "readwrite").objectStore("imgs").put(blob, key); } catch (e) {}
  });
}

// Weiche Kanten für Leuchteffekte (Flammen, Blitze, Aura-Schimmer):
// In Randnähe wird die Deckkraft daraus berechnet, wie stark ein Pixel vom Hintergrund abweicht
// (schwarz: Helligkeit, weiß: Abstand zu Weiß), statt hart abzuschneiden.
// Weiter innen bleibt der Krieger voll deckend, damit Anzüge und Gesichter nicht durchscheinen.
function softenGlowEdges(d, bg, w, h, onWhite = false, lightAura = false, keepSoft = false) {
  const n = w * h;
  const FEATHER = Math.max(6, Math.round(Math.max(w, h) * 0.03));
  const dist = new Uint16Array(n);
  const q = new Int32Array(n);
  let head = 0, tail = 0;
  for (let p = 0; p < n; p++) {
    if (bg[p]) continue;
    const x = p % w;
    if ((x > 0 && bg[p - 1]) || (x < w - 1 && bg[p + 1]) || (p >= w && bg[p - w]) || (p < n - w && bg[p + w])) {
      dist[p] = 1; q[tail++] = p;
    }
  }
  while (head < tail) {
    const p = q[head++];
    const dp = dist[p];
    if (dp >= FEATHER) continue;
    const x = p % w;
    const nd = dp + 1;
    if (x > 0 && !bg[p - 1] && !dist[p - 1]) { dist[p - 1] = nd; q[tail++] = p - 1; }
    if (x < w - 1 && !bg[p + 1] && !dist[p + 1]) { dist[p + 1] = nd; q[tail++] = p + 1; }
    if (p >= w && !bg[p - w] && !dist[p - w]) { dist[p - w] = nd; q[tail++] = p - w; }
    if (p < n - w && !bg[p + w] && !dist[p + w]) { dist[p + w] = nd; q[tail++] = p + w; }
  }
  for (let p = 0; p < n; p++) {
    const dp = dist[p];
    if (!dp) continue;
    const i = p * 4;
    if (keepSoft && d[i + 3] < 200) continue; // schon weicher Rand aus der Bilddatei
    const ramp = Math.pow(dp / FEATHER, 2);
    if (onWhite) {
      // Pixel = Farbe über Weiß gemischt -> Farbe und Deckkraft zurückrechnen
      const mn = Math.min(d[i], d[i + 1], d[i + 2]);
      // Faktor 4: helle Farben (Pastell, weiße Auren) bleiben kräftig, nur fast-weißer Schimmer wird durchsichtig
      const dev = 255 - mn;
      const a = Math.max(Math.min(1, (dev / 255) * 4), ramp);
      if (a >= 1) continue;
      const inv = 1 / Math.max(a, 0.01);
      d[i] = Math.max(0, 255 - (255 - d[i]) * inv);
      d[i + 1] = Math.max(0, 255 - (255 - d[i + 1]) * inv);
      d[i + 2] = Math.max(0, 255 - (255 - d[i + 2]) * inv);
      // fast weiße Reste (eingeschlossener Hintergrund) weich ausblenden statt grauem Dunst
      const fade = (ramp >= 1 || lightAura) ? 1 : Math.min(1, Math.max(0, (dev - 22) / 20));
      d[i + 3] = Math.min(d[i + 3], Math.round(Math.max(a * fade, ramp) * 255));
      continue;
    }
    const mx = Math.max(d[i], d[i + 1], d[i + 2]);
    const a = Math.max(mx / 255, ramp);
    if (a >= 1) continue;
    const inv = 1 / Math.max(a, 0.01);
    d[i] = Math.min(255, d[i] * inv);
    d[i + 1] = Math.min(255, d[i + 1] * inv);
    d[i + 2] = Math.min(255, d[i + 2] * inv);
    d[i + 3] = Math.round(a * 255);
  }
}

// Weißer Hintergrund, der ganz von Flammen umschlossen ist (Löcher in der Aura):
// größere rein weiße Flächen ebenfalls als Hintergrund markieren. Kleine Glanzlichter bleiben.
function removeEnclosedWhite(d, bg, w, h) {
  const n = w * h;
  const MIN_AREA = Math.round(n * 0.0015);
  const seen = new Uint8Array(n);
  const comp = new Int32Array(n);
  const isPure = (p) => { const i = p * 4; return d[i] > 248 && d[i + 1] > 248 && d[i + 2] > 248; };
  const ok = (o) => !seen[o] && !bg[o] && isPure(o);
  for (let s = 0; s < n; s++) {
    if (bg[s] || seen[s] || !isPure(s)) continue;
    let len = 0, head = 0;
    seen[s] = 1; comp[len++] = s;
    while (head < len) {
      const p = comp[head++];
      const x = p % w;
      if (x > 0 && ok(p - 1)) { seen[p - 1] = 1; comp[len++] = p - 1; }
      if (x < w - 1 && ok(p + 1)) { seen[p + 1] = 1; comp[len++] = p + 1; }
      if (p >= w && ok(p - w)) { seen[p - w] = 1; comp[len++] = p - w; }
      if (p < n - w && ok(p + w)) { seen[p + w] = 1; comp[len++] = p + w; }
    }
    if (len >= MIN_AREA) {
      for (let k = 0; k < len; k++) { bg[comp[k]] = 1; d[comp[k] * 4 + 3] = 0; }
    }
  }
}

// Reiner Rechenteil des Freistellens (läuft im Web Worker, notfalls im Hauptstrang).
// Verändert die Pixel in d und gibt den Zuschnitt [minX, minY, maxX, maxY] zurück, oder null.
function cleanPixels(d, w, h, baseName) {
    const r0 = d[0], g0 = d[1], b0 = d[2], a0 = d[3];
    // Schon freigestellte Bilder (transparente Ecke) haben oft weiße Säume vom Original-Hintergrund:
    // die behandeln wir wie weißen Hintergrund, mit der vorhandenen Transparenz als Startfläche.
    // Stufe 1 hat keine Flammen/Aura: dort nur normal ausschneiden, damit z. B. Köpfe am
    // oberen Bildrand (Piccolo, Bojack, Jiren) nicht halb durchsichtig werden.
    const hasAura = !/_s1$/.test(baseName);
    let isTransparent = a0 < 20 && hasAura;
    if (isTransparent) {
      // Viel Weiß in der Figur selbst (z. B. weißer Gi): Bild lieber unverändert lassen
      let solid = 0, light = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 200) continue;
        solid++;
        if (Math.min(d[i], d[i + 1], d[i + 2]) > 200) light++;
      }
      if (!solid || light / solid > 0.12) isTransparent = false;
    }
    const isWhite = (a0 > 200 && r0 > 215 && g0 > 215 && b0 > 215) || isTransparent;
    const isBlack = a0 > 200 && r0 < 45 && g0 < 45 && b0 < 45;
    if (isWhite || isBlack) {
      const vis = new Uint8Array(w * h);
      const q = new Int32Array(w * h);
      let head = 0, tail = 0;
      const push = (p) => {
        if (vis[p]) return;
        const i = p * 4;
        if (isTransparent) {
          if (d[i + 3] < 16) { vis[p] = 1; q[tail++] = p; return; }
          if (d[i + 3] < 200) return; // vorhandener weicher Glüh-Rand: nicht anfassen
        }
        if (isWhite) {
          const mn = Math.min(d[i], d[i + 1], d[i + 2]);
          if (mn > 220) { vis[p] = 1; q[tail++] = p; }
          else if (mn > 190) { d[i + 3] = Math.min(d[i + 3], (224 - mn) * 8); }
        } else {
          const mx = Math.max(d[i], d[i + 1], d[i + 2]);
          if (mx < 36) { vis[p] = 1; q[tail++] = p; }
          else if (mx < 62) { d[i + 3] = Math.min(d[i + 3], (mx - 34) * 9); }
        }
      };
      for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
      while (head < tail) {
        const p = q[head++];
        d[p * 4 + 3] = 0;
        const x = p % w;
        if (x < w - 1) push(p + 1);
        if (x > 0) push(p - 1);
        if (p < (h - 1) * w) push(p + w);
        if (p >= w) push(p - w);
      }
      // Helle (weiße) Auren erkennen: dort keine weißen Flächen entfernen, nur weich auslaufen lassen
      let lightAura = false;
      if (isWhite && hasAura) {
        let fg = 0, light = 0;
        for (let p = 0; p < w * h; p++) {
          if (vis[p]) continue;
          fg++;
          const i = p * 4;
          if (Math.min(d[i], d[i + 1], d[i + 2]) > 200) light++;
        }
        lightAura = fg > 0 && light / fg > 0.12;
        if (!lightAura) removeEnclosedWhite(d, vis, w, h);
      }
      if (hasAura) softenGlowEdges(d, vis, w, h, isWhite, lightAura, isTransparent);
    }
    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 20) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }
    return (maxX > minX && maxY > minY) ? [minX, minY, maxX, maxY] : null;
}

// Web Worker fürs Freistellen: rechnet neben der App her, damit Animationen
// (z. B. die Comic-Figuren im Training) auf dem Handy nicht einfrieren.
let _cleanWorker = null;
const _cleanJobs = new Map();
let _cleanJobId = 0;
function _getCleanWorker() {
  if (_cleanWorker !== null) return _cleanWorker;
  try {
    if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined" || typeof createImageBitmap === "undefined") throw new Error("kein Worker");
    const src = [softenGlowEdges, removeEnclosedWhite, cleanPixels].map(f => f.toString()).join("\n") + `
self.onmessage = async (e) => {
  const { id, bmp, baseName } = e.data;
  try {
    const w = bmp.width, h = bmp.height;
    const cv = new OffscreenCanvas(w, h);
    const ctx = cv.getContext("2d");
    ctx.drawImage(bmp, 0, 0);
    if (bmp.close) bmp.close();
    const img = ctx.getImageData(0, 0, w, h);
    const box = cleanPixels(img.data, w, h, baseName);
    if (!box) { self.postMessage({ id, blob: null }); return; }
    ctx.putImageData(img, 0, 0);
    const cw = box[2] - box[0] + 1, ch = box[3] - box[1] + 1;
    const out = new OffscreenCanvas(cw, ch);
    out.getContext("2d").drawImage(cv, box[0], box[1], cw, ch, 0, 0, cw, ch);
    self.postMessage({ id, blob: await out.convertToBlob({ type: "image/png" }) });
  } catch (err) { self.postMessage({ id, blob: null, error: String(err) }); }
};`;
    const worker = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
    worker.onmessage = (e) => {
      const done = _cleanJobs.get(e.data.id);
      if (done) { _cleanJobs.delete(e.data.id); done(e.data); }
    };
    worker.onerror = () => {
      _cleanWorker = false;
      _cleanJobs.forEach(done => done({ blob: null, error: "worker" }));
      _cleanJobs.clear();
    };
    _cleanWorker = worker;
  } catch (e) { _cleanWorker = false; }
  return _cleanWorker;
}

// Ersatzweg ohne Worker (ältere Browser): gleiche Rechnung im Hauptstrang
function _cleanOnMain(imgEl, baseName) {
  return new Promise(resolve => {
    try {
      const w = imgEl.naturalWidth, h = imgEl.naturalHeight;
      if (!w || !h) return resolve(null);
      const cv = document.createElement("canvas");
      cv.width = w; cv.height = h;
      const ctx = cv.getContext("2d");
      ctx.drawImage(imgEl, 0, 0);
      const img = ctx.getImageData(0, 0, w, h);
      const box = cleanPixels(img.data, w, h, baseName);
      if (!box) return resolve(null);
      ctx.putImageData(img, 0, 0);
      const cw = box[2] - box[0] + 1, ch = box[3] - box[1] + 1;
      const out = document.createElement("canvas");
      out.width = cw; out.height = ch;
      out.getContext("2d").drawImage(cv, box[0], box[1], cw, ch, 0, 0, cw, ch);
      out.toBlob(blob => resolve(blob), "image/png");
    } catch (e) { resolve(null); }
  });
}

const _cleanPending = new Map();
function _cleanToBlob(imgEl, baseName) {
  if (_cleanPending.has(baseName)) return _cleanPending.get(baseName);
  const job = (async () => {
    const worker = _getCleanWorker();
    if (worker) {
      try {
        const bmp = await createImageBitmap(imgEl);
        const res = await new Promise(resolve => {
          const id = ++_cleanJobId;
          _cleanJobs.set(id, resolve);
          worker.postMessage({ id, bmp, baseName }, [bmp]);
        });
        if (!res.error) return res.blob;
      } catch (e) {}
    }
    return _cleanOnMain(imgEl, baseName);
  })();
  _cleanPending.set(baseName, job);
  job.finally(() => _cleanPending.delete(baseName));
  return job;
}

// Stellt ein geladenes Krieger-Bild frei (asynchron) und setzt danach das fertige Bild ein.
function cleanImageBg(imgEl, baseName) {
  if (_croppedCache.has(baseName)) {
    imgEl.dataset.cleaned = baseName;
    imgEl.classList.add("clean-alpha");
    imgEl.src = _croppedCache.get(baseName);
    return Promise.resolve();
  }
  return _cleanToBlob(imgEl, baseName).then(blob => {
    if (blob && !_croppedCache.has(baseName)) {
      _croppedCache.set(baseName, URL.createObjectURL(blob));
      _idbPut(baseName, blob);
    }
    if (imgEl.dataset.targetBase !== baseName) return;
    imgEl.dataset.cleaned = baseName;
    if (_croppedCache.has(baseName)) {
      imgEl.classList.add("clean-alpha");
      imgEl.src = _croppedCache.get(baseName);
    }
  });
}

function loadSmartImage(imgEl, baseName, onFail, onSuccess, skipStore) {
  if (!imgEl) return;
  imgEl.dataset.targetBase = baseName;
  if (_croppedCache.has(baseName)) {
    imgEl.dataset.cleaned = baseName;
    imgEl.classList.add("clean-alpha");
    imgEl.src = _croppedCache.get(baseName);
    imgEl.style.display = "block";
    if (onSuccess) onSuccess();
    return;
  }
  imgEl.removeAttribute("src");
  imgEl.style.display = "none";
  imgEl.classList.remove("clean-alpha");
  imgEl.dataset.cleaned = "";
  // Krieger-Bild schon einmal freigestellt? Dann aus dem Speicher holen statt neu zu rechnen.
  // Krieger (c…) und nachgelieferte Kämpfer-Bilder (k_…) werden freigestellt
  const cleanable = /^(c\d|k_)/.test(baseName);
  if (cleanable && !skipStore) {
    _idbGet(baseName).then(blob => {
      if (imgEl.dataset.targetBase !== baseName) return;
      if (blob && !_croppedCache.has(baseName)) _croppedCache.set(baseName, URL.createObjectURL(blob));
      loadSmartImage(imgEl, baseName, onFail, onSuccess, true);
    });
    return;
  }
  imgEl.onload = () => {
    if (imgEl.dataset.targetBase !== baseName) return;
    if (cleanable && imgEl.dataset.cleaned !== baseName) {
      // Bild bleibt versteckt, bis es freigestellt ist; danach feuert onload erneut
      cleanImageBg(imgEl, baseName).then(() => {
        if (imgEl.dataset.targetBase !== baseName || imgEl.classList.contains("clean-alpha")) return;
        imgEl.style.display = "block"; // ließ sich nicht freistellen: Original zeigen
        if (onSuccess) onSuccess();
      });
      return;
    }
    imgEl.style.display = "block";
    if (onSuccess) onSuccess();
  };
  imgEl.onerror = () => {
    if (imgEl.dataset.targetBase !== baseName) return;
    imgEl.onerror = () => {
      if (imgEl.dataset.targetBase !== baseName) return;
      imgEl.style.display = "none";
      imgEl.removeAttribute("src");
      if (onFail) onFail();
    };
    imgEl.src = `${baseName}.jpg`;
  };
  imgEl.src = `${baseName}.png`;
}

setTimeout(() => {
  CHARACTERS.forEach(c => {
    const pre = new Image();
    loadSmartImage(pre, `c${c.id}_s1`);
  });
}, 350);
function getMaxUnlockedStage(lvl) {
  let max = 1;
  STAGE_RULES.forEach(s => { if (lvl >= s.minLevel) max = s.stage; });
  return max;
}

function updateStaggeredCarousel() {
  const total = CHARACTERS.length;
  const idxCurr = (state.carouselIndex + total) % total;
  const idxPrev = (idxCurr - 1 + total) % total;
  const idxNext = (idxCurr + 1) % total;
  const cPrev = CHARACTERS.at(idxPrev), cCurr = CHARACTERS.at(idxCurr), cNext = CHARACTERS.at(idxNext);

  document.getElementById("select-power").textContent = state.powerLevel.toLocaleString("de-DE");
  // Kartenfarbe als Variable: die schräge Kartenform wird per CSS (::before) gezeichnet
  document.getElementById("card-prev").style.setProperty("--card-col", cPrev.color);
  document.getElementById("card-curr").style.setProperty("--card-col", cCurr.color);
  document.getElementById("card-next").style.setProperty("--card-col", cNext.color);
  document.getElementById("name-curr").textContent = cCurr.name;
  document.getElementById("lvl-curr").textContent = `LVL ${state.level}`;
  document.getElementById("evo-curr").textContent = `STUFE · ${getMaxUnlockedStage(state.level)}`;
  document.getElementById("fb-prev").textContent = `#${String(cPrev.id).padStart(2, "0")}`;
  document.getElementById("fb-curr").textContent = `#${String(cCurr.id).padStart(2, "0")}`;
  document.getElementById("fb-next").textContent = `#${String(cNext.id).padStart(2, "0")}`;

  const trio = Array.of(cPrev, cCurr, cNext);
  Array.of("prev", "curr", "next").forEach((pos, i) => {
    const charObj = trio.at(i);
    const fb = document.getElementById(`fb-${pos}`);
    const im = document.getElementById(`img-${pos}`);
    fb.style.display = "grid";
    loadSmartImage(im, `c${charObj.id}_s1`, () => { fb.style.display = "grid"; }, () => { fb.style.display = "none"; });
  });
  document.getElementById("scroll-thumb").style.transform = `translateY(${(idxCurr / (total - 1)) * 34}px)`;
}

function stepCarousel(dir) {
  state.carouselIndex = (state.carouselIndex + dir + CHARACTERS.length) % CHARACTERS.length;
  playSound("click");
  updateStaggeredCarousel();
}

let touchStartY = 0, isSwiping = false;
const carouselEl = document.getElementById("staggered-carousel");
carouselEl.addEventListener("touchstart", e => {
  if (e.touches && e.touches.length > 0) { touchStartY = e.touches.item(0).clientY; isSwiping = true; }
}, { passive: true });
carouselEl.addEventListener("touchmove", e => { if (isSwiping) e.preventDefault(); }, { passive: false });
carouselEl.addEventListener("touchend", e => {
  if (!isSwiping || !e.changedTouches || e.changedTouches.length === 0) return;
  isSwiping = false;
  const diff = touchStartY - e.changedTouches.item(0).clientY;
  if (Math.abs(diff) > 25) stepCarousel(diff > 0 ? 1 : -1);
});

document.getElementById("card-prev").addEventListener("click", () => stepCarousel(-1));
document.getElementById("card-next").addEventListener("click", () => stepCarousel(1));
// Antippen wählt den Krieger und geht direkt ins Training (ohne Detail-Zwischenschritt)
document.getElementById("card-curr").addEventListener("click", () => {
  state.selectedChar = CHARACTERS.at(state.carouselIndex).id;
  playSound("levelup");
  updateUI();
  renderWorkouts();
  showScreen("arena-screen");
});

function openCharacterDetails(charId) {
  const c = CHARACTERS.find(item => item.id === charId) || CHARACTERS.at(0);
  state.selectedChar = c.id;
  document.getElementById("detail-num").textContent = String(c.id).padStart(3, "0");
  document.getElementById("detail-name").textContent = c.name;
  document.getElementById("detail-bio").textContent = c.bio;
  document.getElementById("detail-attack").textContent = c.attack;
  document.getElementById("detail-focus").textContent = c.focus;
  const imgEl = document.getElementById("detail-img");
  const phEl = document.getElementById("detail-placeholder");
  document.getElementById("detail-placeholder-code").textContent = `c${c.id}_s1.png`;
  phEl.classList.add("hidden");
  loadSmartImage(imgEl, `c${c.id}_s1`, () => phEl.classList.remove("hidden"));
  showScreen("detail-screen");
}
function openExerciseModal(ex) {
  activeExercise = ex;
  clearInterval(timerInterval);
  playSound("select");
  const mult = state.senzuActive ? 2 : 1;
  document.getElementById("ex-modal-tag").textContent = ex.isBoss ? "BOSS-HERAUSFORDERUNG" : "TECHNIK-GUIDE";
  document.getElementById("ex-modal-title").textContent = ex.title;
  document.getElementById("ex-modal-tip").textContent = ex.tip || "Volle Körperspannung!";
  document.getElementById("ex-complete-btn").textContent = `GESCHAFFT (+${ex.xp * mult} XP)`;

  const imgEl = document.getElementById("ex-comic-img");
  const svgEl = document.getElementById("ex-comic-svg");
  svgEl.innerHTML = getComicSVG(ex.pose || "punch");
  // Die Comic-Figur zeigt, wie die Übung geht: sie läuft deshalb immer, auch wenn das Handy
  // "Animationen entfernen" meldet (sonst steht sie z. B. auf manchen Pixel-Handys still).
  svgEl.querySelector("svg")?.unpauseAnimations?.();
  svgEl.style.display = "grid";
  loadSmartImage(imgEl, `ex_${ex.pose || "punch"}`, () => { svgEl.style.display = "grid"; }, () => { svgEl.style.display = "none"; });

  const timerArea = document.getElementById("ex-timer-area");
  const timerDisp = document.getElementById("ex-timer-display");
  const timerBtn = document.getElementById("ex-timer-start");

  if (ex.sec) {
    let remaining = ex.sec;
    timerArea.classList.remove("hidden");
    const fmt = (s) => {
      const t = Math.max(0, s);
      return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
    };
    timerDisp.textContent = fmt(remaining);
    timerBtn.textContent = "TIMER STARTEN";
    timerBtn.onclick = () => {
      clearInterval(timerInterval);
      remaining = ex.sec; // Neustart beginnt immer von vorn
      timerDisp.textContent = fmt(remaining);
      timerBtn.textContent = "NEU STARTEN";
      timerInterval = setInterval(() => {
        remaining -= 1;
        timerDisp.textContent = fmt(remaining);
        if (remaining <= 0) {
          clearInterval(timerInterval);
          timerDisp.textContent = "FERTIG!";
          timerBtn.textContent = "NEU STARTEN";
          playSound("levelup");
          remaining = ex.sec;
        }
      }, 1000);
    };
  } else {
    timerArea.classList.add("hidden");
  }
  document.getElementById("exercise-modal").classList.remove("hidden");
}

// Nur Anzeige: Icon pro Übungsart (pose), siehe Icon-Set in index.html
const WORKOUT_ICONS = {
  dumbbellcurl: "dumbbell", benchpress: "barbell", pushup: "pushup", kneepushup: "pushup",
  dips: "chair", punch: "glove", plank: "timer", situp: "rotate", legraise: "legraise",
  squat: "squat", lunge: "steps", jump: "jump", wallsit: "wall"
};

function renderWorkouts() {
  const activePart = state.selectedPart === "core" ? BODY_WORKOUTS.core : (state.selectedPart === "legs" ? BODY_WORKOUTS.legs : BODY_WORKOUTS.arms);
  document.getElementById("selected-part-title").textContent = activePart.label;
  const list = document.getElementById("workout-list");
  list.innerHTML = "";
  const exercises = state.difficulty === "master" ? activePart.master : (state.difficulty === "advanced" ? activePart.advanced : activePart.easy);
  exercises.forEach(ex => {
    const btn = document.createElement("button");
    btn.className = "workout-card";
    const exIcon = icon(WORKOUT_ICONS[ex.pose] || "dumbbell");
    btn.innerHTML = `<span class="workout-ico">${exIcon}</span><div class="workout-text"><div class="workout-title">${ex.title}</div><div class="workout-sub">${ex.sub}</div></div><span class="xp-tag">+${ex.xp} XP</span>`;
    btn.addEventListener("click", () => openExerciseModal(ex));
    list.appendChild(btn);
  });
  document.querySelectorAll(".body-hotspot").forEach(spot => spot.classList.toggle("active", spot.dataset.part === state.selectedPart));
  document.querySelectorAll(".stat-box").forEach(box => box.classList.toggle("active-box", box.dataset.partBox === state.selectedPart));
  document.querySelectorAll(".diff-tab").forEach(tab => tab.classList.toggle("active", tab.dataset.diff === state.difficulty));
}

function renderTrophies() {
  const coreLvl = 1 + Math.floor((state.partXP.core || 0) / 60);
  const unlockedMap = {
    t1: state.level >= 2, t2: state.powerLevel >= 10000, t3: (state.bossWins || 0) >= 1,
    t4: (state.streak || 0) >= 3, t5: coreLvl >= 3, t6: (state.testedChars || Array.of()).length >= 5
  };
  const grid = document.getElementById("trophy-list");
  if (!grid) return;
  grid.innerHTML = "";
  TROPHIES.forEach(t => {
    const ok = !!Reflect.get(unlockedMap, t.id);
    const div = document.createElement("div");
    div.className = `trophy-item ${ok ? "unlocked" : ""}`;
    div.innerHTML = `<div class="trophy-name">${icon(ok ? t.icon : "lock")}<span>${t.name}</span></div><div class="trophy-desc">${t.desc}</div>`;
    grid.appendChild(div);
  });
}

function triggerKiImpact(intense = false) {
  const charObj = CHARACTERS.find(c => c.id === state.selectedChar) || CHARACTERS.at(0);
  const col = charObj.color || "#ff9900";
  const flash = document.createElement("div");
  flash.className = "ki-screen-flash";
  flash.style.setProperty("--wave-col", col);
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 450);

  const scanner = document.querySelector(".fighter-scanner");
  if (scanner) {
    const wave = document.createElement("div");
    wave.className = "ki-shockwave";
    wave.style.setProperty("--wave-col", col);
    scanner.appendChild(wave);
    setTimeout(() => wave.remove(), 700);
  }
  const arena = document.getElementById("arena-screen");
  if (arena && intense) {
    arena.classList.remove("mega-shake-active");
    void arena.offsetWidth;
    arena.classList.add("mega-shake-active");
  }
}
function completeExercise(gainedXP, gainedPower) {
  const oldMax = getMaxUnlockedStage(state.level);
  const mult = state.senzuActive ? 2 : 1;
  const finalXP = gainedXP * mult;
  const finalPower = gainedPower * mult;
  if (state.senzuActive) state.senzuActive = false;

  const today = getTodayKey();
  if (state.lastTrainDate !== today) {
    const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    state.streak = state.lastTrainDate === yest ? (state.streak || 0) + 1 : 1;
    state.lastTrainDate = today;
  }
  if (!Array.isArray(state.testedChars)) state.testedChars = Array.of();
  if (!state.testedChars.includes(state.selectedChar)) state.testedChars.push(state.selectedChar);

  state.xp += finalXP;
  state.powerLevel += finalPower;
  const prevPartXP = Reflect.get(state.partXP, state.selectedPart) || 0;
  Reflect.set(state.partXP, state.selectedPart, prevPartXP + finalXP);

  if (activeExercise && activeExercise.isBoss) {
    state.bossWins = (state.bossWins || 0) + 1;
    state.bossCounter = 0;
  } else {
    state.bossCounter = (state.bossCounter || 0) + 1;
  }

  const stageEl = document.querySelector(".arena-poster-stage");
  if (stageEl) {
    stageEl.classList.remove("shake-active");
    void stageEl.offsetWidth;
    stageEl.classList.add("shake-active");
    triggerKiImpact(state.xp >= state.level * 100 || (activeExercise && activeExercise.isBoss));
  }

  const xpNeeded = state.level * 100;
  if (state.xp >= xpNeeded) {
    state.xp -= xpNeeded;
    state.level += 1;
    const newMax = getMaxUnlockedStage(state.level);
    const badgeEl = document.getElementById("levelup-badge");
    const titleEl = document.getElementById("levelup-title");
    const descEl = document.getElementById("levelup-desc");
    if (newMax > oldMax) {
      state.selectedStage = newMax;
      playSound("stageup");
      badgeEl.textContent = "TRANSFORMATION!";
      titleEl.textContent = `STUFE ${newMax}`;
      descEl.textContent = `Stufe ${newMax} freigeschaltet!`;
    } else {
      playSound("levelup");
      badgeEl.textContent = "LEVEL UP!";
      titleEl.textContent = `LEVEL ${state.level}`;
      descEl.textContent = `Kampfkraft: ${state.powerLevel.toLocaleString("de-DE")}!`;
    }
    document.getElementById("levelup-overlay").classList.remove("hidden");
  } else {
    playSound("done");
  }
  updateUI();
}

function updateUI() {
  const xpNeeded = state.level * 100;
  const maxUnlocked = getMaxUnlockedStage(state.level);
  if (state.selectedStage > maxUnlocked) state.selectedStage = maxUnlocked;

  const charObj = CHARACTERS.find(c => c.id === state.selectedChar) || CHARACTERS.at(0);
  const baseFile = `c${state.selectedChar}_s${state.selectedStage}`;

  document.getElementById("power-level").textContent = state.powerLevel.toLocaleString("de-DE");
  document.getElementById("char-num").textContent = String(state.selectedChar).padStart(3, "0");
  document.getElementById("fighter-title").textContent = `${charObj.name} · STUFE ${state.selectedStage}`;
  document.getElementById("bg-watermark").textContent = charObj.name;
  // Nur Anzeige: Farbe des Kriegers für den Hintergrund-Verlauf im Trainingsscreen
  document.getElementById("arena-screen").style.setProperty("--char", charObj.color || "#ff9900");
  document.getElementById("level-label").textContent = `LVL ${state.level}`;
  document.getElementById("xp-text").textContent = `${state.xp} / ${xpNeeded} XP`;

  const pct = Math.min(100, (state.xp / xpNeeded) * 100);
  document.getElementById("ki-bar-fill").style.width = `${pct}%`;

  const calcPartLvl = (xp) => `LVL ${1 + Math.floor((xp || 0) / 60)}`;
  document.getElementById("stat-arms").textContent = calcPartLvl(state.partXP.arms);
  document.getElementById("stat-core").textContent = calcPartLvl(state.partXP.core);
  document.getElementById("stat-legs").textContent = calcPartLvl(state.partXP.legs);

  const streakEl = document.getElementById("streak-chip");
  if (streakEl) streakEl.innerHTML = `${icon("flame")}<span>${state.streak || 0} ${(state.streak || 0) === 1 ? "TAG" : "TAGE"}</span>`;

  const senzuBtn = document.getElementById("senzu-btn");
  if (senzuBtn) {
    const usedToday = state.senzuDate === getTodayKey();
    senzuBtn.className = "hud-chip";
    const senzuHtml = (lbl) => `<span class="hud-ico">${icon("bean")}</span><span class="hud-lbl">${lbl}</span>`;
    if (state.senzuActive) {
      senzuBtn.classList.add("senzu-on");
      senzuBtn.innerHTML = senzuHtml("2x AKTIV");
    } else if (usedToday) {
      senzuBtn.style.opacity = "0.45";
      senzuBtn.innerHTML = senzuHtml("LEER");
    } else {
      senzuBtn.style.opacity = "1";
      senzuBtn.classList.add("senzu-ready");
      senzuBtn.innerHTML = senzuHtml("SENZU 2x");
    }
  }

  loadSmartImage(document.getElementById("header-avatar-img"), `c${state.selectedChar}_s1`, () => {});
  const imgEl = document.getElementById("fighter-img");
  imgEl.style.setProperty("--aura-color", charObj.color);
  imgEl.classList.toggle("aura-active", state.selectedStage >= 2);

  const phEl = document.getElementById("placeholder-box");
  document.getElementById("placeholder-code").textContent = `${baseFile}.png`;
  phEl.classList.add("hidden");
  loadSmartImage(imgEl, baseFile, () => phEl.classList.remove("hidden"));

  const pills = document.getElementById("stage-pills");
  pills.innerHTML = "";
  STAGE_RULES.forEach(s => {
    const unlocked = s.stage <= maxUnlocked;
    const btn = document.createElement("button");
    btn.className = `stage-pill ${s.stage === state.selectedStage ? "active" : ""} ${!unlocked ? "locked" : ""}`;
    btn.innerHTML = unlocked ? `STUFE ${s.stage}` : `${icon("lock")}${s.stage}`;
    if (unlocked) {
      btn.addEventListener("click", () => {
        state.selectedStage = s.stage;
        playSound("click");
        updateUI();
      });
    }
    pills.appendChild(btn);
  });

  localStorage.setItem("zwarriors_neon_v10", JSON.stringify(state));
}
document.getElementById("senzu-btn")?.addEventListener("click", () => {
  if (state.senzuDate === getTodayKey() || state.senzuActive) return;
  state.senzuDate = getTodayKey();
  state.senzuActive = true;
  playSound("levelup");
  triggerKiImpact(true);
  updateUI();
});

document.getElementById("boss-btn")?.addEventListener("click", () => {
  const boss = BOSS_CHALLENGES.at((state.bossWins || 0) % BOSS_CHALLENGES.length);
  openExerciseModal(boss);
});

document.getElementById("trophy-btn")?.addEventListener("click", () => {
  playSound("click");
  renderTrophies();
  document.getElementById("trophy-modal").classList.remove("hidden");
});

document.getElementById("close-trophy")?.addEventListener("click", () => {
  document.getElementById("trophy-modal").classList.add("hidden");
});

document.getElementById("ex-complete-btn").addEventListener("click", () => {
  clearInterval(timerInterval);
  document.getElementById("exercise-modal").classList.add("hidden");
  if (activeExercise) completeExercise(activeExercise.xp, activeExercise.power);
});

document.getElementById("ex-close-btn").addEventListener("click", () => {
  clearInterval(timerInterval);
  document.getElementById("exercise-modal").classList.add("hidden");
});

document.getElementById("enter-app-btn").addEventListener("click", () => {
  playSound("click");
  updateStaggeredCarousel();
  showScreen("select-screen");
});

document.getElementById("back-to-intro").addEventListener("click", () => showScreen("intro-screen"));
document.getElementById("back-to-carousel").addEventListener("click", () => {
  updateStaggeredCarousel();
  showScreen("select-screen");
});

document.getElementById("confirm-fighter-btn").addEventListener("click", () => {
  playSound("levelup");
  updateUI();
  renderWorkouts();
  showScreen("arena-screen");
});

document.getElementById("arena-back-btn").addEventListener("click", () => {
  updateStaggeredCarousel();
  showScreen("select-screen");
});

document.querySelectorAll(".body-hotspot").forEach(spot => {
  spot.addEventListener("click", () => {
    state.selectedPart = spot.dataset.part;
    playSound("click");
    const fImg = document.getElementById("fighter-img");
    if (fImg) {
      fImg.classList.remove("fighter-pop");
      void fImg.offsetWidth;
      fImg.classList.add("fighter-pop");
    }
    renderWorkouts();
  });
});

document.querySelectorAll(".diff-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    state.difficulty = tab.dataset.diff;
    renderWorkouts();
  });
});

document.getElementById("close-levelup").addEventListener("click", () => {
  document.getElementById("levelup-overlay").classList.add("hidden");
});

document.getElementById("reset-btn").addEventListener("click", () => {
  if (confirm("Bei Level 1 neu starten?")) {
    localStorage.removeItem("zwarriors_neon_v10");
    location.reload();
  }
});

loadSmartImage(document.getElementById("intro-hero-img"), "intro_bg", () => {
  loadSmartImage(document.getElementById("intro-hero-img"), "c1_s1", () => {});
});
(function initDbzLegendsSystem() {
  const MIN_EXERCISE_SEC = 15;
  // Kein Tageslimit: jedes volle Level gibt ein Kampf-Ticket, gesammelte Tickets verfallen nicht
  const MATCH_SECONDS = 180;  // jedes Spiel dauert 3 Minuten …
  const MATCH_LIVES = 3;      // … oder bis alle 3 Leben weg sind

  function ensureCampaignState() {
    const today = getTodayKey();
    if (state.campaignDate !== today) {
      state.campaignDate = today;
      state.dailyExerciseCount = 0;
      state.dailyTicketsEarned = 0;
    }
    if (typeof state.campaignStage !== "number") state.campaignStage = 1;
    if (typeof state.battleTickets !== "number") state.battleTickets = 0;
  }

  const ticketModal = document.createElement("div");
  ticketModal.id = "ticket-unlock-modal";
  ticketModal.className = "levelup-overlay hidden";
  ticketModal.innerHTML = `
    <div class="levelup-card" style="max-width: 350px;">
      <span class="orange-tag">TURNIER-PORTAL GEÖFFNET</span>
      <h2 id="ticket-modal-title" class="tall-orange-title small">WELT-LEVEL 1</h2>
      <p id="ticket-modal-desc" class="poster-copy center" style="color:#fff;">
        Training erledigt! Starte jetzt deinen HD-Kampf!
      </p>
      <button id="ticket-play-now" class="tall-orange-btn">${icon("swords")}JETZT KÄMPFEN</button>
      <button id="ticket-later-btn" class="reset-link">Später spielen</button>
    </div>
  `;
  document.body.appendChild(ticketModal);

  const battleModal = document.createElement("div");
  battleModal.id = "battle-modal";
  battleModal.className = "levelup-overlay hidden";
  battleModal.innerHTML = `
    <div class="levelup-card" style="max-width: 390px; padding: 14px; border-color:#ffb703;">
      <div class="gta-wanted-bar">
        <span id="gta-mode-label" class="gta-mode-tag">TURNIER DER KRAFT</span>
        <div class="gta-right">
          <span id="gta-stars-label" class="gta-stars">★☆☆☆☆</span>
          <button id="lg-mute-btn" class="lg-mute-btn" type="button" aria-pressed="false" aria-label="Kampf-Sound stummschalten">🔊</button>
        </div>
      </div>
      <div id="lg-match-hud" class="lg-match-hud" aria-live="off"></div>
      <div class="legends-hud">
        <div>
          <div id="lg-hero-name" class="legends-name">SON GOKU</div>
          <div class="hp-wrap"><div id="lg-hero-hp" class="hp-fill"></div></div>
        </div>
        <span id="battle-stage-tag" class="orange-tag">LVL 1</span>
        <div style="text-align:right;">
          <div id="lg-enemy-name" class="legends-name">GEGNER</div>
          <div class="hp-wrap"><div id="lg-enemy-hp" class="hp-fill enemy"></div></div>
        </div>
      </div>
      <canvas id="legends-canvas" width="356" height="245"></canvas>
      <div class="ki-charge-row">
        <span style="font-family:'Anton';font-size:0.8rem;color:#ffb703;">KI</span>
        <div class="ki-charge-track"><div id="lg-ki-fill" class="ki-charge-fill"></div></div>
        <span id="lg-ki-num" style="font-family:'Anton';font-size:0.8rem;color:#fff;">55</span>
      </div>
      <div id="lg-controls-area" class="legends-cards"></div>
      <button id="lg-charge-btn" class="timer-btn" style="width:100%;margin-top:4px;">⚡ KI AUFLADEN (+30 KI)</button>
      <button id="battle-close-btn" class="reset-link">Arena verlassen</button>
    </div>
  `;
  document.body.appendChild(battleModal);

  const campDock = document.getElementById("campaign-dock") || document.querySelector(".hud-strip");
  if (campDock) {
    const campBtn = document.createElement("button");
    campBtn.id = "campaign-btn";
    campBtn.className = "hud-chip";
    campDock.appendChild(campBtn);
  }
  // Nur Anzeige: Fortschrittspunkte statt "(x/y)"
  const campDots = (filled, total) =>
    `<span class="camp-dots">${Array.from({ length: total }, (_, i) => `<i class="${i < filled ? "on" : ""}"></i>`).join("")}</span>`;

  const origOpenExerciseModal = openExerciseModal;
  openExerciseModal = function (ex) {
    origOpenExerciseModal(ex);
    const completeBtn = document.getElementById("ex-complete-btn");
    const mult = state.senzuActive ? 2 : 1;
    const finalLabel = `GESCHAFFT (+${ex.xp * mult} XP)`;
    clearInterval(window._paceGuardInterval);
    completeBtn.disabled = true;

    if (ex.sec) {
      completeBtn.textContent = "ERST TIMER BEENDEN";
      const timerBtn = document.getElementById("ex-timer-start");
      const origClick = timerBtn.onclick;
      timerBtn.onclick = function () {
        if (origClick) origClick();
        clearInterval(window._paceGuardInterval); // bei Neustart keinen zweiten Wächter starten
        let left = ex.sec;
        window._paceGuardInterval = setInterval(() => {
          left -= 1;
          if (left <= 0) {
            clearInterval(window._paceGuardInterval);
            completeBtn.disabled = false;
            completeBtn.textContent = finalLabel;
          }
        }, 1000);
      };
      // Timer startet automatisch beim Öffnen der Übung (Button bleibt zum Neustarten)
      timerBtn.onclick();
    } else {
      let waitSec = MIN_EXERCISE_SEC;
      completeBtn.textContent = `TRAINING LÄUFT · ${waitSec}s`;
      window._paceGuardInterval = setInterval(() => {
        waitSec -= 1;
        if (waitSec > 0) completeBtn.textContent = `TRAINING LÄUFT · ${waitSec}s`;
        else {
          clearInterval(window._paceGuardInterval);
          completeBtn.disabled = false;
          completeBtn.textContent = finalLabel;
          playSound("select");
        }
      }, 1000);
    }
  };

  document.getElementById("ex-close-btn").addEventListener("click", () => clearInterval(window._paceGuardInterval));

  const origCompleteExercise = completeExercise;
  completeExercise = function (gainedXP, gainedPower) {
    ensureCampaignState();
    state.dailyExerciseCount = (state.dailyExerciseCount || 0) + 1;
    const levelBefore = state.level;
    origCompleteExercise(gainedXP, gainedPower);
    // Ein Kampf pro vollem Level: das Ticket erscheint, sobald die Level-Up-Meldung geschlossen wird
    if (state.level > levelBefore) {
      state.battleTickets += state.level - levelBefore;
      ticketAfterLevelUp = true;
      updateUI();
    }
  };
  let ticketAfterLevelUp = false;
  document.getElementById("close-levelup").addEventListener("click", () => {
    if (!ticketAfterLevelUp) return;
    ticketAfterLevelUp = false;
    setTimeout(() => {
      playSound("stageup");
      document.getElementById("ticket-modal-title").textContent = `WELT-LEVEL ${state.campaignStage}`;
      document.getElementById("ticket-modal-desc").textContent = `Level voll! Dein Kampf wartet: 3 Minuten, 3 Leben.`;
      document.getElementById("ticket-play-now").classList.remove("hidden");
      ticketModal.classList.remove("hidden");
    }, 250);
  });

  const origUpdateUI = updateUI;
  updateUI = function () {
    ensureCampaignState();
    origUpdateUI();
    const campBtn = document.getElementById("campaign-btn");
    if (!campBtn) return;
    const xpNeeded = state.level * 100;
    const xpLeft = Math.max(0, xpNeeded - state.xp);
    const progress = Math.min(4, Math.floor((state.xp / xpNeeded) * 5));
    if (state.battleTickets > 0) {
      campBtn.className = "hud-chip senzu-on camp-ready";
      campBtn.style.opacity = "1";
      campBtn.innerHTML = `<span class="camp-label">${icon("swords")}KAMPF STARTEN</span><span class="camp-count">${state.battleTickets}×</span>`;
    } else {
      campBtn.className = "hud-chip camp-progress";
      campBtn.style.opacity = "1";
      campBtn.innerHTML = `<span class="camp-label">${icon("swords")}KAMPF</span>${campDots(progress, 5)}`;
    }
    campBtn.setAttribute("aria-label", state.battleTickets > 0
      ? `Kampf starten, ${state.battleTickets} Ticket bereit`
      : `Kampf beim nächsten Level: noch ${xpLeft} XP`);
  };
  // ===== KAMPF-GRAFIK (Parallax-Hintergrund, Aura, Energiestrahlen) =====
  const TAU = Math.PI * 2;

  function hexToRgba(hex, a) {
    const h = String(hex || "#ffffff").replace("#", "");
    const full = h.length === 3 ? h.split("").map(c => c + c).join("") : h.padEnd(6, "f");
    const n = parseInt(full.slice(0, 6), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  }

  // Eigene Arena-Bilder (arena_1.jpg bis arena_3.jpg) haben Vorrang – erst beim ersten Kampf laden
  let arenaImages = null;
  function getArenaImage(world) {
    if (!arenaImages) {
      arenaImages = Array.of(1, 2, 3).map(n => {
        const img = new Image();
        img.src = `arena_${n}.jpg`;
        return img;
      });
    }
    const img = arenaImages.at(world);
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }

  const STAGE_THEMES = Array.of(
    { // 0: Weltraum-Turnier
      sky: Array.of("#2a1250", "#150c2c", "#07070c"), stars: 1,
      sun: { x: 0.78, y: 0.2, r: 19, core: "#f3e8ff", col: "#c77dff" },
      hills: Array.of("#3a2d5c", "#2a2142", "#18132a"), haze: "#7b5cc4",
      ground: Array.of("#2c283d", "#1b1926", "#0b0a10"), grid: "#b980ff"
    },
    { // 1: Canyon im Sonnenuntergang
      sky: Array.of("#1d3557", "#c06c5a", "#f4a261"), stars: 0.45,
      sun: { x: 0.7, y: 0.5, r: 30, core: "#fff3d6", col: "#ff9e5e" },
      hills: Array.of("#a86a45", "#7a4528", "#4f2a17"), haze: "#f4a261",
      ground: Array.of("#9c6644", "#6f452c", "#2b1910"), grid: "#ffd2a0"
    },
    { // 2: Grüne Planeten-Ebene
      sky: Array.of("#0b525b", "#1b9aaa", "#72efdd"), stars: 0.3,
      sun: { x: 0.24, y: 0.22, r: 22, core: "#ffffff", col: "#fffbe0" },
      hills: Array.of("#3fb5a5", "#228277", "#145a52"), haze: "#9ff5e6",
      ground: Array.of("#2ec4b6", "#1b7a6e", "#0a2e2a"), grid: "#d6fff6"
    }
  );

  const STAR_FIELD = Array.from({ length: 70 }, (_, i) => ({
    x: Math.random(), y: Math.random() * 0.6,
    s: 0.6 + Math.random() * 1.6, ph: Math.random() * TAU,
    sp: 0.6 + Math.random() * 1.8, big: i % 9 === 0
  }));

  function ridge(x, seed) {
    return Math.sin(x * 0.011 + seed) * 0.5
      + Math.sin(x * 0.027 + seed * 2.3) * 0.3
      + Math.sin(x * 0.063 + seed * 4.1) * 0.2;
  }

  function drawVignette(ctx, w, h) {
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.48, h * 0.3, w * 0.5, h * 0.5, w * 0.72);
    vg.addColorStop(0, "rgba(0, 0, 0, 0)");
    vg.addColorStop(1, "rgba(0, 0, 0, 0.68)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  function drawStageBackground(ctx, w, h, scrollX, worldIdx, t) {
    const world = ((worldIdx % 3) + 3) % 3;

    const custom = getArenaImage(world);
    if (custom) {
      const s = Math.max(w / custom.naturalWidth, h / custom.naturalHeight);
      const dw = custom.naturalWidth * s, dh = custom.naturalHeight * s;
      ctx.drawImage(custom, (w - dw) / 2, (h - dh) / 2, dw, dh);
      drawVignette(ctx, w, h);
      return;
    }

    const th = STAGE_THEMES.at(world);
    const groundY = h * 0.68;

    // Himmel
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    th.sky.forEach((c, i) => sky.addColorStop(i / (th.sky.length - 1), c));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // Funkelnde Sterne (minimaler Parallax)
    STAR_FIELD.forEach(st => {
      const tw = 0.5 + 0.5 * Math.sin(t * 0.003 * st.sp + st.ph);
      const a = th.stars * (0.25 + tw * 0.75);
      if (a < 0.04) return;
      const sx = (((st.x * w - scrollX * 0.03) % w) + w) % w;
      const sy = st.y * h;
      ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
      ctx.beginPath(); ctx.arc(sx, sy, st.s * (0.7 + tw * 0.5), 0, TAU); ctx.fill();
      if (st.big && tw > 0.6) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${a * 0.6})`;
        ctx.lineWidth = 0.8;
        const L = 4 + tw * 4;
        ctx.beginPath();
        ctx.moveTo(sx - L, sy); ctx.lineTo(sx + L, sy);
        ctx.moveTo(sx, sy - L); ctx.lineTo(sx, sy + L);
        ctx.stroke();
      }
    });

    // Große Sonne mit Glow
    const sun = th.sun;
    const sunX = sun.x * w + Math.sin(scrollX * 0.002) * 6;
    const sunY = sun.y * h;
    const glowR = sun.r * (4.2 + Math.sin(t / 700) * 0.3);
    const glow = ctx.createRadialGradient(sunX, sunY, sun.r * 0.6, sunX, sunY, glowR);
    glow.addColorStop(0, hexToRgba(sun.col, 0.55));
    glow.addColorStop(0.4, hexToRgba(sun.col, 0.18));
    glow.addColorStop(1, hexToRgba(sun.col, 0));
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sunX, sunY, glowR, 0, TAU); ctx.fill();
    ctx.restore();

    const disc = ctx.createRadialGradient(sunX - sun.r * 0.25, sunY - sun.r * 0.25, 1, sunX, sunY, sun.r);
    disc.addColorStop(0, sun.core);
    disc.addColorStop(1, sun.col);
    ctx.fillStyle = disc;
    ctx.beginPath(); ctx.arc(sunX, sunY, sun.r, 0, TAU); ctx.fill();

    // Drei Bergschichten mit unterschiedlicher Scroll-Geschwindigkeit
    const LAYERS = Array.of(
      { speed: 0.08, base: 74, amp: 26, seed: 1.7, haze: 0.45 },
      { speed: 0.2, base: 50, amp: 20, seed: 4.2, haze: 0.22 },
      { speed: 0.45, base: 28, amp: 13, seed: 8.9, haze: 0 }
    );
    LAYERS.forEach((L, i) => {
      const off = scrollX * L.speed;
      ctx.beginPath();
      ctx.moveTo(0, groundY + 1);
      for (let x = 0; x <= w + 6; x += 6) {
        ctx.lineTo(x, groundY - L.base - ridge(x + off, L.seed) * L.amp);
      }
      ctx.lineTo(w, groundY + 1);
      ctx.closePath();
      const mg = ctx.createLinearGradient(0, groundY - L.base - L.amp, 0, groundY);
      mg.addColorStop(0, th.hills.at(i));
      mg.addColorStop(1, hexToRgba(th.haze, 0.2 + L.haze * 0.5));
      ctx.fillStyle = th.hills.at(i);
      ctx.fill();
      ctx.fillStyle = mg;
      ctx.globalAlpha = 0.35 + L.haze;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Boden
    const ground = ctx.createLinearGradient(0, groundY, 0, h);
    th.ground.forEach((c, i) => ground.addColorStop(i / (th.ground.length - 1), c));
    ctx.fillStyle = ground;
    ctx.fillRect(0, groundY, w, h - groundY);

    // Scrollendes Perspektiv-Gitter
    ctx.save();
    ctx.beginPath(); ctx.rect(0, groundY, w, h - groundY); ctx.clip();
    const gridFade = ctx.createLinearGradient(0, groundY, 0, h);
    gridFade.addColorStop(0, hexToRgba(th.grid, 0));
    gridFade.addColorStop(1, hexToRgba(th.grid, 0.38));
    ctx.strokeStyle = gridFade;
    ctx.lineWidth = 1;
    const vx = w * 0.5, spacing = 34, squeeze = 0.12;
    const gOff = ((scrollX % spacing) + spacing) % spacing;
    ctx.beginPath();
    for (let xb = -w * 1.6 - gOff; xb <= w * 2.6; xb += spacing) {
      ctx.moveTo(vx + (xb - vx) * squeeze, groundY);
      ctx.lineTo(xb, h);
    }
    for (let k = 1; k <= 7; k++) {
      const y = groundY + (h - groundY) * Math.pow(k / 7, 1.8);
      ctx.moveTo(0, y); ctx.lineTo(w, y);
    }
    ctx.stroke();
    ctx.restore();

    // Leuchtende Horizontlinie
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = hexToRgba(th.grid, 0.55);
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(w, groundY); ctx.stroke();
    ctx.restore();

    drawVignette(ctx, w, h);
  }

  // Leuchtrand: einfarbige Silhouette einmal pro Bild/Farbe vorberechnen
  function getRimSprite(img, color, dw, dh) {
    const key = `${img.src}|${color}|${Math.round(dw)}x${Math.round(dh)}`;
    if (img._rimKey === key) return img._rimCanvas;
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(dw * 2));
    c.height = Math.max(1, Math.round(dh * 2));
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    img._rimKey = key;
    img._rimCanvas = c;
    return c;
  }

  // Figur im Original-Seitenverhältnis, Füße auf feetY
  function drawFighterUnstretched(ctx, img, cx, feetY, opts) {
    const { color = "#ffb703", flip = false, t = 0, maxW = 84, maxH = 115 } = opts || {};
    const ready = !!(img && img.complete && img.naturalWidth > 0);
    let dw = maxW * 0.72, dh = maxH;
    if (ready) {
      const s = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
      dw = img.naturalWidth * s;
      dh = img.naturalHeight * s;
    }
    const midY = feetY - dh * 0.5;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // Boden-Schein
    const fg = ctx.createRadialGradient(cx, feetY, 2, cx, feetY, dw * 0.8);
    fg.addColorStop(0, hexToRgba(color, 0.45));
    fg.addColorStop(1, hexToRgba(color, 0));
    ctx.save();
    ctx.translate(cx, feetY); ctx.scale(1, 0.25); ctx.translate(-cx, -feetY);
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(cx, feetY, dw * 0.8, 0, TAU); ctx.fill();
    ctx.restore();

    // Pulsierende Aura
    const pulse = 1 + Math.sin(t / 110) * 0.06;
    const rx = dw * 0.78 * pulse;
    const ry = dh * 0.64 * pulse;
    const ag = ctx.createRadialGradient(cx, midY, 2, cx, midY, rx);
    ag.addColorStop(0, "rgba(255, 255, 255, 0.32)");
    ag.addColorStop(0.45, hexToRgba(color, 0.42));
    ag.addColorStop(1, hexToRgba(color, 0));
    ctx.save();
    ctx.translate(cx, midY); ctx.scale(1, ry / rx); ctx.translate(-cx, -midY);
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.arc(cx, midY, rx, 0, TAU); ctx.fill();
    ctx.restore();

    // Aufsteigende Aura-Flammen
    const N = 16;
    for (let i = 0; i < N; i++) {
      const phase = ((t / 720 + i * 0.618) % 1 + 1) % 1;
      const side = Math.sin(i * 12.9898);
      const fx = cx + side * dw * 0.46 + Math.sin(t / 140 + i * 1.7) * 3 * (1 - phase);
      const fy = feetY - phase * dh * 1.12;
      const size = (1 - phase) * dw * 0.2 + 2.5;
      const alpha = Math.sin(phase * Math.PI) * 0.6;
      const flame = ctx.createRadialGradient(fx, fy, 0, fx, fy, size);
      flame.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.8})`);
      flame.addColorStop(0.4, hexToRgba(color, alpha));
      flame.addColorStop(1, hexToRgba(color, 0));
      ctx.save();
      ctx.translate(fx, fy); ctx.scale(0.6, 1.5); ctx.translate(-fx, -fy);
      ctx.fillStyle = flame;
      ctx.beginPath(); ctx.arc(fx, fy, size, 0, TAU); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    if (!ready) return;

    // Atem-Animation (Squash & Stretch), Anker an den Füßen
    const breath = Math.sin(t / 320);
    const sx = 1 - breath * 0.018;
    const sy = 1 + breath * 0.028;

    ctx.save();
    ctx.translate(cx, feetY);
    ctx.scale(flip ? -sx : sx, sy);

    // Leuchtrand
    const rim = getRimSprite(img, color, dw, dh);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.5 + 0.25 * Math.sin(t / 150);
    for (let k = 0; k < 8; k++) {
      const ox = Math.cos((k / 8) * TAU) * 2.2;
      const oy = Math.sin((k / 8) * TAU) * 2.2;
      ctx.drawImage(rim, -dw / 2 + ox, -dh + oy, dw, dh);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(img, -dw / 2, -dh, dw, dh);
    ctx.restore();
  }

  // Energiestrahl von x1 nach x2 (Strahlkopf bei x2)
  function drawBeam(ctx, x1, x2, y, dicke, farbe, t) {
    const len = x2 - x1;
    if (Math.abs(len) < 1 || dicke <= 0) return;
    const steps = Math.max(6, Math.ceil(Math.abs(len) / 9));
    const th = dicke * (1 + Math.sin(t / 45) * 0.08);

    const tracePath = (amp) => {
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const wob = (Math.sin(f * 9 - t / 40) * 0.7 + Math.sin(f * 23 + t / 27) * 0.3) * amp * f;
        if (i === 0) ctx.moveTo(x1, y);
        else ctx.lineTo(x1 + len * f, y + wob);
      }
    };

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalCompositeOperation = "lighter";

    const LAYERS = Array.of(
      { w: 2.4, col: hexToRgba(farbe, 0.16), amp: 0.16 },
      { w: 1.6, col: hexToRgba(farbe, 0.32), amp: 0.13 },
      { w: 1.0, col: hexToRgba(farbe, 0.8), amp: 0.1 },
      { w: 0.55, col: "rgba(255, 255, 255, 0.75)", amp: 0.07 },
      { w: 0.28, col: "#ffffff", amp: 0.05 }
    );
    LAYERS.forEach(L => {
      tracePath(th * L.amp);
      ctx.strokeStyle = L.col;
      ctx.lineWidth = th * L.w;
      ctx.stroke();
    });

    // Mündungsfeuer am Start
    const mr = th * 0.9;
    const mg = ctx.createRadialGradient(x1, y, 0, x1, y, mr);
    mg.addColorStop(0, "rgba(255, 255, 255, 0.9)");
    mg.addColorStop(1, hexToRgba(farbe, 0));
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(x1, y, mr, 0, TAU); ctx.fill();

    // Leuchtender Strahlkopf
    const hr = th * (1.15 + Math.sin(t / 35) * 0.12);
    const hg = ctx.createRadialGradient(x2, y, 0, x2, y, hr * 1.8);
    hg.addColorStop(0, "rgba(255, 255, 255, 1)");
    hg.addColorStop(0.3, hexToRgba(farbe, 0.85));
    hg.addColorStop(1, hexToRgba(farbe, 0));
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(x2, y, hr * 1.8, 0, TAU); ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * TAU + t / 300;
      const r2 = hr * (1.35 + 0.45 * Math.sin(t / 60 + k * 2.1));
      ctx.moveTo(x2 + Math.cos(ang) * hr * 0.5, y + Math.sin(ang) * hr * 0.5);
      ctx.lineTo(x2 + Math.cos(ang) * r2, y + Math.sin(ang) * r2);
    }
    ctx.stroke();
    ctx.restore();
  }
  // ===== KAMPF-SOUNDS (Web Audio API, synthetisch – keine Dateien nötig) =====
  // Eigener Schlüssel, damit "zwarriors_neon_v10" unverändert bleibt
  const SFX_MUTE_KEY = "zkrieger_kampf_stumm";
  let fightMuted = localStorage.getItem(SFX_MUTE_KEY) === "1";
  let noiseBuffer = null;

  function getNoiseBuffer(ac) {
    if (noiseBuffer && noiseBuffer.sampleRate === ac.sampleRate) return noiseBuffer;
    const len = Math.floor(ac.sampleRate * 1.3);
    noiseBuffer = ac.createBuffer(1, len, ac.sampleRate);
    noiseBuffer.copyToChannel(Float32Array.from({ length: len }, () => Math.random() * 2 - 1), 0);
    return noiseBuffer;
  }

  function sfxNoise(ac, out, { start, dur, type = "lowpass", f0, f1, q = 1, vol }) {
    const src = ac.createBufferSource();
    src.buffer = getNoiseBuffer(ac);
    const flt = ac.createBiquadFilter();
    flt.type = type;
    flt.Q.value = q;
    flt.frequency.setValueAtTime(f0, start);
    flt.frequency.exponentialRampToValueAtTime(f1, start + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    src.connect(flt); flt.connect(g); g.connect(out);
    src.start(start); src.stop(start + dur + 0.03);
  }

  function sfxTone(ac, out, { start, dur, type = "sine", f0, f1, vol, attack = 0.005, vibrato = 0 }) {
    const osc = ac.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, start);
    if (f1) osc.frequency.exponentialRampToValueAtTime(f1, start + dur);
    if (vibrato) {
      const lfo = ac.createOscillator();
      const depth = ac.createGain();
      lfo.frequency.value = 18;
      depth.gain.value = vibrato;
      lfo.connect(depth); depth.connect(osc.frequency);
      lfo.start(start); lfo.stop(start + dur + 0.03);
    }
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + attack);
    g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(g); g.connect(out);
    osc.start(start); osc.stop(start + dur + 0.03);
  }

  // Treffer, Strahl, Aufladen, K.O. (+ kleiner "zap"); andere Namen fallen auf playSound zurück
  function playFightSfx(name) {
    if (fightMuted) return;
    const FIGHT_SFX = { hit: 1, beam: 1, charge: 1, ko: 1, zap: 1 };
    if (!Reflect.get(FIGHT_SFX, name)) { playSound(name); return; }
    try {
      const ac = getAudioCtx();
      if (!ac) return;
      const now = ac.currentTime;
      const out = ac.createGain();
      out.gain.value = 0.85;
      const comp = ac.createDynamicsCompressor();
      out.connect(comp); comp.connect(ac.destination);

      if (name === "hit") {
        sfxTone(ac, out, { start: now, dur: 0.2, f0: 170, f1: 42, vol: 0.6 });
        sfxNoise(ac, out, { start: now, dur: 0.13, type: "bandpass", f0: 2600, f1: 450, q: 0.8, vol: 0.55 });
        sfxTone(ac, out, { start: now, dur: 0.06, type: "square", f0: 950, f1: 280, vol: 0.12 });
        if (navigator.vibrate) navigator.vibrate(25);
      } else if (name === "zap") {
        sfxTone(ac, out, { start: now, dur: 0.17, type: "sawtooth", f0: 1500, f1: 240, vol: 0.13 });
        sfxNoise(ac, out, { start: now, dur: 0.1, type: "highpass", f0: 3000, f1: 1200, vol: 0.18 });
      } else if (name === "beam") {
        sfxTone(ac, out, { start: now, dur: 0.22, type: "sawtooth", f0: 220, f1: 880, vol: 0.1, attack: 0.03 });
        sfxNoise(ac, out, { start: now + 0.08, dur: 0.95, f0: 3200, f1: 380, q: 0.7, vol: 0.5 });
        sfxTone(ac, out, { start: now + 0.08, dur: 0.95, type: "sawtooth", f0: 115, f1: 75, vol: 0.2, attack: 0.04, vibrato: 9 });
        sfxTone(ac, out, { start: now + 0.08, dur: 0.8, type: "square", f0: 232, f1: 150, vol: 0.05, attack: 0.04, vibrato: 14 });
        if (navigator.vibrate) navigator.vibrate(Array.of(40, 30, 60));
      } else if (name === "charge") {
        sfxTone(ac, out, { start: now, dur: 0.5, type: "square", f0: 180, f1: 820, vol: 0.06, attack: 0.04, vibrato: 25 });
        sfxTone(ac, out, { start: now, dur: 0.5, f0: 320, f1: 1300, vol: 0.12, attack: 0.04 });
        sfxNoise(ac, out, { start: now, dur: 0.45, type: "bandpass", f0: 600, f1: 4000, q: 3, vol: 0.15 });
      } else if (name === "ko") {
        sfxTone(ac, out, { start: now, dur: 1.0, f0: 130, f1: 28, vol: 0.75 });
        sfxNoise(ac, out, { start: now, dur: 1.2, f0: 2000, f1: 70, q: 0.6, vol: 0.6 });
        Array.of(660, 494, 392, 262).forEach((f, i) => {
          sfxTone(ac, out, { start: now + 0.35 + i * 0.13, dur: 0.24, type: "triangle", f0: f, vol: 0.16 });
        });
        if (navigator.vibrate) navigator.vibrate(Array.of(80, 40, 160));
      }
    } catch (e) {}
  }

  function updateMuteButton() {
    const btn = document.getElementById("lg-mute-btn");
    if (!btn) return;
    btn.textContent = fightMuted ? "🔇" : "🔊";
    btn.classList.toggle("muted", fightMuted);
    btn.setAttribute("aria-pressed", fightMuted ? "true" : "false");
    btn.setAttribute("aria-label", fightMuted ? "Kampf-Sound einschalten" : "Kampf-Sound stummschalten");
  }

  document.getElementById("lg-mute-btn").addEventListener("click", () => {
    fightMuted = !fightMuted;
    if (fightMuted) mgStopVoice();
    localStorage.setItem(SFX_MUTE_KEY, fightMuted ? "1" : "0");
    updateMuteButton();
    if (!fightMuted) playFightSfx("zap");
  });
  updateMuteButton();

    let animFrameId = null;

  // =====================================================================
  // MINISPIELE AB WELT-LEVEL 2 – jede Runde ein anderes Spiel, jedes Mal neu erzeugt
  // =====================================================================
  const MINI_GAMES = [
    { id: "puzzle", name: "KI-STEIN-STAPEL", run: (env) => miniPuzzle(env) },
    { id: "runner", name: "SCHLUCHT-LAUF", run: (env) => miniRunner(env) },
    { id: "shooter", name: "HIMMELS-JAGD", run: (env) => miniShooter(env) },
    { id: "maze", name: "KI-LABYRINTH", run: (env) => miniMaze(env) },
    { id: "snake", name: "DRACHEN-SCHLANGE", run: (env) => miniSnake(env) },
    { id: "breaker", name: "KI-MAUERBRECHER", run: (env) => miniBreaker(env) },
    { id: "whack", name: "WICHT-JAGD", run: (env) => miniWhack(env) },
    { id: "memory", name: "KI-MEMORY", run: (env) => miniMemory(env) },
    { id: "climb", name: "HIMMELSLEITER", run: (env) => miniClimb(env) },
    { id: "cannon", name: "KI-KANONE", run: (env) => miniCannon(env) },
    { id: "rhythm", name: "KI-TAKT", run: (env) => miniRhythm(env) },
    { id: "stack", name: "KI-TURM", run: (env) => miniStack(env) }
  ];

  // Lädt das (freigestellte) Bild eines Kriegers als Image
  function mgCharImage(id) {
    const im = new Image();
    loadSmartImage(im, `c${id}_s1`, () => {});
    return im;
  }
  // Bild proportional in ein Rechteck einpassen
  function mgDrawContain(ctx, img, x, y, w, h) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const s = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }
  function mgHearts(ctx, lives, x = 14, y = 12) {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < lives ? "#ff4d6d" : "rgba(255,255,255,0.18)";
      ctx.beginPath(); ctx.arc(x + i * 14, y, 4.5, 0, TAU); ctx.fill();
    }
  }
  function mgInfoButton(ctrlArea, text, iconName = "glove") {
    ctrlArea.innerHTML = `<button type="button" class="l-card mg-btn mg-info" style="grid-column: span 4;" disabled>${icon(iconName)}${text}</button>`;
  }
  const MG_DIRS = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] };
  const MG_OPP = { l: "r", r: "l", u: "d", d: "u" };

  // Wischen auf dem Spielfeld -> Richtung (l/r/u/d); onTap z.B. zum Überspringen des Intros
  function mgSwipe(canvas, onDir, onTap) {
    let sx = 0, sy = 0, down = false;
    canvas.onpointerdown = (e) => { down = true; const p = mgCanvasPos(canvas, e); sx = p.x; sy = p.y; if (onTap) onTap(); };
    canvas.onpointermove = (e) => {
      if (!down) return;
      const p = mgCanvasPos(canvas, e);
      const dx = p.x - sx, dy = p.y - sy;
      if (Math.hypot(dx, dy) > 16) {
        onDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "r" : "l") : (dy > 0 ? "d" : "u"));
        sx = p.x; sy = p.y;
      }
    };
    canvas.onpointerup = () => { down = false; };
  }

  // Schatten-Wicht (Gegner in mehreren Minispielen)
  function mgShade(ctx, x, y, r, scared, t) {
    ctx.fillStyle = scared ? "#3a5ba0" : "#2b1d40";
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.1, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = scared ? "#e6f0ff" : "#ff2a55";
    const blink = Math.sin(t / 260 + x) > 0.96 ? 0.4 : 1;
    ctx.fillRect(x - r * 0.55, y - r * 0.3, r * 0.38, r * 0.28 * blink);
    ctx.fillRect(x + r * 0.17, y - r * 0.3, r * 0.38, r * 0.28 * blink);
  }
  const MG_W = 356, MG_H = 245;

  // Zufall mit Startwert (jede Runde anders)
  function mgRng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1000003) / 1000003; };
  }

  // Partikel & schwebende Texte
  function mgFx() {
    let parts = [], floats = [];
    return {
      burst(x, y, col, n = 12) {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * TAU, sp = 1.5 + Math.random() * 4;
          parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, col, life: 22 });
        }
      },
      text(x, y, txt, col) { floats.push({ x, y, txt, col, life: 46 }); },
      draw(ctx, dt) {
        parts = parts.filter(p => {
          p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
          ctx.fillStyle = p.col; ctx.fillRect(p.x, p.y, 3.5, 3.5);
          return p.life > 0;
        });
        ctx.font = "bold 15px Anton, sans-serif";
        ctx.textAlign = "center";
        floats = floats.filter(f => {
          f.y -= 0.7 * dt; f.life -= dt;
          ctx.fillStyle = "#000"; ctx.fillText(f.txt, f.x + 1.5, f.y + 1.5);
          ctx.fillStyle = f.col; ctx.fillText(f.txt, f.x, f.y);
          return f.life > 0;
        });
        ctx.textAlign = "left";
      }
    };
  }

  // Spielschleife mit Delta-Time (dt = 1 entspricht 60 fps)
  function mgLoop(step) {
    const FRAME_MS = 1000 / 60;
    let last = null;
    function frame(t) {
      const dt = last === null ? 1 : Math.min(3, Math.max(0, (t - last) / FRAME_MS));
      last = t;
      step(dt, t);
      animFrameId = requestAnimationFrame(frame);
    }
    animFrameId = requestAnimationFrame(frame);
  }

  function mgButtons(ctrlArea, defs) {
    ctrlArea.innerHTML = defs.map(d =>
      `<button id="${d.id}" type="button" class="l-card mg-btn ${d.cls || ""}" style="grid-column: span ${d.span || 1};">${icon(d.icon)}${d.label}${d.sub ? `<span>${d.sub}</span>` : ""}</button>`
    ).join("");
    const el = {};
    defs.forEach(d => { el[d.id] = document.getElementById(d.id); });
    return el;
  }
  function mgTap(btn, fn) {
    btn.addEventListener("pointerdown", (e) => { e.preventDefault(); fn(); });
  }
  function mgHold(btn, onDown, onUp) {
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      onDown();
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(ev => btn.addEventListener(ev, onUp));
  }
  // Canvas-Koordinaten aus einem Pointer-Event
  function mgCanvasPos(canvas, e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * MG_W, y: (e.clientY - r.top) / r.height * MG_H };
  }

  // ---------- VORLESE-STIMME für den Erklärbildschirm ----------
  // Liest Titel + Erklärung mit hoher, flotter Comic-Stimme vor (Web Speech API).
  // Solange die Stimme spricht, wartet das Spiel mit dem "LOS!"; Antippen überspringt.
  let mgVoiceToken = 0, mgSpokenToken = -1, mgSpeaking = false, mgSpeakGuard = null;
  // Welche Tasten es pro Spiel gibt (wird nach der Erklärung vorgelesen)
  const MG_VOICE_KEYS = {
    "KI-STEIN-STAPEL": "Links und Rechts schieben den Stein, Drehen dreht ihn, Fallen lässt ihn sofort runter.",
    "SCHLUCHT-LAUF": "Springen, um über Lücken zu hüpfen, und Ki-Schuss gegen die Gegner.",
    "HIMMELS-JAGD": "Hoch und Runter zum Fliegen. Ki-Explosion, wenn deine Ki voll ist.",
    "KI-LABYRINTH": "Die vier Pfeile Links, Hoch, Runter und Rechts.",
    "DRACHEN-SCHLANGE": "Die vier Pfeile Links, Hoch, Runter und Rechts.",
    "KI-MAUERBRECHER": "Links und Rechts bewegen dein Schild, Abschuss schickt die Kugel los.",
    "WICHT-JAGD": "Keine Knöpfe! Tippe die Wichte direkt auf dem Bild an.",
    "KI-MEMORY": "Keine Knöpfe! Tippe die Karten direkt auf dem Bild an.",
    "HIMMELSLEITER": "Links und Rechts. Springen geht von ganz allein.",
    "KI-KANONE": "Winkel Plus und Winkel Minus zum Zielen, Feuer gedrückt halten zum Schießen.",
    "KI-TAKT": "Die Tasten 1, 2, 3 und 4, eine für jede Spur.",
    "KI-TURM": "Stoppen, damit der Block genau auf dem Turm landet.",
    "KI-STURM": "Die vier Pfeile zum Fliegen und die Ki-Welle, wenn deine Ki voll ist."
  };
  let mgVoice = null;
  function mgPickVoice() {
    if (!("speechSynthesis" in window)) return null;
    const vs = speechSynthesis.getVoices().filter(v => /^de(-|_|$)/i.test(v.lang));
    // Lieber eine lebhafte (oft weibliche/junge) Stimme, sonst irgendeine deutsche
    return vs.find(v => /anna|petra|katja|hedda|vicki|female|weib/i.test(v.name)) || vs.find(v => v.localService) || vs[0] || null;
  }
  if ("speechSynthesis" in window) {
    mgVoice = mgPickVoice();
    speechSynthesis.addEventListener?.("voiceschanged", () => { mgVoice = mgPickVoice(); });
  }
  // Fertig aufgenommene Comic-Stimme pro Spiel (voice/<id>.webm, erzeugt mit der freien
  // Piper-Stimme "Thorsten Emotional", CC0). Fehlt die Datei, liest die Gerätestimme vor.
  const MG_VOICE_FILES = {
    "KI-STURM": "storm", "KI-STEIN-STAPEL": "puzzle", "SCHLUCHT-LAUF": "runner", "HIMMELS-JAGD": "shooter",
    "KI-LABYRINTH": "maze", "DRACHEN-SCHLANGE": "snake", "KI-MAUERBRECHER": "breaker", "WICHT-JAGD": "whack",
    "KI-MEMORY": "memory", "HIMMELSLEITER": "climb", "KI-KANONE": "cannon", "KI-TAKT": "rhythm", "KI-TURM": "stack"
  };
  let mgVoiceAudio = null;
  function mgSpeakIntro(title, lines) {
    if (fightMuted) return;
    const file = MG_VOICE_FILES[title];
    if (file) {
      const au = new Audio(`voice/${file}.webm`);
      mgVoiceAudio = au;
      const done = () => { if (mgVoiceAudio === au) { mgSpeaking = false; mgVoiceAudio = null; clearTimeout(mgSpeakGuard); } };
      au.onended = done;
      au.onerror = () => { if (mgVoiceAudio === au) { mgVoiceAudio = null; mgSpeaking = false; mgSpeakDevice(title, lines); } };
      mgSpeaking = true;
      clearTimeout(mgSpeakGuard);
      mgSpeakGuard = setTimeout(done, 40000);
      au.play().catch(() => { if (mgVoiceAudio === au) { mgVoiceAudio = null; mgSpeaking = false; mgSpeakDevice(title, lines); } });
      return;
    }
    mgSpeakDevice(title, lines);
  }
  function mgSpeakDevice(title, lines) {
    if (!("speechSynthesis" in window) || fightMuted) return;
    const clean = (s) => s
      .replace(/·/g, ",").replace(/&/g, " und ").replace(/\//g, " oder ").replace(/–/g, ",")
      .replace(/\bKI\b/g, "Ki").replace(/\bHP\b/g, "Lebenspunkte").replace(/[!]{2,}/g, "!");
    const keys = MG_VOICE_KEYS[title] ? " Deine Tasten: " + MG_VOICE_KEYS[title] : "";
    const text = `${title.charAt(0)}${title.slice(1).toLowerCase()}! ` + lines.map(clean).join(" ") + keys +
      " Du hast 3 Minuten und 3 Leben. Tippe aufs Bild, dann geht's los!";
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "de-DE";
      if (mgVoice) u.voice = mgVoice;
      u.pitch = 1.75;  // hoch = Comic-Stimme
      u.rate = 1.08;   // flott, aber noch gut zu verstehen
      u.volume = 1;
      const done = () => { mgSpeaking = false; clearTimeout(mgSpeakGuard); };
      u.onend = done; u.onerror = done;
      mgSpeaking = true;
      clearTimeout(mgSpeakGuard);
      mgSpeakGuard = setTimeout(done, 40000); // Sicherheitsnetz, falls "onend" nie kommt
      speechSynthesis.speak(u);
    } catch (_) { mgSpeaking = false; }
  }
  function mgStopVoice() {
    if (mgVoiceAudio) { try { mgVoiceAudio.pause(); } catch (_) {} mgVoiceAudio = null; }
    if (mgSpeaking && "speechSynthesis" in window) speechSynthesis.cancel();
    mgSpeaking = false;
  }
  // Countdown des Erklärbildschirms: hält kurz vor "LOS!" an, solange vorgelesen wird
  function mgIntroStep(v, dt) {
    return mgSpeaking && v - dt < 46 ? Math.max(0, v - 46) : dt;
  }

  function mgIntro(ctx, timer, title, lines) {
    if (timer <= 0) return;
    if (timer > 45 && mgSpokenToken !== mgVoiceToken) {
      mgSpokenToken = mgVoiceToken;
      mgSpeakIntro(title, lines);
    } else if (timer <= 45 && mgSpeaking) {
      mgStopVoice(); // angetippt oder fertig: Stimme aus, los geht's
    }
    ctx.save();
    ctx.globalAlpha = Math.min(1, timer / 18);
    ctx.fillStyle = "rgba(5, 5, 9, 0.84)";
    ctx.fillRect(0, 0, MG_W, MG_H);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 26px Anton, sans-serif";
    ctx.fillText(title, MG_W / 2, 78);
    ctx.font = "700 13px Rajdhani, sans-serif";
    ctx.fillStyle = "#c9c9d4";
    lines.forEach((l, i) => ctx.fillText(l, MG_W / 2, 108 + i * 19));
    ctx.fillStyle = timer < 45 ? "#ff9f1c" : "#6f6f7c";
    ctx.font = timer < 45 ? "bold 30px Anton, sans-serif" : "700 11px Rajdhani, sans-serif";
    ctx.fillText(timer < 45 ? "LOS!" : "ANTIPPEN ZUM STARTEN", MG_W / 2, 205);
    ctx.restore();
  }

  function mgKO(ctx, sim) {
    if (!sim.koBanner) return;
    ctx.fillStyle = "rgba(0, 0, 0, 0.68)";
    ctx.fillRect(0, 92, MG_W, 58);
    ctx.fillStyle = /NIEDERLAGE|LEBEN/.test(sim.koBanner) ? "#ff0055" : "#ffe66d";
    ctx.font = "bold 32px Anton, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(sim.koBanner, MG_W / 2, 133);
    ctx.textAlign = "left";
  }

  function mgPanel(ctx, x, y, w, h, alpha = 0.72) {
    ctx.fillStyle = `rgba(8, 8, 12, ${alpha})`;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, 6); else ctx.rect(x, y, w, h);
    ctx.fill();
  }

  // Kleine Ki-Kugel mit Stern (Sammelobjekt/Bonusfeld)
  function mgOrb(ctx, x, y, r, t) {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r * 1.8);
    g.addColorStop(0, "#fff3c4"); g.addColorStop(0.35, "#ffb020"); g.addColorStop(0.6, "rgba(255, 140, 0, 0.5)"); g.addColorStop(1, "rgba(255, 140, 0, 0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * 1.8, 0, TAU); ctx.fill();
    ctx.fillStyle = "#e5383b";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5 + Math.sin(t / 400) * 0.2;
      const rr = i % 2 === 0 ? r * 0.5 : r * 0.22;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
  }

  // ---------------------------------------------------------------------
  // SPIEL 1: KI-STEIN-STAPEL – Steine stapeln, volle Reihen feuern Ki-Strahlen
  // ---------------------------------------------------------------------
  function miniPuzzle(env) {
    const { ctx, canvas, ctrlArea, lvl, sim, heroObj, enemySprite, heroSprite } = env;
    const rnd = mgRng(Date.now() ^ (lvl * 7919));
    const fx = mgFx();
    const COLS = 7 + Math.floor(rnd() * 3); // 7–9 breit, jede Runde anders
    const ROWS = 16, CS = 13;
    const BX = 12, BY = Math.round((MG_H - ROWS * CS) / 2);
    const PAL = ["#ff9f1c", "#4cc9f0", "#ff4d6d", "#80ed99", "#c77dff", "#ffd166", "#f15bb5", "#00f5d4", "#a0c4ff"];
    // Eigene Steinformen mit 1–4 Feldern
    const SHAPES = [
      [[0, 0]], [[0, 0], [1, 0]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [1, 1]],
      [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [1, 0], [1, 1], [2, 1]],
      [[0, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [2, 0], [3, 0]]
    ];
    const weights = SHAPES.map(() => 0.4 + rnd());
    const orbChance = 0.1 + rnd() * 0.12;
    const fallBase = Math.max(9, 40 - (lvl - 2) * 2.4) * (0.85 + rnd() * 0.3);
    const enemyMax = 120 + (lvl - 2) * 20;
    sim.enemyHp = enemyMax; sim.maxEnemyHp = enemyMax; sim.heroHp = 100; sim.ki = 0;

    const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    const pickShape = () => {
      let r = rnd() * weights.reduce((a, b) => a + b, 0);
      for (let i = 0; i < SHAPES.length; i++) { r -= weights[i]; if (r <= 0) return i; }
      return 0;
    };
    const makePiece = () => {
      const i = pickShape();
      const cells = SHAPES[i].map(c => c.slice());
      const w = Math.max(...cells.map(c => c[0])) + 1;
      return { cells, x: Math.floor((COLS - w) / 2), y: 0, col: PAL[i % PAL.length], orb: rnd() < orbChance ? Math.floor(rnd() * cells.length) : -1 };
    };
    const fits = (cells, x, y) => cells.every(([cx, cy]) => {
      const gx = x + cx, gy = y + cy;
      return gx >= 0 && gx < COLS && gy < ROWS && (gy < 0 || !grid[gy][gx]);
    });
    const rotate = (cells) => {
      const r = cells.map(([x, y]) => [-y, x]);
      const mx = Math.min(...r.map(c => c[0])), my = Math.min(...r.map(c => c[1]));
      return r.map(([x, y]) => [x - mx, y - my]);
    };

    const G = { piece: null, next: makePiece(), fallT: 0, intro: env.intro || 170, beamT: 0, shake: 0,
      garbT: 480 + rnd() * 240, warnT: 0, warnMax: 150 };
    const spawn = () => {
      G.piece = G.next; G.next = makePiece();
      if (!fits(G.piece.cells, G.piece.x, G.piece.y)) env.end(false);
    };
    spawn();

    const active = () => G.piece && G.intro <= 0 && !sim.over;
    const move = (dx) => { if (active() && fits(G.piece.cells, G.piece.x + dx, G.piece.y)) G.piece.x += dx; };
    const turn = () => {
      if (!active()) return;
      const r = rotate(G.piece.cells);
      for (const k of [0, -1, 1, -2, 2]) {
        if (fits(r, G.piece.x + k, G.piece.y)) { G.piece.cells = r; G.piece.x += k; return; }
      }
    };
    const hardDrop = () => {
      if (!active()) return;
      while (fits(G.piece.cells, G.piece.x, G.piece.y + 1)) G.piece.y++;
      lock();
    };

    function lock() {
      const p = G.piece;
      for (let i = 0; i < p.cells.length; i++) {
        const gy = p.y + p.cells[i][1], gx = p.x + p.cells[i][0];
        if (gy < 0) { env.end(false); return; }
        grid[gy][gx] = { col: p.col, orb: i === p.orb };
      }
      let rows = 0, orbs = 0;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (grid[r].every(c => c)) {
          orbs += grid[r].filter(c => c.orb).length;
          grid.splice(r, 1); grid.unshift(Array(COLS).fill(null));
          rows++; r++;
        }
      }
      if (rows > 0) {
        let dmg = 14 * rows + 10 * (rows - 1) * (rows - 1) + orbs * 12 + env.heroStage * 2;
        if (sim.ki >= 100) { dmg *= 2; sim.ki = 0; fx.text(260, 46, "KI-BOOST ×2!", "#00f5d4"); }
        else sim.ki = Math.min(100, sim.ki + rows * 14 + orbs * 10);
        sim.enemyHp -= dmg;
        G.beamT = 26; G.shake = 6 + rows * 2;
        fx.text(266, 66, rows > 1 ? `${rows} REIHEN! -${dmg}` : `-${dmg}`, "#ffe66d");
        fx.burst(312, 150, heroObj.color, 14 + rows * 4);
        playFightSfx(rows > 1 ? "beam" : "hit");
        if (G.warnT > 0) { G.warnT = 0; G.garbT = 460 + rnd() * 260; fx.text(BX + COLS * CS / 2, 40, "ABGEWEHRT!", "#00f5d4"); }
        if (sim.enemyHp <= 0) { sim.enemyHp = 0; env.end(true); return; }
      } else {
        playFightSfx("click");
      }
      spawn();
    }

    function addGarbage(n) {
      for (let k = 0; k < n; k++) {
        if (grid[0].some(c => c)) { env.end(false); return; }
        grid.shift();
        const gap = Math.floor(rnd() * COLS);
        grid.push(Array.from({ length: COLS }, (_, i) => (i === gap ? null : { col: "#5c5c6a", orb: false })));
      }
      const p = G.piece;
      while (p && !fits(p.cells, p.x, p.y) && p.y > -4) p.y--;
      G.shake = 9; playFightSfx("hit");
      fx.text(BX + COLS * CS / 2, BY + ROWS * CS - 10, "MÜLL-REIHE!", "#ff4d6d");
    }

    const b = mgButtons(ctrlArea, [
      { id: "pz-l", icon: "left", label: "LINKS" },
      { id: "pz-r", icon: "right", label: "RECHTS" },
      { id: "pz-t", icon: "rotate", label: "DREHEN", cls: "vanish" },
      { id: "pz-d", icon: "drop", label: "FALLEN", cls: "special" }
    ]);
    mgTap(b["pz-l"], () => move(-1));
    mgTap(b["pz-r"], () => move(1));
    mgTap(b["pz-t"], turn);
    mgTap(b["pz-d"], hardDrop);
    canvas.onpointerdown = () => { if (G.intro > 45) G.intro = 45; };
    const cell = (x, y, col, orb, alpha, t) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = col; ctx.fillRect(x + 0.5, y + 0.5, CS - 1, CS - 1);
      ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.fillRect(x + 1.5, y + 1.5, CS - 3, 2.5);
      ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(x + 1.5, y + CS - 3.5, CS - 3, 2);
      ctx.globalAlpha = 1;
      if (orb) mgOrb(ctx, x + CS / 2, y + CS / 2, 4.2, t);
    };

    mgLoop((dt, t) => {
      if (!sim.over) {
        if (G.intro > 0) G.intro -= mgIntroStep(G.intro, dt);
        else {
          G.fallT += dt;
          if (G.fallT >= fallBase) {
            G.fallT = 0;
            if (fits(G.piece.cells, G.piece.x, G.piece.y + 1)) G.piece.y++; else lock();
          }
          if (!sim.over) {
            if (G.warnT > 0) {
              G.warnT -= dt;
              if (G.warnT <= 0) { addGarbage(lvl >= 6 ? 2 : 1); G.garbT = Math.max(260, 520 - lvl * 18) + rnd() * 240; }
            } else {
              G.garbT -= dt;
              if (G.garbT <= 0) { G.warnT = G.warnMax; playFightSfx("charge"); }
            }
          }
        }
      }
      let top = ROWS;
      for (let r = 0; r < ROWS; r++) if (grid[r].some(c => c)) { top = r; break; }
      sim.heroHp = Math.round((top / ROWS) * 100);

      ctx.save();
      if (G.shake > 0) { ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake); G.shake *= Math.pow(0.82, dt); if (G.shake < 0.3) G.shake = 0; }
      drawStageBackground(ctx, MG_W, MG_H, t * 0.03, lvl - 1, t);

      // Spielfeld
      mgPanel(ctx, BX - 4, BY - 4, COLS * CS + 8, ROWS * CS + 8, 0.8);
      ctx.strokeStyle = "rgba(255,255,255,0.05)"; ctx.lineWidth = 1;
      for (let c = 1; c < COLS; c++) { ctx.beginPath(); ctx.moveTo(BX + c * CS, BY); ctx.lineTo(BX + c * CS, BY + ROWS * CS); ctx.stroke(); }
      if (G.warnT > 0) {
        ctx.fillStyle = `rgba(255, 60, 90, ${0.18 + 0.18 * Math.abs(Math.sin(t / 90))})`;
        ctx.fillRect(BX, BY + ROWS * CS - CS * 2, COLS * CS, CS * 2);
      }
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const v = grid[r][c]; if (v) cell(BX + c * CS, BY + r * CS, v.col, v.orb, 1, t);
      }
      if (G.piece && !sim.over) {
        const p = G.piece;
        let gy = p.y; while (fits(p.cells, p.x, gy + 1)) gy++;
        p.cells.forEach(([cx, cy]) => {
          ctx.strokeStyle = "rgba(255,255,255,0.35)";
          ctx.strokeRect(BX + (p.x + cx) * CS + 1.5, BY + (gy + cy) * CS + 1.5, CS - 3, CS - 3);
        });
        p.cells.forEach(([cx, cy], i) => { if (p.y + cy >= 0) cell(BX + (p.x + cx) * CS, BY + (p.y + cy) * CS, p.col, i === p.orb, 1, t); });
      }

      // Vorschau
      const PX = BX + COLS * CS + 14;
      mgPanel(ctx, PX, 10, 60, 58);
      ctx.fillStyle = "#9a9aa8"; ctx.font = "700 10px Rajdhani, sans-serif"; ctx.fillText("NÄCHSTER", PX + 8, 23);
      G.next.cells.forEach(([cx, cy], i) => cell(PX + 10 + cx * 11, 30 + cy * 11, G.next.col, i === G.next.orb, 1, t));
      if (G.warnT > 0) {
        mgPanel(ctx, PX, 76, 74, 40);
        ctx.fillStyle = "#ff4d6d"; ctx.font = "bold 13px Anton, sans-serif";
        ctx.fillText("ANGRIFF!", PX + 8, 92);
        ctx.font = "700 10px Rajdhani, sans-serif"; ctx.fillStyle = "#e6e6ec";
        ctx.fillText(`Reihe lösen · ${(G.warnT / 60).toFixed(1)}s`, PX + 8, 106);
      }

      // Kämpfer + Ki-Strahl
      drawFighterUnstretched(ctx, heroSprite, PX + 40, 232, { color: heroObj.color, t, maxW: 54, maxH: 84 });
      drawFighterUnstretched(ctx, enemySprite, 316, 232, { color: "#ff0055", flip: true, t: t + 900, maxW: 58, maxH: 92 });
      if (G.beamT > 0) { G.beamT -= dt; drawBeam(ctx, PX + 58, 300, 182, 16 * Math.min(1, G.beamT / 8), heroObj.color, t); }

      fx.draw(ctx, dt);
      mgIntro(ctx, G.intro, "KI-STEIN-STAPEL", [
        "Stapel die Steine – jede volle Reihe feuert einen Ki-Strahl.",
        `Feld ${COLS} breit · mehr Reihen = mehr Schaden · Ki-Kugeln = Bonus`,
        "Bei ANGRIFF schnell eine Reihe lösen, sonst kommt Müll!"
      ]);
      mgKO(ctx, sim);
      ctx.restore();
      env.bars();
    });
  }

  // ---------------------------------------------------------------------
  // SPIEL 2: SCHLUCHT-LAUF – zufällig erzeugte Strecke mit Lücken & Gegnern
  // ---------------------------------------------------------------------
  function miniRunner(env) {
    const { ctx, canvas, ctrlArea, lvl, sim, heroObj, enemySprite, heroSprite } = env;
    const rnd = mgRng(Date.now() ^ (lvl * 104729));
    const fx = mgFx();
    const diff = Math.min(1, (lvl - 2) / 10);
    const plats = [], rocks = [], mobs = [], orbs = [];
    let x = 370, y = 192;
    plats.push({ x: -60, w: 430, y });
    const LEN = 2900 + (lvl - 2) * 220 + rnd() * 600;
    while (x < LEN) {
      if (rnd() < 0.3 + diff * 0.15) x += 36 + rnd() * 30 + diff * 22; // Lücke
      if (rnd() < 0.5) y = Math.max(150, Math.min(205, y + (rnd() < 0.55 ? 1 : -1) * (14 + rnd() * 14)));
      const w = 110 + rnd() * 170;
      plats.push({ x, w, y });
      if (w > 150 && rnd() < 0.45 + diff * 0.25) rocks.push({ x: x + 55 + rnd() * (w - 100), y, h: 14 + rnd() * 8 });
      else if (w > 150 && rnd() < 0.45 + diff * 0.25) mobs.push({ x: x + 60 + rnd() * (w - 100), y, alive: true, ph: rnd() * 6 });
      const oc = Math.floor(rnd() * 4);
      for (let i = 0; i < oc; i++) orbs.push({ x: x + 24 + i * 22, y: y - 30 - rnd() * 26, got: false });
      if (rnd() < 0.28) {
        const fy = y - 58 - rnd() * 14, fx0 = x + w * 0.25;
        plats.push({ x: fx0, w: 56 + rnd() * 40, y: fy, float: true });
        orbs.push({ x: fx0 + 26, y: fy - 22, got: false });
      }
      x += w;
    }
    const END = x + 60;
    plats.push({ x, w: 460, y });
    const endY = y;
    const totalOrbs = orbs.length;

    const SPEED = 2.5 + Math.min(1.5, (lvl - 2) * 0.12);
    const HERO_SX = 78;
    const H = { wx: 30, y: 192, vy: 0, ground: true, jumps: 0, inv: 0, hearts: env.lives || 3, shootCd: 0 };
    const blasts = [], shots = [];
    let shotT = 260 + rnd() * 200, warn = null;
    let intro = env.intro || 170, shake = 0, finale = 0, got = 0;
    sim.enemyHp = 100; sim.maxEnemyHp = 100; sim.heroHp = 100; sim.ki = 0;

    const landOn = (wx, prevFeet, feet) => {
      let best = null;
      for (const p of plats) {
        if (wx + 7 >= p.x && wx - 7 <= p.x + p.w && prevFeet <= p.y + 1 && feet >= p.y && (!best || p.y < best.y)) best = p;
      }
      return best;
    };
    const stepUp = (wx, feet) => plats.find(p => !p.float && wx + 7 >= p.x && wx - 7 <= p.x + p.w && p.y < feet && feet - p.y <= 30);
    const hurt = (why) => {
      if (H.inv > 0 || sim.over) return;
      H.hearts -= 1; env.loseLife && env.loseLife(); H.inv = 90; shake = 9; playFightSfx("hit");
      fx.text(HERO_SX, H.y - 60, why, "#ff4d6d");
      if (H.hearts <= 0) env.end(false);
    };

    const jump = () => {
      if (intro > 0 || sim.over || finale > 0) return;
      if (H.ground) { H.vy = -7.6; H.ground = false; H.jumps = 1; playFightSfx("click"); }
      else if (H.jumps < 2) { H.vy = -6.6; H.jumps = 2; fx.burst(HERO_SX, H.y - 10, heroObj.color, 10); playFightSfx("zap"); }
    };
    const shoot = () => {
      if (intro > 0 || sim.over || H.shootCd > 0 || finale > 0) return;
      blasts.push({ wx: H.wx + 16, y: H.y - 26, life: 0 });
      H.shootCd = 22; playFightSfx("zap");
    };
    const b = mgButtons(ctrlArea, [
      { id: "rn-j", icon: "up", label: "SPRINGEN", sub: "2× = FLIEGEN", span: 2, cls: "vanish" },
      { id: "rn-s", icon: "bolt", label: "KI-SCHUSS", sub: "Gegner & Schüsse", span: 2, cls: "special" }
    ]);
    mgTap(b["rn-j"], jump);
    mgTap(b["rn-s"], shoot);
    canvas.onpointerdown = () => { if (intro > 45) intro = 45; else jump(); };
    const drawPlat = (p, sx) => {
      if (p.float) {
        ctx.fillStyle = "#3d3358"; ctx.fillRect(sx, p.y, p.w, 9);
        ctx.fillStyle = "#b9a7e0"; ctx.fillRect(sx, p.y, p.w, 2.5);
        return;
      }
      const g = ctx.createLinearGradient(0, p.y, 0, MG_H);
      g.addColorStop(0, "#6b4630"); g.addColorStop(1, "#1d120c");
      ctx.fillStyle = g; ctx.fillRect(sx, p.y, p.w, MG_H - p.y);
      ctx.fillStyle = "#d39a5e"; ctx.fillRect(sx, p.y, p.w, 3);
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      for (let k = 12; k < p.w - 6; k += 26) ctx.fillRect(sx + k, p.y + 10 + ((k * 7) % 13), 9, 3);
    };

    mgLoop((dt, t) => {
      if (!sim.over && intro > 0) intro -= mgIntroStep(intro, dt);
      else if (!sim.over && finale > 0) {
        finale -= dt;
        if (finale <= 0) { sim.enemyHp = 0; env.end(true); }
      } else if (!sim.over) {
        H.wx += SPEED * dt;
        if (H.inv > 0) H.inv -= dt;
        if (H.shootCd > 0) H.shootCd -= dt;
        const prev = H.y;
        H.vy += 0.45 * dt; H.y += H.vy * dt;
        if (H.vy >= 0) {
          const g = landOn(H.wx, prev, H.y);
          if (g) { H.y = g.y; H.vy = 0; H.ground = true; H.jumps = 0; } else H.ground = false;
        }
        if (H.ground) { const s = stepUp(H.wx, H.y); if (s) H.y = s.y; }
        if (H.y > MG_H + 30) {
          hurt("ABGESTÜRZT!");
          const next = plats.find(p => !p.float && p.x + p.w > H.wx + 40);
          if (next) { H.wx = Math.max(next.x + 12, H.wx); H.y = next.y - 40; H.vy = 0; }
        }
        rocks.forEach(r => {
          if (Math.abs(H.wx - r.x) < 11 && H.y > r.y - r.h + 3 && H.y <= r.y + 2) hurt("AUTSCH!");
        });
        mobs.forEach(m => {
          if (!m.alive) return;
          m.x -= 0.55 * dt; m.ph += 0.1 * dt;
          if (Math.abs(H.wx - m.x) < 13 && H.y > m.y - 20 && H.y <= m.y + 4) { m.alive = false; fx.burst(HERO_SX + (m.x - H.wx), m.y - 10, "#7b2cbf", 14); hurt("TREFFER!"); }
        });
        orbs.forEach(o => {
          if (!o.got && Math.abs(H.wx - o.x) < 14 && Math.abs((H.y - 24) - o.y) < 22) {
            o.got = true; got++; sim.ki = Math.min(100, (got / Math.max(1, totalOrbs)) * 100);
            fx.burst(HERO_SX + (o.x - H.wx), o.y, "#ffb020", 8); playFightSfx("select");
          }
        });
        // Gegner schießt vom Ziel aus
        if (warn) {
          warn.t -= dt;
          if (warn.t <= 0) { shots.push({ wx: H.wx + 300, y: warn.y }); warn = null; }
        } else {
          shotT -= dt;
          if (shotT <= 0) {
            const high = rnd() < 0.4;
            warn = { t: Math.max(36, 62 - lvl * 2), y: high ? H.y - 62 : H.y - 12, high };
            shotT = Math.max(120, 300 - lvl * 14) + rnd() * 160;
          }
        }
        shots.forEach(s => { s.wx -= 4.2 * dt; });
        for (let i = shots.length - 1; i >= 0; i--) {
          const s = shots[i];
          const bodyTop = H.y - 46;
          if (Math.abs(s.wx - H.wx) < 11 && s.y > bodyTop && s.y < H.y) { shots.splice(i, 1); hurt("GETROFFEN!"); }
          else if (s.wx < H.wx - 200) shots.splice(i, 1);
        }
        for (let i = blasts.length - 1; i >= 0; i--) {
          const bl = blasts[i];
          bl.wx += 8 * dt; bl.life += dt;
          let hit = false;
          mobs.forEach(m => { if (m.alive && Math.abs(bl.wx - m.x) < 12 && Math.abs(bl.y - (m.y - 10)) < 18) { m.alive = false; hit = true; fx.burst(HERO_SX + (m.x - H.wx), m.y - 10, "#c77dff", 14); playFightSfx("hit"); } });
          for (let k = shots.length - 1; k >= 0; k--) {
            if (Math.abs(bl.wx - shots[k].wx) < 14 && Math.abs(bl.y - shots[k].y) < 16) { shots.splice(k, 1); hit = true; fx.text(HERO_SX + (bl.wx - H.wx), bl.y - 10, "GEKONTERT!", "#00f5d4"); }
          }
          if (hit || bl.life > 50) blasts.splice(i, 1);
        }
        if (H.wx >= END) { finale = 60; playFightSfx("beam"); }
      }

      sim.heroHp = (H.hearts / 3) * 100;
      sim.enemyHp = finale > 0 || sim.over ? Math.min(sim.enemyHp, 100 * (1 - Math.min(1, H.wx / END))) : 100 * (1 - Math.min(1, H.wx / END));
      const camX = H.wx - HERO_SX;

      ctx.save();
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= Math.pow(0.82, dt); if (shake < 0.3) shake = 0; }
      drawStageBackground(ctx, MG_W, MG_H, camX * 0.6, 1 + lvl, t);
      plats.forEach(p => { const sx = p.x - camX; if (sx < MG_W + 10 && sx + p.w > -10) drawPlat(p, sx); });
      rocks.forEach(r => {
        const sx = r.x - camX; if (sx < -20 || sx > MG_W + 20) return;
        ctx.fillStyle = "#4a4550";
        ctx.beginPath(); ctx.moveTo(sx - 9, r.y); ctx.lineTo(sx - 6, r.y - r.h * 0.7); ctx.lineTo(sx, r.y - r.h); ctx.lineTo(sx + 7, r.y - r.h * 0.6); ctx.lineTo(sx + 9, r.y); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(sx - 3, r.y - r.h + 3, 4, 3);
      });
      mobs.forEach(m => {
        if (!m.alive) return;
        const sx = m.x - camX; if (sx < -20 || sx > MG_W + 20) return;
        const by = m.y - 10 - Math.abs(Math.sin(m.ph)) * 4;
        ctx.fillStyle = "#2b1d40"; ctx.beginPath(); ctx.ellipse(sx, by, 10, 11, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = "#ff2a55"; ctx.fillRect(sx - 6, by - 4, 3.5, 2.5); ctx.fillRect(sx - 1, by - 4, 3.5, 2.5);
      });
      orbs.forEach(o => { if (!o.got) { const sx = o.x - camX; if (sx > -15 && sx < MG_W + 15) mgOrb(ctx, sx, o.y + Math.sin(t / 300 + o.x) * 2, 5, t); } });
      const ex = END + 70 - camX;
      if (ex < MG_W + 60) drawFighterUnstretched(ctx, enemySprite, ex, endY, { color: "#ff0055", flip: true, t: t + 900, maxW: 46, maxH: 66 });
      shots.forEach(s => {
        const sx = s.wx - camX;
        const g = ctx.createRadialGradient(sx, s.y, 1, sx, s.y, 12);
        g.addColorStop(0, "#fff"); g.addColorStop(0.4, "#ff2a55"); g.addColorStop(1, "rgba(255,42,85,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, s.y, 12, 0, TAU); ctx.fill();
      });
      blasts.forEach(bl => {
        const sx = bl.wx - camX;
        ctx.strokeStyle = heroObj.color; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(sx - 14, bl.y); ctx.lineTo(sx, bl.y); ctx.stroke();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - 10, bl.y); ctx.lineTo(sx, bl.y); ctx.stroke();
      });
      if (warn) {
        ctx.fillStyle = `rgba(255, 42, 85, ${0.5 + 0.5 * Math.abs(Math.sin(t / 70))})`;
        ctx.font = "bold 22px Anton, sans-serif"; ctx.fillText("!", MG_W - 16, warn.y + 8);
        ctx.font = "700 10px Rajdhani, sans-serif"; ctx.fillText(warn.high ? "OBEN" : "UNTEN", MG_W - 44, warn.y + 4);
      }
      if (!(H.inv > 0 && Math.floor(t / 70) % 2 === 0)) {
        drawFighterUnstretched(ctx, heroSprite, HERO_SX, H.y, { color: heroObj.color, t, maxW: 36, maxH: 50 });
      }
      if (finale > 0) drawBeam(ctx, HERO_SX + 16, ex - 10, H.y - 26, 18, heroObj.color, t);

      // Anzeige: Herzen, Fortschritt, Kugeln
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i < H.hearts ? "#ff4d6d" : "rgba(255,255,255,0.18)";
        ctx.beginPath(); ctx.arc(14 + i * 15, 14, 5, 0, TAU); ctx.fill();
      }
      mgPanel(ctx, 70, 8, 216, 12, 0.6);
      ctx.fillStyle = heroObj.color; ctx.fillRect(72, 11, 212 * Math.min(1, H.wx / END), 6);
      ctx.fillStyle = "#e6e6ec"; ctx.font = "700 10px Rajdhani, sans-serif";
      ctx.fillText(`KUGELN ${got}/${totalOrbs}`, 292, 18);

      fx.draw(ctx, dt);
      mgIntro(ctx, intro, "SCHLUCHT-LAUF", [
        "Lauf durch die Schlucht bis zum Gegner am Ende.",
        "SPRINGEN über Lücken & Felsen – zweimal tippen = kurz fliegen.",
        "KI-SCHUSS gegen Schatten-Wichte und Schüsse. 3 Leben!"
      ]);
      mgKO(ctx, sim);
      ctx.restore();
      env.bars();
    });
  }

  // ---------------------------------------------------------------------
  // SPIEL 3: HIMMELS-JAGD – Gegnerwellen abschießen, dann Boss mit wechselnden Mustern
  // ---------------------------------------------------------------------
  function miniShooter(env) {
    const { ctx, canvas, ctrlArea, lvl, sim, heroObj, enemySprite, heroSprite } = env;
    const rnd = mgRng(Date.now() ^ (lvl * 15485863));
    const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
    const fx = mgFx();
    const scale = 1 + (lvl - 2) * 0.07;
    const H = { x: 46, y: 122, ty: 122, inv: 0, fireT: 0, spread: 0, up: false, down: false };
    const enemies = [], bullets = [], shots = [], items = [];
    sim.heroHp = 100; sim.ki = 0;

    // Wellen jedes Mal neu zusammenstellen
    const TYPES = {
      drone: { hp: 1, r: 8, col: "#ff4d6d", vx: 2.4 },
      zig: { hp: 2, r: 9, col: "#c77dff", vx: 1.9 },
      turret: { hp: 4, r: 11, col: "#ff9f1c", vx: 1.6 },
      rock: { hp: 6, r: 15, col: "#7d7a86", vx: 1.1 }
    };
    const spawns = [];
    let tt = 40;
    const waves = 4 + Math.min(4, Math.floor((lvl - 2) / 2));
    for (let w = 0; w < waves; w++) {
      const type = pick(["drone", "drone", "zig", "zig", "turret", "rock"]);
      const count = type === "turret" ? 2 : type === "rock" ? 3 : 5 + Math.floor(rnd() * 3);
      const form = pick(["line", "column", "random"]);
      const baseY = 40 + rnd() * 165;
      for (let i = 0; i < count; i++) {
        spawns.push({ t: tt + i * (form === "column" ? 7 : 20), type, y: form === "line" ? baseY : form === "column" ? 30 + (i / Math.max(1, count - 1)) * 185 : 30 + rnd() * 185 });
      }
      tt += count * 20 + 80;
    }
    const PATTERNS = ["fan", "aimed", "wave", "beam"];
    const bossPats = PATTERNS.slice().sort(() => rnd() - 0.5).slice(0, 2 + (lvl >= 5 ? 1 : 0));
    const bossMax = Math.round(80 + (lvl - 2) * 14);
    const boss = { on: false, x: 420, y: 122, hp: bossMax, pi: 0, cd: 80, beam: null, burst: 0, ph: 0, phase: 1 };
    sim.enemyHp = bossMax; sim.maxEnemyHp = bossMax;
    let clock = 0, intro = env.intro || 170, shake = 0, flash = 0, scroll = 0;

    const hurt = (d) => {
      if (H.inv > 0 || sim.over) return;
      sim.heroHp -= Math.round(d * scale); H.inv = 45; shake = 8; playFightSfx("hit");
      if (sim.heroHp <= 0) { sim.heroHp = 0; env.end(false); }
    };
    const aimShot = (x, y, sp) => {
      const a = Math.atan2(H.y - y, H.x - x);
      shots.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp });
    };
    const bomb = () => {
      if (intro > 0 || sim.over || sim.ki < 100) return;
      sim.ki = 0; flash = 22; shake = 12; playFightSfx("beam");
      shots.length = 0;
      enemies.forEach(e => { e.hp -= 3; if (e.hp <= 0) { e.dead = true; fx.burst(e.x, e.y, e.col, 10); } });
      if (boss.on) {
        boss.hp -= 12; fx.text(boss.x, boss.y - 50, "-12", "#ffe66d");
        if (boss.hp <= 0) { boss.hp = 0; env.end(true); }
      }
      fx.text(178, 70, "KI-EXPLOSION!", "#00f5d4");
    };

    const b = mgButtons(ctrlArea, [
      { id: "sh-u", icon: "up", label: "HOCH" },
      { id: "sh-d", icon: "down", label: "RUNTER" },
      { id: "sh-b", icon: "bolt", label: "KI-EXPLOSION", sub: "bei 100 Ki", span: 2, cls: "special" }
    ]);
    mgHold(b["sh-u"], () => { H.up = true; }, () => { H.up = false; });
    mgHold(b["sh-d"], () => { H.down = true; }, () => { H.down = false; });
    mgTap(b["sh-b"], bomb);
    // Auf dem Spielfeld ziehen = Figur folgt dem Finger
    canvas.onpointerdown = (e) => { if (intro > 45) { intro = 45; return; } H.ty = mgCanvasPos(canvas, e).y; };
    canvas.onpointermove = (e) => { if (e.buttons || e.pointerType === "touch") H.ty = mgCanvasPos(canvas, e).y; };

    mgLoop((dt, t) => {
      scroll += 3 * dt;
      if (!sim.over && intro > 0) intro -= mgIntroStep(intro, dt);
      else if (!sim.over) {
        clock += dt;
        if (H.up) H.ty -= 3.4 * dt;
        if (H.down) H.ty += 3.4 * dt;
        H.ty = Math.max(22, Math.min(225, H.ty));
        H.y += (H.ty - H.y) * Math.min(1, 0.22 * dt);
        if (H.inv > 0) H.inv -= dt;
        if (H.spread > 0) H.spread -= dt;
        H.fireT -= dt;
        if (H.fireT <= 0) {
          H.fireT = 11;
          bullets.push({ x: H.x + 18, y: H.y, vy: 0 });
          if (H.spread > 0) { bullets.push({ x: H.x + 18, y: H.y, vy: -1.3 }); bullets.push({ x: H.x + 18, y: H.y, vy: 1.3 }); }
        }
        while (spawns.length && spawns[0].t <= clock) {
          const s = spawns.shift(), T = TYPES[s.type];
          enemies.push({ type: s.type, x: MG_W + 20, y: s.y, y0: s.y, hp: T.hp, r: T.r, col: T.col, vx: T.vx * (1 + (lvl - 2) * 0.04), ph: rnd() * 6, fire: 50 + rnd() * 40, life: 0 });
        }
        if (!spawns.length && !enemies.length && !boss.on) { boss.on = true; fx.text(178, 60, "BOSS!", "#ff4d6d"); playFightSfx("charge"); }

        enemies.forEach(e => {
          e.life += dt; e.ph += 0.06 * dt;
          if (e.type === "turret") { if (e.x > 292) e.x -= e.vx * dt; else if (e.life > 420) e.x -= 2 * dt; e.fire -= dt; if (e.fire <= 0 && e.x < 330) { aimShot(e.x, e.y, 3.1); e.fire = 75; } }
          else e.x -= e.vx * dt;
          if (e.type === "zig") e.y = e.y0 + Math.sin(e.ph) * 30;
          if (Math.hypot(e.x - H.x, e.y - H.y) < e.r + 9) { e.hp = 0; e.dead = true; hurt(16); }
        });

        if (boss.on) {
          if (boss.x > 300) boss.x -= 1.6 * dt;
          boss.ph += 0.018 * dt * (boss.phase === 2 ? 1.4 : 1);
          boss.y = 122 + Math.sin(boss.ph) * 70;
          if (boss.phase === 1 && boss.hp <= bossMax / 2) {
            boss.phase = 2; bossPats.push(PATTERNS.find(p => !bossPats.includes(p)) || "fan");
            fx.text(boss.x, boss.y - 60, "WÜTEND!", "#ff4d6d"); shake = 10;
          }
          if (boss.beam) {
            boss.beam.t -= dt;
            if (boss.beam.t <= 0 && !boss.beam.fire) { boss.beam.fire = true; boss.beam.t = 40; playFightSfx("beam"); }
            else if (boss.beam.t <= 0) boss.beam = null;
            if (boss.beam && boss.beam.fire && Math.abs(H.y - boss.beam.y) < 15) hurt(20);
          } else if (boss.burst > 0) {
            boss.burstT -= dt;
            if (boss.burstT <= 0) { aimShot(boss.x - 30, boss.y, 3.6); boss.burst--; boss.burstT = 9; }
          } else if (boss.x <= 302) {
            boss.cd -= dt;
            if (boss.cd <= 0) {
              const pat = bossPats[boss.pi % bossPats.length]; boss.pi++;
              if (pat === "fan") { for (let k = -2; k <= 2; k++) { const a = Math.PI + k * 0.22; shots.push({ x: boss.x - 30, y: boss.y, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3 }); } }
              if (pat === "aimed") { boss.burst = 3 + (boss.phase === 2 ? 2 : 0); boss.burstT = 0; }
              if (pat === "wave") { for (let k = 0; k < 7; k++) shots.push({ x: boss.x - 30, y: boss.y, vx: -2.6, vy: 0, wave: k * 0.9, y0: boss.y }); }
              if (pat === "beam") { boss.beam = { y: H.y, t: 52, fire: false }; }
              boss.cd = Math.max(45, 95 - lvl * 4) / (boss.phase === 2 ? 1.25 : 1);
            }
          }
        }

        for (let i = bullets.length - 1; i >= 0; i--) {
          const bl = bullets[i];
          bl.x += 7.5 * dt; bl.y += bl.vy * dt;
          let hit = false;
          for (const e of enemies) {
            if (!e.dead && Math.hypot(bl.x - e.x, bl.y - e.y) < e.r + 4) {
              e.hp -= 1; hit = true;
              if (e.hp <= 0) {
                e.dead = true; fx.burst(e.x, e.y, e.col, 12); playFightSfx("hit");
                sim.ki = Math.min(100, sim.ki + 7);
                if (rnd() < 0.14) items.push({ x: e.x, y: e.y, kind: rnd() < 0.5 ? "senzu" : "power" });
              }
              break;
            }
          }
          if (!hit && boss.on && Math.abs(bl.x - boss.x) < 26 && Math.abs(bl.y - boss.y) < 40) {
            boss.hp -= 1; hit = true; fx.burst(bl.x, bl.y, "#ffe66d", 3);
            if (boss.hp <= 0) { boss.hp = 0; fx.burst(boss.x, boss.y, "#ff0055", 30); env.end(true); }
          }
          if (hit || bl.x > MG_W + 10) bullets.splice(i, 1);
        }
        for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].dead || enemies[i].x < -30) enemies.splice(i, 1);
        for (let i = shots.length - 1; i >= 0; i--) {
          const s = shots[i];
          s.x += s.vx * dt;
          if (s.wave !== undefined) { s.wave += 0.12 * dt; s.y = s.y0 + Math.sin(s.wave) * 34; } else s.y += s.vy * dt;
          if (Math.hypot(s.x - H.x, s.y - H.y) < 9) { shots.splice(i, 1); hurt(11); }
          else if (s.x < -10 || s.y < -10 || s.y > MG_H + 10) shots.splice(i, 1);
        }
        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          it.x -= 1.4 * dt;
          if (Math.hypot(it.x - H.x, it.y - H.y) < 16) {
            if (it.kind === "senzu") { sim.heroHp = Math.min(100, sim.heroHp + 25); fx.text(H.x + 20, H.y - 20, "SENZU +25", "#80ed99"); }
            else { H.spread = 480; fx.text(H.x + 20, H.y - 20, "STREUSCHUSS!", "#ffd166"); }
            playFightSfx("select"); items.splice(i, 1);
          } else if (it.x < -10) items.splice(i, 1);
        }
      }
      sim.enemyHp = boss.hp;

      ctx.save();
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= Math.pow(0.82, dt); if (shake < 0.3) shake = 0; }
      drawStageBackground(ctx, MG_W, MG_H, scroll, 2 + lvl, t);
      ctx.fillStyle = "rgba(10, 8, 20, 0.25)"; ctx.fillRect(0, 0, MG_W, MG_H);
      // Fahrtwind-Linien
      ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 1;
      for (let k = 0; k < 10; k++) { const ly = (k * 53) % MG_H, lx = MG_W - ((scroll * 2.4 + k * 97) % (MG_W + 60)); ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 28, ly); ctx.stroke(); }

      items.forEach(it => {
        if (it.kind === "senzu") {
          ctx.fillStyle = "#80ed99"; ctx.beginPath(); ctx.ellipse(it.x, it.y, 6, 4, 0.5, 0, TAU); ctx.fill();
          ctx.strokeStyle = "#2d6a4f"; ctx.lineWidth = 1; ctx.stroke();
        } else mgOrb(ctx, it.x, it.y, 6, t);
      });
      enemies.forEach(e => {
        const g = ctx.createRadialGradient(e.x, e.y, 1, e.x, e.y, e.r * 1.6);
        g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, e.col); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 1.6, 0, TAU); ctx.fill();
        ctx.fillStyle = "#14141c"; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 0.55, 0, TAU); ctx.fill();
        ctx.fillStyle = e.col; ctx.fillRect(e.x - e.r * 0.35, e.y - 1.5, e.r * 0.7, 3);
      });
      if (boss.on) {
        if (boss.beam && !boss.beam.fire) {
          ctx.strokeStyle = `rgba(255, 42, 85, ${0.35 + 0.35 * Math.abs(Math.sin(t / 60))})`; ctx.setLineDash([6, 6]); ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(0, boss.beam.y); ctx.lineTo(boss.x - 30, boss.beam.y); ctx.stroke(); ctx.setLineDash([]);
        }
        if (boss.beam && boss.beam.fire) drawBeam(ctx, boss.x - 30, -10, boss.beam.y, 20, "#ff0055", t);
        drawFighterUnstretched(ctx, enemySprite, boss.x, boss.y + 46, { color: "#ff0055", flip: true, t: t + 900, maxW: 60, maxH: 92 });
      }
      bullets.forEach(bl => {
        ctx.strokeStyle = heroObj.color; ctx.lineWidth = 4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(bl.x - 10, bl.y - bl.vy * 1.5); ctx.lineTo(bl.x, bl.y); ctx.stroke();
      });
      shots.forEach(s => {
        ctx.fillStyle = "#ff2a55"; ctx.beginPath(); ctx.arc(s.x, s.y, 4.5, 0, TAU); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s.x, s.y, 1.8, 0, TAU); ctx.fill();
      });
      if (!(H.inv > 0 && Math.floor(t / 70) % 2 === 0)) {
        drawFighterUnstretched(ctx, heroSprite, H.x, H.y + 24, { color: heroObj.color, t, maxW: 34, maxH: 48 });
      }
      if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash / 30})`; ctx.fillRect(0, 0, MG_W, MG_H); flash -= dt; }
      if (!boss.on) {
        ctx.fillStyle = "#e6e6ec"; ctx.font = "700 10px Rajdhani, sans-serif";
        ctx.fillText(`WELLEN: ${Math.max(0, Math.ceil(spawns.length))} GEGNER KOMMEN NOCH`, 10, 16);
      }
      if (H.spread > 0) { ctx.fillStyle = "#ffd166"; ctx.font = "700 10px Rajdhani, sans-serif"; ctx.fillText(`STREUSCHUSS ${Math.ceil(H.spread / 60)}s`, 10, 30); }

      fx.draw(ctx, dt);
      mgIntro(ctx, intro, "HIMMELS-JAGD", [
        "HOCH/RUNTER oder aufs Bild tippen & ziehen – du schießt automatisch.",
        "Erst die Gegnerwellen, dann kommt der Boss mit neuen Angriffen.",
        "Ki sammeln für die KI-EXPLOSION · grüne Bohne heilt"
      ]);
      mgKO(ctx, sim);
      ctx.restore();
      env.bars();
    });
  }

  // ---------------------------------------------------------------------
  // SPIEL 4: KI-LABYRINTH – 7 Sternkugeln sammeln, Schatten-Wichten entkommen
  // ---------------------------------------------------------------------
  function miniMaze(env) {
    const { ctx, canvas, ctrlArea, lvl, sim, heroObj, enemySprite, heroSprite } = env;
    const rnd = mgRng(Date.now() ^ (lvl * 2654435761));
    const fx = mgFx();
    const COLS = 17, ROWS = 11, CS = 20, OX = 8, OY = 20;

    // Labyrinth erzeugen (Tiefensuche) + zusätzliche Durchgänge für Fluchtwege
    const wall = Array.from({ length: ROWS }, () => Array(COLS).fill(true));
    const stack = [[1, 1]]; wall[1][1] = false;
    while (stack.length) {
      const [cx, cy] = stack[stack.length - 1];
      const nb = [[2, 0], [-2, 0], [0, 2], [0, -2]]
        .map(([dx, dy]) => [cx + dx, cy + dy, dx, dy])
        .filter(([x, y]) => x > 0 && y > 0 && x < COLS - 1 && y < ROWS - 1 && wall[y][x]);
      if (!nb.length) { stack.pop(); continue; }
      const [nx, ny, dx, dy] = nb[Math.floor(rnd() * nb.length)];
      wall[cy + dy / 2][cx + dx / 2] = false; wall[ny][nx] = false;
      stack.push([nx, ny]);
    }
    const extra = 14 + Math.floor(rnd() * 8);
    for (let i = 0, tries = 0; i < extra && tries < 800; tries++) {
      const x = 1 + Math.floor(rnd() * (COLS - 2)), y = 1 + Math.floor(rnd() * (ROWS - 2));
      if (!wall[y][x]) continue;
      const horiz = !wall[y][x - 1] && !wall[y][x + 1] && wall[y - 1][x] && wall[y + 1][x];
      const vert = !wall[y - 1][x] && !wall[y + 1][x] && wall[y][x - 1] && wall[y][x + 1];
      if (horiz || vert) { wall[y][x] = false; i++; }
    }
    const open = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && !wall[y][x];
    const bfs = (sx, sy) => {
      const d = Array.from({ length: ROWS }, () => Array(COLS).fill(Infinity));
      const q = [[sx, sy]]; d[sy][sx] = 0;
      while (q.length) {
        const [x, y] = q.shift();
        for (const k in MG_DIRS) {
          const nx = x + MG_DIRS[k][0], ny = y + MG_DIRS[k][1];
          if (open(nx, ny) && d[ny][nx] === Infinity) { d[ny][nx] = d[y][x] + 1; q.push([nx, ny]); }
        }
      }
      return d;
    };
    const fromStart = bfs(1, 1);
    const cells = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (open(x, y)) cells.push([x, y]);
    let portal = cells[0];
    cells.forEach(c => { if (fromStart[c[1]][c[0]] > fromStart[portal[1]][portal[0]]) portal = c; });
    const free = cells.filter(([x, y]) => fromStart[y][x] >= 4 && !(x === portal[0] && y === portal[1])).sort(() => rnd() - 0.5);
    const orbs = free.slice(0, 7).map(([x, y]) => ({ x, y, got: false }));
    const senzus = free.slice(7, 9).map(([x, y]) => ({ x, y, got: false }));
    const fromPortal = bfs(portal[0], portal[1]);
    const shadeStarts = cells.filter(([x, y]) => fromPortal[y][x] <= 4 && fromStart[y][x] > 8);

    const mover = (x, y, speed) => ({ x, y, tx: x, ty: y, t: 1, dir: null, speed });
    const pos = (m) => [m.x + (m.tx - m.x) * m.t, m.y + (m.ty - m.y) * m.t];
    const advance = (m, dt, choose) => {
      m.t += m.speed * dt;
      if (m.t >= 1) {
        m.x = m.tx; m.y = m.ty; m.t = 1;
        const d = choose(m);
        if (d && open(m.x + MG_DIRS[d][0], m.y + MG_DIRS[d][1])) { m.tx = m.x + MG_DIRS[d][0]; m.ty = m.y + MG_DIRS[d][1]; m.t = 0; m.dir = d; }
        return true;
      }
      return false;
    };

    const hero = mover(1, 1, 0.085);
    let queued = null, lives = env.lives || 3, inv = 0, power = 0, got = 0, intro = env.intro || 170, finale = 0, shake = 0;
    const nShades = Math.min(5, 2 + Math.floor((lvl - 2) / 3));
    const chaseP = Math.min(0.85, 0.5 + (lvl - 2) * 0.04);
    const shadeSpeed = Math.min(0.08, 0.052 + (lvl - 2) * 0.003);
    const shades = Array.from({ length: nShades }, (_, i) => {
      const s = shadeStarts[i % Math.max(1, shadeStarts.length)] || portal;
      return Object.assign(mover(s[0], s[1], shadeSpeed), { home: s, gone: 0 });
    });
    let heroDist = bfs(1, 1);
    sim.maxEnemyHp = 7; sim.enemyHp = 7; sim.heroHp = 100; sim.ki = 0;

    const setDir = (d) => { if (intro > 45) { intro = 45; return; } queued = d; if (hero.t >= 1 || (hero.dir && d === MG_OPP[hero.dir])) { if (hero.dir && d === MG_OPP[hero.dir] && hero.t < 1) { const tx = hero.tx, ty = hero.ty; hero.tx = hero.x; hero.ty = hero.y; hero.x = tx; hero.y = ty; hero.t = 1 - hero.t; hero.dir = d; } } };
    const b = mgButtons(ctrlArea, [
      { id: "mz-l", icon: "left", label: "LINKS" },
      { id: "mz-u", icon: "up", label: "HOCH" },
      { id: "mz-d", icon: "down", label: "RUNTER" },
      { id: "mz-r", icon: "right", label: "RECHTS" }
    ]);
    mgTap(b["mz-l"], () => setDir("l"));
    mgTap(b["mz-u"], () => setDir("u"));
    mgTap(b["mz-d"], () => setDir("d"));
    mgTap(b["mz-r"], () => setDir("r"));
    mgSwipe(canvas, setDir, () => { if (intro > 45) intro = 45; });

    const px = (x) => OX + x * CS + CS / 2, py = (y) => OY + y * CS + CS / 2;

    mgLoop((dt, t) => {
      if (!sim.over && intro > 0) intro -= mgIntroStep(intro, dt);
      else if (!sim.over && finale > 0) { finale -= dt; if (finale <= 0) { sim.enemyHp = 0; env.end(true); } }
      else if (!sim.over) {
        if (inv > 0) inv -= dt;
        if (power > 0) power -= dt;
        const arrived = advance(hero, dt, (m) => {
          if (queued && open(m.x + MG_DIRS[queued][0], m.y + MG_DIRS[queued][1])) return queued;
          if (m.dir && open(m.x + MG_DIRS[m.dir][0], m.y + MG_DIRS[m.dir][1])) return m.dir;
          return null;
        });
        if (arrived) {
          heroDist = bfs(hero.x, hero.y);
          orbs.forEach(o => {
            if (!o.got && o.x === hero.x && o.y === hero.y) {
              o.got = true; got++; sim.enemyHp = 7 - got; playFightSfx("hit");
              fx.burst(px(o.x), py(o.y), "#ffb020", 14);
              fx.text(px(o.x), py(o.y) - 10, got === 7 ? "PORTAL OFFEN!" : `${got}/7`, "#ffd166");
            }
          });
          senzus.forEach(s => {
            if (!s.got && s.x === hero.x && s.y === hero.y) {
              s.got = true; power = 380; playFightSfx("charge");
              fx.text(px(s.x), py(s.y) - 10, "KAIOKEN!", "#ff4d6d");
            }
          });
          if (got >= 7 && hero.x === portal[0] && hero.y === portal[1]) { finale = 60; playFightSfx("beam"); }
        }
        sim.ki = power > 0 ? (power / 380) * 100 : 0;
        shades.forEach(s => {
          if (s.gone > 0) { s.gone -= dt; if (s.gone <= 0) { s.x = s.tx = s.home[0]; s.y = s.ty = s.home[1]; s.t = 1; } return; }
          s.speed = shadeSpeed * (power > 0 ? 0.7 : 1);
          advance(s, dt, (m) => {
            let opts = Object.keys(MG_DIRS).filter(k => open(m.x + MG_DIRS[k][0], m.y + MG_DIRS[k][1]));
            if (opts.length > 1 && m.dir) opts = opts.filter(k => k !== MG_OPP[m.dir]);
            if (rnd() < chaseP) {
              const score = (k) => heroDist[m.y + MG_DIRS[k][1]][m.x + MG_DIRS[k][0]];
              opts.sort((a, c) => (power > 0 ? score(c) - score(a) : score(a) - score(c)));
              return opts[0];
            }
            return opts[Math.floor(rnd() * opts.length)];
          });
          const [hx, hy] = pos(hero), [sx, sy] = pos(s);
          if (Math.hypot(hx - sx, hy - sy) < 0.6) {
            if (power > 0) {
              s.gone = 240; fx.burst(px(sx), py(sy), "#7bdff2", 16); fx.text(px(sx), py(sy) - 8, "WEG!", "#7bdff2"); playFightSfx("hit");
            } else if (inv <= 0) {
              lives--; env.loseLife && env.loseLife(); inv = 110; shake = 10; playFightSfx("hit");
              fx.text(px(hx), py(hy) - 10, "ERWISCHT!", "#ff4d6d");
              hero.x = hero.tx = 1; hero.y = hero.ty = 1; hero.t = 1; hero.dir = null; queued = null;
              heroDist = bfs(1, 1);
              // faire neue Chance: alle Wichte zurück an ihren Startpunkt
              shades.forEach(o => { o.x = o.tx = o.home[0]; o.y = o.ty = o.home[1]; o.t = 1; o.dir = null; });
              if (lives <= 0) env.end(false);
            }
          }
        });
      }
      sim.heroHp = (lives / 3) * 100;

      ctx.save();
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= Math.pow(0.82, dt); if (shake < 0.3) shake = 0; }
      drawStageBackground(ctx, MG_W, MG_H, t * 0.02, lvl, t);
      ctx.fillStyle = "rgba(6, 5, 12, 0.62)"; ctx.fillRect(OX, OY, COLS * CS, ROWS * CS);
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        if (!wall[y][x]) continue;
        const X = OX + x * CS, Y = OY + y * CS;
        ctx.fillStyle = "#231b3a"; ctx.fillRect(X, Y, CS, CS);
        ctx.fillStyle = "#3a2e62"; ctx.fillRect(X + 2, Y + 2, CS - 4, CS - 4);
        ctx.fillStyle = "rgba(180, 160, 255, 0.35)"; ctx.fillRect(X + 2, Y + 2, CS - 4, 2);
      }
      // Portal
      const [ptx, pty] = [px(portal[0]), py(portal[1])];
      ctx.strokeStyle = got >= 7 ? `hsl(${(t / 6) % 360}, 90%, 65%)` : "rgba(255,255,255,0.18)";
      ctx.lineWidth = 2.5;
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(ptx, pty, 4 + k * 3 + Math.sin(t / 200 + k) * 1.2, 0, TAU); ctx.stroke(); }
      if (got >= 7) drawFighterUnstretched(ctx, enemySprite, ptx, pty + 9, { color: "#ff0055", flip: true, t: t + 900, maxW: 18, maxH: 26 });
      orbs.forEach(o => { if (!o.got) mgOrb(ctx, px(o.x), py(o.y) + Math.sin(t / 300 + o.x) * 1.5, 4.5, t); });
      senzus.forEach(s => {
        if (s.got) return;
        ctx.fillStyle = "#80ed99"; ctx.beginPath(); ctx.ellipse(px(s.x), py(s.y), 5, 3.4, 0.5, 0, TAU); ctx.fill();
        ctx.strokeStyle = "#2d6a4f"; ctx.lineWidth = 1; ctx.stroke();
      });
      shades.forEach(s => {
        if (s.gone > 0) return;
        const [sx, sy] = pos(s);
        mgShade(ctx, px(sx), py(sy), 7, power > 0, t);
      });
      const [hx, hy] = pos(hero);
      if (!(inv > 0 && Math.floor(t / 80) % 2 === 0)) {
        drawFighterUnstretched(ctx, heroSprite, px(hx), py(hy) + 10, { color: power > 0 ? "#ff2a2a" : heroObj.color, t, maxW: 18, maxH: 25 });
      }
      if (finale > 0) drawBeam(ctx, px(hx), ptx, py(hy), 10, heroObj.color, t);

      // Anzeige
      for (let i = 0; i < 3; i++) { ctx.fillStyle = i < lives ? "#ff4d6d" : "rgba(255,255,255,0.18)"; ctx.beginPath(); ctx.arc(14 + i * 14, 10, 4.5, 0, TAU); ctx.fill(); }
      ctx.fillStyle = "#e6e6ec"; ctx.font = "700 11px Rajdhani, sans-serif";
      ctx.fillText(`STERNKUGELN ${got}/7`, 64, 14);
      if (power > 0) { ctx.fillStyle = "#ff4d6d"; ctx.fillText(`KAIOKEN ${Math.ceil(power / 60)}s – jag die Wichte!`, 170, 14); }
      else if (got >= 7) { ctx.fillStyle = "#ffd166"; ctx.fillText("ZUM PORTAL!", 170, 14); }

      fx.draw(ctx, dt);
      mgIntro(ctx, intro, "KI-LABYRINTH", [
        "Sammle alle 7 Sternkugeln – dann öffnet sich das Portal zum Gegner.",
        "Steuern mit den Pfeilen oder Wischen. Weich den Schatten-Wichten aus!",
        "Grüne Senzu-Bohne = KAIOKEN: dann jagst du die Wichte."
      ]);
      mgKO(ctx, sim);
      ctx.restore();
      env.bars();
    });
  }

  // ---------------------------------------------------------------------
  // SPIEL 5: DRACHEN-SCHLANGE – Drache steuern, Ki-Kugeln fressen, Blitzen ausweichen
  // ---------------------------------------------------------------------
  function miniSnake(env) {
    const { ctx, canvas, ctrlArea, lvl, sim, heroObj, heroSprite } = env;
    const rnd = mgRng(Date.now() ^ (lvl * 40503));
    const fx = mgFx();
    const COLS = 22, ROWS = 14, CS = 15, OX = 13, OY = 24;
    const wrap = rnd() < 0.4; // Regel dieser Runde: durch die Wände gleiten?
    const GOAL = 8 + Math.min(8, lvl - 2);
    const START = [{ x: 5, y: 7 }, { x: 4, y: 7 }, { x: 3, y: 7 }];
    const rocks = new Set();
    const nRocks = Math.min(18, 3 + lvl);
    for (let i = 0, tries = 0; i < nRocks && tries < 400; tries++) {
      const x = Math.floor(rnd() * COLS), y = Math.floor(rnd() * ROWS);
      if (y === 7 && x < 12) continue;
      const k = `${x},${y}`;
      if (!rocks.has(k)) { rocks.add(k); i++; }
    }
    let snake = START.map(s => ({ ...s })), dir = "r", nextDir = "r";
    let stepT = 0, grow = 0, lives = env.lives || 3, got = 0, inv = 0, intro = env.intro || 170, shake = 0, crashFlash = 0;
    const baseStep = Math.max(4.5, 9 - (lvl - 2) * 0.35) * (0.9 + rnd() * 0.2);
    let food = null, golden = null, goldenT = 0, orbCount = 0;
    let bolt = null, boltT = 360 + rnd() * 200;
    sim.maxEnemyHp = GOAL; sim.enemyHp = GOAL; sim.heroHp = 100; sim.ki = 0;

    const occupied = (x, y) => rocks.has(`${x},${y}`) || snake.some(s => s.x === x && s.y === y);
    const freeCell = () => {
      for (let i = 0; i < 300; i++) {
        const x = Math.floor(rnd() * COLS), y = Math.floor(rnd() * ROWS);
        if (!occupied(x, y) && !(food && food.x === x && food.y === y)) return { x, y };
      }
      return { x: 10, y: 3 };
    };
    food = freeCell();

    const setDir = (d) => { if (intro > 45) { intro = 45; return; } if (d !== MG_OPP[dir]) nextDir = d; };
    const b = mgButtons(ctrlArea, [
      { id: "sn-l", icon: "left", label: "LINKS" },
      { id: "sn-u", icon: "up", label: "HOCH" },
      { id: "sn-d", icon: "down", label: "RUNTER" },
      { id: "sn-r", icon: "right", label: "RECHTS" }
    ]);
    mgTap(b["sn-l"], () => setDir("l"));
    mgTap(b["sn-u"], () => setDir("u"));
    mgTap(b["sn-d"], () => setDir("d"));
    mgTap(b["sn-r"], () => setDir("r"));
    mgSwipe(canvas, setDir, () => { if (intro > 45) intro = 45; });

    const crash = (why) => {
      if (inv > 0) return;
      lives--; env.loseLife && env.loseLife(); shake = 10; crashFlash = 20; playFightSfx("hit");
      fx.text(OX + snake[0].x * CS, OY + snake[0].y * CS - 6, why, "#ff4d6d");
      if (lives <= 0) { env.end(false); return; }
      snake = START.map(s => ({ ...s })); dir = nextDir = "r"; grow = 0; inv = 90;
      START.forEach(s => rocks.delete(`${s.x},${s.y}`));
    };

    const step = () => {
      dir = nextDir;
      let nx = snake[0].x + MG_DIRS[dir][0], ny = snake[0].y + MG_DIRS[dir][1];
      if (wrap) { nx = (nx + COLS) % COLS; ny = (ny + ROWS) % ROWS; }
      else if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) { crash("WAND!"); return; }
      if (rocks.has(`${nx},${ny}`)) { crash("FELS!"); return; }
      if (snake.slice(0, -1).some(s => s.x === nx && s.y === ny) && inv <= 0) { crash("KNOTEN!"); return; }
      snake.unshift({ x: nx, y: ny });
      if (grow > 0) grow--; else snake.pop();
      const eat = (o, worth) => {
        got = Math.min(GOAL, got + worth); grow += 1 + worth; orbCount++;
        sim.enemyHp = GOAL - got; playFightSfx(worth > 1 ? "beam" : "hit");
        fx.burst(OX + o.x * CS + CS / 2, OY + o.y * CS + CS / 2, "#ffb020", 14);
        fx.text(OX + o.x * CS + CS / 2, OY + o.y * CS - 4, worth > 1 ? "GOLD ×2!" : `${got}/${GOAL}`, "#ffd166");
        if (got >= GOAL) { sim.enemyHp = 0; env.end(true); }
      };
      if (food && nx === food.x && ny === food.y) {
        eat(food, 1); food = freeCell();
        if (orbCount % 4 === 3 && !golden) { golden = freeCell(); goldenT = 330; }
      }
      if (golden && nx === golden.x && ny === golden.y) { eat(golden, 2); golden = null; }
    };

    mgLoop((dt, t) => {
      if (!sim.over && intro > 0) intro -= mgIntroStep(intro, dt);
      else if (!sim.over) {
        if (inv > 0) inv -= dt;
        stepT += dt;
        const stepLen = Math.max(3.6, baseStep - got * 0.15);
        while (stepT >= stepLen && !sim.over) { stepT -= stepLen; step(); }
        if (golden) { goldenT -= dt; if (goldenT <= 0) golden = null; }
        // Gegner-Blitz über eine ganze Reihe oder Spalte
        if (bolt) {
          bolt.t -= dt;
          if (bolt.t <= 0 && !bolt.fire) { bolt.fire = true; bolt.t = 22; playFightSfx("zap"); }
          else if (bolt.t <= 0) bolt = null;
          if (bolt && bolt.fire && snake.some(s => (bolt.row ? s.y === bolt.i : s.x === bolt.i))) { crash("BLITZ!"); bolt = null; }
        } else {
          boltT -= dt;
          if (boltT <= 0) {
            const row = rnd() < 0.5;
            bolt = { row, i: Math.floor(rnd() * (row ? ROWS : COLS)), t: Math.max(55, 95 - lvl * 4), fire: false };
            boltT = Math.max(220, 480 - lvl * 22) + rnd() * 200;
          }
        }
      }
      sim.heroHp = (lives / 3) * 100;
      sim.ki = (got / GOAL) * 100;

      ctx.save();
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= Math.pow(0.82, dt); if (shake < 0.3) shake = 0; }
      drawStageBackground(ctx, MG_W, MG_H, t * 0.02, lvl + 1, t);
      mgPanel(ctx, OX - 3, OY - 3, COLS * CS + 6, ROWS * CS + 6, 0.7);
      if (wrap) { ctx.strokeStyle = "rgba(0, 245, 212, 0.45)"; ctx.setLineDash([4, 4]); ctx.strokeRect(OX - 3, OY - 3, COLS * CS + 6, ROWS * CS + 6); ctx.setLineDash([]); }
      ctx.fillStyle = "rgba(255,255,255,0.035)";
      for (let y = 0; y < ROWS; y++) for (let x = (y % 2); x < COLS; x += 2) ctx.fillRect(OX + x * CS, OY + y * CS, CS, CS);
      if (bolt) {
        const a = bolt.fire ? 0.85 : 0.18 + 0.2 * Math.abs(Math.sin(t / 60));
        ctx.fillStyle = bolt.fire ? `rgba(255, 255, 255, ${a})` : `rgba(255, 42, 85, ${a})`;
        if (bolt.row) ctx.fillRect(OX, OY + bolt.i * CS, COLS * CS, CS); else ctx.fillRect(OX + bolt.i * CS, OY, CS, ROWS * CS);
      }
      rocks.forEach(k => {
        const [x, y] = k.split(",").map(Number);
        const X = OX + x * CS, Y = OY + y * CS;
        ctx.fillStyle = "#4a4550"; ctx.beginPath(); ctx.moveTo(X + 2, Y + CS - 1); ctx.lineTo(X + 4, Y + 4); ctx.lineTo(X + CS / 2, Y + 1); ctx.lineTo(X + CS - 3, Y + 5); ctx.lineTo(X + CS - 1, Y + CS - 1); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fillRect(X + 5, Y + 4, 4, 2);
      });
      if (food) mgOrb(ctx, OX + food.x * CS + CS / 2, OY + food.y * CS + CS / 2, 5, t);
      if (golden) {
        const gx = OX + golden.x * CS + CS / 2, gy = OY + golden.y * CS + CS / 2;
        ctx.fillStyle = `rgba(255, 230, 109, ${0.3 + 0.3 * Math.abs(Math.sin(t / 120))})`;
        ctx.beginPath(); ctx.arc(gx, gy, 10, 0, TAU); ctx.fill();
        mgOrb(ctx, gx, gy, 6, t);
      }
      // Drache: Körper von hinten nach vorn
      const blink = inv > 0 && Math.floor(t / 80) % 2 === 0;
      if (!blink) {
        for (let i = snake.length - 1; i >= 0; i--) {
          const s = snake[i], X = OX + s.x * CS + CS / 2, Y = OY + s.y * CS + CS / 2;
          const r = i === 0 ? CS * 0.56 : CS * (0.46 - Math.min(0.14, i * 0.008));
          ctx.fillStyle = i % 2 ? "#1f8a4c" : "#2fae62";
          ctx.beginPath(); ctx.arc(X, Y, r, 0, TAU); ctx.fill();
          if (i > 0) { ctx.fillStyle = "#e9d48a"; ctx.beginPath(); ctx.arc(X, Y + r * 0.35, r * 0.4, 0, TAU); ctx.fill(); }
        }
        const h = snake[0], HX = OX + h.x * CS + CS / 2, HY = OY + h.y * CS + CS / 2;
        const [ddx, ddy] = MG_DIRS[dir];
        ctx.strokeStyle = "#f4e3a1"; ctx.lineWidth = 2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(HX - ddy * 4 - ddx * 3, HY + ddx * 4 - ddy * 3); ctx.lineTo(HX - ddy * 8 - ddx * 8, HY + ddx * 8 - ddy * 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(HX + ddy * 4 - ddx * 3, HY - ddx * 4 - ddy * 3); ctx.lineTo(HX + ddy * 8 - ddx * 8, HY - ddx * 8 - ddy * 8); ctx.stroke();
        ctx.strokeStyle = "#ff6b6b"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(HX + ddx * 6, HY + ddy * 6); ctx.quadraticCurveTo(HX + ddx * 12 - ddy * 6, HY + ddy * 12 + ddx * 6, HX + ddx * 9 - ddy * 10, HY + ddy * 9 + ddx * 10); ctx.stroke();
        ctx.fillStyle = "#ffeb3b"; ctx.beginPath(); ctx.arc(HX + ddx * 3 - ddy * 3, HY + ddy * 3 + ddx * 3, 1.8, 0, TAU); ctx.fill();
        drawFighterUnstretched(ctx, heroSprite, HX, HY - 4, { color: heroObj.color, t, maxW: 14, maxH: 18 });
      }
      if (crashFlash > 0) { ctx.fillStyle = `rgba(255, 42, 85, ${crashFlash / 60})`; ctx.fillRect(0, 0, MG_W, MG_H); crashFlash -= dt; }

      for (let i = 0; i < 3; i++) { ctx.fillStyle = i < lives ? "#ff4d6d" : "rgba(255,255,255,0.18)"; ctx.beginPath(); ctx.arc(14 + i * 14, 11, 4.5, 0, TAU); ctx.fill(); }
      ctx.fillStyle = "#e6e6ec"; ctx.font = "700 11px Rajdhani, sans-serif";
      ctx.fillText(`KI-KUGELN ${got}/${GOAL}`, 64, 15);
      ctx.fillStyle = wrap ? "#00f5d4" : "#9a9aa8";
      ctx.fillText(wrap ? "REGEL: DURCH DIE WÄNDE" : "REGEL: WÄNDE SIND HART", 210, 15);

      fx.draw(ctx, dt);
      mgIntro(ctx, intro, "DRACHEN-SCHLANGE", [
        `Steuer den Drachen und friss ${GOAL} Ki-Kugeln – Gold zählt doppelt.`,
        "Nicht gegen Felsen, Wände oder dich selbst! Wischen oder Pfeile.",
        wrap ? "Diese Runde: du gleitest durch die Wände!" : "Rot blinkende Reihe = gleich schlägt ein Blitz ein!"
      ]);
      mgKO(ctx, sim);
      ctx.restore();
      env.bars();
    });
  }

  // ---------------------------------------------------------------------
  // SPIEL 6: KI-MAUERBRECHER – Ki-Kugel gegen die Energie-Mauer des Gegners
  // ---------------------------------------------------------------------
  function miniBreaker(env) {
    const { ctx, canvas, ctrlArea, lvl, sim, heroObj, enemySprite, heroSprite } = env;
    const rnd = mgRng(Date.now() ^ (lvl * 69069));
    const fx = mgFx();
    const BC = 10, BW = 31, BH = 11, BOX = (MG_W - BC * (BW + 2)) / 2, BOY = 44;
    const rowsN = 5 + (lvl >= 6 ? 1 : 0);
    const layouts = ["full", "pyramid", "checker", "holes", "diamond", "stripes"];
    const layout = layouts[Math.floor(rnd() * layouts.length)];
    const ROW_COLS = ["#ff4d6d", "#ff9f1c", "#ffd166", "#80ed99", "#4cc9f0", "#c77dff"];
    const bricks = [];
    for (let r = 0; r < rowsN; r++) for (let c = 0; c < BC; c++) {
      let on = true;
      if (layout === "pyramid") on = c >= r && c < BC - r;
      if (layout === "checker") on = (r + c) % 2 === 0;
      if (layout === "holes") on = rnd() > 0.28;
      if (layout === "diamond") on = Math.abs(c - (BC - 1) / 2) + Math.abs(r - (rowsN - 1) / 2) <= 4.2;
      if (layout === "stripes") on = c % 3 !== 1;
      if (!on) continue;
      const hp = (lvl >= 4 && r < 2) || (lvl >= 8 && r < 4) ? 2 : 1;
      const roll = rnd();
      const special = roll < 0.05 ? "multi" : roll < 0.09 ? "pierce" : roll < 0.12 ? "senzu" : null;
      bricks.push({ x: BOX + c * (BW + 2), y: BOY + r * (BH + 2), hp, max: hp, col: ROW_COLS[r % ROW_COLS.length], special });
    }
    const totalHp = bricks.reduce((a, b) => a + b.hp, 0);
    const P = { x: MG_W / 2, w: 58 - Math.min(14, (lvl - 2) * 1.2), y: 226, stun: 0, left: false, right: false, tx: null };
    const speed = Math.min(5.2, 3.5 + (lvl - 2) * 0.12);
    let balls = [], lives = env.lives || 3, pierce = 0, intro = env.intro || 170, shake = 0, shotT = 200 + rnd() * 120;
    const eShots = [];
    const newBall = () => { balls = [{ x: P.x, y: P.y - 8, vx: 0, vy: 0, stuck: true }]; };
    newBall();
    sim.maxEnemyHp = totalHp; sim.enemyHp = totalHp; sim.heroHp = 100; sim.ki = 0;

    const launch = () => {
      if (intro > 45) { intro = 45; return; }
      balls.forEach(bl => { if (bl.stuck) { bl.stuck = false; const a = -Math.PI / 2 + (rnd() - 0.5) * 0.8; bl.vx = Math.cos(a) * speed; bl.vy = Math.sin(a) * speed; } });
    };
    const b = mgButtons(ctrlArea, [
      { id: "bk-l", icon: "left", label: "LINKS" },
      { id: "bk-f", icon: "bolt", label: "ABSCHUSS", span: 2, cls: "special" },
      { id: "bk-r", icon: "right", label: "RECHTS" }
    ]);
    mgHold(b["bk-l"], () => { P.left = true; P.tx = null; }, () => { P.left = false; });
    mgHold(b["bk-r"], () => { P.right = true; P.tx = null; }, () => { P.right = false; });
    mgTap(b["bk-f"], launch);
    canvas.onpointerdown = (e) => { launch(); P.tx = mgCanvasPos(canvas, e).x; };
    canvas.onpointermove = (e) => { if (e.buttons || e.pointerType === "touch") P.tx = mgCanvasPos(canvas, e).x; };

    const hitBrick = (br) => {
      br.hp -= 1; sim.enemyHp -= 1;
      fx.burst(br.x + BW / 2, br.y + BH / 2, br.col, br.hp <= 0 ? 10 : 4);
      if (br.hp <= 0) {
        playFightSfx("hit");
        if (br.special === "multi") {
          const src = balls[0];
          if (src) for (const a of [-0.5, 0.5]) { const sp = Math.hypot(src.vx, src.vy) || speed; const ang = Math.atan2(src.vy, src.vx) + a; balls.push({ x: src.x, y: src.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, stuck: false }); }
          fx.text(br.x + BW / 2, br.y, "DREIFACH!", "#4cc9f0");
        }
        if (br.special === "pierce") { pierce = 300; fx.text(br.x + BW / 2, br.y, "DURCHSCHLAG!", "#ff9f1c"); }
        if (br.special === "senzu") { if (lives < 3) { lives += 1; env.gainLife && env.gainLife(); } fx.text(br.x + BW / 2, br.y, "SENZU +1", "#80ed99"); }
      } else playFightSfx("click");
      if (sim.enemyHp <= 0) { sim.enemyHp = 0; env.end(true); }
    };

    mgLoop((dt, t) => {
      if (!sim.over && intro > 0) intro -= mgIntroStep(intro, dt);
      else if (!sim.over) {
        if (pierce > 0) pierce -= dt;
        if (P.stun > 0) P.stun -= dt;
        else {
          if (P.left) P.x -= 4.6 * dt;
          if (P.right) P.x += 4.6 * dt;
          if (P.tx !== null) P.x += (P.tx - P.x) * Math.min(1, 0.3 * dt);
        }
        P.x = Math.max(P.w / 2 + 4, Math.min(MG_W - P.w / 2 - 4, P.x));
        balls.forEach(bl => {
          if (bl.stuck) { bl.x = P.x; bl.y = P.y - 8; return; }
          const steps = 3;
          for (let s = 0; s < steps; s++) {
            const px0 = bl.x, py0 = bl.y;
            bl.x += bl.vx * dt / steps; bl.y += bl.vy * dt / steps;
            if (bl.x < 5) { bl.x = 5; bl.vx = Math.abs(bl.vx); }
            if (bl.x > MG_W - 5) { bl.x = MG_W - 5; bl.vx = -Math.abs(bl.vx); }
            if (bl.y < 26) { bl.y = 26; bl.vy = Math.abs(bl.vy); }
            if (bl.vy > 0 && bl.y >= P.y - 5 && bl.y <= P.y + 4 && Math.abs(bl.x - P.x) <= P.w / 2 + 4) {
              const off = (bl.x - P.x) / (P.w / 2);
              const sp = Math.hypot(bl.vx, bl.vy);
              const ang = -Math.PI / 2 + off * 1.05;
              bl.vx = Math.cos(ang) * sp; bl.vy = Math.sin(ang) * sp; bl.y = P.y - 6;
              playFightSfx("click");
            }
            for (const br of bricks) {
              if (br.hp <= 0) continue;
              if (bl.x + 4 > br.x && bl.x - 4 < br.x + BW && bl.y + 4 > br.y && bl.y - 4 < br.y + BH) {
                hitBrick(br);
                if (pierce <= 0) {
                  const fromSide = px0 + 4 <= br.x || px0 - 4 >= br.x + BW;
                  if (fromSide) bl.vx = -bl.vx; else bl.vy = -bl.vy;
                  bl.x = px0; bl.y = py0;
                }
                break;
              }
            }
          }
        });
        const before = balls.length;
        balls = balls.filter(bl => bl.y < MG_H + 10);
        if (before && !balls.length) {
          lives--; env.loseLife && env.loseLife(); shake = 9; playFightSfx("hit"); fx.text(P.x, P.y - 20, "KUGEL VERLOREN!", "#ff4d6d");
          if (lives <= 0) env.end(false); else newBall();
        }
        // Gegner schießt durch die Lücken
        shotT -= dt;
        if (shotT <= 0) {
          eShots.push({ x: MG_W / 2 + (rnd() - 0.5) * 60, y: 40, vx: (P.x - MG_W / 2) / 90, vy: 2.4 + lvl * 0.08 });
          shotT = Math.max(90, 240 - lvl * 10) + rnd() * 120;
        }
        for (let i = eShots.length - 1; i >= 0; i--) {
          const s = eShots[i];
          s.x += s.vx * dt; s.y += s.vy * dt;
          if (s.y >= P.y - 4 && s.y <= P.y + 6 && Math.abs(s.x - P.x) <= P.w / 2) {
            eShots.splice(i, 1); P.stun = 45; shake = 7; playFightSfx("hit"); fx.text(P.x, P.y - 22, "GELÄHMT!", "#ff4d6d");
          } else if (s.y > MG_H) eShots.splice(i, 1);
        }
      }
      sim.heroHp = (lives / 3) * 100;
      sim.ki = pierce > 0 ? (pierce / 300) * 100 : 0;

      ctx.save();
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= Math.pow(0.82, dt); if (shake < 0.3) shake = 0; }
      drawStageBackground(ctx, MG_W, MG_H, t * 0.02, lvl + 2, t);
      ctx.fillStyle = "rgba(6, 5, 12, 0.35)"; ctx.fillRect(0, 0, MG_W, MG_H);
      drawFighterUnstretched(ctx, enemySprite, MG_W / 2, 42, { color: "#ff0055", flip: true, t: t + 900, maxW: 26, maxH: 34 });
      bricks.forEach(br => {
        if (br.hp <= 0) return;
        ctx.globalAlpha = br.hp < br.max ? 0.55 : 1;
        ctx.fillStyle = br.col; ctx.fillRect(br.x, br.y, BW, BH);
        ctx.fillStyle = "rgba(255,255,255,0.35)"; ctx.fillRect(br.x + 1, br.y + 1, BW - 2, 2);
        if (br.max > 1) { ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1; ctx.strokeRect(br.x + 0.5, br.y + 0.5, BW - 1, BH - 1); }
        ctx.globalAlpha = 1;
        if (br.special) {
          ctx.fillStyle = "#0b0b0d"; ctx.font = "bold 9px Anton, sans-serif"; ctx.textAlign = "center";
          ctx.fillText(br.special === "multi" ? "×3" : br.special === "pierce" ? "»" : "+", br.x + BW / 2, br.y + 9);
          ctx.textAlign = "left";
        }
      });
      eShots.forEach(s => { ctx.fillStyle = "#ff2a55"; ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, TAU); ctx.fill(); });
      // Schläger = Ki-Schild des Helden
      ctx.fillStyle = P.stun > 0 ? "#6f6f7c" : heroObj.color;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(P.x - P.w / 2, P.y, P.w, 6, 3); else ctx.rect(P.x - P.w / 2, P.y, P.w, 6); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.6)"; ctx.fillRect(P.x - P.w / 2 + 4, P.y + 1, P.w - 8, 1.5);
      drawFighterUnstretched(ctx, heroSprite, P.x, P.y + 1, { color: heroObj.color, t, maxW: 20, maxH: 26 });
      balls.forEach(bl => {
        const g = ctx.createRadialGradient(bl.x, bl.y, 0, bl.x, bl.y, 9);
        g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, pierce > 0 ? "#ff9f1c" : heroObj.color); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bl.x, bl.y, 9, 0, TAU); ctx.fill();
      });
      for (let i = 0; i < 3; i++) { ctx.fillStyle = i < lives ? "#ff4d6d" : "rgba(255,255,255,0.18)"; ctx.beginPath(); ctx.arc(14 + i * 14, 12, 4.5, 0, TAU); ctx.fill(); }
      if (balls.some(bl => bl.stuck) && intro <= 0 && !sim.over) {
        ctx.fillStyle = "#e6e6ec"; ctx.font = "700 11px Rajdhani, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("ABSCHUSS oder aufs Bild tippen", MG_W / 2, 200); ctx.textAlign = "left";
      }

      fx.draw(ctx, dt);
      mgIntro(ctx, intro, "KI-MAUERBRECHER", [
        "Brich mit der Ki-Kugel durch die Energie-Mauer des Gegners.",
        "Schild mit LINKS/RECHTS oder Ziehen bewegen. Rote Schüsse lähmen!",
        "Sondersteine: ×3 = drei Kugeln · » = Durchschlag · + = Extra-Leben"
      ]);
      mgKO(ctx, sim);
      ctx.restore();
      env.bars();
    });
  }

  // ---------------------------------------------------------------------
  // SPIEL 7: WICHT-JAGD – auftauchende Wichte antippen, Freunde verschonen
  // ---------------------------------------------------------------------
  function miniWhack(env) {
    const { ctx, canvas, ctrlArea, lvl, sim, enemyObj, heroObj } = env;
    const rnd = mgRng(Date.now() ^ (lvl * 92821));
    const fx = mgFx();
    const C = rnd() < 0.5 ? 3 : 4, R = 3;
    const HW = MG_W / C, HH = (MG_H - 30) / R;
    const holes = [];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) holes.push({ x: HW * (c + 0.5), y: 30 + HH * (r + 0.78), pop: null });
    const GOAL = Math.round(16 + Math.min(14, (lvl - 2) * 1.4));
    const TIME = 45 * 60;
    const friends = CHARACTERS.filter(c => c.id !== heroObj.id && c.id !== enemyObj.id)
      .sort(() => rnd() - 0.5).slice(0, 3).map(c => ({ c, im: mgCharImage(c.id) }));
    let hits = 0, lives = env.lives || 3, time = TIME, intro = env.intro || 170, spawnT = 30, shake = 0;
    sim.maxEnemyHp = GOAL; sim.enemyHp = GOAL; sim.heroHp = 100; sim.ki = 100;

    const spawn = () => {
      const freeH = holes.filter(h => !h.pop);
      if (!freeH.length) return;
      const h = freeH[Math.floor(rnd() * freeH.length)];
      const roll = rnd();
      const kind = roll < 0.12 ? "gold" : roll < 0.26 ? "friend" : (roll < 0.33 && lvl >= 4) ? "bomb" : roll < 0.37 ? "senzu" : "shade";
      const life = Math.max(40, 92 - lvl * 4) * (kind === "bomb" ? 1.4 : 1);
      h.pop = { kind, t: 0, life, hit: false, friend: kind === "friend" ? friends[Math.floor(rnd() * friends.length)] : null };
    };
    mgInfoButton(ctrlArea, "TIPPE DIE WICHTE AUF DEM BILD AN!");
    canvas.onpointerdown = (e) => {
      if (intro > 45) { intro = 45; return; }
      if (sim.over || intro > 0) return;
      const p = mgCanvasPos(canvas, e);
      const h = holes.find(o => o.pop && !o.pop.hit && Math.abs(p.x - o.x) < HW * 0.42 && p.y > o.y - HH * 0.9 && p.y < o.y + 12);
      if (!h) return;
      const k = h.pop.kind;
      h.pop.hit = true; h.pop.t = Math.max(h.pop.t, h.pop.life - 10);
      if (k === "friend") {
        lives--; env.loseLife && env.loseLife(); shake = 9; playFightSfx("hit"); fx.text(h.x, h.y - 40, "FREUND!", "#80ed99");
        if (lives <= 0) env.end(false);
      } else if (k === "senzu") {
        time = Math.min(TIME, time + 300); playFightSfx("select"); fx.text(h.x, h.y - 40, "+5 SEK", "#80ed99");
      } else {
        hits += k === "gold" ? 2 : 1; playFightSfx("hit");
        fx.burst(h.x, h.y - 20, k === "gold" ? "#ffd166" : "#c77dff", 12);
        fx.text(h.x, h.y - 40, k === "gold" ? "GOLD +2" : k === "bomb" ? "ENTSCHÄRFT!" : "+1", k === "gold" ? "#ffd166" : "#ffffff");
        sim.enemyHp = Math.max(0, GOAL - hits);
        if (hits >= GOAL) env.end(true);
      }
    };

    mgLoop((dt, t) => {
      if (!sim.over && intro > 0) intro -= mgIntroStep(intro, dt);
      else if (!sim.over) {
        time -= dt;
        if (time <= 0) { time = 0; env.end(false); }
        spawnT -= dt;
        if (spawnT <= 0) {
          spawn(); if (rnd() < 0.2 + lvl * 0.025) spawn();
          spawnT = Math.max(14, 46 - lvl * 2.5) * (0.7 + rnd() * 0.6);
        }
        holes.forEach(h => {
          if (!h.pop) return;
          h.pop.t += dt;
          if (h.pop.t >= h.pop.life) {
            if (h.pop.kind === "bomb" && !h.pop.hit) {
              lives--; env.loseLife && env.loseLife(); shake = 12; playFightSfx("hit"); fx.burst(h.x, h.y - 20, "#ff9f1c", 20); fx.text(h.x, h.y - 40, "BUMM!", "#ff9f1c");
              if (lives <= 0) env.end(false);
            }
            h.pop = null;
          }
        });
      }
      sim.heroHp = (lives / 3) * 100;
      sim.ki = (time / TIME) * 100;

      ctx.save();
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= Math.pow(0.82, dt); if (shake < 0.3) shake = 0; }
      drawStageBackground(ctx, MG_W, MG_H, t * 0.02, lvl, t);
      ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(0, 0, MG_W, MG_H);
      holes.forEach(h => {
        ctx.fillStyle = "#120c16"; ctx.beginPath(); ctx.ellipse(h.x, h.y, HW * 0.34, 9, 0, 0, TAU); ctx.fill();
        if (h.pop) {
          const p = h.pop;
          const up = Math.min(1, p.t / 8, (p.life - p.t) / 8);
          const ey = h.y - up * HH * 0.55;
          ctx.save();
          ctx.beginPath(); ctx.rect(h.x - HW / 2, h.y - HH, HW, HH); ctx.clip();
          if (p.kind === "friend") drawFighterUnstretched(ctx, p.friend.im, h.x, ey + 22, { color: "#80ed99", t, maxW: 34, maxH: 46 });
          else if (p.kind === "senzu") { ctx.fillStyle = "#80ed99"; ctx.beginPath(); ctx.ellipse(h.x, ey, 11, 7, 0.5, 0, TAU); ctx.fill(); ctx.strokeStyle = "#2d6a4f"; ctx.lineWidth = 1.5; ctx.stroke(); }
          else if (p.kind === "bomb") {
            ctx.fillStyle = "#1a1a22"; ctx.beginPath(); ctx.arc(h.x, ey, 12, 0, TAU); ctx.fill();
            ctx.fillStyle = Math.floor(t / 90) % 2 ? "#ff9f1c" : "#ff2a55"; ctx.beginPath(); ctx.arc(h.x + 7, ey - 12, 3.5, 0, TAU); ctx.fill();
            ctx.fillStyle = "#fff"; ctx.font = "bold 11px Anton, sans-serif"; ctx.textAlign = "center"; ctx.fillText("!", h.x, ey + 4); ctx.textAlign = "left";
          } else {
            if (p.kind === "gold") { ctx.fillStyle = "rgba(255, 209, 102, 0.45)"; ctx.beginPath(); ctx.arc(h.x, ey, 18, 0, TAU); ctx.fill(); }
            mgShade(ctx, h.x, ey, 13, p.hit, t);
          }
          ctx.restore();
        }
        ctx.fillStyle = "#3a2a22"; ctx.beginPath(); ctx.ellipse(h.x, h.y + 2, HW * 0.36, 7, 0, 0, Math.PI); ctx.fill();
      });
      mgHearts(ctx, lives);
      ctx.fillStyle = "#e6e6ec"; ctx.font = "700 11px Rajdhani, sans-serif";
      ctx.fillText(`TREFFER ${hits}/${GOAL}`, 64, 16);
      ctx.fillStyle = time < 600 ? "#ff4d6d" : "#e6e6ec";
      ctx.fillText(`ZEIT ${Math.ceil(time / 60)}s`, 300, 16);

      fx.draw(ctx, dt);
      mgIntro(ctx, intro, "WICHT-JAGD", [
        `Tippe ${GOAL} Schatten-Wichte an, bevor die Zeit abläuft.`,
        "Goldene zählen doppelt · Bomben schnell antippen!",
        "Aber Finger weg von deinen Freunden! Senzu = +5 Sekunden"
      ]);
      mgKO(ctx, sim);
      ctx.restore();
      env.bars();
    });
  }

  // ---------------------------------------------------------------------
  // SPIEL 8: KI-MEMORY – Krieger-Paare finden, Gegner mischt dazwischen
  // ---------------------------------------------------------------------
  function miniMemory(env) {
    const { ctx, canvas, ctrlArea, lvl, sim } = env;
    const rnd = mgRng(Date.now() ^ (lvl * 31337));
    const fx = mgFx();
    const PAIRS = lvl >= 6 ? 9 : 6;
    const COLS = 6, ROWS = (PAIRS * 2) / COLS;
    const CW = 52, CH = ROWS === 2 ? 90 : 66, GAP = 6;
    const OX = (MG_W - (COLS * (CW + GAP) - GAP)) / 2, OY = ROWS === 2 ? 40 : 24;
    const chars = CHARACTERS.slice().sort(() => rnd() - 0.5).slice(0, PAIRS).map(c => ({ c, im: mgCharImage(c.id) }));
    const deck = chars.concat(chars).sort(() => rnd() - 0.5);
    const cards = deck.map((d, i) => ({ d, x: OX + (i % COLS) * (CW + GAP), y: OY + Math.floor(i / COLS) * (CH + GAP), up: false, done: false, a: 0 }));
    const TIME = (50 + PAIRS * 4 - Math.min(15, lvl)) * 60;
    let time = TIME, open = [], lockT = 0, found = 0, intro = env.intro || 170, shuffleT = 600 + rnd() * 300, warnT = 0, swapPair = null;
    sim.maxEnemyHp = PAIRS; sim.enemyHp = PAIRS; sim.heroHp = 100; sim.ki = 100;

    mgInfoButton(ctrlArea, "TIPPE ZWEI KARTEN AN – FINDE DIE PAARE!", "rotate");
    canvas.onpointerdown = (e) => {
      if (intro > 45) { intro = 45; return; }
      if (sim.over || intro > 0 || lockT > 0) return;
      const p = mgCanvasPos(canvas, e);
      const card = cards.find(c => p.x >= c.x && p.x <= c.x + CW && p.y >= c.y && p.y <= c.y + CH);
      if (!card || card.up || card.done) return;
      card.up = true; open.push(card); playFightSfx("click");
      if (open.length === 2) {
        if (open[0].d.c.id === open[1].d.c.id) {
          open.forEach(c => { c.done = true; fx.burst(c.x + CW / 2, c.y + CH / 2, "#ffd166", 10); });
          found++; sim.enemyHp = PAIRS - found; playFightSfx("hit");
          fx.text(open[1].x + CW / 2, open[1].y, open[1].d.c.name, "#ffd166");
          open = [];
          if (found >= PAIRS) env.end(true);
        } else {
          lockT = 48;
          if (lvl >= 5) { time -= 120; fx.text(open[1].x + CW / 2, open[1].y, "-2 SEK", "#ff4d6d"); }
        }
      }
    };

    mgLoop((dt, t) => {
      if (!sim.over && intro > 0) intro -= mgIntroStep(intro, dt);
      else if (!sim.over) {
        time -= dt;
        if (time <= 0) { time = 0; env.end(false); }
        if (lockT > 0) { lockT -= dt; if (lockT <= 0) { open.forEach(c => { c.up = false; }); open = []; } }
        // Gegner vertauscht zwei verdeckte Karten
        if (lvl >= 3) {
          if (warnT > 0) {
            warnT -= dt;
            if (warnT <= 0 && swapPair) {
              const [a, b] = swapPair;
              if (!a.up && !b.up && !a.done && !b.done) { const tmp = a.d; a.d = b.d; b.d = tmp; fx.text(MG_W / 2, 18, "GEMISCHT!", "#ff4d6d"); playFightSfx("zap"); }
              swapPair = null;
            }
          } else {
            shuffleT -= dt;
            if (shuffleT <= 0) {
              const hidden = cards.filter(c => !c.up && !c.done);
              if (hidden.length >= 2) { const a = hidden[Math.floor(rnd() * hidden.length)]; let b = a; while (b === a) b = hidden[Math.floor(rnd() * hidden.length)]; swapPair = [a, b]; warnT = 70; }
              shuffleT = Math.max(360, 720 - lvl * 30) + rnd() * 240;
            }
          }
        }
      }
      sim.ki = (time / TIME) * 100;

      ctx.save();
      drawStageBackground(ctx, MG_W, MG_H, t * 0.02, lvl + 1, t);
      ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(0, 0, MG_W, MG_H);
      cards.forEach(c => {
        c.a += ((c.up || c.done ? 1 : 0) - c.a) * Math.min(1, 0.22 * dt);
        const sx = Math.abs(1 - 2 * c.a);
        const cx = c.x + CW / 2;
        const warned = swapPair && swapPair.includes(c);
        ctx.save();
        ctx.translate(cx, c.y); ctx.scale(Math.max(0.04, sx), 1); ctx.translate(-cx, -c.y);
        if (c.a < 0.5) {
          ctx.fillStyle = warned && Math.floor(t / 80) % 2 ? "#5a1a2a" : "#241a3d";
          ctx.fillRect(c.x, c.y, CW, CH);
          ctx.strokeStyle = warned ? "#ff4d6d" : "#4b3c7a"; ctx.lineWidth = 1.5; ctx.strokeRect(c.x + 2, c.y + 2, CW - 4, CH - 4);
          mgOrb(ctx, cx, c.y + CH / 2, 7, t);
        } else {
          ctx.fillStyle = c.done ? "#2b2414" : "#e9e6f2"; ctx.fillRect(c.x, c.y, CW, CH);
          ctx.fillStyle = c.d.c.color; ctx.fillRect(c.x, c.y + CH - 4, CW, 4);
          mgDrawContain(ctx, c.d.im, c.x + 3, c.y + 3, CW - 6, CH - 10);
          if (c.done) { ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2; ctx.strokeRect(c.x + 1, c.y + 1, CW - 2, CH - 2); }
        }
        ctx.restore();
      });
      ctx.fillStyle = "#e6e6ec"; ctx.font = "700 11px Rajdhani, sans-serif";
      ctx.fillText(`PAARE ${found}/${PAIRS}`, 10, 14);
      ctx.fillStyle = time < 600 ? "#ff4d6d" : "#e6e6ec";
      ctx.fillText(`ZEIT ${Math.ceil(time / 60)}s`, 300, 14);
      if (swapPair) { ctx.fillStyle = "#ff4d6d"; ctx.fillText("ACHTUNG: GEGNER MISCHT!", 120, 14); }

      fx.draw(ctx, dt);
      mgIntro(ctx, intro, "KI-MEMORY", [
        `Finde alle ${PAIRS} Krieger-Paare, bevor die Zeit abläuft.`,
        lvl >= 3 ? "Rot blinkende Karten werden gleich vom Gegner vertauscht!" : "Merk dir gut, wo welcher Krieger liegt.",
        lvl >= 5 ? "Falsches Paar kostet 2 Sekunden." : "Tippe zwei Karten nacheinander an."
      ]);
      mgKO(ctx, sim);
      ctx.restore();
      env.bars();
    });
  }

  // ---------------------------------------------------------------------
  // SPIEL 9: HIMMELSLEITER – von Plattform zu Plattform nach oben springen
  // ---------------------------------------------------------------------
  function miniClimb(env) {
    const { ctx, canvas, ctrlArea, lvl, sim, heroObj, enemySprite, heroSprite } = env;
    const rnd = mgRng(Date.now() ^ (lvl * 7777));
    const fx = mgFx();
    const diff = Math.min(1, (lvl - 2) / 10);
    const GOAL = 2000 + (lvl - 2) * 140;
    const plats = [{ x: MG_W / 2 - 40, wy: 0, w: 80, type: "normal" }];
    const shadesC = [], orbsC = [];
    let wy = 0;
    while (wy < GOAL) {
      wy += 36 + rnd() * (28 + diff * 18);
      const w = Math.max(36, 58 - diff * 16 - rnd() * 8);
      const roll = rnd();
      const type = roll < 0.12 ? "spring" : roll < 0.3 + diff * 0.1 ? "move" : roll < 0.42 + diff * 0.15 ? "crumble" : "normal";
      const p = { x: 10 + rnd() * (MG_W - 20 - w), wy, w, type, vx: (rnd() < 0.5 ? -1 : 1) * (0.6 + rnd() * 0.8), broken: false };
      plats.push(p);
      if (type === "normal" && lvl >= 3 && rnd() < 0.1 + diff * 0.1) shadesC.push({ p, alive: true });
      if (rnd() < 0.3) orbsC.push({ x: 20 + rnd() * (MG_W - 40), wy: wy + 22, got: false });
    }
    const top = { x: MG_W / 2 - 50, wy: GOAL + 60, w: 100, type: "normal" };
    plats.push(top);
    const H = { x: MG_W / 2, wy: 0, vy: 8.2, dir: 0, inv: 0 };
    let camY = 0, lives = env.lives || 3, intro = env.intro || 170, shake = 0, finale = 0, dropT = 260 + rnd() * 200, got = 0;
    const drops = [];
    const screenY = (w) => MG_H - 22 - (w - camY);
    sim.maxEnemyHp = 100; sim.enemyHp = 100; sim.heroHp = 100; sim.ki = 0;

    const b = mgButtons(ctrlArea, [
      { id: "cl-l", icon: "left", label: "LINKS", span: 2 },
      { id: "cl-r", icon: "right", label: "RECHTS", span: 2 }
    ]);
    mgHold(b["cl-l"], () => { H.dir = -1; }, () => { if (H.dir === -1) H.dir = 0; });
    mgHold(b["cl-r"], () => { H.dir = 1; }, () => { if (H.dir === 1) H.dir = 0; });
    canvas.onpointerdown = (e) => { if (intro > 45) { intro = 45; return; } H.dir = mgCanvasPos(canvas, e).x < MG_W / 2 ? -1 : 1; };
    canvas.onpointerup = () => { H.dir = 0; };

    const loseLife = (why) => {
      if (H.inv > 0 || sim.over) return;
      lives--; env.loseLife && env.loseLife(); shake = 10; playFightSfx("hit"); fx.text(H.x, screenY(H.wy) - 40, why, "#ff4d6d");
      if (lives <= 0) { env.end(false); return; }
      H.inv = 100;
    };

    mgLoop((dt, t) => {
      if (!sim.over && intro > 0) intro -= mgIntroStep(intro, dt);
      else if (!sim.over && finale > 0) { finale -= dt; if (finale <= 0) { sim.enemyHp = 0; env.end(true); } }
      else if (!sim.over) {
        if (H.inv > 0) H.inv -= dt;
        H.x += H.dir * 3.3 * dt;
        if (H.x < -10) H.x = MG_W + 10; if (H.x > MG_W + 10) H.x = -10;
        const prev = H.wy;
        H.vy -= 0.32 * dt; H.wy += H.vy * dt;
        plats.forEach(p => { if (p.type === "move") { p.x += p.vx * dt; if (p.x < 4 || p.x + p.w > MG_W - 4) p.vx = -p.vx; } });
        if (H.vy < 0) {
          for (const p of plats) {
            if (p.broken) continue;
            if (prev >= p.wy && H.wy <= p.wy && H.x > p.x - 6 && H.x < p.x + p.w + 6) {
              H.wy = p.wy;
              H.vy = p.type === "spring" ? 12.4 : 8.2;
              if (p.type === "spring") { fx.text(H.x, screenY(p.wy) - 20, "HUI!", "#7bdff2"); playFightSfx("zap"); }
              if (p.type === "crumble") { p.broken = true; fx.burst(p.x + p.w / 2, screenY(p.wy), "#8d6e4f", 10); }
              if (p === top) { finale = 70; playFightSfx("beam"); }
              break;
            }
          }
        }
        camY = Math.max(camY, H.wy - 110);
        if (H.wy < camY - 40) {
          loseLife("ABGESTÜRZT!");
          if (!sim.over) {
            const safe = plats.filter(p => !p.broken && p.wy >= camY && p.wy <= camY + 150).sort((a, c) => a.wy - c.wy)[0] || plats[0];
            H.x = safe.x + safe.w / 2; H.wy = safe.wy + 4; H.vy = 8.2;
          }
        }
        shadesC.forEach(s => {
          if (s.alive && Math.abs(H.x - (s.p.x + s.p.w / 2)) < 14 && Math.abs(H.wy - (s.p.wy + 10)) < 16) {
            if (H.vy < 0) { s.alive = false; H.vy = 8.2; fx.burst(H.x, screenY(H.wy), "#c77dff", 12); fx.text(H.x, screenY(H.wy) - 20, "WEG DAMIT!", "#c77dff"); }
            else loseLife("WICHT!");
          }
        });
        orbsC.forEach(o => { if (!o.got && Math.abs(H.x - o.x) < 14 && Math.abs(H.wy + 14 - o.wy) < 18) { o.got = true; got++; sim.ki = Math.min(100, sim.ki + 10); playFightSfx("select"); } });
        if (lvl >= 3) {
          dropT -= dt;
          if (dropT <= 0) { drops.push({ x: 20 + rnd() * (MG_W - 40), wy: camY + MG_H + 20, warn: 50 }); dropT = Math.max(110, 260 - lvl * 12) + rnd() * 150; }
        }
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          if (d.warn > 0) { d.warn -= dt; continue; }
          d.wy -= 3.2 * dt;
          if (Math.abs(d.x - H.x) < 12 && Math.abs(d.wy - (H.wy + 16)) < 16) { drops.splice(i, 1); loseLife("GETROFFEN!"); }
          else if (d.wy < camY - 30) drops.splice(i, 1);
        }
      }
      sim.heroHp = (lives / 3) * 100;
      if (!finale && !sim.over) sim.enemyHp = 100 * (1 - Math.min(1, Math.max(0, H.wy) / (GOAL + 60)));

      ctx.save();
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= Math.pow(0.82, dt); if (shake < 0.3) shake = 0; }
      drawStageBackground(ctx, MG_W, MG_H, camY * 0.3, lvl + 2, t);
      ctx.fillStyle = "rgba(10, 12, 30, 0.25)"; ctx.fillRect(0, 0, MG_W, MG_H);
      plats.forEach(p => {
        const y = screenY(p.wy);
        if (y < -20 || y > MG_H + 20 || p.broken) return;
        const cols = { normal: ["#6d5bd0", "#2e2550"], move: ["#4cc9f0", "#1d4e6a"], crumble: ["#a47148", "#4a3020"], spring: ["#ffffff", "#9ad1ff"] }[p.type];
        ctx.fillStyle = cols[1]; ctx.fillRect(p.x, y, p.w, 8);
        ctx.fillStyle = cols[0]; ctx.fillRect(p.x, y, p.w, 3);
        if (p.type === "crumble") { ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.beginPath(); ctx.moveTo(p.x + p.w * 0.3, y); ctx.lineTo(p.x + p.w * 0.4, y + 8); ctx.moveTo(p.x + p.w * 0.7, y); ctx.lineTo(p.x + p.w * 0.6, y + 8); ctx.stroke(); }
        if (p.type === "spring") { ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, y - 2, p.w * 0.45, 5, 0, 0, TAU); ctx.fill(); }
      });
      shadesC.forEach(s => { if (s.alive && !s.p.broken) { const y = screenY(s.p.wy); if (y > -20 && y < MG_H + 20) mgShade(ctx, s.p.x + s.p.w / 2, y - 11, 9, false, t); } });
      orbsC.forEach(o => { if (!o.got) { const y = screenY(o.wy); if (y > -10 && y < MG_H + 10) mgOrb(ctx, o.x, y, 4.5, t); } });
      const ty = screenY(top.wy);
      if (ty > -60) drawFighterUnstretched(ctx, enemySprite, top.x + top.w / 2 + 26, ty, { color: "#ff0055", flip: true, t: t + 900, maxW: 30, maxH: 42 });
      drops.forEach(d => {
        if (d.warn > 0) { ctx.fillStyle = `rgba(255, 42, 85, ${0.4 + 0.4 * Math.abs(Math.sin(t / 60))})`; ctx.font = "bold 16px Anton, sans-serif"; ctx.textAlign = "center"; ctx.fillText("!", d.x, 18); ctx.textAlign = "left"; return; }
        const y = screenY(d.wy); ctx.fillStyle = "#ff2a55"; ctx.beginPath(); ctx.arc(d.x, y, 6, 0, TAU); ctx.fill();
      });
      const hy = screenY(H.wy);
      if (!(H.inv > 0 && Math.floor(t / 80) % 2 === 0)) drawFighterUnstretched(ctx, heroSprite, H.x, hy, { color: heroObj.color, t, maxW: 22, maxH: 30 });
      if (finale > 0) drawBeam(ctx, H.x, top.x + top.w / 2 + 20, hy - 15, 12, heroObj.color, t);
      mgHearts(ctx, lives);
      mgPanel(ctx, MG_W - 14, 24, 8, MG_H - 48, 0.6);
      const prog = Math.min(1, Math.max(0, H.wy) / (GOAL + 60));
      ctx.fillStyle = heroObj.color; ctx.fillRect(MG_W - 12, 24 + (MG_H - 50) * (1 - prog), 4, (MG_H - 50) * prog);
      ctx.fillStyle = "#e6e6ec"; ctx.font = "700 11px Rajdhani, sans-serif";
      ctx.fillText(`HÖHE ${Math.round(prog * 100)}%`, 64, 16);

      fx.draw(ctx, dt);
      mgIntro(ctx, intro, "HIMMELSLEITER", [
        "Spring von Plattform zu Plattform nach oben bis zum Gegner.",
        "Steuern mit LINKS/RECHTS oder linke/rechte Bildhälfte gedrückt halten.",
        "Braune bröckeln · Wolken federn · Wichte von oben plattmachen!"
      ]);
      mgKO(ctx, sim);
      ctx.restore();
      env.bars();
    });
  }

  // ---------------------------------------------------------------------
  // SPIEL 10: KI-KANONE – Winkel & Kraft einstellen, Wind beachten, Runde um Runde
  // ---------------------------------------------------------------------
  function miniCannon(env) {
    const { ctx, ctrlArea, canvas, lvl, sim, heroObj, enemySprite, heroSprite } = env;
    const rnd = mgRng(Date.now() ^ (lvl * 1103515245));
    const fx = mgFx();
    const STEP = 4, N = Math.ceil(MG_W / STEP) + 1;
    const p1 = rnd() * 6, p2 = rnd() * 6, hillH = 40 + rnd() * 50;
    const ground = Array.from({ length: N }, (_, i) => {
      const x = i * STEP;
      const mid = Math.exp(-Math.pow((x - MG_W * (0.45 + rnd() * 0.0)) / 60, 2)) * hillH;
      return 200 - mid - Math.sin(x * 0.02 + p1) * 10 - Math.sin(x * 0.05 + p2) * 6;
    });
    const gAt = (x) => ground[Math.max(0, Math.min(N - 1, Math.round(x / STEP)))];
    const heroX = 34, enemyX = 300 + rnd() * 30;
    const G = 0.11;
    let wind = (rnd() - 0.5) * (0.03 + Math.min(0.04, (lvl - 2) * 0.004));
    let angle = 50, power = 0, charging = false, angUp = false, angDown = false;
    let turn = "hero", shot = null, intro = env.intro || 170, shake = 0, enemyThink = 0;
    const eMax = 100;
    sim.maxEnemyHp = eMax; sim.enemyHp = eMax; sim.heroHp = 100; sim.ki = 0;
    const hitDmg = 30 + env.heroStage * 2;

    const fire = (from, ang, pow, owner) => {
      const a = ang * Math.PI / 180;
      const sp = 2 + pow * 0.045;
      const dir = owner === "hero" ? 1 : -1;
      shot = { x: from, y: gAt(from) - 26, vx: Math.cos(a) * sp * dir, vy: -Math.sin(a) * sp, owner, trail: [] };
      playFightSfx("zap");
    };
    const simulate = (ang, pow) => {
      const a = ang * Math.PI / 180, sp = 2 + pow * 0.045;
      let x = enemyX, y = gAt(enemyX) - 26, vx = -Math.cos(a) * sp, vy = -Math.sin(a) * sp;
      for (let i = 0; i < 600; i++) { vx += wind; vy += G; x += vx; y += vy; if (x < 0 || x > MG_W || y >= gAt(x)) break; }
      return x;
    };
    const enemyTurn = () => {
      let best = { d: Infinity, a: 45, p: 60 };
      for (let a = 25; a <= 75; a += 5) for (let p = 30; p <= 100; p += 5) {
        const d = Math.abs(simulate(a, p) - heroX);
        if (d < best.d) best = { d, a, p };
      }
      // Gegner zielt "menschlich": Streuung + ab und zu ein klarer Fehlschuss
      let err = Math.max(10, 30 - lvl * 1.2);
      if (rnd() < 0.3) err *= 2.2;
      fire(enemyX, best.a + (rnd() - 0.5) * err * 0.6, Math.max(20, Math.min(100, best.p + (rnd() - 0.5) * err)), "enemy");
    };
    const explode = (x, y) => {
      fx.burst(x, y, shot.owner === "hero" ? heroObj.color : "#ff0055", 18); playFightSfx("hit"); shake = 7;
      for (let i = 0; i < N; i++) { const dx = i * STEP - x; if (Math.abs(dx) < 14) ground[i] = Math.max(ground[i], y + Math.sqrt(196 - dx * dx) * 0.7); }
    };

    const b = mgButtons(ctrlArea, [
      { id: "ca-u", icon: "up", label: "WINKEL +" },
      { id: "ca-d", icon: "down", label: "WINKEL −" },
      { id: "ca-f", icon: "bolt", label: "FEUER", sub: "halten = Kraft", span: 2, cls: "special" }
    ]);
    mgHold(b["ca-u"], () => { angUp = true; }, () => { angUp = false; });
    mgHold(b["ca-d"], () => { angDown = true; }, () => { angDown = false; });
    mgHold(b["ca-f"], () => { if (turn === "hero" && intro <= 0 && !sim.over) { charging = true; power = 0; } }, () => {
      if (charging && turn === "hero" && !sim.over) { charging = false; fire(heroX, angle, power, "hero"); turn = "flying"; }
    });
    canvas.onpointerdown = () => { if (intro > 45) intro = 45; };

    mgLoop((dt, t) => {
      if (!sim.over && intro > 0) intro -= mgIntroStep(intro, dt);
      else if (!sim.over) {
        if (angUp) angle = Math.min(85, angle + 0.9 * dt);
        if (angDown) angle = Math.max(10, angle - 0.9 * dt);
        if (charging) power = Math.min(100, power + 1.25 * dt);
        sim.ki = charging ? power : 0;
        if (turn === "enemyWait") { enemyThink -= dt; if (enemyThink <= 0) { enemyTurn(); turn = "enemyFlying"; } }
        if (shot) {
          const steps = 2;
          for (let s = 0; s < steps && shot; s++) {
            shot.vx += wind * dt / steps; shot.vy += G * dt / steps;
            shot.x += shot.vx * dt / steps; shot.y += shot.vy * dt / steps;
            if (Math.floor(t / 30) % 2 === 0) shot.trail.push([shot.x, shot.y]);
            const target = shot.owner === "hero" ? enemyX : heroX;
            const ty = gAt(target) - 22;
            if (Math.hypot(shot.x - target, shot.y - ty) < 20) {
              explode(shot.x, shot.y);
              if (shot.owner === "hero") { sim.enemyHp -= hitDmg; fx.text(target, ty - 30, `TREFFER! -${hitDmg}`, "#ffe66d"); }
              else { sim.heroHp -= 20; fx.text(target, ty - 30, "AUTSCH! -20", "#ff4d6d"); }
              shot = null;
            } else if (shot.y >= gAt(shot.x) || shot.x < -20 || shot.x > MG_W + 20 || shot.y > MG_H + 20) {
              if (shot.x > 0 && shot.x < MG_W) explode(shot.x, Math.min(shot.y, gAt(shot.x)));
              fx.text(Math.max(30, Math.min(MG_W - 30, shot.x)), Math.min(200, gAt(Math.max(0, Math.min(MG_W, shot.x)))) - 20, "DANEBEN", "#9a9aa8");
              shot = null;
            }
            if (!shot) {
              if (sim.enemyHp <= 0) { sim.enemyHp = 0; env.end(true); }
              else if (sim.heroHp <= 0) { sim.heroHp = 0; env.end(false); }
              else if (turn === "flying") { turn = "enemyWait"; enemyThink = 50; }
              else { turn = "hero"; wind = Math.max(-0.08, Math.min(0.08, wind + (rnd() - 0.5) * 0.03)); }
            }
          }
        }
      }

      ctx.save();
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= Math.pow(0.82, dt); if (shake < 0.3) shake = 0; }
      drawStageBackground(ctx, MG_W, MG_H, t * 0.01, lvl, t);
      const gg = ctx.createLinearGradient(0, 120, 0, MG_H);
      gg.addColorStop(0, "#5b4a3a"); gg.addColorStop(1, "#1a120c");
      ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(0, MG_H);
      ground.forEach((y, i) => ctx.lineTo(i * STEP, y)); ctx.lineTo(MG_W, MG_H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#c9a26b"; ctx.lineWidth = 2; ctx.beginPath(); ground.forEach((y, i) => (i ? ctx.lineTo(i * STEP, y) : ctx.moveTo(0, y))); ctx.stroke();
      drawFighterUnstretched(ctx, heroSprite, heroX, gAt(heroX), { color: heroObj.color, t, maxW: 30, maxH: 42 });
      drawFighterUnstretched(ctx, enemySprite, enemyX, gAt(enemyX), { color: "#ff0055", flip: true, t: t + 900, maxW: 30, maxH: 42 });
      if (turn === "hero" && !sim.over && intro <= 0) {
        const a = angle * Math.PI / 180, len = 18 + (charging ? power * 0.45 : 20);
        const ox = heroX, oy = gAt(heroX) - 26;
        ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(a) * len, oy - Math.sin(a) * len); ctx.stroke(); ctx.setLineDash([]);
      }
      if (shot) {
        shot.trail.slice(-24).forEach(([x, y], i) => { ctx.fillStyle = `rgba(255,255,255,${i / 40})`; ctx.fillRect(x, y, 2, 2); });
        const g = ctx.createRadialGradient(shot.x, shot.y, 0, shot.x, shot.y, 9);
        g.addColorStop(0, "#fff"); g.addColorStop(0.4, shot.owner === "hero" ? heroObj.color : "#ff2a55"); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(shot.x, shot.y, 9, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = "#e6e6ec"; ctx.font = "700 11px Rajdhani, sans-serif";
      const wStr = Math.abs(wind) < 0.004 ? "WIND: RUHIG" : `WIND: ${wind < 0 ? "◀".repeat(Math.min(3, Math.ceil(Math.abs(wind) / 0.02))) : "▶".repeat(Math.min(3, Math.ceil(Math.abs(wind) / 0.02)))}`;
      ctx.fillText(wStr, 10, 16);
      ctx.fillText(`WINKEL ${Math.round(angle)}°`, 120, 16);
      ctx.fillText(turn === "hero" ? "DU BIST DRAN" : turn === "flying" ? "…" : "GEGNER ZIELT", 250, 16);
      if (charging) { mgPanel(ctx, 10, 24, 104, 8, 0.6); ctx.fillStyle = heroObj.color; ctx.fillRect(12, 26, power, 4); }

      fx.draw(ctx, dt);
      mgIntro(ctx, intro, "KI-KANONE", [
        "Stell den WINKEL ein und halte FEUER – je länger, desto stärker.",
        "Achte auf den Wind! Danach schießt der Gegner zurück.",
        "Treffer machen Krater in den Boden. Wer zuerst fällt, verliert."
      ]);
      mgKO(ctx, sim);
      ctx.restore();
      env.bars();
    });
  }

  // ---------------------------------------------------------------------
  // SPIEL 11: KI-TAKT – fallende Ki-Noten im richtigen Moment treffen
  // ---------------------------------------------------------------------
  function miniRhythm(env) {
    const { ctx, canvas, ctrlArea, lvl, sim, heroObj, enemySprite, heroSprite } = env;
    const rnd = mgRng(Date.now() ^ (lvl * 2246822519));
    const fx = mgFx();
    const LANES = 4, LW = 46, OX = (MG_W - LANES * LW) / 2, HIT_Y = 208;
    const LANE_COL = ["#ff4d6d", "#4cc9f0", "#80ed99", "#ffd166"];
    const bpm = 92 + Math.min(56, (lvl - 2) * 5) + rnd() * 12;
    const beat = 3600 / bpm;
    const SPEED = 2.2 + Math.min(1.6, (lvl - 2) * 0.12);
    const notes = [];
    const LEN = 36 * 60;
    for (let tm = 120; tm < LEN; tm += beat / (lvl >= 5 && rnd() < 0.3 ? 2 : 1)) {
      if (rnd() < 0.72) {
        const lane = Math.floor(rnd() * LANES);
        notes.push({ t: tm, lane, done: false, missed: false });
        if (lvl >= 5 && rnd() < 0.15) notes.push({ t: tm, lane: (lane + 1 + Math.floor(rnd() * 3)) % LANES, done: false, missed: false });
      }
    }
    const lastT = notes.length ? notes[notes.length - 1].t : LEN;
    const eMax = Math.round(notes.length * 2 * 0.7);
    let clock = 0, combo = 0, intro = env.intro || 170, shake = 0, beamT = 0;
    const flash = [0, 0, 0, 0];
    sim.maxEnemyHp = eMax; sim.enemyHp = eMax; sim.heroHp = 100; sim.ki = 0;

    const press = (lane) => {
      if (intro > 45) { intro = 45; return; }
      if (sim.over || intro > 0) return;
      flash[lane] = 10;
      let best = null;
      notes.forEach(n => { if (!n.done && !n.missed && n.lane === lane && Math.abs(n.t - clock) <= 10 && (!best || Math.abs(n.t - clock) < Math.abs(best.t - clock))) best = n; });
      if (!best) {
        // Danebengetippt: Kombo weg, etwas Energie verloren (verhindert Dauertippen)
        combo = 0; sim.ki = 0; sim.heroHp -= 3;
        fx.text(OX + lane * LW + LW / 2, HIT_Y - 24, "ZU FRÜH", "#9a9aa8");
        if (sim.heroHp <= 0) { sim.heroHp = 0; env.end(false); }
        return;
      }
      best.done = true;
      const perfect = Math.abs(best.t - clock) <= 4;
      combo++;
      const dmg = (perfect ? 3 : 2) + (combo >= 10 ? 1 : 0);
      sim.enemyHp -= dmg; sim.ki = Math.min(100, combo * 5);
      fx.text(OX + lane * LW + LW / 2, HIT_Y - 24, perfect ? "PERFEKT" : "GUT", perfect ? "#ffd166" : "#e6e6ec");
      fx.burst(OX + lane * LW + LW / 2, HIT_Y, LANE_COL[lane], perfect ? 10 : 5);
      playFightSfx("click");
      if (combo % 10 === 0) { beamT = 24; playFightSfx("beam"); fx.text(MG_W / 2, 60, `${combo}ER-KOMBO!`, "#00f5d4"); }
      if (sim.enemyHp <= 0) { sim.enemyHp = 0; env.end(true); }
    };
    const b = mgButtons(ctrlArea, [
      { id: "rt-0", icon: "left", label: "1" },
      { id: "rt-1", icon: "down", label: "2" },
      { id: "rt-2", icon: "up", label: "3" },
      { id: "rt-3", icon: "right", label: "4" }
    ]);
    [0, 1, 2, 3].forEach(i => mgTap(b[`rt-${i}`], () => press(i)));
    canvas.onpointerdown = (e) => {
      if (intro > 45) { intro = 45; return; }
      const x = mgCanvasPos(canvas, e).x;
      const lane = Math.floor((x - OX) / LW);
      if (lane >= 0 && lane < LANES) press(lane);
    };

    mgLoop((dt, t) => {
      if (!sim.over && intro > 0) intro -= mgIntroStep(intro, dt);
      else if (!sim.over) {
        clock += dt;
        notes.forEach(n => {
          if (!n.done && !n.missed && clock - n.t > 10) {
            n.missed = true; combo = 0; sim.ki = 0; sim.heroHp -= 6; shake = 4;
            fx.text(OX + n.lane * LW + LW / 2, HIT_Y - 24, "VERPASST", "#ff4d6d");
            if (sim.heroHp <= 0) { sim.heroHp = 0; env.end(false); }
          }
        });
        if (!sim.over && clock > lastT + 50) env.end(sim.enemyHp <= 0);
      }

      ctx.save();
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= Math.pow(0.82, dt); if (shake < 0.3) shake = 0; }
      drawStageBackground(ctx, MG_W, MG_H, t * 0.03, lvl + 1, t);
      const pulse = 1 - ((clock % beat) / beat);
      ctx.fillStyle = `rgba(0,0,0,${0.45 - pulse * 0.12})`; ctx.fillRect(OX - 6, 0, LANES * LW + 12, MG_H);
      for (let i = 0; i < LANES; i++) {
        const x = OX + i * LW;
        ctx.fillStyle = flash[i] > 0 ? `rgba(255,255,255,${flash[i] / 40})` : "rgba(255,255,255,0.03)";
        ctx.fillRect(x + 2, 0, LW - 4, MG_H);
        if (flash[i] > 0) flash[i] -= dt;
        ctx.strokeStyle = LANE_COL[i]; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x + LW / 2, HIT_Y, 13, 0, TAU); ctx.stroke();
      }
      ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(OX, HIT_Y - 1, LANES * LW, 2);
      notes.forEach(n => {
        if (n.done) return;
        const y = HIT_Y - (n.t - clock) * SPEED;
        if (y < -20 || y > MG_H + 20) return;
        const x = OX + n.lane * LW + LW / 2;
        const g = ctx.createRadialGradient(x, y, 0, x, y, 13);
        g.addColorStop(0, "#fff"); g.addColorStop(0.45, n.missed ? "#555" : LANE_COL[n.lane]); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 13, 0, TAU); ctx.fill();
      });
      drawFighterUnstretched(ctx, heroSprite, 36, 226, { color: heroObj.color, t, maxW: 42, maxH: 64 });
      drawFighterUnstretched(ctx, enemySprite, MG_W - 36, 226, { color: "#ff0055", flip: true, t: t + 900, maxW: 42, maxH: 64 });
      if (beamT > 0) { beamT -= dt; drawBeam(ctx, 52, MG_W - 52, 190, 14 * Math.min(1, beamT / 8), heroObj.color, t); }
      ctx.fillStyle = "#e6e6ec"; ctx.font = "700 11px Rajdhani, sans-serif";
      ctx.fillText(`KOMBO ${combo}`, 10, 16);
      ctx.fillText(`${Math.round(bpm)} BPM`, MG_W - 60, 16);
      const prog = Math.min(1, clock / (lastT + 50));
      ctx.fillStyle = "rgba(255,255,255,0.15)"; ctx.fillRect(OX, 4, LANES * LW, 3);
      ctx.fillStyle = heroObj.color; ctx.fillRect(OX, 4, LANES * LW * prog, 3);

      fx.draw(ctx, dt);
      mgIntro(ctx, intro, "KI-TAKT", [
        "Tippe die Spur (1–4), wenn die Ki-Kugel den Kreis erreicht.",
        "Treffer schaden dem Gegner, verpasste Kugeln dir.",
        `Tempo heute: ${Math.round(bpm)} BPM · 10er-Kombo = Ki-Strahl!`
      ]);
      mgKO(ctx, sim);
      ctx.restore();
      env.bars();
    });
  }

  // ---------------------------------------------------------------------
  // SPIEL 12: KI-TURM – Ki-Blöcke im richtigen Moment stapeln bis zum Gegner
  // ---------------------------------------------------------------------
  function miniStack(env) {
    const { ctx, canvas, ctrlArea, lvl, sim, heroObj, enemySprite, heroSprite } = env;
    const rnd = mgRng(Date.now() ^ (lvl * 48271));
    const fx = mgFx();
    const GOAL = 10 + Math.min(10, lvl - 2);
    const BH = 14, BASE_W = 110, BASE_Y = 220;
    const sway = lvl >= 5 && rnd() < 0.5;
    const hue0 = rnd() * 360;
    const tower = [{ x: MG_W / 2 - BASE_W / 2, w: BASE_W }];
    let mover = null, lives = env.lives || 3, intro = env.intro || 170, shake = 0, finale = 0, camY = 0, fallers = [];
    const speed0 = 1.6 + Math.min(1.8, (lvl - 2) * 0.13);
    const newMover = () => {
      const last = tower[tower.length - 1];
      const fromLeft = tower.length % 2 === 0;
      mover = { x: fromLeft ? 0 : MG_W - last.w, w: last.w, dir: fromLeft ? 1 : -1, ph: 0 };
    };
    newMover();
    sim.maxEnemyHp = GOAL; sim.enemyHp = GOAL; sim.heroHp = 100; sim.ki = 0;

    const drop = () => {
      if (intro > 45) { intro = 45; return; }
      if (sim.over || intro > 0 || finale > 0 || !mover) return;
      const last = tower[tower.length - 1];
      const l = Math.max(mover.x, last.x), r = Math.min(mover.x + mover.w, last.x + last.w);
      const yTop = BASE_Y - tower.length * BH;
      if (r - l <= 0) {
        lives--; env.loseLife && env.loseLife(); shake = 10; playFightSfx("hit");
        fallers.push({ x: mover.x, y: yTop, w: mover.w, vy: 0 });
        fx.text(MG_W / 2, yTop - 20 + camY, "DANEBEN!", "#ff4d6d");
        if (lives <= 0) { env.end(false); return; }
        newMover(); return;
      }
      const off = Math.abs(mover.x - last.x);
      if (off <= 3) {
        const w = Math.min(BASE_W, last.w + 4);
        tower.push({ x: last.x - (w - last.w) / 2, w });
        fx.text(MG_W / 2, yTop - 20 + camY, "PERFEKT!", "#ffd166"); playFightSfx("zap");
        fx.burst(MG_W / 2, yTop + camY, "#ffd166", 14);
      } else {
        tower.push({ x: l, w: r - l });
        if (mover.x < l) fallers.push({ x: mover.x, y: yTop, w: l - mover.x, vy: 0 });
        if (mover.x + mover.w > r) fallers.push({ x: r, y: yTop, w: mover.x + mover.w - r, vy: 0 });
        playFightSfx("click");
      }
      sim.enemyHp = GOAL - (tower.length - 1);
      sim.ki = Math.min(100, ((tower.length - 1) / GOAL) * 100);
      if (tower.length - 1 >= GOAL) { finale = 70; mover = null; playFightSfx("beam"); return; }
      newMover();
    };
    const b = mgButtons(ctrlArea, [{ id: "st-d", icon: "drop", label: "STOPPEN", sub: "oder aufs Bild tippen", span: 4, cls: "special" }]);
    mgTap(b["st-d"], drop);
    canvas.onpointerdown = drop;

    mgLoop((dt, t) => {
      if (!sim.over && intro > 0) intro -= mgIntroStep(intro, dt);
      else if (!sim.over && finale > 0) { finale -= dt; if (finale <= 0) { sim.enemyHp = 0; env.end(true); } }
      else if (!sim.over && mover) {
        const sp = speed0 + tower.length * 0.06;
        mover.ph += 0.05 * dt;
        mover.x += mover.dir * sp * dt * (sway ? 0.65 + 0.5 * Math.abs(Math.sin(mover.ph)) : 1);
        if (mover.x < 0) { mover.x = 0; mover.dir = 1; }
        if (mover.x > MG_W - mover.w) { mover.x = MG_W - mover.w; mover.dir = -1; }
      }
      fallers.forEach(f => { f.vy += 0.3 * dt; f.y += f.vy * dt; });
      fallers = fallers.filter(f => f.y < MG_H + 200);
      const targetCam = Math.max(0, tower.length * BH - 120);
      camY += (targetCam - camY) * Math.min(1, 0.1 * dt);
      sim.heroHp = (lives / 3) * 100;

      ctx.save();
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= Math.pow(0.82, dt); if (shake < 0.3) shake = 0; }
      drawStageBackground(ctx, MG_W, MG_H, camY * 0.4, lvl + 2, t);
      ctx.translate(0, camY);
      ctx.fillStyle = "#2a2140"; ctx.fillRect(0, BASE_Y + BH, MG_W, 60);
      const col = (i) => `hsl(${(hue0 + i * 14) % 360}, 75%, ${52 + (i % 2) * 6}%)`;
      tower.forEach((blk, i) => {
        const y = BASE_Y - i * BH;
        ctx.fillStyle = col(i); ctx.fillRect(blk.x, y, blk.w, BH - 1);
        ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fillRect(blk.x, y, blk.w, 2);
      });
      fallers.forEach(f => { ctx.fillStyle = "rgba(200,200,220,0.6)"; ctx.fillRect(f.x, f.y, f.w, BH - 1); });
      const goalY = BASE_Y - GOAL * BH;
      ctx.strokeStyle = "rgba(255, 209, 102, 0.6)"; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(0, goalY); ctx.lineTo(MG_W, goalY); ctx.stroke(); ctx.setLineDash([]);
      drawFighterUnstretched(ctx, enemySprite, MG_W - 40, goalY, { color: "#ff0055", flip: true, t: t + 900, maxW: 34, maxH: 48 });
      const topBlk = tower[tower.length - 1];
      const topY = BASE_Y - (tower.length - 1) * BH;
      drawFighterUnstretched(ctx, heroSprite, topBlk.x + topBlk.w / 2, topY, { color: heroObj.color, t, maxW: 22, maxH: 30 });
      if (mover) {
        const y = BASE_Y - tower.length * BH;
        ctx.fillStyle = col(tower.length); ctx.fillRect(mover.x, y, mover.w, BH - 1);
        ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.fillRect(mover.x, y, mover.w, 2);
      }
      if (finale > 0) drawBeam(ctx, topBlk.x + topBlk.w / 2 + 8, MG_W - 52, topY - 16, 12, heroObj.color, t);
      ctx.restore();

      mgHearts(ctx, lives);
      ctx.fillStyle = "#e6e6ec"; ctx.font = "700 11px Rajdhani, sans-serif";
      ctx.fillText(`TURM ${tower.length - 1}/${GOAL}`, 64, 16);
      if (sway) { ctx.fillStyle = "#7bdff2"; ctx.fillText("REGEL: WACKEL-WIND", 230, 16); }

      fx.draw(ctx, dt);
      mgIntro(ctx, intro, "KI-TURM", [
        `Stapel ${GOAL} Ki-Blöcke bis hoch zum Gegner.`,
        "Tippe im richtigen Moment – was übersteht, fällt ab.",
        sway ? "Diese Runde schwankt das Tempo! · Genau drauf = PERFEKT" : "Genau drauf = PERFEKT, der Block wächst wieder!"
      ]);
      mgKO(ctx, sim);
      env.bars();
    });
  }

  // ---------------------------------------------------------------------
  // SPIEL: KI-STURM – 3 Minuten überleben. Alle 30 Sekunden wird der Gegner wilder.
  // ---------------------------------------------------------------------
  function miniStorm(env) {
    const { ctx, canvas, ctrlArea, lvl, sim, heroObj, enemySprite, heroSprite } = env;
    const rnd = mgRng(Date.now() ^ (lvl * 7368787));
    const fx = mgFx();
    const elapsed = () => (env.elapsed ? env.elapsed() : 0);
    const PHASES = [
      { name: "KI-SALVEN", col: "#ff4d6d" },
      { name: "FÄCHER-FEUER", col: "#ff9f1c" },
      { name: "METEORREGEN", col: "#c77dff" },
      { name: "LASER-GITTER", col: "#4cc9f0" },
      { name: "STERNEN-RING", col: "#ffd166" },
      { name: "FINALE: KI-STURM", col: "#ff0055" }
    ];
    const H = { x: 70, y: 122, tx: 70, ty: 122, inv: 0, fireT: 0, l: false, r: false, u: false, d: false };
    const E = { x: 300, y: 122, ph: 0, cd: 110, daze: 0 };
    let enemyMax = 45 + lvl * 5;
    sim.maxEnemyHp = enemyMax; sim.enemyHp = enemyMax; sim.ki = 0;
    const shots = [], bullets = [], meteors = [], lasers = [], orbs = [];
    let lives = env.lives || 3, intro = env.intro || 170, shake = 0, flash = 0, scroll = 0;
    let phase = -1, phaseBanner = 0, orbT = 90, beamT = 0;
    sim.heroHp = (lives / 3) * 100;
    const curPhase = () => Math.min(5, Math.floor(elapsed() / 30));
    const speed = () => 2.0 + Math.max(0, phase) * 0.22 + (lvl - 1) * 0.08;

    const hurt = (why) => {
      if (H.inv > 0 || sim.over || intro > 0) return;
      lives--; env.loseLife && env.loseLife();
      sim.heroHp = (Math.max(0, lives) / 3) * 100;
      H.inv = 150; shake = 11; flash = 10; playFightSfx("hit");
      fx.burst(H.x, H.y, "#ff4d6d", 18);
      fx.text(H.x + 10, H.y - 30, why, "#ff4d6d");
      shots.length = 0; meteors.length = 0; // kurz durchatmen
      if (lives <= 0) env.end(false);
    };
    const aimShot = (x, y, sp) => {
      const a = Math.atan2(H.y - y, H.x - x);
      shots.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp });
    };
    const fan = (n, spread) => {
      const base = Math.atan2(H.y - E.y, H.x - (E.x - 26));
      for (let k = 0; k < n; k++) {
        const a = base + (k - (n - 1) / 2) * spread;
        shots.push({ x: E.x - 26, y: E.y, vx: Math.cos(a) * speed(), vy: Math.sin(a) * speed() });
      }
    };
    const meteor = () => meteors.push({ x: 20 + rnd() * 220, y: -18, warn: 50, vy: 2.8 + rnd() * 1.4 + phase * 0.15, r: 8 + rnd() * 5 });
    const laser = (horiz) => lasers.push({ horiz, pos: horiz ? H.y : H.x, warn: 58, fire: 26 });
    const ring = () => {
      const n = 12, off = rnd() * TAU;
      for (let k = 0; k < n; k++) {
        const a = off + k * TAU / n;
        shots.push({ x: E.x - 20, y: E.y, vx: Math.cos(a) * speed() * 0.8, vy: Math.sin(a) * speed() * 0.8 });
      }
    };
    const attack = () => {
      const p = phase;
      const pick = p === 5 ? Math.floor(rnd() * 5) : p;
      if (pick === 0) { aimShot(E.x - 26, E.y, speed()); if (p >= 1) setTimeout(() => !sim.over && aimShot(E.x - 26, E.y, speed()), 220); }
      else if (pick === 1) fan(5, 0.2);
      else if (pick === 2) { meteor(); meteor(); if (rnd() < 0.5) meteor(); if (rnd() < 0.5) aimShot(E.x - 26, E.y, speed()); }
      else if (pick === 3) { laser(rnd() < 0.6); }
      else ring();
      const base = [100, 100, 80, 110, 105, 62][p];
      E.cd = Math.max(38, base - (lvl - 1) * 3);
    };
    const kiWave = () => {
      if (intro > 0 || sim.over || sim.ki < 100 || beamT > 0) return;
      sim.ki = 0; beamT = 40; flash = 16; shake = 12; playFightSfx("beam");
      shots.length = 0; meteors.length = 0;
      fx.text(H.x + 70, H.y - 26, "KI-WELLE!", "#00f5d4");
      if (Math.abs(E.y - H.y) < 42 && E.daze <= 0) damage(18);
      else fx.text(E.x - 20, E.y - 50, "AUSGEWICHEN!", "#ffe66d");
    };
    const damage = (n) => {
      sim.enemyHp -= n;
      fx.burst(E.x - 10, E.y, heroObj.color || "#ffe66d", n > 2 ? 22 : 3);
      if (sim.enemyHp <= 0) {
        sim.enemyHp = 0; E.daze = 110; shake = 12; playFightSfx("ko");
        fx.text(E.x - 30, E.y - 54, "K.O.! +1 RUNDE", "#ffe66d");
        env.scoreRound && env.scoreRound();
        shots.length = 0;
      }
    };

    const b = mgButtons(ctrlArea, [
      { id: "st-l", icon: "left", label: "LINKS" },
      { id: "st-u", icon: "up", label: "HOCH" },
      { id: "st-d", icon: "down", label: "RUNTER" },
      { id: "st-r", icon: "right", label: "RECHTS" },
      { id: "st-k", icon: "bolt", label: "KI-WELLE", sub: "bei 100 Ki · auf Höhe des Gegners zielen", span: 4, cls: "special" }
    ]);
    mgHold(b["st-l"], () => { H.l = true; }, () => { H.l = false; });
    mgHold(b["st-u"], () => { H.u = true; }, () => { H.u = false; });
    mgHold(b["st-d"], () => { H.d = true; }, () => { H.d = false; });
    mgHold(b["st-r"], () => { H.r = true; }, () => { H.r = false; });
    mgTap(b["st-k"], kiWave);
    const follow = (e) => { const p = mgCanvasPos(canvas, e); H.tx = p.x; H.ty = p.y; };
    canvas.onpointerdown = (e) => { if (intro > 45) { intro = 45; return; } follow(e); };
    canvas.onpointermove = (e) => { if (e.buttons || e.pointerType === "touch") follow(e); };

    mgLoop((dt, t) => {
      scroll += 2.2 * dt;
      if (!sim.over && intro > 0) intro -= mgIntroStep(intro, dt);
      else if (!sim.over) {
        const p = curPhase();
        if (p !== phase) {
          phase = p; phaseBanner = 120;
          if (p > 0) { playFightSfx("charge"); shake = 6; }
        }
        // Bewegung
        const mv = 3.3 * dt;
        if (H.l) H.tx -= mv; if (H.r) H.tx += mv; if (H.u) H.ty -= mv; if (H.d) H.ty += mv;
        H.tx = Math.max(16, Math.min(222, H.tx)); H.ty = Math.max(20, Math.min(228, H.ty));
        H.x += (H.tx - H.x) * Math.min(1, 0.24 * dt);
        H.y += (H.ty - H.y) * Math.min(1, 0.24 * dt);
        if (H.inv > 0) H.inv -= dt;
        // Automatisches Feuern
        H.fireT -= dt;
        if (H.fireT <= 0) { H.fireT = 13; bullets.push({ x: H.x + 16, y: H.y }); }
        // Gegner
        E.ph += 0.02 * dt * (1 + phase * 0.12);
        E.y = 122 + Math.sin(E.ph) * 74;
        if (E.daze > 0) {
          E.daze -= dt;
          if (E.daze <= 0) {
            enemyMax += 15; sim.maxEnemyHp = enemyMax; sim.enemyHp = enemyMax;
            fx.text(E.x - 30, E.y - 54, "STEHT WIEDER AUF!", "#ff4d6d");
          }
        } else {
          E.cd -= dt;
          if (E.cd <= 0) attack();
        }
        // Ki-Kugeln zum Sammeln
        orbT -= dt;
        if (orbT <= 0) { orbT = 150 + rnd() * 90; orbs.push({ x: 40 + rnd() * 180, y: 30 + rnd() * 185, life: 420 }); }
        for (let i = orbs.length - 1; i >= 0; i--) {
          const o = orbs[i]; o.life -= dt;
          if (Math.hypot(o.x - H.x, o.y - H.y) < 18) {
            sim.ki = Math.min(100, sim.ki + 34); playFightSfx("select");
            fx.text(o.x, o.y - 14, "+KI", "#ffd166"); orbs.splice(i, 1);
          } else if (o.life <= 0) orbs.splice(i, 1);
        }
        // Eigene Schüsse
        for (let i = bullets.length - 1; i >= 0; i--) {
          const bl = bullets[i]; bl.x += 7 * dt;
          if (E.daze <= 0 && Math.abs(bl.x - E.x) < 24 && Math.abs(bl.y - E.y) < 38) { bullets.splice(i, 1); damage(1); }
          else if (bl.x > MG_W + 10) bullets.splice(i, 1);
        }
        // Gegner-Schüsse
        for (let i = shots.length - 1; i >= 0; i--) {
          const s = shots[i]; s.x += s.vx * dt; s.y += s.vy * dt;
          if (Math.hypot(s.x - H.x, s.y - H.y) < 9) { shots.splice(i, 1); hurt("TREFFER!"); }
          else if (s.x < -12 || s.x > MG_W + 12 || s.y < -12 || s.y > MG_H + 12) shots.splice(i, 1);
        }
        // Meteore
        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          if (m.warn > 0) { m.warn -= dt; continue; }
          m.y += m.vy * dt;
          if (Math.hypot(m.x - H.x, m.y - H.y) < m.r + 7) { meteors.splice(i, 1); hurt("METEOR!"); }
          else if (m.y > MG_H + 20) { fx.burst(m.x, MG_H - 4, "#c77dff", 6); meteors.splice(i, 1); }
        }
        // Laser
        for (let i = lasers.length - 1; i >= 0; i--) {
          const L = lasers[i];
          if (L.warn > 0) { L.warn -= dt; if (L.warn <= 0) playFightSfx("beam"); continue; }
          L.fire -= dt;
          const d = L.horiz ? Math.abs(H.y - L.pos) : Math.abs(H.x - L.pos);
          if (d < 12) hurt("LASER!");
          if (L.fire <= 0) lasers.splice(i, 1);
        }
        if (beamT > 0) beamT -= dt;
      }

      // ---------- Zeichnen ----------
      ctx.save();
      if (shake > 0) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= Math.pow(0.82, dt); if (shake < 0.3) shake = 0; }
      drawStageBackground(ctx, MG_W, MG_H, scroll, lvl - 1, t);
      const pc = PHASES[Math.max(0, phase)].col;
      ctx.fillStyle = "rgba(10, 8, 20, 0.22)"; ctx.fillRect(0, 0, MG_W, MG_H);
      // Spielfeld-Grenze für den Helden
      ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.moveTo(236, 0); ctx.lineTo(236, MG_H); ctx.stroke(); ctx.setLineDash([]);

      orbs.forEach(o => mgOrb(ctx, o.x, o.y, 7, t));
      lasers.forEach(L => {
        if (L.warn > 0) {
          ctx.strokeStyle = `rgba(76, 201, 240, ${0.3 + 0.4 * Math.abs(Math.sin(t / 60))})`; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
          ctx.beginPath();
          if (L.horiz) { ctx.moveTo(0, L.pos); ctx.lineTo(MG_W, L.pos); } else { ctx.moveTo(L.pos, 0); ctx.lineTo(L.pos, MG_H); }
          ctx.stroke(); ctx.setLineDash([]);
        } else if (L.horiz) {
          drawBeam(ctx, E.x - 20, -10, L.pos, 18, "#4cc9f0", t);
        } else {
          const g = ctx.createLinearGradient(L.pos - 11, 0, L.pos + 11, 0);
          g.addColorStop(0, "rgba(76,201,240,0)"); g.addColorStop(0.5, "#e8fbff"); g.addColorStop(1, "rgba(76,201,240,0)");
          ctx.fillStyle = g; ctx.fillRect(L.pos - 11, 0, 22, MG_H);
        }
      });
      meteors.forEach(m => {
        if (m.warn > 0) {
          ctx.fillStyle = `rgba(199, 125, 255, ${0.4 + 0.4 * Math.abs(Math.sin(t / 70))})`;
          ctx.beginPath(); ctx.moveTo(m.x - 7, 4); ctx.lineTo(m.x + 7, 4); ctx.lineTo(m.x, 15); ctx.closePath(); ctx.fill();
          return;
        }
        ctx.strokeStyle = "rgba(199,125,255,0.35)"; ctx.lineWidth = m.r; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(m.x, m.y - 26); ctx.lineTo(m.x, m.y); ctx.stroke();
        ctx.fillStyle = "#6b5b7b"; ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, TAU); ctx.fill();
        ctx.fillStyle = "#ff9f1c"; ctx.beginPath(); ctx.arc(m.x - m.r * 0.3, m.y - m.r * 0.3, m.r * 0.35, 0, TAU); ctx.fill();
      });
      if (!(E.daze > 0 && Math.floor(t / 90) % 2 === 0)) {
        drawFighterUnstretched(ctx, enemySprite, E.x, E.y + 46, { color: pc, flip: true, t: t + 900, maxW: 60, maxH: 92 });
      }
      if (E.daze > 0) {
        ctx.fillStyle = "#ffe66d"; ctx.font = "bold 14px Anton, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("✦ ✧ ✦", E.x, E.y - 50 + Math.sin(t / 120) * 3); ctx.textAlign = "left";
      }
      bullets.forEach(bl => {
        ctx.strokeStyle = heroObj.color || "#ffe66d"; ctx.lineWidth = 4; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(bl.x - 10, bl.y); ctx.lineTo(bl.x, bl.y); ctx.stroke();
      });
      shots.forEach(s => {
        ctx.fillStyle = pc; ctx.beginPath(); ctx.arc(s.x, s.y, 4.8, 0, TAU); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s.x, s.y, 1.9, 0, TAU); ctx.fill();
      });
      if (beamT > 0) drawBeam(ctx, H.x + 14, MG_W + 10, H.y, 26 * Math.min(1, beamT / 10), heroObj.color || "#00f5d4", t);
      if (!(H.inv > 0 && Math.floor(t / 70) % 2 === 0)) {
        drawFighterUnstretched(ctx, heroSprite, H.x, H.y + 24, { color: heroObj.color, t, maxW: 34, maxH: 48 });
      }
      if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash / 30})`; ctx.fillRect(0, 0, MG_W, MG_H); flash -= dt; }
      // Phase oben links
      if (phase >= 0) {
        mgPanel(ctx, 6, 5, 150, 18);
        ctx.fillStyle = pc; ctx.font = "700 11px Rajdhani, sans-serif";
        ctx.fillText(`PHASE ${phase + 1}/6 · ${PHASES[phase].name}`, 12, 18);
      }
      if (phaseBanner > 0 && phase > 0) {
        phaseBanner -= dt;
        ctx.save(); ctx.globalAlpha = Math.min(1, phaseBanner / 25);
        ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(0, 96, MG_W, 46);
        ctx.fillStyle = pc; ctx.font = "bold 26px Anton, sans-serif"; ctx.textAlign = "center";
        ctx.fillText(PHASES[phase].name, MG_W / 2, 129); ctx.restore();
      }
      fx.draw(ctx, dt);
      mgIntro(ctx, intro, "KI-STURM", [
        "Überlebe 3 Minuten! Alle 30 Sekunden wird der Gegner wilder.",
        "Zieh deinen Krieger mit dem Finger oder nimm die Pfeil-Tasten.",
        "Du schießt von allein. Sammle goldene Kugeln für die KI-WELLE!"
      ]);
      mgKO(ctx, sim);
      ctx.restore();
      env.bars();
    });
  }
  const STORM_GAME = { id: "storm", name: "KI-STURM", run: (env) => miniStorm(env) };

  function startDbzMission() {
    ensureCampaignState();
    if (state.battleTickets <= 0) {
      document.getElementById("ticket-modal-title").textContent = "ARENA GESPERRT";
      document.getElementById("ticket-modal-desc").textContent =
        `Mach dein Level voll! Noch ${Math.max(0, state.level * 100 - state.xp)} XP bis Level ${state.level + 1}, dann startet Welt-Level ${state.campaignStage}.`;
      document.getElementById("ticket-play-now").classList.add("hidden");
      ticketModal.classList.remove("hidden");
      return;
    }

    document.getElementById("ticket-play-now").classList.remove("hidden");
    state.battleTickets -= 1;
    updateUI();
    beginMatch();
  }

  // ---------- PARTIE: 3 Minuten ODER 3 Leben ----------
  // Eine Partie besteht aus beliebig vielen Runden desselben Spiels.
  // Runde verloren = 1 Leben weg (bzw. die Treffer im Spiel kosten direkt Leben).
  // Runde gewonnen = Bonus und sofort die nächste Runde. Wer die 3 Minuten übersteht, gewinnt.
  let match = null;
  let matchTimer = null;

  function matchHud() {
    const hud = document.getElementById("lg-match-hud");
    if (!hud || !match) return;
    const left = Math.max(0, Math.ceil((match.endAt - Date.now()) / 1000));
    const mm = Math.floor(left / 60), ss = String(left % 60).padStart(2, "0");
    const hearts = Array.from({ length: MATCH_LIVES }, (_, i) =>
      `<span class="lg-heart${i < match.lives ? "" : " off"}">♥</span>`).join("");
    hud.innerHTML =
      `<span class="lg-clock${left <= 20 ? " hurry" : ""}">⏱ ${mm}:${ss}</span>` +
      `<span class="lg-hearts" aria-label="${match.lives} Leben">${hearts}</span>` +
      `<span class="lg-rounds">🏆 ${match.rounds}</span>`;
  }

  function beginMatch() {
    const lvl = state.campaignStage;
    let gameNr = null;
    if (lvl >= 2) {
      // Jeder Kampf = nächstes Spiel der Reihe (auch nach einer Niederlage).
      const GAME_KEY = "zkrieger_spiel_nr";
      const stored = parseInt(localStorage.getItem(GAME_KEY), 10);
      gameNr = Number.isFinite(stored) ? stored : lvl - 2;
      localStorage.setItem(GAME_KEY, String(gameNr + 1));
    }
    match = { lives: MATCH_LIVES, endAt: Date.now() + MATCH_SECONDS * 1000, rounds: 0, roundNo: 0, gameNr, over: false, sim: null, enemyObj: null };
    clearInterval(matchTimer);
    let lastTick = Date.now();
    matchTimer = setInterval(() => {
      const now = Date.now(), step = now - lastTick;
      lastTick = now;
      if (!match || match.over) return;
      // Während die Stimme die Erklärung vorliest, steht die Uhr
      if (mgSpeaking) match.endAt += step;
      matchHud();
      if (Date.now() >= match.endAt) endMatch(true);
    }, 250);
    runRound();
    matchHud();
  }

  function endMatch(won) {
    if (!match || match.over) return;
    const m = match;
    m.over = true;
    clearInterval(matchTimer);
    if (m.sim) { m.sim.over = true; m.sim.koBanner = won ? "ZEIT UM · SIEG!" : "NIEDERLAGE"; }
    playFightSfx("ko");
    setTimeout(() => {
      cancelAnimationFrame(animFrameId);
      battleModal.classList.add("hidden");
      const enemyName = m.enemyObj ? m.enemyObj.name : "den Gegner";
      if (won) {
        triggerKiImpact(true);
        const bonus = 1500 + m.rounds * 300;
        state.campaignStage += 1;
        state.powerLevel += bonus;
        document.getElementById("levelup-badge").textContent = `🏆 SIEG +${bonus.toLocaleString("de-DE")} KI`;
        document.getElementById("levelup-title").textContent = `WELT-LEVEL ${state.campaignStage}`;
        document.getElementById("levelup-desc").textContent =
          `3 Minuten gegen ${enemyName} überstanden! ${m.rounds} Runde${m.rounds === 1 ? "" : "n"} gewonnen, ${m.lives} Leben übrig.`;
      } else {
        document.getElementById("levelup-badge").textContent = "💥 ALLE LEBEN WEG";
        document.getElementById("levelup-title").textContent = "WEITER TRAINIEREN";
        document.getElementById("levelup-desc").textContent =
          `${m.rounds} Runde${m.rounds === 1 ? "" : "n"} gewonnen. Mach dein nächstes Level voll für den nächsten Kampf!`;
      }
      document.getElementById("levelup-overlay").classList.remove("hidden");
      updateUI();
    }, 1500);
  }

  function runRound() {
    cancelAnimationFrame(animFrameId);
    match.roundNo += 1;
    const livesAtStart = match.lives;

    const lvl = state.campaignStage;
    const mode = (lvl - 1) % 3;
    const stars = Math.min(5, Math.ceil(lvl / 2));
    document.getElementById("gta-stars-label").textContent = "★".repeat(stars) + "☆".repeat(5 - stars);

    const heroObj = CHARACTERS.find(c => c.id === state.selectedChar) || CHARACTERS.at(0);
    // Gegner: Versatz 1 … (Anzahl-1) zum Helden – kann nie derselbe Charakter sein
    const heroIdx = Math.max(0, CHARACTERS.indexOf(heroObj));
    const enemyOffset = 1 + ((lvl + 1) % (CHARACTERS.length - 1));
    const enemyObj = CHARACTERS.at((heroIdx + enemyOffset) % CHARACTERS.length);

    document.getElementById("lg-hero-name").textContent = heroObj.name;
    document.getElementById("lg-enemy-name").textContent = enemyObj.name;
    document.getElementById("battle-stage-tag").textContent = `LVL ${lvl}`;

    const heroSprite = new Image();
    const enemySprite = new Image();
    loadSmartImage(heroSprite, `c${heroObj.id}_s${state.selectedStage}`, () => loadSmartImage(heroSprite, `c${heroObj.id}_s1`));
    loadSmartImage(enemySprite, `c${enemyObj.id}_s${Math.min(5, Math.ceil(lvl / 2))}`, () => loadSmartImage(enemySprite, `c${enemyObj.id}_s1`));

    const canvas = document.getElementById("legends-canvas");
    // Touch-Steuerung früherer Minispiele zurücksetzen
    canvas.onpointerdown = null; canvas.onpointermove = null; canvas.onpointerup = null;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = 356 * dpr;
    canvas.height = 245 * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const ctrlArea = document.getElementById("lg-controls-area");
    const chargeBtn = document.getElementById("lg-charge-btn");

    const sim = {
      heroHp: 100, enemyHp: 100 + (lvl - 1) * 22, maxEnemyHp: 100 + (lvl - 1) * 22,
      ki: 55, over: false, koBanner: ""
    };

    match.sim = sim;
    match.enemyObj = enemyObj;
    const thisMatch = match;
    // Ende einer RUNDE (nicht der ganzen Partie)
    const finishMission = (won) => {
      if (sim.over || thisMatch.over || match !== thisMatch) return;
      sim.over = true;
      if (won) {
        thisMatch.rounds += 1;
        state.powerLevel += 300;
        sim.koBanner = "RUNDE GEWONNEN!";
      } else {
        // Hat das Spiel die Treffer schon als Leben abgezogen, kostet die Niederlage nichts extra
        if (thisMatch.lives >= livesAtStart) thisMatch.lives -= 1;
        sim.koBanner = thisMatch.lives > 0 ? "LEBEN VERLOREN" : "NIEDERLAGE";
      }
      playFightSfx(won ? "zap" : "hit");
      matchHud();
      if (thisMatch.lives <= 0) { endMatch(false); return; }
      setTimeout(() => { if (match === thisMatch && !thisMatch.over) runRound(); }, 1300);
    };

    // Welt-Level 1: KI-STURM · ab Welt-Level 2: jede Partie ein anderes Minispiel
    {
      const gameNr = match.gameNr || 0;
      const game = lvl < 2 ? STORM_GAME : MINI_GAMES[((gameNr % MINI_GAMES.length) + MINI_GAMES.length) % MINI_GAMES.length];
      chargeBtn.style.display = "none";
      mgVoiceToken += 1; // neue Erklärung darf vorgelesen werden (nur in der 1. Runde)
      document.getElementById("gta-mode-label").textContent = game.name;
      battleModal.classList.remove("hidden");
      game.run({
        ctx, canvas, ctrlArea, lvl, sim, heroObj, enemyObj, heroSprite, enemySprite,
        heroStage: state.selectedStage,
        // Leben der Partie: Spiele mit Herzen starten mit diesem Wert und melden jeden Treffer
        lives: thisMatch.lives,
        intro: thisMatch.roundNo > 1 ? 44 : 170,
        loseLife: () => { if (match === thisMatch && thisMatch.lives > 0) { thisMatch.lives -= 1; matchHud(); } },
        gainLife: () => { if (match === thisMatch && thisMatch.lives < MATCH_LIVES) { thisMatch.lives += 1; matchHud(); } },
        // Sekunden seit Beginn der Partie (für Spiele, die mit der Zeit schwerer werden)
        elapsed: () => (MATCH_SECONDS * 1000 - (thisMatch.endAt - Date.now())) / 1000,
        // Gegner K.O., aber das Spiel läuft weiter (zählt als gewonnene Runde)
        scoreRound: () => { if (match === thisMatch && !thisMatch.over) { thisMatch.rounds += 1; state.powerLevel += 300; matchHud(); } },
        end: (won) => { if (!sim.over) finishMission(won); },
        bars: () => {
          document.getElementById("lg-hero-hp").style.width = `${Math.max(0, Math.min(100, sim.heroHp))}%`;
          document.getElementById("lg-enemy-hp").style.width = `${Math.max(0, (sim.enemyHp / sim.maxEnemyHp) * 100)}%`;
          document.getElementById("lg-ki-fill").style.width = `${Math.min(100, sim.ki)}%`;
          document.getElementById("lg-ki-num").textContent = Math.floor(sim.ki);
        }
      });
    }
  }

  document.getElementById("campaign-btn")?.addEventListener("click", startDbzMission);
  document.getElementById("ticket-play-now").addEventListener("click", () => {
    ticketModal.classList.add("hidden");
    startDbzMission();
  });
  document.getElementById("ticket-later-btn").addEventListener("click", () => ticketModal.classList.add("hidden"));
  document.getElementById("battle-close-btn").addEventListener("click", () => {
    if (match) match.over = true;
    clearInterval(matchTimer);
    mgStopVoice();
    cancelAnimationFrame(animFrameId);
    battleModal.classList.add("hidden");
  });

  updateUI();
})();

updateStaggeredCarousel();
updateUI();
renderWorkouts();
