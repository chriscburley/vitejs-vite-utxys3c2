import { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, set } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDUtrDc2Nz_HXHxneCxUpU4_FG3ycRghwY",
  authDomain: "objectifs-skycell.firebaseapp.com",
  databaseURL: "https://objectifs-skycell-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "objectifs-skycell",
  storageBucket: "objectifs-skycell.firebasestorage.app",
  messagingSenderId: "131924024675",
  appId: "1:131924024675:web:7f91eb1950464efa524756",
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);

const DUO_DATA = [
  {
    id: "d_donjons", icon: "ti-castle", title: "Donjons & Challenges",
    objectives: [
      { id: "d1",  name: "Finir le donjon Larve ensemble",         desc: "Premier donjon du jeu — rituel obligatoire", diff: 1 },
      { id: "d2",  name: "Finir le donjon Tofu ensemble",          desc: "Classique de bas niveau, pour se chauffer", diff: 1 },
      { id: "d3",  name: "Finir le donjon Bouftou ensemble",       desc: "Le donjon des souvenirs de beaucoup de joueurs", diff: 1 },
      { id: "d4",  name: "Finir le donjon Crabe ensemble",         desc: "Un passage dans les zones maritimes", diff: 2 },
      { id: "d5",  name: "Finir le donjon Scarafeuille ensemble",  desc: "Zone Astrub, premier vrai défi de zone", diff: 2 },
      { id: "d6",  name: "Finir le donjon Sangriard ensemble",     desc: "Mid-game, bonne occasion de tester une compo", diff: 3 },
      { id: "d7",  name: "Finir le donjon Kanigrou ensemble",      desc: "Donjon emblématique du milieu de progression", diff: 3 },
      { id: "d8",  name: "Finir le donjon Korriandre ensemble",    desc: "Zone Sakaï, objectif intermédiaire solide", diff: 3 },
      { id: "d9",  name: "Finir le donjon Tengu ensemble",         desc: "Zone Pandala, boss iconique", diff: 4 },
      { id: "d10", name: "Finir le donjon Dragon Cochon ensemble", desc: "Boss culte des fins de progression mid-game", diff: 4 },
      { id: "d11", name: "Compléter tous les donjons 1–200",       desc: "Un passage minimum par chaque donjon du jeu", diff: 5 },
      { id: "d12", name: "Faire les 5 donjons ultimes",            desc: "Merkator, Bethel, Klime, Nileza, Sylargh", diff: 5 },
      { id: "d13", name: "Finir un donjon volontairement sous-équipés", desc: "Mauvaises classes, mauvais items — et gagner quand même", diff: 3 },
      { id: "d14", name: "Speedrun d'un donjon — battre son record", desc: "Chrono imposé, on bat notre meilleur temps ensemble", diff: 2 },
    ]
  },
  {
    id: "d_succes", icon: "ti-star", title: "Succès",
    objectives: [
      { id: "d15", name: "Atteindre 1 000 points de succès (duo)", desc: "Premier palier symbolique à deux", diff: 2 },
      { id: "d16", name: "Atteindre 5 000 points de succès (duo)", desc: "On commence à sérieusement couvrir le jeu", diff: 3 },
      { id: "d17", name: "Atteindre 10 000 points de succès (duo)", desc: "Les vrais acharnés du succès", diff: 4 },
      { id: "d18", name: "Compléter tous les succès d'une zone entière", desc: "Monstres, donjons, quêtes — tout d'une même région", diff: 3 },
      { id: "d19", name: "Finir les succès de boss de 5 donjons différents", desc: "Conditions spéciales en combat — skill requis", diff: 4 },
    ]
  },
  {
    id: "d_quetes", icon: "ti-book", title: "Quêtes & Lore",
    objectives: [
      { id: "d20", name: "Terminer la quête principale ensemble",        desc: "Du début à la fin, l'histoire complète", diff: 4 },
      { id: "d21", name: "Compléter toutes les quêtes d'une même zone",  desc: "Choisir une zone et tout faire dedans", diff: 3 },
      { id: "d22", name: "Lire le lore d'une zone entière sans zapper",  desc: "On s'engage : pas de skip de dialogues", diff: 1 },
    ]
  },
  {
    id: "d_defis", icon: "ti-dice", title: "Défis Atypiques",
    objectives: [
      { id: "d23", name: "Ironman : 0 HDV pendant 1 mois",               desc: "Uniquement ce qu'on drope ou craft ensemble", diff: 4 },
      { id: "d24", name: "Jouer la classe que l'autre choisit pour vous", desc: "Surprise garantie, tilts probables", diff: 2 },
      { id: "d25", name: "Faire un donjon en 1v1 contre le boss",         desc: "Chacun son tour, un perso — qui s'en sort ?", diff: 3 },
      { id: "d26", name: "Finir une session sans mourir une seule fois",  desc: "3h de jeu, 0 défaite — concentration totale", diff: 3 },
      { id: "d27", name: "Farmer une ressource ensemble jusqu'à 999 en stock", desc: "L'union fait la force (et l'ennui ?)", diff: 2 },
      { id: "d28", name: "Monter deux persos avec des classes en synergie imposée", desc: "Ex : Eniripsa + Sacrieur, Roublard + Steamer…", diff: 3 },
      { id: "d29", name: "Finir un combat de zone sans utiliser de sort d'attaque", desc: "Uniquement des sorts de soutien et déplacement", diff: 4 },
    ]
  },
  {
    id: "d_social", icon: "ti-users", title: "Social & Serveur",
    objectives: [
      { id: "d30", name: "Rejoindre ou créer une guilde active",       desc: "Et participer à un percepteur ensemble", diff: 1 },
      { id: "d31", name: "Participer à un évènement communautaire",    desc: "SpeedRush, Goultarminator, tournoi…", diff: 2 },
      { id: "d32", name: "Atteindre le rang Alliance Commandant",      desc: "Prismes, prises de territoires, politique de serveur", diff: 4 },
      { id: "d33", name: "Aider un duo de débutants à progresser",     desc: "Guider deux nouvelles recrues ensemble", diff: 1 },
    ]
  },
];

const SOLO_CATS = [
  {
    id: "s_prog", icon: "ti-sword", title: "Progression & Stuff",
    objectives: [
      { id: "s1",  name: "Atteindre le niveau 50",                        desc: "Première étape, on sort enfin des zones de départ", diff: 1 },
      { id: "s2",  name: "Atteindre le niveau 100",                       desc: "La moitié du chemin vers le cap", diff: 2 },
      { id: "s3",  name: "Atteindre le niveau 150",                       desc: "Les zones de haut niveau s'ouvrent", diff: 3 },
      { id: "s4",  name: "Atteindre le niveau 200",                       desc: "Le cap — le vrai jeu commence ici", diff: 4 },
      { id: "s5",  name: "Compléter une Panoplie Éphémère complète",       desc: "La full pano dès la montée de niveau", diff: 2 },
      { id: "s6",  name: "Obtenir un Dofus équipé",                       desc: "Au moins un Dofus sur toi en permanence", diff: 5 },
      { id: "s7",  name: "Monter 2 classes différentes à 200",            desc: "Deux perspectives sur le jeu", diff: 4 },
      { id: "s8",  name: "Monter 4 classes différentes à 200",            desc: "Explorer le jeu sous toutes ses facettes", diff: 5 },
      { id: "s9",  name: "Faire un stuff entièrement thématique",          desc: "Full craft, full drop, ou full donjon unique", diff: 3 },
      { id: "s10", name: "Être full stuff endgame optimisé",               desc: "Chaque slot au maximum de son potentiel", diff: 5 },
    ]
  },
  {
    id: "s_donj", icon: "ti-castle", title: "Donjons Solo",
    objectives: [
      { id: "s11", name: "Finir le donjon Larve en solo",               desc: "Le tout premier donjon — rituel d'initiation", diff: 1 },
      { id: "s12", name: "Finir le donjon Tofu en solo",                desc: "Bas niveau mais ça forge le caractère", diff: 1 },
      { id: "s13", name: "Finir le donjon Sangriard en solo",           desc: "Premier vrai donjon mid-game solo", diff: 2 },
      { id: "s14", name: "Finir le donjon Dragon Cochon en solo",       desc: "Boss culte, défi solo sérieux", diff: 3 },
      { id: "s15", name: "Finir le donjon Tengu en solo",               desc: "Zone Pandala — ça commence à piquer", diff: 4 },
      { id: "s16", name: "Solo un donjon 100 niveaux au-dessus de toi", desc: "Challenge de skill pur, sans aide", diff: 4 },
      { id: "s17", name: "Réussir le succès de boss d'un donjon difficile", desc: "Condition spéciale en combat — tu dois la connaître avant", diff: 4 },
      { id: "s18", name: "Finir les succès d'une zone entière",         desc: "Toutes les étoiles d'une région complète", diff: 3 },
    ]
  },
  {
    id: "s_succes", icon: "ti-star", title: "Succès",
    objectives: [
      { id: "s19", name: "Atteindre 500 points de succès",    desc: "Premier palier pour se sentir progresser", diff: 1 },
      { id: "s20", name: "Atteindre 2 000 points de succès",  desc: "On commence à couvrir sérieusement le contenu", diff: 2 },
      { id: "s21", name: "Atteindre 5 000 points de succès",  desc: "Joueur accompli — pas mal du tout", diff: 3 },
      { id: "s22", name: "Atteindre 10 000 points de succès", desc: "Le graal des chasseurs de succès", diff: 5 },
    ]
  },
  {
    id: "s_metiers", icon: "ti-hammer", title: "Métiers & Économie",
    objectives: [
      { id: "s23", name: "Monter un métier à 100",                           desc: "Premier palier significatif", diff: 2 },
      { id: "s24", name: "Monter un métier à 200",                           desc: "Maîtrise complète d'un métier", diff: 4 },
      { id: "s25", name: "Crafter un set entier depuis les ressources brutes", desc: "Récolter + crafter = fierté absolue", diff: 4 },
      { id: "s26", name: "Atteindre 10 millions de kamas",                   desc: "Premier grand cap économique", diff: 3 },
      { id: "s27", name: "Atteindre 50 millions de kamas",                   desc: "Les bonnes affaires commencent à porter leurs fruits", diff: 4 },
      { id: "s28", name: "Atteindre 100 millions de kamas",                  desc: "Ta fortune personnelle — le vrai cap", diff: 5 },
      { id: "s29", name: "Vendre un item rare à bon prix à l'HDV",           desc: "Le feeling de la bonne affaire", diff: 2 },
      { id: "s30", name: "Monter un farm quotidien de ressources",           desc: "Une ressource ciblée, vendue chaque jour", diff: 3 },
    ]
  },
  {
    id: "s_quetes", icon: "ti-book", title: "Quêtes & Lore",
    objectives: [
      { id: "s31", name: "Compléter toutes les quêtes d'une nation",   desc: "Bonta, Brâkmar ou Amakna — au choix", diff: 3 },
      { id: "s32", name: "Finir la quête de classe de tes 2 persos",    desc: "La quête de classe, c'est identitaire", diff: 3 },
      { id: "s33", name: "Compléter 100 quêtes au total",               desc: "Un cap accessible pour tout type de joueur", diff: 2 },
      { id: "s34", name: "Compléter 300 quêtes au total",               desc: "Tu connais les dialogues par cœur à ce stade", diff: 4 },
    ]
  },
  {
    id: "s_defis", icon: "ti-dice", title: "Défis Perso",
    objectives: [
      { id: "s35", name: "Monter un perso en Hardcore Mode",                           desc: "Si mort = tout recommencer", diff: 5 },
      { id: "s36", name: "Un Défi quotidien pendant 30 jours de suite",               desc: "Discipline et régularité — sans exception", diff: 3 },
      { id: "s37", name: "Collectionner tous les familiers d'une famille",             desc: "Une obsession saine", diff: 3 },
      { id: "s38", name: "Aider un joueur débutant à se stuff et progresser",          desc: "Partager son savoir, c'est aussi du jeu", diff: 1 },
      { id: "s39", name: "Finir un combat avec exactement 1 PV restant",              desc: "Pur hasard ou génie tactique — les deux comptent", diff: 3 },
      { id: "s40", name: "Farmer 1 000 kills d'un même monstre",                      desc: "Le titre de chasseur s'acquiert dans la répétition", diff: 2 },
      { id: "s41", name: "Jouer 7 jours de suite sans passer par l'HDV",             desc: "Survie en autarcie totale", diff: 3 },
      { id: "s42", name: "Monter un perso uniquement via les quêtes (0 farm monstre)", desc: "Explorer une autre façon de progresser", diff: 4 },
      { id: "s43", name: "Faire une session de 0 à 60 en une journée",               desc: "Sprint de montée de niveau en solo, chrono en main", diff: 3 },
      { id: "s44", name: "Obtenir un titre rare ou difficile à obtenir",              desc: "Un titre qui en impose dans les zones communes", diff: 4 },
    ]
  },
];

function makeSoloData(prefix) {
  return SOLO_CATS.map(cat => ({
    ...cat,
    id: prefix + cat.id,
    objectives: cat.objectives.map(o => ({ ...o, id: prefix + o.id })),
  }));
}

const PLAYERS = [
  { key: "skydro", label: "Skydro", color: "#1a4a8a", colorLight: "rgba(26,74,138,0.12)", colorBorder: "rgba(26,74,138,0.3)", colorText: "#0d2f5e" },
  { key: "cell",   label: "Cell",   color: "#6a1a1a", colorLight: "rgba(106,26,26,0.12)", colorBorder: "rgba(106,26,26,0.3)",  colorText: "#3d0d0d" },
];

function Dots({ fill }) {
  return (
    <div style={{ display: "flex", gap: 3 }}>
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: i < fill ? "#c8922a" : "rgba(200,146,42,0.2)" }} />
      ))}
    </div>
  );
}

function ProgressBar({ label, done, total, color }) {
  const pct = total ? Math.round(done / total * 100) : 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 7 }}>
      <div style={{ fontSize: 12, color: "#6a4e28", width: 110, flexShrink: 0 }}>{label}</div>
      <div style={{ flex: 1, height: 7, background: "rgba(200,146,42,0.18)", borderRadius: 4, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: color || "#c8922a", borderRadius: 4, transition: "width 0.4s" }} />
      </div>
      <div style={{ fontSize: 12, color: "#6a4e28", width: 38, textAlign: "right" }}>{done}/{total}</div>
    </div>
  );
}

function ObjList({ data, done, toggle }) {
  return data.map(cat => {
    const catDone = cat.objectives.filter(o => done[o.id]).length;
    return (
      <div key={cat.id} style={{ marginBottom: 26 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, borderBottom: "1.5px solid rgba(200,146,42,0.45)", paddingBottom: 8, marginBottom: 10 }}>
          <i className={`ti ${cat.icon}`} style={{ fontSize: 17, color: "#c8922a" }} aria-hidden />
          <span style={{ fontSize: 14, fontWeight: 700, color: "#2a1a08", flex: 1 }}>{cat.title}</span>
          <span style={{ fontSize: 11, padding: "2px 9px", borderRadius: 10, background: "rgba(200,146,42,0.15)", color: "#7a5000", border: "1px solid rgba(200,146,42,0.25)" }}>
            {catDone}/{cat.objectives.length}
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {cat.objectives.map(o => {
            const isDone = done[o.id];
            return (
              <div key={o.id} onClick={() => toggle(o.id)} style={{
                display: "grid", gridTemplateColumns: "28px 1fr auto", alignItems: "start", gap: 10,
                padding: "9px 13px", borderRadius: 7,
                background: isDone ? "rgba(42,90,42,0.08)" : "rgba(200,146,42,0.06)",
                border: isDone ? "1px solid rgba(42,90,42,0.25)" : "1px solid rgba(200,146,42,0.16)",
                cursor: "pointer", opacity: isDone ? 0.7 : 1, transition: "opacity 0.15s",
              }}>
                <div style={{ width: 21, height: 21, border: `2px solid ${isDone ? "#2a5a2a" : "#c8922a"}`, borderRadius: 5, display: "flex", alignItems: "center", justifyContent: "center", background: isDone ? "#2a5a2a" : "white", flexShrink: 0, marginTop: 1 }}>
                  {isDone && <i className="ti ti-check" style={{ fontSize: 12, color: "white" }} aria-hidden />}
                </div>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: "#2a1a08", textDecoration: isDone ? "line-through" : "none", lineHeight: 1.35 }}>{o.name}</div>
                  <div style={{ fontSize: 12, color: "#6a4e28", fontStyle: "italic", marginTop: 2, lineHeight: 1.3 }}>{o.desc}</div>
                </div>
                <div style={{ alignSelf: "start", marginTop: 5 }}><Dots fill={o.diff} /></div>
              </div>
            );
          })}
        </div>
      </div>
    );
  });
}

function TabContent({ data, done, toggle, player }) {
  const allObjs = data.flatMap(c => c.objectives);
  const totalDone = allObjs.filter(o => done[o.id]).length;
  const color = player ? player.color : "#c8922a";
  const colorLight = player ? player.colorLight : "rgba(200,146,42,0.1)";
  const colorBorder = player ? player.colorBorder : "rgba(200,146,42,0.28)";
  const colorText = player ? player.colorText : "#4a2e10";
  const label = player ? `Progression de ${player.label}` : "Progression duo";
  return (
    <div>
      <div style={{ background: colorLight, border: `1px solid ${colorBorder}`, borderRadius: "0 0 10px 10px", padding: "16px 20px", marginBottom: 24 }}>
        <div style={{ fontSize: 11, color: colorText, letterSpacing: 2, textTransform: "uppercase", marginBottom: 10, fontWeight: 600 }}>{label}</div>
        <ProgressBar label="Global" done={totalDone} total={allObjs.length} color={color} />
        {data.map(cat => (
          <ProgressBar key={cat.id}
            label={cat.title.length > 14 ? cat.title.slice(0, 14) + "…" : cat.title}
            done={cat.objectives.filter(o => done[o.id]).length}
            total={cat.objectives.length}
            color={color + "aa"} />
        ))}
      </div>
      <ObjList data={data} done={done} toggle={toggle} />
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("duo");
  const [duoDone, setDuoDone] = useState({});
  const [skydroDone, setSkydroDone] = useState({});
  const [cellDone, setCellDone] = useState({});
  const [synced, setSynced] = useState(false);

  const skydroData = makeSoloData("sky_");
  const cellData   = makeSoloData("cel_");

  // Écoute Firebase en temps réel
  useEffect(() => {
    const duoRef    = ref(db, "duo");
    const skydroRef = ref(db, "skydro");
    const cellRef   = ref(db, "cell");
    const u1 = onValue(duoRef,    snap => { if (snap.exists()) setDuoDone(snap.val());    setSynced(true); });
    const u2 = onValue(skydroRef, snap => { if (snap.exists()) setSkydroDone(snap.val()); setSynced(true); });
    const u3 = onValue(cellRef,   snap => { if (snap.exists()) setCellDone(snap.val());   setSynced(true); });
    setTimeout(() => setSynced(true), 2000);
    return () => { u1(); u2(); u3(); };
  }, []);

  const toggleDuo = id => {
    const next = { ...duoDone, [id]: !duoDone[id] };
    setDuoDone(next);
    set(ref(db, "duo"), next);
  };
  const toggleSkydro = id => {
    const next = { ...skydroDone, [id]: !skydroDone[id] };
    setSkydroDone(next);
    set(ref(db, "skydro"), next);
  };
  const toggleCell = id => {
    const next = { ...cellDone, [id]: !cellDone[id] };
    setCellDone(next);
    set(ref(db, "cell"), next);
  };

  const TABS = [
    { key: "duo",    label: "⚔️  Duo",   color: "#5a3a1a" },
    { key: "skydro", label: "🔵 Skydro", color: PLAYERS[0].color },
    { key: "cell",   label: "🔴 Cell",   color: PLAYERS[1].color },
  ];

  return (
    <div style={{ fontFamily: "Georgia, serif", background: "linear-gradient(160deg, #f5e6c8 0%, #ede0b0 100%)", minHeight: "100vh", color: "#2a1a08" }}>
      <div style={{ background: "linear-gradient(180deg, #7a4e12 0%, #9a6820 100%)", padding: "22px 28px 0", textAlign: "center" }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#f5e6c8", margin: "0 0 4px", letterSpacing: 1 }}>
          Carnet d'Aventure
        </h1>
        <p style={{ color: "#ddc898", fontSize: 13, margin: "0 0 4px", fontStyle: "italic" }}>
          Skydro &amp; Cell — objectifs long terme
        </p>
        <div style={{ fontSize: 11, color: synced ? "#a8d8a0" : "#e8c87a", marginBottom: 14 }}>
          {synced ? "✦ Synchronisé avec Firebase" : "⟳ Connexion en cours…"}
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 6 }}>
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              padding: "9px 22px", borderRadius: "8px 8px 0 0",
              fontSize: 13, fontFamily: "Georgia, serif", fontWeight: 700, border: "none",
              background: tab === t.key ? "#f5e6c8" : "rgba(255,255,255,0.12)",
              color: tab === t.key ? t.color : "#ddc898",
              cursor: "pointer", transition: "all 0.15s", letterSpacing: 0.3,
            }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 780, margin: "0 auto", padding: "0 20px 40px" }}>
        {tab === "duo"    && <TabContent data={DUO_DATA}   done={duoDone}    toggle={toggleDuo}    player={null} />}
        {tab === "skydro" && <TabContent data={skydroData} done={skydroDone} toggle={toggleSkydro} player={PLAYERS[0]} />}
        {tab === "cell"   && <TabContent data={cellData}   done={cellDone}   toggle={toggleCell}   player={PLAYERS[1]} />}
        <div style={{ textAlign: "center", fontSize: 12, color: "#9a7a50", fontStyle: "italic", borderTop: "1px solid rgba(200,146,42,0.25)", paddingTop: 14 }}>
          « Le vrai trésor, c'est les monstres qu'on a éliminés en chemin. »
        </div>
      </div>
    </div>
  );
}