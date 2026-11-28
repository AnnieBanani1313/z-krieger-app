// =====================================================================
// DRAGONBALL-UNIVERSUM: weitere Sammelkarten (nur Karten, kein Training)
// Jede Figur hat EINE Karte mit fester Seltenheit (r: 1=C, 2=UC, 3=R, 4=SR, 5=SCR).
// Bild nachliefern: Datei "u_<id>.png" (oder .jpg) in den App-Ordner legen,
// z. B. u_bulma.png. Ohne Bild zeigt die Karte ein gezeichnetes Wappen.
// =====================================================================
const UNIVERSE_GROUPS = [
  { id: "saiyajins", name: "SAIYAJIN-BLUT",     mark: "★" },
  { id: "freunde",   name: "Z-FREUNDE",         mark: "✦" },
  { id: "freezer",   name: "FREEZER-ARMEE",     mark: "♛" },
  { id: "androiden", name: "ANDROIDEN & CELL",  mark: "◆" },
  { id: "boo",       name: "BOO-SAGA",          mark: "✸" },
  { id: "goetter",   name: "GÖTTER & ENGEL",    mark: "✧" },
  { id: "rivalen",   name: "TURNIER DER KRAFT", mark: "⬢" },
  { id: "schurken",  name: "SCHURKEN",          mark: "☾" },
  { id: "drachen",   name: "HEILIGE DRACHEN",   mark: "◉" }
];

const UNIVERSE = [
  // Saiyajin-Blut
  { id: "bardock", name: "BARDOCK", g: "saiyajins", r: 3, color: "#4f8a3c", bio: "Gokus Vater, sah die Zukunft voraus." },
  { id: "raditz", name: "RADITZ", g: "saiyajins", r: 2, color: "#7b5ea7", bio: "Gokus großer Bruder mit langer Mähne." },
  { id: "nappa", name: "NAPPA", g: "saiyajins", r: 2, color: "#b08a4a", bio: "Vegetas glatzköpfiger Kampfpartner." },
  { id: "koenig_vegeta", name: "KÖNIG VEGETA", g: "saiyajins", r: 3, color: "#a4161a", bio: "Herrscher des Planeten Vegeta." },
  { id: "gine", name: "GINE", g: "saiyajins", r: 1, color: "#e07a5f", bio: "Gokus Mutter, sanft und mutig." },
  { id: "son_goten", name: "SON GOTEN", g: "saiyajins", r: 2, color: "#ffb703", bio: "Gokus jüngster Sohn, immer gut gelaunt." },
  { id: "kid_trunks", name: "KID TRUNKS", g: "saiyajins", r: 2, color: "#9d8df1", bio: "Vegetas Sohn, frech und stark." },
  { id: "gotenks", name: "GOTENKS", g: "saiyajins", r: 4, color: "#ff7b00", bio: "Fusion aus Goten und Trunks." },
  { id: "vegetto", name: "VEGETTO", g: "saiyajins", r: 5, color: "#4cc9f0", bio: "Potara-Fusion aus Goku und Vegeta." },
  { id: "kale", name: "KALE", g: "saiyajins", r: 3, color: "#52b788", bio: "Schüchterne Saiyajin aus Universum 6." },
  { id: "caulifla", name: "CAULIFLA", g: "saiyajins", r: 3, color: "#f72585", bio: "Wilde Kämpferin aus Universum 6." },
  { id: "kefla", name: "KEFLA", g: "saiyajins", r: 4, color: "#43aa8b", bio: "Fusion aus Kale und Caulifla." },
  { id: "cabba", name: "CABBA", g: "saiyajins", r: 2, color: "#4361ee", bio: "Höflicher Saiyajin aus Universum 6." },
  { id: "turles", name: "TURLES", g: "saiyajins", r: 3, color: "#7f5539", bio: "Dunkler Saiyajin mit dem Baum der Macht." },

  // Z-Freunde
  { id: "bulma", name: "BULMA", g: "freunde", r: 2, color: "#4cc9f0", bio: "Geniale Erfinderin des Dragonball-Radars." },
  { id: "chichi", name: "CHI-CHI", g: "freunde", r: 1, color: "#d62828", bio: "Gokus Frau, streng und kampferprobt." },
  { id: "yamchu", name: "YAMCHU", g: "freunde", r: 1, color: "#f4a261", bio: "Ex-Wüstenbandit mit dem Wolfszahn-Angriff." },
  { id: "chaozu", name: "CHAOZU", g: "freunde", r: 1, color: "#e9edc9", bio: "Tenshinhans kleiner Freund mit Telekinese." },
  { id: "videl", name: "VIDEL", g: "freunde", r: 2, color: "#e76f51", bio: "Gohans mutige Freundin." },
  { id: "mr_satan", name: "MR. SATAN", g: "freunde", r: 1, color: "#e9c46a", bio: "Lauter Weltmeister mit großem Herz." },
  { id: "dende", name: "DENDE", g: "freunde", r: 2, color: "#80ed99", bio: "Junger Namekianer und Gott der Erde." },
  { id: "kaio", name: "MEISTER KAIO", g: "freunde", r: 3, color: "#2a9d8f", bio: "Lehrer von Kaioken und Genkidama." },
  { id: "quitte", name: "MEISTER QUITTE", g: "freunde", r: 2, color: "#d4a373", bio: "Weise Katze mit den Senzu-Bohnen." },
  { id: "yajirobe", name: "YAJIROBE", g: "freunde", r: 1, color: "#dda15e", bio: "Verfressener Samurai mit gutem Timing." },
  { id: "oolong", name: "OOLONG", g: "freunde", r: 1, color: "#ffafcc", bio: "Schwein, das sich verwandeln kann." },
  { id: "puar", name: "PU'AR", g: "freunde", r: 1, color: "#a2d2ff", bio: "Fliegender Gestaltwandler und Yamchus Freund." },
  { id: "gott", name: "GOTT", g: "freunde", r: 3, color: "#90be6d", bio: "Früherer Hüter der Erde." },
  { id: "popo", name: "MR. POPO", g: "freunde", r: 2, color: "#3d405b", bio: "Treuer Gärtner im Palast Gottes." },
  { id: "uub", name: "UUB", g: "freunde", r: 3, color: "#8d5524", bio: "Gokus Schüler mit riesigem Talent." },
  { id: "pan", name: "PAN", g: "freunde", r: 2, color: "#ff006e", bio: "Gohans Tochter, mutig wie ihr Opa." },

  // Freezer-Armee
  { id: "freezer", name: "FREEZER", g: "freezer", r: 4, color: "#9d4edd", bio: "Gefürchteter Imperator des Universums." },
  { id: "cooler", name: "COOLER", g: "freezer", r: 4, color: "#5a189a", bio: "Freezers älterer Bruder." },
  { id: "king_cold", name: "KING COLD", g: "freezer", r: 3, color: "#7b2cbf", bio: "Vater von Freezer und Cooler." },
  { id: "zarbon", name: "ZARBON", g: "freezer", r: 2, color: "#2a9d8f", bio: "Eitler Krieger mit Monster-Form." },
  { id: "dodoria", name: "DODORIA", g: "freezer", r: 1, color: "#ff8fab", bio: "Freezers stachliger Gefolgsmann." },
  { id: "ginyu", name: "CAPTAIN GINYU", g: "freezer", r: 3, color: "#7209b7", bio: "Anführer der Ginyu-Force, tauscht Körper." },
  { id: "recoome", name: "RECOOME", g: "freezer", r: 2, color: "#f77f00", bio: "Riesiger Kraftprotz der Ginyu-Force." },
  { id: "burter", name: "BURTER", g: "freezer", r: 2, color: "#3a86ff", bio: "Will der Schnellste im Universum sein." },
  { id: "jeice", name: "JEICE", g: "freezer", r: 2, color: "#e63946", bio: "Roter Kämpfer der Ginyu-Force." },
  { id: "guldo", name: "GULDO", g: "freezer", r: 1, color: "#95d5b2", bio: "Kann für kurze Zeit die Zeit anhalten." },

  // Androiden & Cell
  { id: "c16", name: "C-16", g: "androiden", r: 3, color: "#6a994e", bio: "Sanfter Riese, der Natur und Tiere liebt." },
  { id: "c17", name: "C-17", g: "androiden", r: 4, color: "#264653", bio: "Cooler Androide und Parkwächter." },
  { id: "c18", name: "C-18", g: "androiden", r: 4, color: "#ffd166", bio: "Starke Androidin und Krillins Frau." },
  { id: "c19", name: "C-19", g: "androiden", r: 1, color: "#dee2e6", bio: "Saugt Energie mit den Händen auf." },
  { id: "dr_gero", name: "DR. GERO", g: "androiden", r: 2, color: "#6c757d", bio: "Erfinder der Androiden." },
  { id: "cell", name: "CELL", g: "androiden", r: 5, color: "#52b788", bio: "Perfekte Lebensform aus den Zellen der Besten." },
  { id: "cell_jr", name: "CELL JR.", g: "androiden", r: 1, color: "#74c69d", bio: "Kleine, aber gefährliche Cell-Kopien." },
  { id: "c21", name: "C-21", g: "androiden", r: 4, color: "#ff70a6", bio: "Androidin mit gewaltigem Hunger." },

  // Boo-Saga
  { id: "babidi", name: "BABIDI", g: "boo", r: 1, color: "#b5e48c", bio: "Kleiner Magier, der Boo erweckte." },
  { id: "dabura", name: "DABURA", g: "boo", r: 3, color: "#d00000", bio: "König der Dämonenwelt." },
  { id: "dicker_boo", name: "DICKER BOO", g: "boo", r: 3, color: "#ffafcc", bio: "Süßigkeiten-Fan mit gutem Herz." },
  { id: "super_boo", name: "SUPER BOO", g: "boo", r: 4, color: "#f15bb5", bio: "Böser Boo, der Gegner absorbiert." },
  { id: "kid_boo", name: "KID BOO", g: "boo", r: 5, color: "#ff4d6d", bio: "Die ursprüngliche, wilde Form von Boo." },
  { id: "spopovich", name: "SPOPOVICH", g: "boo", r: 1, color: "#a68a64", bio: "Babidis Diener beim Turnier." },

  // Götter & Engel
  { id: "whis", name: "WHIS", g: "goetter", r: 5, color: "#b8c0ff", bio: "Engel und Lehrer von Beerus." },
  { id: "champa", name: "CHAMPA", g: "goetter", r: 4, color: "#e0aaff", bio: "Zerstörer aus Universum 6." },
  { id: "vados", name: "VADOS", g: "goetter", r: 4, color: "#c77dff", bio: "Engel aus Universum 6." },
  { id: "zeno", name: "ZENO", g: "goetter", r: 5, color: "#90e0ef", bio: "König aller Universen." },
  { id: "grosspriester", name: "GROSSPRIESTER", g: "goetter", r: 5, color: "#ade8f4", bio: "Vater aller Engel." },
  { id: "kaioshin", name: "KAIOSHIN", g: "goetter", r: 3, color: "#9b5de5", bio: "Höchster Gott der Welten." },
  { id: "alt_kaioshin", name: "ALT-KAIOSHIN", g: "goetter", r: 2, color: "#c8b6ff", bio: "Uralter Gott aus dem Z-Schwert." },
  { id: "merus", name: "MERUS", g: "goetter", r: 4, color: "#48cae4", bio: "Engel in Ausbildung." },

  // Turnier der Kraft
  { id: "hit", name: "HIT", g: "rivalen", r: 4, color: "#6930c3", bio: "Profikiller, der die Zeit überspringt." },
  { id: "toppo", name: "TOPPO", g: "rivalen", r: 4, color: "#e9c46a", bio: "Anführer der Pride Troopers." },
  { id: "dyspo", name: "DYSPO", g: "rivalen", r: 3, color: "#adb5bd", bio: "Blitzschneller Pride Trooper." },
  { id: "frost", name: "FROST", g: "rivalen", r: 3, color: "#8ecae6", bio: "Freezers Gegenstück aus Universum 6." },
  { id: "ribrianne", name: "RIBRIANNE", g: "rivalen", r: 2, color: "#ff99c8", bio: "Kämpferin der Liebe aus Universum 2." },

  // Schurken
  { id: "goku_black", name: "GOKU BLACK", g: "schurken", r: 5, color: "#ff5fa2", bio: "Fremder im Körper von Goku, rosa Aura." },
  { id: "zamasu", name: "ZAMASU", g: "schurken", r: 4, color: "#2d6a4f", bio: "Gefallener Kaioshin-Schüler." },
  { id: "moro", name: "MORO", g: "schurken", r: 4, color: "#6d597a", bio: "Magier, der Planeten verschlingt." },
  { id: "granola", name: "GRANOLA", g: "schurken", r: 3, color: "#4f772d", bio: "Letzter Cerealianer und Scharfschütze." },
  { id: "gas", name: "GAS", g: "schurken", r: 4, color: "#9d0208", bio: "Stärkster Krieger der Heeter." },
  { id: "lord_slug", name: "LORD SLUG", g: "schurken", r: 3, color: "#588157", bio: "Böser Namekianer-Krieger." },
  { id: "janemba", name: "JANEMBA", g: "schurken", r: 4, color: "#ffba08", bio: "Dämon aus purer Bosheit." },
  { id: "baby", name: "BABY", g: "schurken", r: 4, color: "#a5a58d", bio: "Parasit, der andere übernimmt." },
  { id: "pilaf", name: "PILAF", g: "schurken", r: 1, color: "#457b9d", bio: "Kleiner Möchtegern-Weltherrscher." },
  { id: "tao_pai_pai", name: "TAO PAI PAI", g: "schurken", r: 2, color: "#e85d04", bio: "Berüchtigter Auftragskiller." },

  // Heilige Drachen
  { id: "shenlong", name: "SHENLONG", g: "drachen", r: 5, color: "#2dc653", bio: "Erfüllt Wünsche mit allen 7 Dragonballs." },
  { id: "porunga", name: "PORUNGA", g: "drachen", r: 4, color: "#3a5a40", bio: "Wunschdrache vom Planeten Namek." },
  { id: "super_shenlong", name: "SUPER SHENLONG", g: "drachen", r: 5, color: "#ffd60a", bio: "Riesiger Drache der Super-Dragonballs." }
];
