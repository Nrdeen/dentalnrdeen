import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { blockRemoteNetwork } from "./preview/block-remote";
import { PreviewProvider } from "./preview/context";

blockRemoteNetwork();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PreviewProvider>
      <App />
    </PreviewProvider>
  </StrictMode>,
);
