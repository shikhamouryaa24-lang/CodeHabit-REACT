// Dummy data so the app has something to show without a server.
// It is added once, on first run, and never replaces entries you already have.
import { KEYS, readJson, writeJson } from "./storage.js";
import { toKey } from "./utils.js";

const SEEDED = "codehabit_demo_seeded";

const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

const topic = (id, text, category, ago) => ({
  id, text, category, dateAdded: daysAgo(ago).toISOString(), hours: 0.5,
});

const task = (id, title, inDays, done = false, star = false) => ({
  id, title, date: toKey(daysAgo(-inDays)), done, star,
});

export function seedDummyData() {
  if (localStorage.getItem(SEEDED)) return;

  if (!readJson(KEYS.topics).topics?.length) {
    writeJson(KEYS.topics, {
      topics: [
        topic(1, "Java Collections: HashMap internals", "Java", 0),
        topic(2, "LeetCode: Two Sum and sliding window", "DSA", 0),
        topic(3, "React hooks: useState and useEffect", "Web Dev", 1),
        topic(4, "Python list comprehensions", "Python", 2),
        topic(5, "Binary search tree traversal", "DSA", 2),
        topic(6, "CSS Grid layout practice", "Web Dev", 3),
        topic(7, "Java exception handling", "Java", 5),
        topic(8, "Dynamic programming: climbing stairs", "DSA", 6),
      ],
    });
  }

  if (!readJson(KEYS.tasks, []).length) {
    writeJson(KEYS.tasks, [
      task("demo-1", "Solve 2 array problems", 0, false, true),
      task("demo-2", "Revise OOP concepts", 1),
      task("demo-3", "Build a to-do component", 3),
      task("demo-4", "Set up the Git repository", -1, true),
    ]);
  }

  if (!Object.keys(readJson(KEYS.profile)).length) {
    writeJson(KEYS.profile, { name: "Shikha", email: "shikha@example.com" });
  }

  localStorage.setItem(SEEDED, "1");
}
