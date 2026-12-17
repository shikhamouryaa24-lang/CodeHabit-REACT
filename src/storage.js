import { useEffect, useState } from "react";

// Same localStorage keys as the original dashboard.html, so existing data keeps working.
export const KEYS = {
  topics: "coding_habit_tracker",
  tasks: "codehabit_tasks",
  profile: "codehabit_profile",
  prefs: "codehabit_prefs",
  subjects: "codehabit_subjects",
  auth: "codehabit_account",
  session: "codehabit_session",
};

export const DATA_KEYS = [KEYS.topics, KEYS.tasks, KEYS.profile, KEYS.prefs, KEYS.subjects];

let onError = () => {};
export const setStorageErrorHandler = (fn) => { onError = fn; };

export function readJson(key, fallback = {}) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    onError("Could not save. Browser storage is full or blocked.");
    return false;
  }
}

export function clearAll() {
  [...DATA_KEYS, KEYS.auth, KEYS.session].forEach((key) => localStorage.removeItem(key));
}

// useState that mirrors its value into localStorage
export function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => readJson(key, initial));
  useEffect(() => { writeJson(key, value); }, [key, value]);
  return [value, setValue];
}
