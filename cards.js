// =====================================================================
// KARTEN-SAMMLUNG: Booster-Packs verdienen, öffnen und im Album sammeln
// Wird nach app.js geladen und nutzt dessen globale Funktionen
// (state, updateUI, completeExercise, loadSmartImage, CHARACTERS, icon, playSound).
// Alle Daten liegen in "state" und werden mit dem normalen Spielstand gespeichert.
// =====================================================================
(function initCardCollection() {
  const SAVE_KEY = "zwarriors_neon_v10";
  const SHARDS_PER_PACK = 5;          // 5 doppelte Karten = 1 neuer Booster
  const SET_BONUS = 0.05;              // +5 % KI je komplettem Krieger-Set (alle 5 Stufen)
  const CARDS_PER_PACK = 3;

  // Seltenheit hängt an der Verwandlungsstufe der Karte
  const RARITIES = [
    { stage: 1, code: "C",   name: "COMMON",       weight: 52, col: "#9aa0aa" },
    { stage: 2, code: "UC",  name: "UNCOMMON",     weight: 26, col: "#3ddc84" },
    { stage: 3, code: "R",   name: "RARE",         weight: 13, col: "#4cc9f0" },
    { stage: 4, code: "SR",  name: "SUPER RARE",   weight: 7,  col: "#c77dff" },
    { stage: 5, code: "SCR", name: "SECRET RARE",  weight: 2,  col: "#ffd166" }
  ];
  const STAGE_TAGS = ["ERWACHEN", "KAMPFGEIST", "VERWANDLUNG", "GRENZENLOS", "LEGENDE"];
  const TOTAL = CHARACTERS.length * RARITIES.length;

  const save = () => localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  const keyOf = (charId, stage) => `${charId}_${stage}`;

  function ensureCardState() {
    if (!state.cards || typeof state.cards !== "object") state.cards = {};
    if (!state.cardPacks || typeof state.cardPacks !== "object") state.cardPacks = { std: 0, gold: 0 };
    if (typeof state.cardShards !== "number") state.cardShards = 0;
    if (!state.cardTrack) {
      // Erster Start der Sammlung: Fortschritt merken (keine rückwirkende Flut) + Starter-Packs
      state.cardTrack = { level: state.level, campaign: state.campaignStage || 1, boss: state.bossWins || 0 };
      state.cardPacks.std += 2;
    }
  }

  function cardData(charId, stage) {
    const c = CHARACTERS.find(x => x.id === charId);
    const r = RARITIES[stage - 1];
    return {
      c, r, stage,
      key: keyOf(charId, stage),
      cost: Math.min(9, stage + 1 + (charId % 2)),
      power: stage * 10000 + (charId % 4) * 5000,
      no: `ZK${String(charId).padStart(2, "0")}-${String(stage).padStart(2, "0")}`,
      tag: STAGE_TAGS[stage - 1]
    };
  }

  const ownedCount = () => Object.keys(state.cards).filter(k => state.cards[k] > 0).length;
  const completeSets = () => CHARACTERS.filter(c => RARITIES.every(r => state.cards[keyOf(c.id, r.stage)] > 0)).length;
  const packTotal = () => (state.cardPacks.std || 0) + (state.cardPacks.gold || 0);

  // ---------- Karten-Bauteil (skaliert über Container-Einheiten mit der Breite) ----------
  function cardHTML(d, { mini = false } = {}) {
    return `
      <div class="zk-card r-${d.r.code}${mini ? " mini" : ""}" style="--c:${d.c.color};--rc:${d.r.col}">
        <div class="zk-frame">
          <div class="zk-art"><img alt="" data-base="c${d.c.id}_s${d.stage}" data-fallback="c${d.c.id}_s1"><span class="zk-art-fb">${d.c.name.slice(0, 1)}</span></div>
          <div class="zk-cost">${d.cost}</div>
          <div class="zk-power">${d.power.toLocaleString("de-DE").replace(/\./g, "")}</div>
          <div class="zk-side">Z-KRIEGER</div>
          <div class="zk-effect"><span class="zk-tag">${d.tag}</span> <b>${d.c.attack}</b> · ${d.c.bio}</div>
          <div class="zk-plate">
            <span class="zk-rar">${d.r.code}</span>
            <span class="zk-name">${d.c.name}</span>
            <span class="zk-no">${d.no}</span>
            <span class="zk-type">Stufe ${d.stage} · ${d.c.focus}</span>
          </div>
        </div>
        <div class="zk-holo"></div>
      </div>`;
  }

  function hydrateImages(root) {
    root.querySelectorAll(".zk-art img[data-base]").forEach(im => {
      const base = im.dataset.base, fb = im.dataset.fallback;
      im.removeAttribute("data-base");
      loadSmartImage(im, base, () => { if (fb !== base) loadSmartImage(im, fb, () => {}); });
    });
  }

  // ---------- Overlays ----------
  const album = document.createElement("div");
  album.id = "zk-album";
  album.className = "zk-album hidden";
  album.innerHTML = `
    <header class="zk-album-head">
      <button id="zk-album-close" class="dark-square-btn" aria-label="Zurück">‹</button>
      <div class="zk-album-title">
        <span class="orange-kicker-tall">SAMMLUNG</span>
        <h2>KARTEN-ALBUM</h2>
      </div>
      <div class="zk-album-count"><strong id="zk-count">0</strong><small>/ ${TOTAL}</small></div>
    </header>
    <div class="zk-progress"><div id="zk-progress-fill"></div></div>
    <div class="zk-stats">
      <div class="zk-stat"><span>SET-BONUS</span><strong id="zk-bonus">+0% KI</strong></div>
      <div class="zk-stat"><span>SPLITTER</span><strong id="zk-shards">0 / ${SHARDS_PER_PACK}</strong></div>
      <div class="zk-stat"><span>SETS</span><strong id="zk-sets">0 / ${CHARACTERS.length}</strong></div>
    </div>
    <div class="zk-pack-row">
      <button id="zk-open-std" class="zk-pack-btn std"><span class="zk-mini-pack"></span><span><b>BOOSTER ÖFFNEN</b><small id="zk-std-n">0 bereit</small></span></button>
      <button id="zk-open-gold" class="zk-pack-btn gold"><span class="zk-mini-pack gold"></span><span><b>GOLD-BOOSTER</b><small id="zk-gold-n">0 bereit</small></span></button>
    </div>
    <button id="zk-trade" class="zk-trade hidden">${SHARDS_PER_PACK} SPLITTER → 1 BOOSTER TAUSCHEN</button>
    <details class="zk-howto">
      <summary>SO BEKOMMST DU KARTEN</summary>
      <ul>
        <li><b>Kampf gewonnen</b> → 1 Booster</li>
        <li><b>Level-Up</b> → 1 Booster</li>
        <li><b>Boss besiegt</b> → 1 Gold-Booster (mind. Super Rare)</li>
        <li><b>Doppelte Karte</b> → 1 Splitter · ${SHARDS_PER_PACK} Splitter = 1 Booster</li>
        <li><b>Komplettes Set</b> (alle 5 Stufen eines Kriegers) → +5% KI bei jedem Training</li>
      </ul>
    </details>
    <div id="zk-sections" class="zk-sections"></div>
  `;
  document.body.appendChild(album);

  const packOverlay = document.createElement("div");
  packOverlay.id = "zk-pack-overlay";
  packOverlay.className = "zk-pack-overlay hidden";
  document.body.appendChild(packOverlay);

  const detail = document.createElement("div");
  detail.id = "zk-detail";
  detail.className = "zk-detail hidden";
  document.body.appendChild(detail);

  const toast = document.createElement("div");
  toast.id = "zk-toast";
  toast.className = "zk-toast";
  document.body.appendChild(toast);

  // ---------- HUD-Knopf ----------
  const hud = document.querySelector(".hud-strip");
  let hudBtn = document.getElementById("cards-btn");
  if (!hudBtn && hud) {
    hudBtn = document.createElement("button");
    hudBtn.id = "cards-btn";
    hudBtn.className = "hud-chip";
    hudBtn.setAttribute("aria-label", "Karten-Album");
    hudBtn.innerHTML = `<span class="hud-ico">${icon("cards")}</span><span class="hud-lbl">KARTEN</span><span class="zk-badge hidden"></span>`;
    hud.insertBefore(hudBtn, document.getElementById("trophy-btn"));
  }

  function refreshBadge() {
    if (!hudBtn) return;
    const n = packTotal();
    const b = hudBtn.querySelector(".zk-badge");
    b.textContent = n;
    b.classList.toggle("hidden", n <= 0);
    hudBtn.classList.toggle("zk-has-packs", n > 0);
  }

  let toastTimer = null;
  function showToast(html) {
    toast.innerHTML = html;
    toast.classList.remove("show");
    void toast.offsetWidth;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  // ---------- Album rendern ----------
  function renderAlbum() {
    const owned = ownedCount();
    const sets = completeSets();
    document.getElementById("zk-count").textContent = owned;
    document.getElementById("zk-progress-fill").style.width = `${(owned / TOTAL) * 100}%`;
    document.getElementById("zk-bonus").textContent = `+${Math.round(sets * SET_BONUS * 100)}% KI`;
    document.getElementById("zk-shards").textContent = `${state.cardShards} / ${SHARDS_PER_PACK}`;
    document.getElementById("zk-sets").textContent = `${sets} / ${CHARACTERS.length}`;
    document.getElementById("zk-std-n").textContent = `${state.cardPacks.std} bereit`;
    document.getElementById("zk-gold-n").textContent = `${state.cardPacks.gold} bereit`;
    document.getElementById("zk-open-std").disabled = state.cardPacks.std <= 0;
    document.getElementById("zk-open-gold").disabled = state.cardPacks.gold <= 0;
    document.getElementById("zk-trade").classList.toggle("hidden", state.cardShards < SHARDS_PER_PACK);

    const wrap = document.getElementById("zk-sections");
    // Gewählter Krieger zuerst, danach in normaler Reihenfolge
    const order = CHARACTERS.slice().sort((a, b) => (b.id === state.selectedChar) - (a.id === state.selectedChar));
    wrap.innerHTML = order.map(c => {
      const have = RARITIES.filter(r => state.cards[keyOf(c.id, r.stage)] > 0).length;
      const done = have === RARITIES.length;
      const slots = RARITIES.map(r => {
        const d = cardData(c.id, r.stage);
        const n = state.cards[d.key] || 0;
        if (!n) {
          return `<button class="zk-slot locked" data-key="${d.key}" style="--rc:${r.col}" aria-label="${c.name} Stufe ${r.stage}, noch nicht gefunden">
            <span class="zk-slot-q">?</span><span class="zk-slot-r">${r.code}</span></button>`;
        }
        return `<button class="zk-slot" data-key="${d.key}" aria-label="${c.name} Stufe ${r.stage}, ${r.name}">
          ${cardHTML(d, { mini: true })}${n > 1 ? `<span class="zk-dupe">×${n}</span>` : ""}</button>`;
      }).join("");
      return `<section class="zk-set${done ? " done" : ""}" style="--c:${c.color}">
        <div class="zk-set-head"><span class="zk-set-name">${c.name}</span>
          <span class="zk-set-count">${done ? `${icon("crown")} SET +5% KI` : `${have} / ${RARITIES.length}`}</span></div>
        <div class="zk-set-row">${slots}</div>
      </section>`;
    }).join("");
    hydrateImages(wrap);
  }

  function openAlbum() {
    ensureCardState();
    playSound("click");
    renderAlbum();
    album.classList.remove("hidden");
    album.scrollTop = 0;
  }

  // ---------- Großansicht mit Holo-Neigung ----------
  function openDetail(key) {
    const [cid, st] = key.split("_").map(Number);
    const d = cardData(cid, st);
    const n = state.cards[key] || 0;
    playSound("click");
    if (!n) {
      detail.innerHTML = `
        <div class="zk-detail-inner">
          <div class="zk-card-lg zk-unknown" style="--rc:${d.r.col}"><span>?</span></div>
          <p class="zk-detail-info"><b>${d.c.name}</b> · Stufe ${st}<br><span style="color:${d.r.col}">${d.r.name}</span> · noch nicht gefunden</p>
          <button class="reset-link zk-detail-close">Schließen</button>
        </div>`;
    } else {
      detail.innerHTML = `
        <div class="zk-detail-inner">
          <div class="zk-card-lg zk-tilt">${cardHTML(d)}</div>
          <p class="zk-detail-info"><span style="color:${d.r.col}">${d.r.name}</span> · ${d.no} · ${n}× im Besitz</p>
          <button class="reset-link zk-detail-close">Schließen</button>
        </div>`;
      hydrateImages(detail);
      attachTilt(detail.querySelector(".zk-tilt"));
    }
    detail.classList.remove("hidden");
  }

  function attachTilt(el) {
    if (!el) return;
    const card = el.querySelector(".zk-card");
    const set = (px, py) => {
      card.style.setProperty("--rx", `${(0.5 - py) * 22}deg`);
      card.style.setProperty("--ry", `${(px - 0.5) * 26}deg`);
      card.style.setProperty("--mx", `${px * 100}%`);
      card.style.setProperty("--my", `${py * 100}%`);
    };
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      set((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    });
    el.addEventListener("pointerleave", () => set(0.5, 0.5));
    // Ohne Berührung leicht von selbst schimmern lassen
    let t0 = performance.now(), touched = false;
    el.addEventListener("pointerdown", () => { touched = true; });
    (function idle(t) {
      if (detail.classList.contains("hidden") || !el.isConnected) return;
      if (!touched) {
        const s = (t - t0) / 1400;
        set(0.5 + Math.sin(s) * 0.28, 0.5 + Math.cos(s * 0.8) * 0.2);
      }
      requestAnimationFrame(idle);
    })(t0);
    set(0.5, 0.5);
  }

  // ---------- Booster ziehen ----------
  function rollStage(weights) {
    const sum = weights.reduce((a, b) => a + b, 0);
    let x = Math.random() * sum;
    for (let i = 0; i < weights.length; i++) { x -= weights[i]; if (x < 0) return i + 1; }
    return 1;
  }

  function drawPack(kind) {
    const base = RARITIES.map(r => r.weight);
    const pulls = [];
    for (let i = 0; i < CARDS_PER_PACK; i++) {
      let w = base;
      if (kind === "gold") w = i === CARDS_PER_PACK - 1 ? [0, 0, 0, 75, 25] : [0, 0, 62, 28, 10];
      const stage = rollStage(w);
      const c = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
      pulls.push(cardData(c.id, stage));
    }
    // Seltenste Karte zum Schluss aufdecken
    pulls.sort((a, b) => a.stage - b.stage);
    // Sofort gutschreiben – auch wenn das Fenster vorzeitig geschlossen wird
    const setsBefore = completeSets();
    pulls.forEach(p => {
      const had = state.cards[p.key] || 0;
      p.isNew = had === 0;
      if (!p.isNew) state.cardShards += 1;
      state.cards[p.key] = had + 1;
    });
    const newSets = completeSets() - setsBefore;
    return { pulls, newSets };
  }

  function openPack(kind) {
    ensureCardState();
    if ((state.cardPacks[kind] || 0) <= 0) return;
    state.cardPacks[kind] -= 1;
    const { pulls, newSets } = drawPack(kind);
    save();
    refreshBadge();
    playSound("select");

    packOverlay.innerHTML = `
      <div class="zk-pack-stage">
        <p class="zk-pack-hint">TIPPE AUF DAS PACK</p>
        <button class="zk-pack ${kind}" aria-label="Booster aufreißen">
          <span class="zk-pack-top"></span>
          <span class="zk-pack-body">
            <span class="zk-pack-kicker">${kind === "gold" ? "GOLD-EDITION" : "BOOSTER PACK"}</span>
            <span class="zk-pack-title">Z-KRIEGER</span>
            <span class="zk-pack-sub">CARD COLLECTION</span>
            <span class="zk-pack-count">${CARDS_PER_PACK} KARTEN</span>
          </span>
        </button>
        <div class="zk-reveal hidden">
          ${pulls.map((p, i) => `
            <button class="zk-flip r-${p.r.code}" data-i="${i}" style="--rc:${p.r.col};--d:${i * 90}ms" aria-label="Karte ${i + 1} aufdecken">
              <span class="zk-flip-inner">
                <span class="zk-back"><span class="zk-back-logo">Z</span></span>
                <span class="zk-front">${cardHTML(p)}${p.isNew ? `<span class="zk-new">NEU!</span>` : `<span class="zk-new dupe">+1 SPLITTER</span>`}</span>
              </span>
            </button>`).join("")}
        </div>
        <p class="zk-reveal-hint hidden">TIPPE DIE KARTEN AN</p>
        <div class="zk-pack-actions hidden">
          ${newSets > 0 ? `<p class="zk-set-done">${icon("crown")} SET KOMPLETT! +5% KI</p>` : ""}
          <button class="tall-orange-btn zk-pack-done">ZUM ALBUM</button>
          <button class="reset-link zk-pack-again hidden">Nächstes Pack öffnen</button>
        </div>
      </div>`;
    packOverlay.classList.remove("hidden");
    hydrateImages(packOverlay);

    const packBtn = packOverlay.querySelector(".zk-pack");
    const reveal = packOverlay.querySelector(".zk-reveal");
    let flipped = 0;

    packBtn.addEventListener("click", () => {
      if (packBtn.classList.contains("torn")) return;
      packBtn.classList.add("torn");
      playSound("levelup");
      packOverlay.querySelector(".zk-pack-hint").classList.add("hidden");
      setTimeout(() => {
        packBtn.classList.add("hidden");
        reveal.classList.remove("hidden");
        packOverlay.querySelector(".zk-reveal-hint").classList.remove("hidden");
      }, 650);
    });

    reveal.querySelectorAll(".zk-flip").forEach(btn => {
      btn.addEventListener("click", () => {
        if (btn.classList.contains("open")) {
          openDetail(pulls[+btn.dataset.i].key);
          return;
        }
        btn.classList.add("open");
        const p = pulls[+btn.dataset.i];
        if (p.stage >= 4) { playSound("stageup"); triggerKiImpact(true); }
        else playSound(p.isNew ? "select" : "click");
        flipped += 1;
        if (flipped === pulls.length) {
          packOverlay.querySelector(".zk-reveal-hint").classList.add("hidden");
          packOverlay.querySelector(".zk-pack-actions").classList.remove("hidden");
          const again = packOverlay.querySelector(".zk-pack-again");
          const next = state.cardPacks.gold > 0 ? "gold" : (state.cardPacks.std > 0 ? "std" : null);
          if (next) {
            again.classList.remove("hidden");
            again.textContent = `Nächstes Pack öffnen (${packTotal()})`;
            again.onclick = () => openPack(next);
          }
        }
      });
    });

    packOverlay.querySelector(".zk-pack-done").addEventListener("click", () => {
      packOverlay.classList.add("hidden");
      if (album.classList.contains("hidden")) openAlbum(); else renderAlbum();
    });
  }

  // ---------- Events ----------
  hudBtn?.addEventListener("click", openAlbum);
  document.getElementById("zk-album-close").addEventListener("click", () => {
    album.classList.add("hidden");
    playSound("click");
  });
  document.getElementById("zk-open-std").addEventListener("click", () => openPack("std"));
  document.getElementById("zk-open-gold").addEventListener("click", () => openPack("gold"));
  document.getElementById("zk-trade").addEventListener("click", () => {
    if (state.cardShards < SHARDS_PER_PACK) return;
    state.cardShards -= SHARDS_PER_PACK;
    state.cardPacks.std += 1;
    save();
    playSound("levelup");
    renderAlbum();
    refreshBadge();
  });
  album.addEventListener("click", e => {
    const slot = e.target.closest(".zk-slot");
    if (slot) openDetail(slot.dataset.key);
  });
  detail.addEventListener("click", e => {
    if (e.target === detail || e.target.closest(".zk-detail-close")) detail.classList.add("hidden");
  });

  // ---------- Belohnungen: Fortschritt des Spiels beobachten ----------
  function checkRewards() {
    ensureCardState();
    const t = state.cardTrack;
    const gains = { std: 0, gold: 0 };
    const camp = state.campaignStage || 1;
    if (camp > t.campaign) gains.std += camp - t.campaign;
    if (state.level > t.level) gains.std += state.level - t.level;
    if ((state.bossWins || 0) > t.boss) gains.gold += (state.bossWins || 0) - t.boss;
    t.campaign = Math.max(t.campaign, camp);
    t.level = Math.max(t.level, state.level);
    t.boss = Math.max(t.boss, state.bossWins || 0);
    if (gains.std || gains.gold) {
      state.cardPacks.std += gains.std;
      state.cardPacks.gold += gains.gold;
      save();
      const parts = [];
      if (gains.std) parts.push(`${gains.std}× BOOSTER`);
      if (gains.gold) parts.push(`${gains.gold}× GOLD-BOOSTER`);
      setTimeout(() => showToast(`${icon("cards")}<span><b>+ ${parts.join(" · ")}</b><small>Im Karten-Album öffnen</small></span>`), 600);
    }
    refreshBadge();
  }

  const prevUpdateUI = updateUI;
  updateUI = function () {
    prevUpdateUI();
    checkRewards();
  };

  // Set-Bonus: komplette Krieger-Sets geben mehr KI pro Übung
  const prevComplete = completeExercise;
  completeExercise = function (gainedXP, gainedPower) {
    ensureCardState();
    const bonus = 1 + completeSets() * SET_BONUS;
    prevComplete(gainedXP, Math.round(gainedPower * bonus));
  };

  ensureCardState();
  save();
  checkRewards();
})();
