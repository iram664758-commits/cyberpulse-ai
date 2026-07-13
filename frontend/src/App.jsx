import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ThreatMapPage from "./pages/ThreatMapPage";
import ChatAssistant from "./pages/ChatAssistant";
import IncidentTickets from "./pages/IncidentTickets";
import BlockedIPs from "./pages/BlockedIPs";
import ThreatDetection from "./pages/ThreatDetection";
import AIAnalysisCenter from "./pages/AIAnalysisCenter";
import Reports from "./pages/Reports";
import ThreatIntel from "./pages/ThreatIntel";
import Settings from "./pages/Settings";
import Support from "./pages/Support";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/home" element={<Home />} />
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/threat-map"
          element={
            <ProtectedRoute>
              <ThreatMapPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat-assistant"
          element={
            <ProtectedRoute>
              <ChatAssistant />
            </ProtectedRoute>
          }
        />
        <Route
          path="/incident-tickets"
          element={
            <ProtectedRoute>
              <IncidentTickets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/blocked-ips"
          element={
            <ProtectedRoute>
              <BlockedIPs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/threat-detection"
          element={
            <ProtectedRoute>
              <ThreatDetection />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai-analysis"
          element={
            <ProtectedRoute>
              <AIAnalysisCenter />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/threat-intel"
          element={
            <ProtectedRoute>
              <ThreatIntel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/support"
          element={
            <ProtectedRoute>
              <Support />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
