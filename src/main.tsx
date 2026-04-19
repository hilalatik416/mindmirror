import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "sonner";
import App from "./App";
import { LocaleProvider } from "./i18n/LocaleContext";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LocaleProvider>
      <App />
      <Toaster position="top-center" richColors closeButton />
    </LocaleProvider>
  </StrictMode>,
);
