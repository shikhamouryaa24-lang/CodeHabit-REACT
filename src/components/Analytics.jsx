import { useMemo } from "react";
import ChartCanvas from "./ChartCanvas.jsx";
import { BUILT_IN_SUBJECTS, calcStreak, hoursOf, sumHours } from "../utils.js";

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

export default function Analytics({ topics, customSubjects, night }) {
  const totalHours = Math.round(sumHours(topics) * 10) / 10;

  const { daily, barConfig } = useMemo(() => {
    const textColor = night ? "#ede9fe" : "#666";
    const gridColor = night ? "#3a2f70" : "rgba(0,0,0,0.1)";

    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d);
    }
    const daily = days.map((d) =>
      sumHours(topics.filter((t) => new Date(t.dateAdded).toDateString() === d.toDateString()))
    );
    return {
      daily,
      barConfig: {
        type: "bar",
        data: {
          labels: days.map((d) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" })),
          datasets: [{ label: "Hours", data: daily, backgroundColor: "#3b82f6", borderRadius: 8 }],
        },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, ticks: { color: textColor }, grid: { color: gridColor } },
            x: { ticks: { color: textColor }, grid: { color: gridColor } },
          },
        },
      },
    };
  }, [topics, night]);

  const { perCategory, donutConfig } = useMemo(() => {
    // include deleted subjects that still have entries
    const categories = [...new Set([...BUILT_IN_SUBJECTS, ...customSubjects, ...topics.map((t) => t.category)])];
    const colors = ["#f97316", "#8b5cf6", "#3b82f6", "#10b981"];
    for (let i = colors.length; i < categories.length; i++) colors.push(`hsl(${(i * 137) % 360}, 70%, 55%)`);
    const perCategory = categories.map((c) =>
      topics.filter((t) => t.category === c).reduce((total, t) => total + hoursOf(t), 0)
    );
    return {
      perCategory,
      donutConfig: {
        type: "doughnut",
        data: { labels: categories, datasets: [{ data: perCategory, backgroundColor: colors }] },
        options: {
          maintainAspectRatio: false,
          plugins: { legend: { position: "bottom", labels: { color: night ? "#ede9fe" : "#666" } } },
        },
      },
    };
  }, [topics, customSubjects, night]);

  return (
    <>
      <div className="header-row">
        <div className="greeting">
          <h1>Analytics 📈</h1>
          <p>Your coding progress.</p>
        </div>
      </div>

      <div className="stats-grid">
        <Stat icon="⏱️" title="Total Coding Hours" value={totalHours} unit="hrs" />
        <Stat icon="🔥" title="Current Streak" value={calcStreak(topics)} unit="days" />
        <Stat icon="📚" title="Topics Completed" value={topics.length} unit="topics" />
      </div>

      <div className="chart-grid">
        <div className="activity-section">
          <div className="section-header"><h3>Last 7 days</h3></div>
          <ChartCanvas values={daily} config={barConfig} />
        </div>
        <div className="activity-section">
          <div className="section-header"><h3>Hours by category</h3></div>
          <ChartCanvas values={perCategory} config={donutConfig} />
        </div>
      </div>
      <p className="analytics-note">Charts count 0.5 hr for each logged topic.</p>
    </>
  );
}
