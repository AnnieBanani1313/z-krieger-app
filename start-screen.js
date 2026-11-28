// ===== Z-KRIEGER: STARTBILDSCHIRM =====
// Zeigt den zuletzt gewählten Krieger mit Aura, Kampfkraft-Scouter, den 7 Dragonballs,
// Tagesmission und einem großen "WEITER MIT ..."-Knopf. Neue Spieler sehen das Gruppenbild.
(function initStartScreen() {
  const screen = document.getElementById("intro-screen");
  const stage = document.getElementById("st-stage");
  const heroImg = document.getElementById("intro-hero-img");
  const ballsEl = document.getElementById("st-balls");
  const goBtn = document.getElementById("st-go-btn");
  const goLabel = document.getElementById("st-go-label");
  const missionEl = document.getElementById("st-mission");
  const DB = window.ZKDragonballs;
  if (!screen || !stage) return;

  // Aufsteigende Ki-Funken
  const particles = document.getElementById("st-particles");
  for (let i = 0; i < 18; i++) {
    const p = document.createElement("span");
    p.style.left = `${Math.random() * 100}%`;
    p.style.setProperty("--s", `${2 + Math.random() * 4}px`);
    p.style.setProperty("--d", `${4 + Math.random() * 5}s`);
    p.style.setProperty("--delay", `${-Math.random() * 9}s`);
    p.style.setProperty("--x", `${(Math.random() - 0.5) * 80}px`);
    particles.appendChild(p);
  }

  const isNew = () => !state.lastTrainDate && !state.powerLevel;
  const hero = () => CHARACTERS.find(c => c.id === state.selectedChar) || CHARACTERS[0];
  const fmt = (n) => Math.round(n).toLocaleString("de-DE");

  function ownedCards() {
    if (!state.cards) return 0;
    return Object.keys(state.cards).filter(k => state.cards[k] > 0).length;
  }

  // Kampfkraft hochzählen wie ein Scouter
  let countAnim = null;
  function countUp(target) {
    const el = document.getElementById("st-power");
    cancelAnimationFrame(countAnim);
    const t0 = performance.now();
    const dur = 1300;
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = fmt(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) countAnim = requestAnimationFrame(step);
    };
    countAnim = requestAnimationFrame(step);
  }

  function renderBalls() {
    if (!DB) return;
    // U-Bogen um den Krieger herum (unten in der Mitte am tiefsten)
    ballsEl.innerHTML = Array.from({ length: DB.BALLS }, (_, i) => {
      const a = (200 + i * (140 / (DB.BALLS - 1))) * Math.PI / 180;
      const x = 50 + Math.cos(a) * 44;
      const y = 60 - Math.sin(a) * 28;
      const on = DB.has(i + 1);
      return `<button class="st-ball ${on ? "on" : ""}" style="left:${x}%;top:${y}%;--i:${i}" aria-label="${i + 1}-Sterne-Kugel ${on ? "gefunden" : "fehlt"}">${DB.ballSVG(i + 1, on)}</button>`;
    }).join("");
  }

  function renderMission() {
    if (!DB) { missionEl.classList.add("hidden"); return; }
    const all = DB.count() >= DB.BALLS;
    const done = Math.min(DB.todayCount(), DB.EXERCISES_FOR_BALL);
    let title, text, pct;
    if (all) {
      title = "ALLE 7 DRAGONBALLS!"; text = "Shenlong wartet auf deinen Wunsch. Hier tippen!"; pct = 100;
    } else if (DB.foundToday()) {
      title = "MISSION GESCHAFFT ✓"; text = "Heutiger Dragonball gefunden. Morgen geht die Suche weiter!"; pct = 100;
    } else {
      const left = DB.EXERCISES_FOR_BALL - done;
      title = "MISSION HEUTE"; text = `Noch ${left} Übung${left === 1 ? "" : "en"} bis zum nächsten Dragonball`; pct = (done / DB.EXERCISES_FOR_BALL) * 100;
    }
    missionEl.classList.toggle("ready", all);
    const nextBall = Math.min(DB.BALLS, DB.count() + (all ? 0 : 1));
    missionEl.innerHTML = `<span class="st-mission-ball">${DB.ballSVG(nextBall || 1, all || DB.foundToday())}</span>
      <span class="st-mission-text"><b>${title}</b><span>${text}</span>
      <span class="st-mission-bar"><i style="width:${pct}%"></i></span></span>`;
  }

  function render() {
    const c = hero();
    const fresh = isNew();
    screen.classList.toggle("is-new", fresh);
    screen.classList.toggle("own-aura", !fresh && (state.selectedStage || 1) >= 2);
    screen.style.setProperty("--hero", fresh ? "#ffb703" : (c.color || "#ffb703"));

    const base = fresh ? "intro_bg" : `c${c.id}_s${state.selectedStage || 1}`;
    heroImg.classList.toggle("group", fresh);
    if (heroImg.dataset.targetBase !== base) {
      loadSmartImage(heroImg, base, () => {
        if (!fresh) loadSmartImage(heroImg, `c${c.id}_s1`, () => {});
      });
    }

    const name = document.getElementById("st-name");
    name.innerHTML = fresh ? `ENTFESSLE DEIN KI` : `${c.name}<small>STUFE ${state.selectedStage || 1}</small>`;

    const cardsTotal = window.ZK_CARD_TOTAL || CHARACTERS.length * 5;
    document.getElementById("st-stats").innerHTML = fresh ? "" :
      `<span class="st-chip">${icon("bolt")}LVL ${state.level}</span>` +
      `<span class="st-chip">${icon("flame")}${state.streak || 0} ${(state.streak || 0) === 1 ? "TAG" : "TAGE"}</span>` +
      `<span class="st-chip">${icon("cards")}${ownedCards()}/${cardsTotal}</span>`;

    const label = fresh ? "TRAINING STARTEN" : `WEITER MIT ${c.name}`;
    goLabel.textContent = label;
    goBtn.classList.toggle("long", label.length > 17);

    renderBalls();
    renderMission();
    if (!screen.classList.contains("hidden")) countUp(state.powerLevel || 0);
  }
  window.renderStartScreen = render;

  goBtn.addEventListener("click", () => {
    if (isNew()) {
      document.getElementById("enter-app-btn").click();
      return;
    }
    playSound("levelup");
    updateUI();
    renderWorkouts();
    showScreen("arena-screen");
    window.scrollTo(0, 0);
  });

  missionEl.addEventListener("click", () => { playSound("click"); DB && DB.open(); });
  ballsEl.addEventListener("click", (e) => {
    if (e.target.closest(".st-ball")) { playSound("click"); DB && DB.open(); }
  });

  // Krieger antippen = Power-Up
  stage.addEventListener("click", (e) => {
    if (e.target.closest(".st-ball")) return;
    stage.classList.remove("powerup");
    void stage.offsetWidth;
    stage.classList.add("powerup");
    playSound("stageup");
    setTimeout(() => stage.classList.remove("powerup"), 750);
  });

  const prevShow = showScreen;
  showScreen = function (id) {
    prevShow(id);
    if (id === "intro-screen") render();
  };

  render();
})();
