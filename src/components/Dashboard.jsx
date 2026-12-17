import { useState } from "react";
import { BUILT_IN_SUBJECTS, calcStreak, formatDate, sumHours } from "../utils.js";
import { useUi } from "../ui.jsx";

const ADD_NEW = "__add__";

function Stat({ icon, title, value, unit }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <h3>{title}</h3>
      <div className="stat-value">{value}</div>
      <div className="stat-unit">{unit}</div>
    </div>
  );
}

export default function Dashboard({ topics, setTopics, customSubjects, setCustomSubjects }) {
  const { toast, ask } = useUi();
  const [text, setText] = useState("");
  const [picked, setPicked] = useState("Web Dev");
  const [filter, setFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [formError, setFormError] = useState("");

  const subjects = BUILT_IN_SUBJECTS.concat(customSubjects);

  function addTopic() {
    const trimmed = text.trim();
    if (!trimmed) return toast("📌 Please paste a URL or topic", "#f97316");
    setTopics((list) => [
      ...list,
      { id: Date.now(), text: trimmed, category: picked, dateAdded: new Date().toISOString(), hours: 0.5 },
    ]);
    setText("");
    toast(`✅ "${trimmed.substring(0, 35)}" added to ${picked}`, "#10b981");
  }

  function removeTopic(id) {
    setTopics((list) => list.filter((t) => t.id !== id));
    toast("Topic removed", "#ef4444");
  }

  function onSelect(e) {
    if (e.target.value === ADD_NEW) {
      setFormOpen(true);
      setFormError("");
      setNewName("");
    } else {
      setPicked(e.target.value);
    }
  }

  function addSubject() {
    const name = newName.trim();
    const taken = ["all", ADD_NEW, ...subjects].some((x) => x.toLowerCase() === name.toLowerCase());
    if (!name || taken) {
      return setFormError(name ? "This subject already exists" : "Subject name cannot be empty");
    }
    setCustomSubjects((list) => [...list, name]);
    setPicked(name);
    setFormOpen(false);
    toast(`Subject "${name}" added`, "#10b981");
  }

  function removeSubject(name) {
    setCustomSubjects((list) => list.filter((x) => x !== name));
    if (picked === name) setPicked("Web Dev");
    if (filter === name) setFilter("all");
  }

  function deleteSubject(name) {
    const count = topics.filter((t) => t.category === name).length;
    if (!count) return removeSubject(name);
    ask(`"${name}" has ${count} entries. Delete the subject? The entries will stay under All.`,
      () => removeSubject(name));
  }

  function pickChip(name) {
    setFilter(name);
    if (name !== "all") setPicked(name);
  }

  const shown = (filter === "all" ? topics : topics.filter((t) => t.category === filter))
    .slice()
    .sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));

  const totalHours = Math.round(sumHours(topics) * 10) / 10;

  return (
    <>
      <div className="input-section">
        <div className="input-label">📌 Add resource or coding topic</div>
        <div className="input-group">
          <input
            type="text"
            value={text}
            placeholder="e.g., LeetCode DP, JavaScript Closures, Python Project ..."
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTopic()}
          />
          <select value={picked} onChange={onSelect} aria-label="Subject">
            {subjects.map((name) => <option key={name} value={name}>{name}</option>)}
            <option value={ADD_NEW}>+ Add new subject</option>
          </select>
          <button onClick={addTopic}>➕ Save</button>
        </div>
        {formOpen && (
          <div className="subject-form">
            <input
              type="text"
              autoFocus
              maxLength={30}
              value={newName}
              placeholder="Type new subject name"
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addSubject();
                if (e.key === "Escape") setFormOpen(false);
              }}
            />
            <button type="button" className="pill" onClick={addSubject}>Add</button>
            <button type="button" className="pill" onClick={() => setFormOpen(false)}>Cancel</button>
            <div className="form-error" role="alert">{formError}</div>
          </div>
        )}
      </div>

      <div className="categories-row">
        {["all", ...subjects].map((name) => (
          <button
            key={name}
            type="button"
            className={"category-chip" + (name === filter ? " active-cat" : "")}
            onClick={() => pickChip(name)}
          >
            {name === "all" ? "All" : name}
            {customSubjects.includes(name) && (
              <span
                className="chip-remove"
                title="Delete subject"
                onClick={(e) => { e.stopPropagation(); deleteSubject(name); }}
              >
                ×
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="stats-grid">
        <Stat icon="🔥" title="Current Streak" value={calcStreak(topics)} unit="days" />
        <Stat icon="⏱️" title="Coding Hours (est.)" value={totalHours} unit="hrs" />
        <Stat icon="📚" title="Topics Completed" value={topics.length} unit="topics" />
      </div>

      <div className="activity-section">
        <div className="section-header">
          <h3>📖 Coding Log &amp; Resources</h3>
          <span style={{ fontSize: "0.75rem", color: "#64748b" }}>track your learning</span>
        </div>
        <div className="topic-list">
          {shown.length === 0 ? (
            <div className="empty-message">
              📭 No topics found in "{filter === "all" ? "all" : filter}" category. Start adding!
            </div>
          ) : (
            shown.map((t) => (
              <div className="topic-item" key={t.id}>
                <div className="topic-info">
                  <span className="topic-badge">{t.category}</span>
                  <span className="topic-name">{t.text}</span>
                  <span className="topic-date">{formatDate(t.dateAdded)}</span>
                </div>
                <button className="delete-topic" title="Remove topic" onClick={() => removeTopic(t.id)}>
                  🗑️
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
