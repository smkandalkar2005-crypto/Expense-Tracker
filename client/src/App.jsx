import { useState } from "react";
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";

function App() {
  const [activePage, setActivePage] = useState("dashboard");

  return (
    <>
      <nav className="page-tabs" aria-label="Main navigation">
        <button
          type="button"
          className={activePage === "dashboard" ? "active-tab" : ""}
          aria-current={activePage === "dashboard" ? "page" : undefined}
          onClick={() => setActivePage("dashboard")}
        >
          Dashboard
        </button>
        <button
          type="button"
          className={activePage === "expenses" ? "active-tab" : ""}
          aria-current={activePage === "expenses" ? "page" : undefined}
          onClick={() => setActivePage("expenses")}
        >
          Expenses
        </button>
      </nav>
      {activePage === "dashboard" ? <Dashboard /> : <Expenses />}
    </>
  );
}

export default App;