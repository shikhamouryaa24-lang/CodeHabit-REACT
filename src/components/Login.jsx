import { useState } from "react";
import { KEYS } from "../storage.js";
import { useUi } from "../ui.jsx";

// Backend muted due to issues: login uses these fixed credentials.
const STATIC_USER = { email: "shikha@example.com", password: "demo1234" };

export default function Login({ onDone }) {
  const { toast } = useUi();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  function submit() {
    if (form.email.trim().toLowerCase() !== STATIC_USER.email || form.password !== STATIC_USER.password) {
      return setError("Wrong email or password");
    }
    localStorage.setItem(KEYS.session, "1");
    onDone(null);
    toast("Welcome to CodeHabit", "#10b981");
  }

  const onEnter = (e) => e.key === "Enter" && submit();

  return (
    <div className="login-screen">
      <div className="login-card">
        <h2>⌨️🔥 CodeHabit</h2>
        <h2>Log in</h2>
        <input type="email" placeholder="Email" autoComplete="username"
          value={form.email} onChange={set("email")} onKeyDown={onEnter} />
        <input type={showPw ? "text" : "password"} placeholder="Password" autoComplete="current-password"
          value={form.password} onChange={set("password")} onKeyDown={onEnter} />
        <button type="button" className="login-link" onClick={() => setShowPw(!showPw)}>
          {showPw ? "Hide password" : "Show password"}
        </button>
        <div className="login-error" role="alert">{error}</div>
        <button type="button" className="login-main" onClick={submit}>Log in</button>
        <p>Demo login: {STATIC_USER.email} / {STATIC_USER.password}</p>
      </div>
    </div>
  );
}
