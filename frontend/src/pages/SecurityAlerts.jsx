//SecurityAlerts.jsx


import { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  ShieldAlert,
  AlertTriangle,
  Clock,
  Monitor,
  Filter,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import { getFimEvents } from "../services/fimService";

export default function SecurityAlerts() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("All");
  const [action, setAction] = useState("All");

  const fetchEvents = async () => {
    try {
      const result = await getFimEvents();

      setEvents(result.events || []);
      setTotal(result.total || 0);
      setError("");
    } catch (err) {
      console.error("Security alerts error:", err);
      setError("Unable to retrieve Wazuh findings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();

    const interval = setInterval(fetchEvents, 30000);

    return () => clearInterval(interval);
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const searchableText = [
        event.title,
        event.action,
        event.path,
        event.agent,
        event.category,
      ]
        .flat()
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(
        search.toLowerCase()
      );

      const matchesSeverity =
        severity === "All" ||
        event.severity?.toLowerCase() === severity.toLowerCase();

      const matchesAction =
        action === "All" ||
        event.action?.toLowerCase() === action.toLowerCase();

      return matchesSearch && matchesSeverity && matchesAction;
    });
  }, [events, search, severity, action]);

  const getSeverityStyle = (value) => {
    switch (value?.toLowerCase()) {
      case "critical":
        return "bg-red-500/15 text-red-400 border-red-500/30";
      case "high":
        return "bg-orange-500/15 text-orange-400 border-orange-500/30";
      case "medium":
        return "bg-yellow-500/15 text-yellow-400 border-yellow-500/30";
      case "low":
        return "bg-blue-500/15 text-blue-400 border-blue-500/30";
      default:
        return "bg-gray-500/15 text-gray-400 border-gray-500/30";
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "Unknown";

    return new Date(timestamp).toLocaleString();
  };

  const severityCounts = {
    critical: events.filter(
      (e) => e.severity?.toLowerCase() === "critical"
    ).length,
    high: events.filter(
      (e) => e.severity?.toLowerCase() === "high"
    ).length,
    medium: events.filter(
      (e) => e.severity?.toLowerCase() === "medium"
    ).length,
    low: events.filter(
      (e) => e.severity?.toLowerCase() === "low"
    ).length,
  };

  return (
    <div className="flex min-h-screen bg-[#0b1120]">
      <Sidebar />

      <main className="flex-1 p-8 min-w-0">
        {/* Header */}
        <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Security Alerts
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Monitor and investigate endpoint security findings
            </p>
          </div>

          <button
            onClick={() => {
              setLoading(true);
              fetchEvents();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </header>

        {/* Summary cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          {[
            {
              label: "Critical",
              value: severityCounts.critical,
              icon: ShieldAlert,
              color: "text-red-400",
            },
            {
              label: "High",
              value: severityCounts.high,
              icon: AlertTriangle,
              color: "text-orange-400",
            },
            {
              label: "Medium",
              value: severityCounts.medium,
              icon: ShieldAlert,
              color: "text-yellow-400",
            },
            {
              label: "Low",
              value: severityCounts.low,
              icon: Monitor,
              color: "text-blue-400",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="bg-[#111c30] border border-gray-800 rounded-xl p-5"
              >
                <div className="flex justify-between items-center">
                  <p className="text-sm text-gray-400">
                    {item.label} Findings
                  </p>
                  <Icon size={20} className={item.color} />
                </div>

                <p className="text-2xl font-bold text-white mt-3">
                  {loading ? "..." : item.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Search and filters */}
        <div className="bg-[#111c30] border border-gray-800 rounded-xl p-5 mb-6">
          <div className="flex flex-wrap gap-4">
            <div className="relative flex-1 min-w-[220px]">
              <Search
                size={18}
                className="absolute left-3 top-3 text-gray-500"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search event, endpoint or path..."
                className="w-full bg-[#0b1120] border border-gray-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={17} className="text-gray-400" />

              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="bg-[#0b1120] border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white"
              >
                <option value="All">All Severities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <select
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="bg-[#0b1120] border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white"
            >
              <option value="All">All Actions</option>
              <option value="created">Created</option>
              <option value="modified">Modified</option>
              <option value="deleted">Deleted</option>
            </select>
          </div>
        </div>

        {/* Findings table */}
        <div className="bg-[#111c30] border border-gray-800 rounded-xl p-5">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Security Findings
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {filteredEvents.length} displayed of {total} indexed findings
                (latest records retrieved)
              </p>
            </div>

            <span className="text-xs text-green-400">
              ● Live Wazuh data
            </span>
          </div>

          {loading ? (
            <p className="text-gray-400 py-8 text-center">
              Loading security findings...
            </p>
          ) : error ? (
            <p className="text-red-400 py-8 text-center">{error}</p>
          ) : filteredEvents.length === 0 ? (
            <p className="text-gray-400 py-8 text-center">
              No findings match your filters.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-gray-500 border-b border-gray-800">
                  <tr>
                    <th className="py-3 pr-4">Event</th>
                    <th className="pr-4">Path / Registry</th>
                    <th className="pr-4">Endpoint</th>
                    <th className="pr-4">Severity</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEvents.map((event) => (
                    <tr
                      key={event.id}
                      className="border-b border-gray-800 hover:bg-[#1a263a]"
                    >
                      <td className="py-4 pr-4 text-gray-200 capitalize">
                        {event.action || "Unknown"}{" "}
                        {Array.isArray(event.category)
                          ? event.category.join(", ")
                          : event.category || "event"}
                      </td>

                      <td className="text-gray-400 pr-4 min-w-[250px]">
                        <p className="break-all">{event.path}</p>
                      </td>

                      <td className="text-gray-300 pr-4">
                        {event.agent}
                      </td>

                      <td className="pr-4">
                        <span
                          className={`inline-block px-2 py-1 rounded-md border text-xs capitalize ${getSeverityStyle(
                            event.severity
                          )}`}
                        >
                          {event.severity || "Unknown"}
                        </span>
                      </td>

                      <td className="text-gray-400 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          <Clock size={14} />
                          {formatTime(event.timestamp)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
