// ===== Z-KRIEGER: SPEZIAL-ÜBUNGEN PRO KRIEGER =====
// Jeder Krieger hat pro Körperteil eine eigene Übung, die zu seinem Stil passt.
// Sie steht oben in der Trainingsliste, über den gemeinsamen Grundübungen.
// Wiederholungen/Sekunden werden je nach Schwierigkeit hochgerechnet.
(function initSignatureWorkouts() {
  // n = Wiederholungen (Stufe "Einfach") ODER sec = Sekunden (Stufe "Einfach")
  const SIGNATURE = {
    1: { // SON GOKU · Ganzkörper
      arms: { name: "Kamehameha-Liegestütze", pose: "pushup", n: 8, tip: "Unten kurz halten, dann explosiv hoch wie ein Kamehameha!" },
      core: { name: "Nimbus-Plank", pose: "plank", sec: 20, tip: "Ganz ruhig schweben: Bauch fest, Rücken gerade." },
      legs: { name: "Kaioken-Hampelmänner", pose: "jump", sec: 20, tip: "So schnell du kannst, aber sauber!" }
    },
    2: { // VEGETA · Arme & Brust
      arms: { name: "Prinzen-Liegestütze", pose: "pushup", n: 10, tip: "Hände etwas enger als schulterbreit. Stolz und langsam!" },
      core: { name: "Final-Flash-Crunches", pose: "situp", n: 12, tip: "Oben 1 Sek. halten und die Arme nach vorn strecken." },
      legs: { name: "Schwerkraft-Kniebeugen", pose: "squat", n: 12, tip: "3 Sekunden runter wie in 100-facher Schwerkraft, schnell hoch." }
    },
    3: { // KUROGANE · Reaktion & Bauch
      arms: { name: "Reflex-Schattenboxen", pose: "punch", sec: 20, tip: "Abwechselnd schlagen und kurz ducken." },
      core: { name: "Rüstungs-Plank", pose: "plank", sec: 25, tip: "Steif wie eine Panzerung: nichts wackelt." },
      legs: { name: "Ausweich-Ausfallschritte", pose: "lunge", n: 10, tip: "Schnell nach vorn ausweichen, Knie über dem Fuß." }
    },
    4: { // BEERUS · Bauch & Balance
      arms: { name: "Zerstörer-Dips", pose: "dips", n: 8, tip: "Langsam runter, Ellbogen zeigen nach hinten." },
      core: { name: "Katzen-Beinheben", pose: "legraise", n: 8, tip: "Lautlos wie eine Katze: Beine langsam senken." },
      legs: { name: "Lautlose Ausfallschritte", pose: "lunge", n: 10, tip: "Ganz leise aufsetzen und das Gleichgewicht halten." }
    },
    5: { // MUTEN ROSHI · Ganzkörper
      arms: { name: "Schildkröten-Curls", pose: "dumbbellcurl", n: 12, tip: "Wie mit dem Panzer auf dem Rücken: Oberkörper ruhig." },
      core: { name: "Meister-Crunches", pose: "situp", n: 12, tip: "Kinn weg von der Brust, aus dem Bauch hochrollen." },
      legs: { name: "Kame-Wandsitzen", pose: "wallsit", sec: 20, tip: "Rücken an die Wand, wie auf einem unsichtbaren Stuhl." }
    },
    6: { // PICCOLO · Arme & Bauch
      arms: { name: "Namek-Dips", pose: "dips", n: 8, tip: "Schultern weg von den Ohren, gleichmäßig atmen." },
      core: { name: "Meditations-Plank", pose: "plank", sec: 25, tip: "Augen nach unten, tief und ruhig atmen." },
      legs: { name: "Wächter-Wandsitzen", pose: "wallsit", sec: 25, tip: "Stehe unbeweglich wie ein Wächter." }
    },
    7: { // KRILLIN · Beine & Speed
      arms: { name: "Kienzan-Boxen", pose: "punch", sec: 20, tip: "Schnelle, kurze Schläge, Fäuste zurück zur Deckung." },
      core: { name: "Sprint-Crunches", pose: "situp", n: 12, tip: "Zügig, aber kontrolliert hochkommen." },
      legs: { name: "Donner-Sprints", pose: "jump", sec: 20, tip: "Auf der Stelle sprinten, Knie hoch!" }
    },
    8: { // BOJACK · Bauch-Kraft
      arms: { name: "Eiskalte Curls", pose: "dumbbellcurl", n: 10, tip: "Ganz langsam ablassen: 3 Sekunden runter." },
      core: { name: "Gletscher-Plank", pose: "plank", sec: 30, tip: "Eiskalt bleiben, auch wenn es brennt." },
      legs: { name: "Eisblock-Wandsitzen", pose: "wallsit", sec: 25, tip: "Eingefroren im 90-Grad-Winkel." }
    },
    9: { // JIREN · Brust & Schultern
      arms: { name: "Magma-Bankdrücken", pose: "benchpress", n: 10, tip: "Kraftvoll hoch, langsam und kontrolliert runter." },
      core: { name: "Glut-Beinheben", pose: "legraise", n: 8, tip: "Unterer Rücken bleibt am Boden." },
      legs: { name: "Kraft-Kniebeugen", pose: "squat", n: 15, tip: "Aus den Fersen hochdrücken, Brust raus." }
    },
    10: { // SON GOHAN · Ganzkörper
      arms: { name: "Ultimate-Liegestütze", pose: "pushup", n: 8, tip: "Volle Bewegung: Brust fast bis zum Boden." },
      core: { name: "Gelehrten-Crunches", pose: "situp", n: 12, tip: "Mitzählen und bei jeder Wiederholung ausatmen." },
      legs: { name: "Kometen-Strecksprünge", pose: "jump", n: 10, tip: "Tief gehen und gestreckt nach oben schießen." }
    },
    11: { // GOLDEN FREEZER · Ausdauer
      arms: { name: "Golden-Schattenboxen", pose: "punch", sec: 30, tip: "Gleichmäßiges Tempo halten, bis die Zeit um ist." },
      core: { name: "Sonnen-Plank", pose: "plank", sec: 30, tip: "Ruhig weiteratmen und Kraft tanken." },
      legs: { name: "Helios-Hampelmänner", pose: "jump", sec: 30, tip: "Locker bleiben, nicht stehen bleiben!" }
    },
    12: { // BROLY · Arme & Rücken
      arms: { name: "Berserker-Bankdrücken", pose: "benchpress", n: 10, tip: "Füße fest am Boden, volle Wucht nach oben." },
      core: { name: "Wucht-Crunches", pose: "situp", n: 14, tip: "Kraftvoll hoch, langsam zurück." },
      legs: { name: "Eclipse-Hantel-Kniebeugen", pose: "squat", n: 12, tip: "Hantel vor der Brust, tief und stabil." }
    },
    13: { // TRUNKS · Beine & Agilität
      arms: { name: "Schwert-Schulterdrücken", pose: "shoulderpress", n: 10, tip: "Hanteln gerade über den Kopf stoßen wie ein Schwert." },
      core: { name: "Wirbel-Beinheben", pose: "legraise", n: 8, tip: "Beine gestreckt, ohne Schwung." },
      legs: { name: "Zeitreise-Ausfallschritte", pose: "lunge", n: 12, tip: "Abwechselnd links und rechts, zügig und sauber." }
    },
    14: { // GOGETA · Alle Bereiche
      arms: { name: "Fusions-Liegestütze", pose: "pushup", n: 8, tip: "Oben kurz eine Hand zur Schulter tippen, dann die andere." },
      core: { name: "Fusions-Plank", pose: "plank", sec: 30, tip: "Abwechselnd ein Bein kurz anheben." },
      legs: { name: "Fusions-Sprungkniebeugen", pose: "jump", n: 8, tip: "Tief beugen, hochspringen, weich landen." }
    },
    15: { // TENSHINHAN · Beine & Kraft
      arms: { name: "Vierarm-Boxen", pose: "punch", sec: 25, tip: "Gerade, Haken, Gerade, Haken: wie mit vier Armen!" },
      core: { name: "Drittes-Auge-Plank", pose: "plank", sec: 25, tip: "Blick nach unten, voll konzentriert." },
      legs: { name: "Kikoho-Kniebeugen", pose: "squat", n: 18, tip: "Gleichmäßiges Tempo, Knie zeigen nach außen." }
    }
  };

  // Steigerung je Schwierigkeit (passend zu den Grundübungen)
  const LEVELS = {
    easy:     { label: "Leicht", repMul: 1,   secMul: 1,    xp: 30, power: 550 },
    advanced: { label: "Profi",   repMul: 1.5, secMul: 1.75, xp: 55, power: 1150 },
    master:   { label: "Meister", repMul: 2,   secMul: 2.75, xp: 95, power: 2600 }
  };

  // Baut die konkrete Übung für Krieger + Körperteil + Schwierigkeit
  function signatureExercise(charId, part, difficulty) {
    const def = SIGNATURE[charId] && SIGNATURE[charId][part];
    if (!def) return null;
    const lv = LEVELS[difficulty] || LEVELS.easy;
    const charObj = CHARACTERS.find(c => c.id === charId);
    let pose = def.pose;
    let title;
    let sec;
    if (def.sec) {
      sec = Math.round((def.sec * lv.secMul) / 5) * 5;
      title = `${sec} Sek. ${def.name}`;
    } else {
      const n = Math.round(def.n * lv.repMul);
      title = `${n}x ${def.name}`;
      // Für Einsteiger: Liegestütze auf den Knien
      if (pose === "pushup" && difficulty === "easy") {
        pose = "kneepushup";
        title += " (Knie)";
      }
    }
    return {
      title,
      sub: `Spezial · ${charObj ? charObj.name : ""} · ${lv.label}`,
      xp: lv.xp, power: lv.power, pose, sec, tip: def.tip,
      isSignature: true
    };
  }
  window.signatureExercise = signatureExercise;

  // ---------- Übungs-Pool pro Körperteil ----------
  // Jeder Krieger bekommt daraus 7 Übungen pro Körperteil (+ seine Spezial-Übung = 8).
  // n = Wiederholungen bzw. sec = Sekunden auf "Leicht"; Profi/Meister werden hochgerechnet.
  const POOL = {
    arms: [
      { name: "Liegestütze", pose: "pushup", n: 10, tag: "Brust & Arme", tip: "Körper wie ein Brett spannen." },
      { name: "Enge Liegestütze", pose: "pushup", n: 8, tag: "Trizeps", tip: "Hände unter den Schultern, Ellbogen nah am Körper." },
      { name: "Breite Liegestütze", pose: "pushup", n: 8, tag: "Brust", tip: "Hände weiter als schulterbreit aufsetzen." },
      { name: "Kurzhantel-Curls", pose: "dumbbellcurl", n: 12, tag: "Bizeps", tip: "Ellbogen bleiben am Körper, langsam ablassen." },
      { name: "Hammer-Curls", pose: "dumbbellcurl", n: 12, tag: "Unterarme", tip: "Daumen zeigen nach oben, wie beim Hammer." },
      { name: "Hantel-Schulterdrücken", pose: "shoulderpress", n: 10, tag: "Schultern", tip: "Hanteln gerade über den Kopf drücken." },
      { name: "Seitheben mit Hanteln", pose: "lateralraise", n: 10, tag: "Schultern", tip: "Arme seitlich bis Schulterhöhe heben, nicht höher." },
      { name: "Dips am Stuhl", pose: "dips", n: 8, tag: "Trizeps", tip: "Po dicht am Stuhl absenken." },
      { name: "Hantelbank-Drücken", pose: "benchpress", n: 10, tag: "Brust", tip: "Gewicht über der Brust hochdrücken!" },
      { name: "Fliegende auf der Bank", pose: "benchpress", n: 10, tag: "Brust", tip: "Arme leicht gebeugt weit öffnen und wieder schließen." },
      { name: "Schattenboxen", pose: "punch", sec: 20, tag: "Ki-Fäuste", tip: "Schnelle Schläge nach vorn!" },
      { name: "Arm-Kreisen", pose: "armcircle", sec: 30, tag: "Ausdauer", tip: "Arme seitlich ausstrecken, kleine Kreise ziehen." },
      { name: "Plank mit Schulter-Tippen", pose: "shouldertap", sec: 20, tag: "Stabilität", tip: "Abwechselnd mit einer Hand die andere Schulter tippen." }
    ],
    core: [
      { name: "Plank", pose: "plank", sec: 20, tag: "Bauch-Schild", tip: "Bauch und Po fest anspannen!" },
      { name: "Seitstütz (je Seite)", pose: "sideplank", sec: 15, tag: "seitlicher Bauch", tip: "Hüfte hoch, Körper bildet eine Linie." },
      { name: "Crunches", pose: "situp", n: 12, tag: "Körpermitte", tip: "Schultern kontrolliert rollen." },
      { name: "Sit-ups", pose: "situp", n: 10, tag: "Bauch", tip: "Füße am Boden, langsam zurückrollen." },
      { name: "Fahrrad-Crunches", pose: "bicycle", n: 16, tag: "seitlicher Bauch", tip: "Ellbogen zum gegenüberliegenden Knie." },
      { name: "Russian Twists", pose: "twist", n: 16, tag: "Drehkraft", tip: "Oberkörper leicht zurück, von links nach rechts drehen." },
      { name: "Beinheben", pose: "legraise", n: 8, tag: "unterer Bauch", tip: "Beine gestreckt langsam heben und senken." },
      { name: "Flatterbeine", pose: "flutter", sec: 20, tag: "unterer Bauch", tip: "Beine knapp über dem Boden abwechselnd auf und ab." },
      { name: "Hollow Hold", pose: "hollow", sec: 15, tag: "Körperspannung", tip: "Rücken flach am Boden, Arme und Beine leicht anheben." },
      { name: "Bergsteiger", pose: "mountain", sec: 20, tag: "Ausdauer", tip: "Im Stütz die Knie abwechselnd schnell zur Brust ziehen." },
      { name: "Toter Käfer", pose: "deadbug", n: 10, tag: "Koordination", tip: "Gegenüberliegenden Arm und Bein langsam strecken." },
      { name: "Plank mit Hüftheben", pose: "hipplank", n: 10, tag: "Bauch-Schild", tip: "Im Unterarmstütz den Po kurz nach oben schieben." },
      { name: "Superman", pose: "superman", n: 10, tag: "Rücken", tip: "Auf dem Bauch liegend Arme und Beine kurz anheben." },
      { name: "Knie zur Brust", pose: "kneetuck", n: 12, tag: "Bauch", tip: "Sitzend zurücklehnen und die Knie heranziehen." }
    ],
    legs: [
      { name: "Kniebeugen", pose: "squat", n: 15, tag: "Fester Stand", tip: "Po weit nach hinten schieben." },
      { name: "Sumo-Kniebeugen", pose: "squat", n: 12, tag: "Innenseite", tip: "Füße weit auseinander, Zehen zeigen nach außen." },
      { name: "Hantel-Kniebeugen", pose: "squat", n: 12, tag: "Schwerkraft", tip: "Hantel vor der Brust halten & tief beugen." },
      { name: "Ausfallschritte", pose: "lunge", n: 10, tag: "Ausweichen", tip: "Großer Schritt nach vorn, hinteres Knie Richtung Boden." },
      { name: "Seitliche Ausfallschritte", pose: "sidelunge", n: 10, tag: "Beweglichkeit", tip: "Zur Seite treten, das andere Bein bleibt gestreckt." },
      { name: "Rückwärts-Ausfallschritte", pose: "lunge", n: 10, tag: "Gleichgewicht", tip: "Nach hinten treten, Oberkörper bleibt aufrecht." },
      { name: "Wandsitzen", pose: "wallsit", sec: 25, tag: "Ausdauer", tip: "Knie im 90-Grad-Winkel." },
      { name: "Hampelmänner", pose: "jump", sec: 25, tag: "Speed", tip: "Leichtfüßig auf den Fußballen." },
      { name: "Strecksprünge", pose: "jump", n: 10, tag: "Sprungkraft", tip: "Tief gehen und gestreckt nach oben springen." },
      { name: "Sprung-Kniebeugen", pose: "jump", n: 8, tag: "Raketen-Start", tip: "Explosiv abspringen, weich landen." },
      { name: "Kniehebelauf", pose: "highknees", sec: 20, tag: "Schnelligkeit", tip: "Auf der Stelle laufen, Knie hoch!" },
      { name: "Wadenheben", pose: "calfraise", n: 20, tag: "Waden", tip: "Langsam auf die Zehenspitzen und wieder runter." },
      { name: "Hüftheben", pose: "bridge", n: 12, tag: "Po & Beine", tip: "Auf dem Rücken liegen, Hüfte nach oben drücken." },
      { name: "Step-ups auf eine Stufe", pose: "stepup", n: 10, tag: "Kraft", tip: "Abwechselnd mit einem Bein auf die Stufe steigen." }
    ]
  };
  // Symbole für die zusätzlichen Bewegungen (Animationen in app.js → getComicSVG)
  Object.assign(WORKOUT_ICONS, {
    shoulderpress: "dumbbell", lateralraise: "dumbbell", armcircle: "rotate", shouldertap: "timer",
    sideplank: "timer", bicycle: "rotate", twist: "rotate", flutter: "legraise", hollow: "timer",
    mountain: "steps", deadbug: "legraise", superman: "legraise", bridge: "legraise", calfraise: "jump",
    sidelunge: "steps", highknees: "steps", stepup: "steps", hipplank: "timer", kneetuck: "rotate"
  });

  const BASE = {
    easy:     { xp: 25, power: 450 },
    advanced: { xp: 45, power: 950 },
    master:   { xp: 80, power: 2200 }
  };

  // Gleichbleibender Zufall pro Krieger + Körperteil: jeder Krieger hat seine eigene Mischung
  function seeded(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function poolFor(charId, part) {
    // Keine Übung mit derselben Bewegung wie die Spezial-Übung (z. B. nicht
    // "Kienzan-Boxen" und "Schattenboxen" zusammen)
    const sig = SIGNATURE[charId] && SIGNATURE[charId][part];
    const pool = (POOL[part] || POOL.arms).filter(d => !sig || d.pose !== sig.pose);
    const rnd = seeded(charId * 97 + ["arms", "core", "legs"].indexOf(part) * 13 + 7);
    const idx = pool.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx.slice(0, 7).sort((a, b) => a - b).map(i => pool[i]);
  }
  function buildExercise(def, difficulty) {
    const lv = LEVELS[difficulty] || LEVELS.easy;
    const base = BASE[difficulty] || BASE.easy;
    let pose = def.pose, title, sec;
    if (def.sec) {
      sec = Math.round((def.sec * lv.secMul) / 5) * 5;
      title = `${sec} Sek. ${def.name}`;
    } else {
      title = `${Math.round(def.n * lv.repMul)}x ${def.name}`;
      if (pose === "pushup" && difficulty === "easy") { pose = "kneepushup"; title += " (Knie)"; }
    }
    return { title, sub: `${lv.label} · ${def.tag}`, xp: base.xp, power: base.power, pose, sec, tip: def.tip };
  }
  // Alle 8 Übungen eines Kriegers für Körperteil + Schwierigkeit
  function warriorExercises(charId, part, difficulty) {
    const list = poolFor(charId, part).map(def => buildExercise(def, difficulty));
    const sig = signatureExercise(charId, part, difficulty);
    return sig ? [sig, ...list] : list;
  }
  window.warriorExercises = warriorExercises;

  renderWorkouts = function () {
    const part = state.selectedPart || "arms";
    const activePart = BODY_WORKOUTS[part] || BODY_WORKOUTS.arms;
    document.getElementById("selected-part-title").textContent = activePart.label;
    const list = document.getElementById("workout-list");
    if (!list) return;
    list.innerHTML = "";
    const charObj = CHARACTERS.find(c => c.id === state.selectedChar);
    warriorExercises(state.selectedChar, part, state.difficulty || "easy").forEach(ex => {
      const btn = document.createElement("button");
      btn.className = ex.isSignature ? "workout-card sig-card" : "workout-card";
      if (ex.isSignature && charObj && charObj.color) btn.style.setProperty("--sig-col", charObj.color);
      btn.innerHTML = `<span class="workout-ico">${icon(WORKOUT_ICONS[ex.pose] || "dumbbell")}</span>` +
        `<div class="workout-text">${ex.isSignature ? `<div class="sig-badge">★ SPEZIAL-TECHNIK</div>` : ""}` +
        `<div class="workout-title">${ex.title}</div><div class="workout-sub">${ex.sub}</div></div>` +
        `<span class="xp-tag">+${ex.xp} XP</span>`;
      btn.addEventListener("click", () => openExerciseModal(ex));
      list.appendChild(btn);
    });
    // Aktive Kachel und Schwierigkeit markieren (wie in der ursprünglichen Funktion)
    document.querySelectorAll(".body-hotspot").forEach(spot => spot.classList.toggle("active", spot.dataset.part === part));
    document.querySelectorAll(".stat-box").forEach(box => box.classList.toggle("active-box", box.dataset.partBox === part));
    document.querySelectorAll(".diff-tab").forEach(tab => tab.classList.toggle("active", tab.dataset.diff === state.difficulty));
  };

  renderWorkouts();
})();
