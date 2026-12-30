//Sidebar.jsx

import {
  ShieldCheck,
  LayoutDashboard,
  FileSearch,
  ShieldAlert,
  FileText,
  Settings,
  Usb,
  Clipboard,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const menuItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/",
    available: true,
  },
  {
    name: "File Integrity",
    icon: FileSearch,
    path: "/file-integrity",
    available: true,
  },
  {
    name: "Security Alerts",
    icon: ShieldAlert,
    path: "/security-alerts",
    available: true,
  },
  {
    name: "Reports",
    icon: FileText,
    path: "/reports",
    available: true,
  },
  {
    name: "USB Monitoring",
    icon: Usb,
    path: "/usb-monitoring",
    available: true,
  },
  {
    name: "Clipboard Monitoring",
    icon: Clipboard,
    path: "/clipboard-monitoring",
    available: true,
  },
];

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen shrink-0 bg-[#111827] border-r border-gray-800 p-5">
      <div className="flex items-center gap-3 mb-10">
        <ShieldCheck size={30} className="text-blue-500" />

        <div>
          <h1 className="text-lg font-bold text-white">SecureWatch</h1>
          <p className="text-xs text-gray-500">DLP Monitoring</p>
        </div>
      </div>

      <p className="text-xs text-gray-500 uppercase mb-4">Monitoring</p>

      <nav className="space-y-2">
        {menuItems.map(({ name, icon: Icon, path, available }) => {
          if (!available) {
            return (
              <div
                key={name}
                title="Coming soon"
                className="flex items-center gap-3 p-3 rounded-lg text-gray-500 opacity-60 cursor-not-allowed"
              >
                <Icon size={19} />
                <span className="text-sm">{name}</span>
                <span className="ml-auto text-[10px]">Soon</span>
              </div>
            );
          }

          return (
            <NavLink
              key={name}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3 rounded-lg transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              <span className="text-sm">{name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-12 border-t border-gray-800 pt-5">
        <p className="text-xs text-gray-500">MONITORING SERVER</p>

        <div className="flex items-center gap-2 mt-3">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          <span className="text-sm text-gray-300">Wazuh connected</span>
        </div>
      </div>
    </aside>
  );
}
