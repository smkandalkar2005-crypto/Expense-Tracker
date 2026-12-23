import { useEffect, useState } from "react";
import {
  BrandIcon,
  LayoutIcon,
  MoonIcon,
  ReceiptIcon,
  SunIcon,
} from "./components/Icons";
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";

const STORAGE_KEY = "color-scheme";

const readStoredScheme = () => {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
};

const getSystemScheme = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";

const applySchemeToDocument = (override, resolvedTheme) => {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = override ?? "light dark";
  }
  document.documentElement.dataset.theme = resolvedTheme;
};

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [schemeOverride, setSchemeOverride] = useState(readStoredScheme);
  const [systemScheme, setSystemScheme] = useState(getSystemScheme);

  const activeTheme = schemeOverride ?? systemScheme;
  const nextTheme = activeTheme === "dark" ? "light" : "dark";

  useEffect(() => {
    applySchemeToDocument(schemeOverride, activeTheme);
  }, [schemeOverride, activeTheme]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = (event) => {
      setSystemScheme(event.matches ? "dark" : "light");
    };
    const handleStorageChange = (event) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        setSchemeOverride(readStoredScheme());
      }
    };

    mediaQuery.addEventListener("change", handleMediaChange);
    window.addEventListener("storage", handleStorageChange);

    return () => {
      mediaQuery.removeEventListener("change", handleMediaChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const handleToggleTheme = () => {
    const currentSystem = getSystemScheme();
    const target = activeTheme === "dark" ? "light" : "dark";
    const nextOverride = target === currentSystem ? null : target;

    setSchemeOverride(nextOverride);
    try {
      if (nextOverride) {
        localStorage.setItem(STORAGE_KEY, nextOverride);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors; theme still applies in memory.
    }
  };

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand">
            <span className="brand-mark">
              <BrandIcon />
            </span>
            <span className="brand-name">Expense Tracker</span>
          </div>

          <div className="header-controls">
            <nav className="page-tabs" aria-label="Main navigation">
              <button
                type="button"
                className={activePage === "dashboard" ? "active-tab" : ""}
                aria-current={activePage === "dashboard" ? "page" : undefined}
                onClick={() => setActivePage("dashboard")}
              >
                <LayoutIcon />
                Dashboard
              </button>
              <button
                type="button"
                className={activePage === "expenses" ? "active-tab" : ""}
                aria-current={activePage === "expenses" ? "page" : undefined}
                onClick={() => setActivePage("expenses")}
              >
                <ReceiptIcon />
                Expenses
              </button>
            </nav>

            <button
              type="button"
              className="theme-toggle"
              onClick={handleToggleTheme}
              aria-label={`Switch to ${nextTheme} theme`}
              aria-pressed={activeTheme === "dark"}
              title={`Switch to ${nextTheme} theme`}
            >
              {activeTheme === "dark" ? <SunIcon /> : <MoonIcon />}
              <span className="sr-only">Switch to {nextTheme} theme</span>
            </button>
          </div>
        </div>
      </header>
      {activePage === "dashboard" ? <Dashboard /> : <Expenses />}
    </>
  );
}

export default App;
