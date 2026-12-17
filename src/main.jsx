import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { UiProvider } from "./ui.jsx";
import "./styles.css";
import { seedDummyData } from "./dummyData.js";

// Backend muted due to issues: the app runs on dummy data kept in this browser.
seedDummyData();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <UiProvider>
      <App />
    </UiProvider>
  </StrictMode>
);
