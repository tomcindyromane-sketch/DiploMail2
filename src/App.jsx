import { useEffect, useState } from "react";
import {
  Copy,
  History,
  Star,
  Mail,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  Moon,
  Sun,
  LogOut
} from "lucide-react";

const ACCESS_PASSWORD = "diplomail";

const situations = [
  "Exprimer un désaccord",
  "Recadrer",
  "Relancer",
  "Refuser",
  "Demander une action",
  "Répondre à une critique",
  "Clarifier un malentendu",
  "Signaler un retard",
  "Demander une correction"
];

const templates = [
  {
    title: "Relancer sans paraître insistant",
    text: "Bonjour, je me permets de revenir vers vous concernant ce sujet. Pourriez-vous me confirmer où nous en sommes afin que nous puissions avancer dans de bonnes conditions ?"
  },
  {
    title: "Exprimer un désaccord",
    text: "Je comprends votre point de vue. De mon côté, je vois les choses différemment sur certains éléments, et je pense qu’il serait utile de les clarifier ensemble."
  },
  {
    title: "Recadrer poliment",
    text: "Je souhaite attirer votre attention sur un point important afin que nous puissions éviter tout malentendu et avancer plus efficacement."
  }
];

function read(key, fallback = []) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function demo(input) {
  const fr = input.language === "Français";
  const isEmail = input.format.includes("Email") || input.format.includes("Outlook");

  const base = fr
    ? "Je souhaite attirer votre attention sur ce point, car il semble avoir un impact sur l’avancement. Afin d’éviter tout malentendu, je propose que nous clarifiions les éléments concernés et que nous convenions ensemble des prochaines étapes."
    : "I would like to draw your attention to this point, as it seems to be affecting progress. To avoid any misunderstanding, I suggest we clarify the relevant elements and agree on the next steps together.";

  const wrapped = isEmail
    ? fr
      ? `Bonjour,\n\n${base}\n\nCordialement,`
      : `Hello,\n\n${base}\n\nBest regards,`
    : base;

  return {
    emotion: fr ? "Frustration maîtrisable" : "Controlled frustration",
    intentDetected: input.intent,
    riskBefore: 82,
    riskAfter: 17,
    sensitivePhrases: fr
      ? ["formulation accusatrice", "jugement direct", "ton potentiellement conflictuel"]
      : ["accusatory wording", "direct judgement", "potentially conflictual tone"],
    advice: fr
      ? "Le message garde l’intention initiale tout en réduisant fortement le risque relationnel."
      : "The message keeps the original intent while significantly reducing relational risk.",
    rewrites: [
      { label: fr ? "Professionnel" : "Professional", text: wrapped },
      { label: fr ? "Assertif" : "Assertive", text: wrapped.replace("Je souhaite attirer votre attention", "Je pense important de clarifier") },
      { label: fr ? "Bienveillant" : "Supportive", text: wrapped.replace("semble avoir un impact", "pourrait avoir un impact") },
      { label: fr ? "Très diplomatique" : "Very diplomatic", text: wrapped.replace("ce point", "cet élément").replace("un impact", "une incidence") }
    ]
  };
}

export default function App() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [theme, setTheme] = useState("dark");
  const [panel, setPanel] = useState("compose");
  const [loading, setLoading] = useState(false);
  const [selectedText, setSelectedText] = useState("");

  const [input, setInput] = useState({
    message: "",
    format: "Teams",
    audience: "Collègue",
    language: "Français",
    tone: "Professionnel",
    intent: "Exprimer un désaccord",
    diplomacy: 75
  });

  const [output, setOutput] = useState(null);
  const [history, setHistory] = useState([]);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    setAuthed(localStorage.getItem("dm_auth") === "1");
    setHistory(read("dm_history"));
    setFavorites(read("dm_favorites"));
    setTheme(localStorage.getItem("dm_theme") || "dark");
  }, []);

  useEffect(() => {
    document.body.dataset.theme = theme;
    localStorage.setItem("dm_theme", theme);
  }, [theme]);

  const login = () => {
    if (password === ACCESS_PASSWORD) {
      localStorage.setItem("dm_auth", "1");
      setAuthed(true);
    } else {
      alert("Mot de passe incorrect");
    }
  };

  const logout = () => {
    localStorage.removeItem("dm_auth");
    setAuthed(false);
  };

  const rewrite = async () => {
    if (!input.message.trim()) {
      alert("Colle d’abord un message à reformuler.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/.netlify/functions/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input)
      });

      if (!res.ok) {
        throw new Error("Fonction IA indisponible");
      }

      const data = await res.json();
      setOutput(data);
      setSelectedText(data.rewrites?.[0]?.text || "");
    } catch (e) {
      const data = demo(input);
      setOutput(data);
      setSelectedText(data.rewrites[0].text);
      alert("IA non disponible pour l’instant. Mode démo utilisé.");
    } finally {
      setLoading(false);
    }
  };

  const copy = async (text) => {
    await navigator.clipboard.writeText(text);
    setSelectedText(text);
    alert("Copié !");
  };

  const addHistory = () => {
    if (!selectedText) return;
    const next = [{ date: new Date().toLocaleString(), text: selectedText }, ...history].slice(0, 100);
    setHistory(next);
    write("dm_history", next);
  };

  const addFavorite = () => {
    if (!selectedText) return;
    const next = [{ date: new Date().toLocaleString(), text: selectedText }, ...favorites].slice(0, 100);
    setFavorites(next);
    write("dm_favorites", next);
  };

  if (!authed) {
    return (
      <main className="authPage">
        <section className="authCard glass">
          <div className="logo">D</div>
          <h1>DiploMail</h1>
          <p>Transformez vos réactions spontanées en messages professionnels, clairs et diplomatiques.</p>
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && login()}
          />
          <button className="primary" onClick={login}>Entrer</button>
          <small>Mot de passe prototype : <strong>diplomail</strong></small>
        </section>
      </main>
    );
  }

  return (
    <main className="shell">
      <aside className="sidebar glass">
        <div className="brand">
          <div className="logo mini">D</div>
          <div>
            <strong>DiploMail</strong>
            <span>Premium</span>
          </div>
        </div>

        <Nav id="compose" panel={panel} setPanel={setPanel} icon={<Sparkles size={18} />} label="Reformuler" />
        <Nav id="templates" panel={panel} setPanel={setPanel} icon={<Mail size={18} />} label="Modèles" />
        <Nav id="history" panel={panel} setPanel={setPanel} icon={<History size={18} />} label="Historique" />
        <Nav id="favorites" panel={panel} setPanel={setPanel} icon={<Star size={18} />} label="Favoris" />
        <Nav id="deploy" panel={panel} setPanel={setPanel} icon={<ShieldCheck size={18} />} label="Netlify" />

        <div className="spacer" />

        <button className="secondary row" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          {theme === "dark" ? "Mode clair" : "Mode sombre"}
        </button>

        <button className="secondary row" onClick={logout}>
          <LogOut size={18} /> Déconnexion
        </button>
      </aside>

      <section className="content">
        <header className="topbar glass">
          <div>
            <h2>Écrivez ce que vous pensez. Envoyez ce qu’il faut.</h2>
            <p>Assistant IA pour Outlook, Teams, RH, clients et managers.</p>
          </div>
          <span className="pill">React + Vite + Netlify</span>
        </header>

        {panel === "compose" && (
          <section className="grid">
            <div className="card glass">
              <label>Message brut</label>
              <textarea
                value={input.message}
                onChange={(e) => setInput({ ...input, message: e.target.value })}
                placeholder="Exemple : Franchement, ce n’est pas sérieux, tu bloques tout le projet..."
              />

              <div className="formGrid">
                <Select label="Format" value={input.format} onChange={(v) => setInput({ ...input, format: v })} options={["Teams", "Email Outlook", "Email client", "Email RH", "Email manager"]} />
                <Select label="Audience" value={input.audience} onChange={(v) => setInput({ ...input, audience: v })} options={["Collègue", "Manager", "Client", "RH", "Fournisseur", "Comité de direction"]} />
                <Select label="Langue" value={input.language} onChange={(v) => setInput({ ...input, language: v })} options={["Français", "English"]} />
                <Select label="Style" value={input.tone} onChange={(v) => setInput({ ...input, tone: v })} options={["Professionnel", "Assertif", "Bienveillant", "Direct mais poli", "Très diplomatique"]} />
              </div>

              <Select label="Objectif" value={input.intent} onChange={(v) => setInput({ ...input, intent: v })} options={situations} />

              <div className="rangeHeader">
                <label>Diplomatie</label>
                <strong>{input.diplomacy}%</strong>
              </div>

              <input
                type="range"
                min="0"
                max="100"
                value={input.diplomacy}
                onChange={(e) => setInput({ ...input, diplomacy: Number(e.target.value) })}
              />

              <button className="primary" onClick={rewrite} disabled={loading}>
                {loading ? "Reformulation en cours..." : "Reformuler avec IA"}
              </button>
            </div>

            <div className="card glass">
              <h3>Analyse</h3>
              {!output ? (
                <p className="muted">L’analyse apparaîtra après reformulation.</p>
              ) : (
                <>
                  <div className="metrics">
                    <Metric label="Risque initial" value={output.riskBefore} danger />
                    <Metric label="Risque après" value={output.riskAfter} />
                  </div>
                  <div className="infoBox">
                    <strong>Émotion :</strong> {output.emotion}<br />
                    <strong>Intention :</strong> {output.intentDetected}<br />
                    <strong>Conseil :</strong> {output.advice}
                  </div>
                  {!!output.sensitivePhrases?.length && (
                    <div className="chips">
                      {output.sensitivePhrases.map((p, i) => <span key={i}>{p}</span>)}
                    </div>
                  )}
                </>
              )}

              <h3>Propositions</h3>
              {!output?.rewrites?.length ? (
                <p className="muted">Les versions reformulées apparaîtront ici.</p>
              ) : output.rewrites.map((r, i) => (
                <article className="rewriteCard" key={i}>
                  <h4>{r.label}</h4>
                  <p>{r.text}</p>
                  <div className="actions">
                    <button className="secondary row" onClick={() => copy(r.text)}><Copy size={16} /> Copier</button>
                    <button className="secondary" onClick={() => setSelectedText(r.text)}>Sélectionner</button>
                  </div>
                </article>
              ))}

              <div className="actions">
                <button className="secondary" onClick={addHistory}>Ajouter à l’historique</button>
                <button className="secondary" onClick={addFavorite}>Ajouter aux favoris</button>
              </div>
            </div>
          </section>
        )}

        {panel === "templates" && (
          <section className="card glass">
            <h3>Bibliothèque de modèles</h3>
            <div className="list">
              {templates.map((t) => (
                <article className="item" key={t.title}>
                  <strong>{t.title}</strong>
                  <p>{t.text}</p>
                  <button className="secondary" onClick={() => setInput({ ...input, message: t.text })}>Utiliser</button>
                </article>
              ))}
            </div>
          </section>
        )}

        {panel === "history" && (
          <StoragePanel title="Historique" items={history} onClear={() => { setHistory([]); write("dm_history", []); }} />
        )}

        {panel === "favorites" && (
          <StoragePanel title="Favoris" items={favorites} />
        )}

        {panel === "deploy" && (
          <section className="card glass">
            <h3>Déploiement Netlify</h3>
            <p>Pour que l’IA fonctionne, déploie via GitHub puis ajoute la variable :</p>
            <pre>OPENAI_API_KEY=sk-proj-...</pre>
            <p>Réglages Netlify :</p>
            <pre>Build command: npm run build{"\n"}Publish directory: dist{"\n"}Functions directory: netlify/functions</pre>
          </section>
        )}
      </section>
    </main>
  );
}

function Nav({ id, panel, setPanel, icon, label }) {
  return (
    <button className={panel === id ? "nav active row" : "nav row"} onClick={() => setPanel(id)}>
      {icon} {label}
    </button>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div>
      <label>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}

function Metric({ label, value, danger }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong className={danger ? "danger" : "ok"}>{value}%</strong>
      <div className="bar"><i style={{ width: `${value}%` }} /></div>
    </div>
  );
}

function StoragePanel({ title, items, onClear }) {
  return (
    <section className="card glass">
      <h3>{title}</h3>
      <div className="list">
        {items.length ? items.map((x, i) => (
          <article className="item" key={i}>
            <strong>{x.date}</strong>
            <p>{x.text}</p>
            <button className="secondary row" onClick={() => navigator.clipboard.writeText(x.text)}>
              <Copy size={16} /> Copier
            </button>
          </article>
        )) : <p className="muted">Aucun élément.</p>}
      </div>
      {onClear && <button className="secondary" onClick={onClear}>Vider</button>}
    </section>
  );
}
