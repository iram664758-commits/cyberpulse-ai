import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ThreatMapPage from "./pages/ThreatMapPage";
import ChatAssistant from "./pages/ChatAssistant";
import IncidentTickets from "./pages/IncidentTickets";
import BlockedIPs from "./pages/BlockedIPs";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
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
      </Routes>
    </BrowserRouter>
  );
}

export default App;