import { useEffect, useRef } from "react";
import {
  Chart, BarController, BarElement, DoughnutController, ArcElement,
  CategoryScale, LinearScale, Tooltip, Legend,
} from "chart.js";

Chart.register(BarController, BarElement, DoughnutController, ArcElement, CategoryScale, LinearScale, Tooltip, Legend);

// Draws a Chart.js chart; shows a message instead when there is nothing to plot.
export default function ChartCanvas({ values, config }) {
  const canvasRef = useRef(null);
  const hasData = values.some((v) => v > 0);

  useEffect(() => {
    if (!hasData || !canvasRef.current) return;
    const chart = new Chart(canvasRef.current, config);
    return () => chart.destroy();
  }, [config, hasData]);

  return (
    <div className="chart-box">
      {hasData ? <canvas ref={canvasRef} /> : <div className="empty-message">No data yet</div>}
    </div>
  );
}
