// =====================================================================
// MEINE ECHTEN KARTEN: eigene Fusion-World-Sammlung erfassen
// Zweiter Reiter im Karten-Album (cards.js). Eigener Speicher-Schlüssel,
// damit der Spielstand klein bleibt und "Spielstand zurücksetzen" die echte
// Sammlung NICHT löscht.
// =====================================================================
(function initRealCards() {
  const KEY = "zkrieger_echte_karten";
  const COLORS = [
    { id: "red", name: "ROT", col: "#ff4d5e" },
    { id: "blue", name: "BLAU", col: "#4cc9f0" },
    { id: "green", name: "GRÜN", col: "#3ddc84" },
    { id: "yellow", name: "GELB", col: "#ffd166" },
    { id: "black", name: "SCHWARZ", col: "#9aa0aa" }
  ];
  const RARITIES = ["L", "C", "UC", "R", "SR", "SCR", "SPR", "P"];
  const colorOf = id => COLORS.find(c => c.id === id) || COLORS[0];

  let data;
  try { data = JSON.parse(localStorage.getItem(KEY)) || { cards: [] }; } catch { data = { cards: [] }; }
  if (!Array.isArray(data.cards)) data.cards = [];

  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); return true; }
    catch { alert("Speicher voll! Lösche ein paar Fotos oder Karten."); return false; }
  };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

  let filter = "all";   // all | wish | Farb-ID
  let search = "";
  let mode = "game";    // game | real

  const album = document.getElementById("zk-album");
  if (!album) return;
  const head = album.querySelector(".zk-album-head");

  // ---------- Reiter ----------
  const tabs = document.createElement("div");
  tabs.className = "zk-tabs";
  tabs.innerHTML = `
    <button class="zk-tab active" data-mode="game">SPIEL-KARTEN</button>
    <button class="zk-tab" data-mode="real">MEINE ECHTEN KARTEN</button>`;
  head.after(tabs);

  const wrap = document.createElement("div");
  wrap.className = "rc-wrap";
  wrap.innerHTML = `
    <div class="zk-stats">
      <div class="zk-stat"><span>KARTEN</span><strong id="rc-total">0</strong></div>
      <div class="zk-stat"><span>VERSCHIEDENE</span><strong id="rc-unique">0</strong></div>
      <div class="zk-stat"><span>WUNSCHLISTE</span><strong id="rc-wish">0</strong></div>
    </div>
    <button id="rc-add" class="tall-orange-btn rc-add">+ KARTE HINZUFÜGEN</button>
    <input id="rc-search" class="rc-input" type="search" placeholder="Suche: Name oder Nummer (z. B. FB04-011)" autocomplete="off" />
    <div id="rc-filters" class="rc-filters"></div>
    <div id="rc-grid" class="rc-grid"></div>
    <p id="rc-empty" class="rc-empty hidden"></p>`;
  album.appendChild(wrap);

  const sheet = document.createElement("div");
  sheet.id = "rc-sheet";
  sheet.className = "rc-sheet hidden";
  document.body.appendChild(sheet);

  function setMode(m) {
    mode = m;
    album.classList.toggle("real-mode", m === "real");
    tabs.querySelectorAll(".zk-tab").forEach(t => t.classList.toggle("active", t.dataset.mode === m));
    if (m === "real") renderReal();
    album.scrollTop = 0;
  }
  tabs.addEventListener("click", e => {
    const t = e.target.closest(".zk-tab");
    if (!t) return;
    playSound("click");
    setMode(t.dataset.mode);
  });

  // ---------- Liste ----------
  function renderReal() {
    const owned = data.cards.filter(c => !c.wish);
    document.getElementById("rc-total").textContent = owned.reduce((a, c) => a + (c.qty || 0), 0);
    document.getElementById("rc-unique").textContent = owned.length;
    document.getElementById("rc-wish").textContent = data.cards.filter(c => c.wish).length;

    const chips = [{ id: "all", name: "ALLE", col: "#ff9900" }, ...COLORS, { id: "wish", name: "★ WUNSCH", col: "#ff3b5c" }];
    document.getElementById("rc-filters").innerHTML = chips.map(c =>
      `<button class="rc-chip${filter === c.id ? " active" : ""}" data-f="${c.id}" style="--col:${c.col}">${c.name}</button>`).join("");

    const q = search.trim().toLowerCase();
    const list = data.cards
      .filter(c => filter === "all" ? true : filter === "wish" ? c.wish : (c.color === filter))
      .filter(c => !q || c.name.toLowerCase().includes(q) || c.no.toLowerCase().includes(q))
      .sort((a, b) => a.no.localeCompare(b.no, "de", { numeric: true }));

    const grid = document.getElementById("rc-grid");
    grid.innerHTML = list.map(c => {
      const col = colorOf(c.color).col;
      return `<button class="rc-card${c.wish ? " wish" : ""}" data-id="${c.id}" style="--col:${col}">
        <span class="rc-thumb">${c.photo ? `<img src="${c.photo}" alt="">` : `<span class="rc-ph"><b>${esc(c.no)}</b></span>`}</span>
        ${c.wish ? `<span class="rc-qty wish">★</span>` : (c.qty > 1 ? `<span class="rc-qty">×${c.qty}</span>` : "")}
        <span class="rc-meta"><span class="rc-rar">${esc(c.rarity)}</span><span class="rc-no">${esc(c.no)}</span></span>
        <span class="rc-name">${esc(c.name)}</span>
      </button>`;
    }).join("");

    const empty = document.getElementById("rc-empty");
    empty.classList.toggle("hidden", list.length > 0);
    empty.textContent = data.cards.length === 0
      ? "Noch keine Karten erfasst. Tippe auf „+ KARTE HINZUFÜGEN“ und fotografiere deine erste Karte!"
      : "Keine Karte passt zu diesem Filter.";
  }

  document.getElementById("rc-filters").addEventListener("click", e => {
    const b = e.target.closest(".rc-chip");
    if (!b) return;
    filter = b.dataset.f;
    renderReal();
  });
  document.getElementById("rc-search").addEventListener("input", e => { search = e.target.value; renderReal(); });
  document.getElementById("rc-grid").addEventListener("click", e => {
    const b = e.target.closest(".rc-card");
    if (b) openSheet(data.cards.find(c => c.id === b.dataset.id));
  });
  document.getElementById("rc-add").addEventListener("click", () => openSheet(null));

  // ---------- Foto verkleinern (passt in den Gerätespeicher) ----------
  function shrinkPhoto(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, 360 / img.naturalWidth, 504 / img.naturalHeight);
        const cv = document.createElement("canvas");
        cv.width = Math.round(img.naturalWidth * s);
        cv.height = Math.round(img.naturalHeight * s);
        cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url);
        resolve(cv.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(); };
      img.src = url;
    });
  }

  // ---------- Formular: neu / bearbeiten ----------
  function openSheet(card) {
    playSound("click");
    const isNew = !card;
    const d = card ? { ...card } : { id: "", no: "", name: "", color: "red", rarity: "C", qty: 1, wish: false, photo: "" };

    sheet.innerHTML = `
      <div class="rc-sheet-card">
        <div class="rc-sheet-head">
          <span class="orange-tag">${isNew ? "NEUE KARTE" : "KARTE BEARBEITEN"}</span>
          <button class="rc-x" aria-label="Schließen">×</button>
        </div>
        <label class="rc-photo" style="--col:${colorOf(d.color).col}">
          <input id="rc-file" type="file" accept="image/*" capture="environment" hidden>
          <span id="rc-photo-box">${d.photo ? `<img src="${d.photo}" alt="">` : `<span class="rc-photo-hint">📷<br>FOTO AUFNEHMEN<br><small>(optional)</small></span>`}</span>
        </label>
        <div class="rc-fields">
          <label class="rc-field"><span>KARTENNUMMER</span>
            <input id="rc-no" class="rc-input" value="${esc(d.no)}" placeholder="FB04-011" autocapitalize="characters" autocomplete="off"></label>
          <label class="rc-field"><span>NAME</span>
            <input id="rc-name" class="rc-input" value="${esc(d.name)}" placeholder="Son Goku" autocomplete="off"></label>
          <div class="rc-field"><span>FARBE</span>
            <div id="rc-colors" class="rc-seg">${COLORS.map(c =>
              `<button type="button" class="rc-col${c.id === d.color ? " active" : ""}" data-v="${c.id}" style="--col:${c.col}" aria-label="${c.name}"></button>`).join("")}</div></div>
          <div class="rc-field"><span>SELTENHEIT</span>
            <div id="rc-rars" class="rc-seg wrap">${RARITIES.map(r =>
              `<button type="button" class="rc-r${r === d.rarity ? " active" : ""}" data-v="${r}">${r}</button>`).join("")}</div></div>
          <div class="rc-row">
            <div class="rc-field"><span>ANZAHL</span>
              <div class="rc-stepper"><button type="button" data-step="-1">−</button><strong id="rc-qty">${d.qty}</strong><button type="button" data-step="1">+</button></div></div>
            <label class="rc-wish-toggle"><input id="rc-wish" type="checkbox" ${d.wish ? "checked" : ""}><span>★ Nur Wunschliste<br><small>(habe ich noch nicht)</small></span></label>
          </div>
        </div>
        <p id="rc-err" class="rc-err hidden"></p>
        <button id="rc-save" class="tall-orange-btn">${isNew ? "IN SAMMLUNG AUFNEHMEN" : "SPEICHERN"}</button>
        ${isNew ? "" : `<button id="rc-del" class="reset-link">Karte löschen</button>`}
      </div>`;
    sheet.classList.remove("hidden");

    const $ = id => sheet.querySelector(id);
    $("#rc-file").addEventListener("change", async e => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        d.photo = await shrinkPhoto(f);
        $("#rc-photo-box").innerHTML = `<img src="${d.photo}" alt="">`;
      } catch { /* Bild nicht lesbar: einfach ohne Foto weiter */ }
    });
    $("#rc-colors").addEventListener("click", e => {
      const b = e.target.closest(".rc-col"); if (!b) return;
      d.color = b.dataset.v;
      sheet.querySelectorAll(".rc-col").forEach(x => x.classList.toggle("active", x === b));
      $(".rc-photo").style.setProperty("--col", colorOf(d.color).col);
    });
    $("#rc-rars").addEventListener("click", e => {
      const b = e.target.closest(".rc-r"); if (!b) return;
      d.rarity = b.dataset.v;
      sheet.querySelectorAll(".rc-r").forEach(x => x.classList.toggle("active", x === b));
    });
    sheet.querySelector(".rc-stepper").addEventListener("click", e => {
      const b = e.target.closest("[data-step]"); if (!b) return;
      d.qty = Math.max(1, Math.min(99, d.qty + Number(b.dataset.step)));
      $("#rc-qty").textContent = d.qty;
    });
    $(".rc-x").addEventListener("click", closeSheet);

    $("#rc-save").addEventListener("click", () => {
      d.no = $("#rc-no").value.trim().toUpperCase();
      d.name = $("#rc-name").value.trim();
      d.wish = $("#rc-wish").checked;
      const err = $("#rc-err");
      if (!d.no && !d.name) {
        err.textContent = "Bitte mindestens Kartennummer oder Name eintragen.";
        err.classList.remove("hidden");
        return;
      }
      if (isNew) {
        // Gleiche Nummer + Seltenheit schon vorhanden → nur Anzahl erhöhen
        const same = d.no && data.cards.find(c => c.no === d.no && c.rarity === d.rarity && !c.wish && !d.wish);
        if (same) {
          same.qty = Math.min(99, same.qty + d.qty);
          if (!same.photo && d.photo) same.photo = d.photo;
        } else {
          d.id = `rc${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
          d.added = new Date().toISOString().slice(0, 10);
          data.cards.push(d);
        }
      } else {
        const i = data.cards.findIndex(c => c.id === d.id);
        if (i >= 0) data.cards[i] = d;
      }
      if (!save()) return;
      playSound(isNew ? "levelup" : "select");
      closeSheet();
      renderReal();
    });

    $("#rc-del")?.addEventListener("click", () => {
      if (!confirm(`„${d.name || d.no}“ wirklich aus der Sammlung löschen?`)) return;
      data.cards = data.cards.filter(c => c.id !== d.id);
      save();
      closeSheet();
      renderReal();
    });
  }

  function closeSheet() { sheet.classList.add("hidden"); sheet.innerHTML = ""; }
  sheet.addEventListener("click", e => { if (e.target === sheet) closeSheet(); });
})();
