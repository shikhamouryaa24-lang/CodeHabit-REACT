export const BUILT_IN_SUBJECTS = ["Java", "DSA", "Web Dev", "Python"];

export const hoursOf = (topic) => Number(topic.hours) || 0.5; // older entries have no hours
export const sumHours = (list) => list.reduce((total, t) => total + hoursOf(t), 0);

export function calcStreak(topics) {
  const days = new Set(topics.map((t) => new Date(t.dateAdded).toDateString()));
  const day = new Date();
  if (!days.has(day.toDateString())) day.setDate(day.getDate() - 1); // today is still open
  let count = 0;
  while (days.has(day.toDateString())) {
    count++;
    day.setDate(day.getDate() - 1);
  }
  return count;
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

const pad = (n) => String(n).padStart(2, "0");
export const toKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const niceDate = (key) => key.split("-").reverse().join("-");
