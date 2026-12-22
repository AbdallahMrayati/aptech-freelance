import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { JobexProvider } from "./shared/ui";
import { PersistenceBridge } from "./shared/PersistenceBridge";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <JobexProvider>
        <App />
        <PersistenceBridge />
      </JobexProvider>
    </BrowserRouter>
  </StrictMode>
);
