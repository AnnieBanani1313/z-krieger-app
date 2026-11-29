// ===== Z-KRIEGER: DIE 7 DRAGONBALLS =====
// Pro Trainingstag (5 Übungen geschafft) wird 1 Dragonball gefunden, höchstens 1 pro Tag.
// Mit allen 7 erscheint Shenlong und erfüllt einen Wunsch. Danach verstreuen sich die Kugeln.
(function initDragonballs() {
  const BALLS = 7;
  const EXERCISES_FOR_BALL = 5;
  const BOOST_EXERCISES = 6;
  const POWER_WISH = 20000;

  function ensureDb() {
    if (!state.db || typeof state.db !== "object") state.db = {};
    const d = state.db;
    if (!Array.isArray(d.have)) d.have = [];
    if (typeof d.lastFound !== "string") d.lastFound = "";
    if (typeof d.wishes !== "number") d.wishes = 0;
    if (typeof d.boost !== "number") d.boost = 0;
    return d;
  }
  const count = () => ensureDb().have.length;
  const has = (n) => ensureDb().have.includes(n);
  const foundToday = () => ensureDb().lastFound === getTodayKey();
  const todayCount = () => (state.campaignDate === getTodayKey() ? state.dailyExerciseCount || 0 : 0);

  // ---------- Kugel als SVG (Farbverlauf einmal global) ----------
  const defs = document.createElement("div");
  defs.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <radialGradient id="db-grad" cx="50%" cy="50%" r="55%" fx="34%" fy="28%">
      <stop offset="0%" stop-color="#fff7d1"/><stop offset="22%" stop-color="#ffc642"/>
      <stop offset="62%" stop-color="#f58a00"/><stop offset="100%" stop-color="#a94600"/>
    </radialGradient>
    <radialGradient id="db-grad-off" cx="50%" cy="50%" r="55%" fx="34%" fy="28%">
      <stop offset="0%" stop-color="#6b6b75"/><stop offset="60%" stop-color="#33333b"/><stop offset="100%" stop-color="#1b1b20"/>
    </radialGradient></defs></svg>`;
  document.body.appendChild(defs.firstChild);

  const STAR_POS = {
    1: [[50, 50]],
    2: [[38, 50], [62, 50]],
    3: [[50, 37], [38, 59], [62, 59]],
    4: [[38, 38], [62, 38], [38, 62], [62, 62]],
    5: [[36, 36], [64, 36], [50, 50], [36, 64], [64, 64]],
    6: [[38, 34], [62, 34], [35, 50], [65, 50], [38, 66], [62, 66]],
    7: [[50, 50], [50, 31], [66, 40], [66, 60], [50, 69], [34, 60], [34, 40]]
  };
  function starPath(cx, cy, r) {
    let p = "";
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      p += `${i ? "L" : "M"}${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`;
    }
    return p + "Z";
  }
  function ballSVG(n, on = true) {
    const r = n === 1 ? 15 : n <= 3 ? 11 : n <= 5 ? 9.5 : 8.5;
    const stars = STAR_POS[n].map(([x, y]) => `<path d="${starPath(x, y, r)}"/>`).join("");
    return `<svg class="db-ball-svg" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="47" fill="url(#${on ? "db-grad" : "db-grad-off"})"/>
      <g fill="${on ? "#d8261d" : "#4a4a52"}">${stars}</g>
      <ellipse cx="35" cy="26" rx="15" ry="8" fill="#fff" opacity="${on ? 0.55 : 0.18}" transform="rotate(-30 35 26)"/>
    </svg>`;
  }
  window.ZKDragonballs = { count, has, foundToday, todayCount, ballSVG, BALLS, EXERCISES_FOR_BALL, open: () => openInfo() };

  // ---------- Leiste im Trainings-Screen ----------
  const strip = document.createElement("button");
  strip.id = "db-strip";
  strip.className = "db-strip";
  const panel = document.querySelector("#arena-screen .training-panel");
  if (panel) panel.parentNode.insertBefore(strip, panel);

  function renderStrip() {
    ensureDb();
    const balls = Array.from({ length: BALLS }, (_, i) => `<span class="db-mini ${has(i + 1) ? "on" : ""}">${ballSVG(i + 1, has(i + 1))}</span>`).join("");
    let hint;
    if (count() >= BALLS) hint = `<b class="db-ready">SHENLONG RUFEN!</b>`;
    else if (foundToday()) hint = `Heute gefunden ✓`;
    else hint = `Noch ${Math.max(0, EXERCISES_FOR_BALL - todayCount())} Übung${EXERCISES_FOR_BALL - todayCount() === 1 ? "" : "en"}`;
    const boost = state.db.boost > 0 ? `<span class="db-boost">2x · ${state.db.boost}</span>` : "";
    strip.innerHTML = `<span class="db-strip-head"><span class="db-strip-title">DRAGONBALLS</span><span class="db-strip-hint">${hint}</span></span>
      <span class="db-strip-balls">${balls}</span>${boost}`;
    strip.classList.toggle("ready", count() >= BALLS);
  }
  strip.addEventListener("click", () => { playSound("click"); openInfo(); });

  // ---------- Overlay (Fund, Info, Beschwörung) ----------
  const ov = document.createElement("div");
  ov.id = "db-overlay";
  ov.className = "db-overlay hidden";
  document.body.appendChild(ov);
  const close = () => { ov.classList.add("hidden"); ov.className = "db-overlay hidden"; refresh(); };

  function ballRow(highlight) {
    return `<div class="db-row">${Array.from({ length: BALLS }, (_, i) =>
      `<span class="db-row-ball ${has(i + 1) ? "on" : ""} ${highlight === i + 1 ? "new" : ""}">${ballSVG(i + 1, has(i + 1))}</span>`).join("")}</div>`;
  }

  function openFound(n) {
    playSound("stageup");
    const all = count() >= BALLS;
    ov.className = "db-overlay";
    ov.innerHTML = `<div class="db-card">
      <div class="db-rays"></div>
      <span class="orange-tag">DRAGONBALL GEFUNDEN!</span>
      <div class="db-big">${ballSVG(n, true)}</div>
      <h2 class="db-h">${n}-STERNE-KUGEL</h2>
      <p class="db-p">${all ? "Du hast alle 7 Dragonballs! Jetzt kannst du Shenlong rufen." : `${count()} von 7 gesammelt. Trainiere morgen weiter, um die nächste zu finden!`}</p>
      ${ballRow(n)}
      <button class="tall-orange-btn db-btn" data-act="${all ? "summon" : "close"}">${all ? "SHENLONG RUFEN!" : "WEITER"}</button>
    </div>`;
  }

  function openInfo() {
    ensureDb();
    const all = count() >= BALLS;
    const left = Math.max(0, EXERCISES_FOR_BALL - todayCount());
    const today = all ? "Alle 7 gesammelt!" : foundToday() ? "Heute schon gefunden. Morgen geht die Suche weiter!" : `Heute noch ${left} Übung${left === 1 ? "" : "en"} bis zum nächsten Dragonball.`;
    ov.className = "db-overlay";
    ov.innerHTML = `<div class="db-card">
      <span class="orange-tag">DRAGONBALL-RADAR</span>
      <h2 class="db-h">${count()} / 7 GEFUNDEN</h2>
      ${ballRow(0)}
      <p class="db-p"><b>${today}</b></p>
      <p class="db-p small">An jedem Tag, an dem du ${EXERCISES_FOR_BALL} Übungen schaffst, findest du einen Dragonball. Mit allen 7 erscheint Shenlong und erfüllt dir einen Wunsch!${state.db.wishes ? `<br>Bisher erfüllte Wünsche: <b>${state.db.wishes}</b>` : ""}</p>
      ${state.db.boost > 0 ? `<p class="db-p small db-boost-info">⚡ Doppelte Kraft noch für <b>${state.db.boost}</b> Übungen</p>` : ""}
      <button class="tall-orange-btn db-btn" data-act="${all ? "summon" : "close"}">${all ? "SHENLONG RUFEN!" : "OK"}</button>
    </div>`;
  }

  const WISHES = [
    { id: "gold", title: "3 GOLD-BOOSTER", desc: "Für seltene Karten im Album" },
    { id: "boost", title: "DOPPELTE KRAFT", desc: `${BOOST_EXERCISES} Übungen lang 2x XP und KI` },
    { id: "power", title: "MEGA-KAMPFKRAFT", desc: `+${POWER_WISH.toLocaleString("de-DE")} KI sofort` }
  ];

  function openSummon() {
    playSound("stageup");
    ov.className = "db-overlay summon";
    ov.innerHTML = `<div class="db-sky">
      <div class="db-bolt b1"></div><div class="db-bolt b2"></div>
      <svg class="db-dragon" viewBox="-20 -40 340 560" aria-hidden="true">
        <defs>
          <linearGradient id="db-body" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stop-color="#0b6b33"/><stop offset="100%" stop-color="#36d873"/></linearGradient>
          <radialGradient id="db-head" cx="50%" cy="40%" r="60%"><stop offset="0%" stop-color="#4cf08a"/><stop offset="100%" stop-color="#14873f"/></radialGradient>
        </defs>
        <path class="db-dragon-outline" d="M150 520 C 40 470, 60 400, 150 380 S 270 320, 170 270 S 40 200, 130 150 S 240 90, 150 70"/>
        <path class="db-dragon-body" d="M150 520 C 40 470, 60 400, 150 380 S 270 320, 170 270 S 40 200, 130 150 S 240 90, 150 70"/>
        <path class="db-dragon-belly" d="M150 520 C 40 470, 60 400, 150 380 S 270 320, 170 270 S 40 200, 130 150 S 240 90, 150 70"/>
        <g class="db-head" transform="translate(150 46)">
          <path class="db-horn" d="M-12 -26 C -20 -50, -34 -62, -44 -82 M-26 -52 L-46 -50 M12 -26 C 20 -50, 34 -62, 44 -82 M26 -52 L46 -50"/>
          <path class="db-whisker" d="M-16 24 C -50 30, -70 6, -112 26 M16 24 C 50 30, 70 6, 112 26"/>
          <path d="M-30 6 Q-34 -22 -14 -34 L14 -34 Q34 -22 30 6 Q22 34 0 40 Q-22 34 -30 6Z" fill="url(#db-head)" stroke="#063d1c" stroke-width="3"/>
          <ellipse cx="0" cy="24" rx="19" ry="13" fill="#2fbf66" stroke="#063d1c" stroke-width="2"/>
          <ellipse cx="-7" cy="20" rx="3" ry="2" fill="#063d1c"/><ellipse cx="7" cy="20" rx="3" ry="2" fill="#063d1c"/>
          <path d="M-12 34 L-8 40 L-4 34 M4 34 L8 40 L12 34" fill="#fff" stroke="#fff" stroke-width="1"/>
          <path d="M-24 -14 L-6 -8 M24 -14 L6 -8" stroke="#063d1c" stroke-width="4" stroke-linecap="round"/>
          <g class="db-eyes"><ellipse cx="-13" cy="-2" rx="7" ry="4" transform="rotate(18 -13 -2)"/><ellipse cx="13" cy="-2" rx="7" ry="4" transform="rotate(-18 13 -2)"/></g>
        </g>
      </svg>
      <div class="db-circle">${Array.from({ length: BALLS }, (_, i) => `<span style="--i:${i}">${ballSVG(i + 1, true)}</span>`).join("")}</div>
      <div class="db-summon-text">
        <h2 class="db-h big">SHENLONG ERSCHEINT!</h2>
        <p class="db-p">Sprich deinen Wunsch! Ich erfülle dir einen.</p>
        <div class="db-wishes">${WISHES.map(w => `<button class="db-wish" data-wish="${w.id}"><b>${w.title}</b><small>${w.desc}</small></button>`).join("")}</div>
      </div>
    </div>`;
  }

  function grantWish(id) {
    const d = ensureDb();
    if (d.have.length < BALLS) return;
    let msg = "";
    if (id === "gold") {
      if (!state.cardPacks || typeof state.cardPacks !== "object") state.cardPacks = { std: 0, gold: 0 };
      state.cardPacks.gold = (state.cardPacks.gold || 0) + 3;
      msg = "3 Gold-Booster liegen in deinem Karten-Album!";
    } else if (id === "boost") {
      d.boost += BOOST_EXERCISES;
      msg = `Deine nächsten ${BOOST_EXERCISES} Übungen geben doppelte XP und KI!`;
    } else {
      state.powerLevel += POWER_WISH;
      msg = `Deine Kampfkraft ist um ${POWER_WISH.toLocaleString("de-DE")} gestiegen!`;
    }
    d.have = [];
    d.wishes += 1;
    updateUI();
    playSound("levelup");
    if (typeof triggerKiImpact === "function") triggerKiImpact(true);
    ov.className = "db-overlay summon granted";
    ov.innerHTML = `<div class="db-sky">
      <div class="db-scatter">${Array.from({ length: BALLS }, (_, i) => `<span style="--i:${i}">${ballSVG(i + 1, true)}</span>`).join("")}</div>
      <div class="db-summon-text">
        <h2 class="db-h big">DEIN WUNSCH WURDE ERFÜLLT!</h2>
        <p class="db-p">${msg}</p>
        <p class="db-p small">Die Dragonballs haben sich über die ganze Erde verstreut. Trainiere, um sie wiederzufinden!</p>
        <button class="tall-orange-btn db-btn" data-act="close">WEITER</button>
      </div>
    </div>`;
  }

  ov.addEventListener("click", (e) => {
    const act = e.target.closest("[data-act]");
    const wish = e.target.closest("[data-wish]");
    if (wish) return grantWish(wish.dataset.wish);
    if (act && act.dataset.act === "summon") return openSummon();
    if (act && act.dataset.act === "close") { playSound("click"); return close(); }
    if (e.target === ov && !ov.classList.contains("summon")) close();
  });

  // ---------- Mit dem Training verbinden ----------
  const prevComplete = completeExercise;
  completeExercise = function (gainedXP, gainedPower) {
    const d = ensureDb();
    if (d.boost > 0) {
      d.boost -= 1;
      gainedXP *= 2;
      gainedPower *= 2;
    }
    prevComplete(gainedXP, gainedPower);
    if (d.have.length < BALLS && !foundToday() && todayCount() >= EXERCISES_FOR_BALL) {
      let n = 1;
      while (d.have.includes(n)) n++;
      d.have.push(n);
      d.lastFound = getTodayKey();
      updateUI();
      setTimeout(() => openFound(n), 900);
    }
    refresh();
  };

  function refresh() {
    renderStrip();
    if (typeof window.renderStartScreen === "function") window.renderStartScreen();
  }

  const prevUpdateUI = updateUI;
  updateUI = function () {
    prevUpdateUI();
    renderStrip();
  };

  ensureDb();
  renderStrip();
})();
