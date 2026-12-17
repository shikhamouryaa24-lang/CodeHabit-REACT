import { useRef, useState } from "react";
import { DATA_KEYS, clearAll } from "../storage.js";
import { useUi } from "../ui.jsx";

const FIELDS = [
  { key: "name", label: "Name", icon: "🪪", type: "text" },
  { key: "gender", label: "Gender", icon: "👤", type: "select", options: ["", "Female", "Male", "Other", "Prefer not to say"] },
  { key: "email", label: "Email", icon: "✉️", type: "email" },
  { key: "phone", label: "Phone", icon: "📞", type: "tel" },
  { key: "birthday", label: "Birthday", icon: "🎂", type: "date" },
];

function Avatar({ profile }) {
  if (profile.picture) return <img className="avatar" src={profile.picture} alt="Profile picture" />;
  return <div className="avatar">{(profile.name || "Shikha").charAt(0).toUpperCase()}</div>;
}

function FieldRow({ field, profile, editing, onEdit, onSave, onCancel }) {
  const [draft, setDraft] = useState(profile[field.key] || "");

  if (!editing) {
    return (
      <div className="info-row clickable" onClick={onEdit}>
        <span className="info-icon">{field.icon}</span>
        <div className="info-text">
          {field.label}
          <small>{profile[field.key] || "Not added"}</small>
        </div>
      </div>
    );
  }

  const save = () => onSave(draft.trim());
  const onKeyDown = (e) => {
    if (e.key === "Enter") save();
    if (e.key === "Escape") onCancel();
  };

  return (
    <div className="info-row">
      <span className="info-icon">{field.icon}</span>
      <div className="info-text">{field.label}</div>
      {field.type === "select" ? (
        <select autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown}>
          {field.options.map((o) => <option key={o} value={o}>{o || "Select"}</option>)}
        </select>
      ) : (
        <input autoFocus type={field.type} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown} />
      )}
      <button type="button" className="pill" onClick={save}>Save</button>
      <button type="button" className="pill" onClick={onCancel}>Cancel</button>
    </div>
  );
}

// shrink the picture so it fits in browser storage
function resizePhoto(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const size = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 160;
      canvas.getContext("2d").drawImage(img, (img.width - size) / 2, (img.height - size) / 2, size, size, 0, 0, 160, 160);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("not an image")); };
    img.src = url;
  });
}

export default function Settings({ prefs, setPrefs, profile, setProfile }) {
  const { toast, ask } = useUi();
  const [editing, setEditing] = useState(null);
  const fileRef = useRef(null);

  const setZoom = (delta) =>
    setPrefs((p) => ({ ...p, zoom: Math.min(1.3, Math.max(0.8, Math.round((p.zoom + delta) * 10) / 10)) }));

  async function onPhoto(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const picture = await resizePhoto(file);
      setProfile((p) => ({ ...p, picture }));
    } catch {
      toast("This file is not an image", "#ef4444");
    }
  }

  function saveField(key, value) {
    setProfile((p) => ({ ...p, [key]: value }));
    setEditing(null);
    toast("Saved", "#10b981");
  }

  function downloadData() {
    const data = {};
    DATA_KEYS.forEach((key) => { data[key] = JSON.parse(localStorage.getItem(key)); });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    link.download = "codehabit-data.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  function deleteAll() {
    ask("Delete all your data? This cannot be undone.", () => {
      clearAll();
      location.reload();
    });
  }

  return (
    <>
      <div className="header-row">
        <div className="greeting"><h1>Settings ⚙️</h1><p>Make CodeHabit yours.</p></div>
      </div>

      <div className="activity-section settings-card">
        <h3>Appearance</h3>
        <div className="settings-row">
          <button type="button" className="pill" onClick={() => setPrefs((p) => ({ ...p, night: !p.night }))}>
            {prefs.night ? "☀️ Day party" : "🌙 Night party"}
          </button>
          <button type="button" className="pill" aria-label="Smaller text" onClick={() => setZoom(-0.1)}>−</button>
          <strong>Text size</strong>
          <button type="button" className="pill" aria-label="Bigger text" onClick={() => setZoom(0.1)}>+</button>
        </div>
      </div>

      <div className="activity-section settings-card">
        <h3>Personal info</h3>
        <div>
          <div className="info-row clickable" onClick={() => fileRef.current.click()}>
            <span className="info-icon">📷</span>
            <div className="info-text">Profile picture</div>
            <Avatar profile={profile} />
          </div>
          {FIELDS.map((field) => (
            <FieldRow
              key={field.key + (editing === field.key)}
              field={field}
              profile={profile}
              editing={editing === field.key}
              onEdit={() => setEditing(field.key)}
              onSave={(value) => saveField(field.key, value)}
              onCancel={() => setEditing(null)}
            />
          ))}
        </div>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPhoto} />
      </div>

      <div className="activity-section settings-card">
        <h3>Data &amp; privacy</h3>
        <p style={{ marginBottom: 16 }}>
          Your data is stored only in this browser. It is not sent to a server. Anyone using this browser can see it.
        </p>
        <div className="settings-row">
          <button type="button" className="pill" onClick={downloadData}>⬇️ Download my data</button>
          <button type="button" className="pill danger" onClick={deleteAll}>🗑️ Delete all my data</button>
        </div>
      </div>
    </>
  );
}
