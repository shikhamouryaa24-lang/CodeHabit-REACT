import { useEffect, useState } from "react";
import { KEYS, usePersistentState } from "./storage.js";
import Login from "./components/Login.jsx";
import Dashboard from "./components/Dashboard.jsx";
import Analytics from "./components/Analytics.jsx";
import Todos from "./components/Todos.jsx";
import Settings from "./components/Settings.jsx";

const NAV = [
  ["dashboard", "📊", "Dashboard"],
  ["analytics", "📈", "Analytics"],
  ["todos", "✅", "To-Do Lists"],
  ["settings", "⚙️", "Settings"],
];

const asArray = (value) => (Array.isArray(value) ? value : []);

export default function App() {
  const [locked, setLocked] = useState(
    () => !localStorage.getItem(KEYS.session)
  );
  const [view, setView] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  const [store, setStore] = usePersistentState(KEYS.topics, { topics: [] });
  const [customRaw, setCustomSubjects] = usePersistentState(KEYS.subjects, []);
  const [tasksRaw, setTasks] = usePersistentState(KEYS.tasks, []);
  const [prefsRaw, setPrefs] = usePersistentState(KEYS.prefs, {});
  const [profile, setProfile] = usePersistentState(KEYS.profile, {});

  const topics = asArray(store.topics);
  const customSubjects = asArray(customRaw);
  const tasks = asArray(tasksRaw);
  // Always start from valid values, including over a broken saved text size.
  const withDefaults = (p) => ({ night: !!p.night, zoom: Number(p.zoom) || 1 });
  const prefs = withDefaults(prefsRaw);
  const updatePrefs = (update) => setPrefs((p) => update(withDefaults(p)));

  const setTopics = (update) =>
    setStore((s) => ({ ...s, topics: typeof update === "function" ? update(asArray(s.topics)) : update }));

  // theme + text size
  useEffect(() => {
    document.body.classList.toggle("night", prefs.night);
    document.documentElement.style.setProperty("--zoom", prefs.zoom);
  }, [prefs.night, prefs.zoom]);

  function onLoggedIn(newUser) {
    if (newUser) setProfile((p) => ({ ...p, name: newUser.name, email: newUser.email }));
    setLocked(false);
  }

  function logout() {
    localStorage.removeItem(KEYS.session);
    setView("dashboard");
    setLocked(true);
  }

  if (locked) return <Login onDone={onLoggedIn} />;

  const go = (id) => { setView(id); setMenuOpen(false); };

  return (
    <div className="app-container">
      <button className="mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
      <div className={"overlay" + (menuOpen ? " active" : "")} onClick={() => setMenuOpen(false)} />

      <div className={"sidebar" + (menuOpen ? " show" : "")}>
        <div className="logo-area">
          <span className="logo-icon">⌨️🔥</span>
          <h2>CodeHabit</h2>
        </div>
        <ul>
          {NAV.map(([id, icon, label]) => (
            <li key={id} className={view === id ? "active" : ""} onClick={() => go(id)}>
              <i className="emoji">{icon}</i> <span>{label}</span>
            </li>
          ))}
        </ul>
        <div className="sidebar-footer">⚡ streak builder</div>
      </div>

      <div className="main-panel">
        {view === "dashboard" && (
          <>
            <div className="header-row">
              <div className="greeting">
                <h1>Welcome, {profile.name || "Shikha"} 👋</h1>
                <p>Keep your coding streak alive — every line counts.</p>
              </div>
              <button className="logout-btn" onClick={logout}>🚪 Logout</button>
            </div>
            <Dashboard
              topics={topics}
              setTopics={setTopics}
              customSubjects={customSubjects}
              setCustomSubjects={setCustomSubjects}
            />
          </>
        )}
        {view === "analytics" && (
          <Analytics topics={topics} customSubjects={customSubjects} night={prefs.night} />
        )}
        {view === "todos" && <Todos tasks={tasks} setTasks={setTasks} />}
        {view === "settings" && (
          <Settings prefs={prefs} setPrefs={updatePrefs} profile={profile} setProfile={setProfile} />
        )}
      </div>
    </div>
  );
}
