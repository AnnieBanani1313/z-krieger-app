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
      arms: { name: "Schwert-Schulterdrücken", pose: "dumbbellcurl", n: 10, tip: "Hanteln gerade über den Kopf stoßen wie ein Schwert." },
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

  const prevRender = renderWorkouts;
  renderWorkouts = function () {
    prevRender();
    const list = document.getElementById("workout-list");
    const ex = signatureExercise(state.selectedChar, state.selectedPart || "arms", state.difficulty || "easy");
    if (!list || !ex) return;
    const charObj = CHARACTERS.find(c => c.id === state.selectedChar);
    const btn = document.createElement("button");
    btn.className = "workout-card sig-card";
    if (charObj && charObj.color) btn.style.setProperty("--sig-col", charObj.color);
    btn.innerHTML = `<span class="workout-ico">${icon(WORKOUT_ICONS[ex.pose] || "dumbbell")}</span>` +
      `<div class="workout-text"><div class="sig-badge">★ SPEZIAL-TECHNIK</div>` +
      `<div class="workout-title">${ex.title}</div><div class="workout-sub">${ex.sub}</div></div>` +
      `<span class="xp-tag">+${ex.xp} XP</span>`;
    btn.addEventListener("click", () => openExerciseModal(ex));
    list.insertBefore(btn, list.firstChild);
  };

  renderWorkouts();
})();
