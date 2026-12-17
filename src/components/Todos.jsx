import { useState } from "react";
import { niceDate, toKey } from "../utils.js";
import { useUi } from "../ui.jsx";

function Calendar({ tasks, view, selected, onPick }) {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const move = (step) => setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));
  const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const todayKey = toKey(new Date());

  return (
    <div className="hb-card">
      <div className="hb-row hb-month">
        <button type="button" aria-label="Previous month" title="Previous month" onClick={() => move(-1)}>‹</button>
        <div>{month.toLocaleString("en-IN", { month: "long", year: "numeric" })}</div>
        <button type="button" aria-label="Next month" title="Next month" onClick={() => move(1)}>›</button>
      </div>
      <div className="hb-cal">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i}>{d}</span>)}
        {Array.from({ length: month.getDay() }, (_, i) => <span key={"blank" + i} />)}
        {Array.from({ length: total }, (_, i) => {
          const key = toKey(new Date(month.getFullYear(), month.getMonth(), i + 1));
          let cls = "hb-day";
          if (key === todayKey) cls += " today";
          if (view === "date" && key === selected) cls += " sel";
          if (tasks.some((t) => t.date === key && !t.done)) cls += " has";
          return (
            <button type="button" key={key} className={cls} onClick={() => onPick(key)}>{i + 1}</button>
          );
        })}
      </div>
    </div>
  );
}

function TaskRow({ task, onChange, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);

  function commit() {
    if (!draft.trim()) return;
    onChange({ title: draft.trim() });
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="hb-row hb-task">
        <input
          className="hb-edit"
          autoFocus
          maxLength={200}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) commit();
            if (e.key === "Escape") setEditing(false);
          }}
        />
        <button type="button" className="hb-tab on" onClick={commit}>Save</button>
        <button type="button" className="hb-tab" onClick={() => setEditing(false)}>Cancel</button>
      </div>
    );
  }

  return (
    <div className={"hb-row hb-task" + (task.done ? " done" : "")}>
      <input type="checkbox" checked={task.done} onChange={(e) => onChange({ done: e.target.checked })} />
      <div className="hb-title">
        {task.title}
        <small>{niceDate(task.date)}</small>
      </div>
      <button type="button" className={"hb-star" + (task.star ? " on" : "")} title="Star" aria-label="Star"
        onClick={() => onChange({ star: !task.star })}>
        {task.star ? "★" : "☆"}
      </button>
      <button type="button" title="Edit" aria-label="Edit"
        onClick={() => { setDraft(task.title); setEditing(true); }}>✏️</button>
      <button type="button" title="Delete" aria-label="Delete" onClick={onDelete}>🗑️</button>
    </div>
  );
}

export default function Todos({ tasks, setTasks }) {
  const { ask } = useUi();
  const [view, setView] = useState("all"); // "all", "starred" or "date"
  const [selected, setSelected] = useState(() => toKey(new Date()));
  const [showDone, setShowDone] = useState(false);
  const [input, setInput] = useState("");

  const today = toKey(new Date());

  function addTask(e) {
    const title = input.trim();
    if (e.key !== "Enter" || e.nativeEvent.isComposing || !title) return;
    setTasks((list) => [
      ...list,
      {
        id: Date.now() + "-" + Math.random().toString(36).slice(2),
        title,
        date: view === "date" ? selected : today,
        done: false,
        star: view === "starred",
      },
    ]);
    setInput("");
  }

  const patchTask = (id, change) => setTasks((list) => list.map((t) => (t.id === id ? { ...t, ...change } : t)));
  const deleteTask = (id) =>
    ask("Delete this task?", () => setTasks((list) => list.filter((t) => t.id !== id)));

  const shown = tasks.filter((t) => (view === "all" ? true : view === "starred" ? t.star : t.date === selected));
  const open = shown.filter((t) => !t.done);
  const done = shown.filter((t) => t.done);
  const pending = view === "date" && selected === today ? tasks.filter((t) => !t.done && t.date < today) : [];

  const row = (t) => (
    <TaskRow key={t.id} task={t} onChange={(change) => patchTask(t.id, change)} onDelete={() => deleteTask(t.id)} />
  );

  return (
    <div className="hb-page">
      <h1 style={{ margin: "0 0 24px", fontSize: 30 }}>My To-Do Lists ✅</h1>
      <div className="hb-grid">
        <Calendar
          tasks={tasks}
          view={view}
          selected={selected}
          onPick={(key) => { setSelected(key); setView("date"); }}
        />
        <div className="hb-card">
          <div className="hb-row">
            {[["all", "All tasks"], ["starred", "⭐ Starred"]].map(([id, name]) => (
              <button key={id} type="button" className={"hb-tab" + (view === id ? " on" : "")}
                onClick={() => setView(id)}>
                {name}
              </button>
            ))}
            {view === "date" && <span className="hb-tab on">{niceDate(selected)}</span>}
          </div>
          <input
            className="hb-input"
            maxLength={200}
            value={input}
            placeholder={view === "date" ? `Add a task for ${niceDate(selected)} and press Enter` : "Add a task and press Enter"}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={addTask}
          />
          <div>
            {open.map(row)}
            {!open.length && <div className="hb-empty">No pending tasks.</div>}

            {pending.length > 0 && (
              <>
                <div className="hb-head">Pending</div>
                {pending.map(row)}
              </>
            )}

            {done.length > 0 && (
              <>
                <button type="button" className="hb-head" onClick={() => setShowDone(!showDone)}>
                  {showDone ? "▾" : "▸"} Completed ({done.length})
                </button>
                {showDone && done.map(row)}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
