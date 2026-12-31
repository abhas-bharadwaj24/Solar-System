import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { StartupGuard } from "./components/StartupGuard";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StartupGuard>
      <App />
    </StartupGuard>
  </StrictMode>
);
