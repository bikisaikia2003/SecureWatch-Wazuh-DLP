//App.jsx

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import SecurityAlerts from "./pages/SecurityAlerts";
import FileIntegrity from "./pages/FileIntegrity";
import Reports from "./pages/Reports";
import USBMonitoring from "./pages/USBMonitoring";
import ClipboardMonitoring from "./pages/ClipboardMonitoring";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/security-alerts" element={<SecurityAlerts />} />
        <Route path="/file-integrity" element={<FileIntegrity />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="*" element={<Navigate to="/" replace />} />
        <Route path="/usb-monitoring" element={<USBMonitoring />} />
        <Route path="/usb-monitoring" element={<USBMonitoring />} />
        <Route path="/clipboard-monitoring" element={<ClipboardMonitoring />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
