import React from "react";
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";
import CADDashboard from "./pages/CADDashboard";
import LandingPage from "./pages/LandingPage";
import FundamentalsPage from "./pages/FundamentalsPage";
import LessonPage from "./pages/LessonPage";
import { SCENARIO_SETS } from "./mock/scenarios";
import { Toaster } from "./components/ui/toaster";

function CADRoute() {
  const { set } = useParams();
  const cfg = SCENARIO_SETS[set];
  if (!cfg) return <Navigate to="/" replace />;
  return <CADDashboard key={set} scenarios={cfg.scenarios} title={cfg.title} />;
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/cad/:set" element={<CADRoute />} />
          <Route path="/fundamentals/:module" element={<FundamentalsPage />} />
          <Route path="/fundamentals/:module/:lesson" element={<LessonPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </div>
  );
}

export default App;
