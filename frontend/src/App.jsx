//App.jsx


import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import SecurityAlerts from "./pages/SecurityAlerts";
import FileIntegrity from "./pages/FileIntegrity";
import Reports from "./pages/Reports";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/security-alerts" element={<SecurityAlerts />} />
        <Route path="/file-integrity" element={<FileIntegrity />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
