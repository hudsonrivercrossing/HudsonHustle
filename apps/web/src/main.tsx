import React from "react";
import ReactDOM from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import App from "./App";
import { LanguageProvider, readLanguage } from "./app/language";
import { ErrorBoundary } from "./components/shared/ErrorBoundary";
import "./styles.css";

// Before the first paint: the page's language decides which fonts its text asks for, and a page that
// starts as English and turns Chinese a moment later has already fetched the wrong ones.
document.documentElement.lang = readLanguage() === "zh" ? "zh-Hans" : "en";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </ErrorBoundary>
    <Analytics />
  </React.StrictMode>
);
