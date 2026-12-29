//Reports.jsx


import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Download,
  RefreshCw,
  Search,
  FileSpreadsheet,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import { getFimEvents } from "../services/fimService";

export default function Reports() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchEvents = async () => {
    try {
      const result = await getFimEvents();
      setEvents(result.events || []);
      setError("");
    } catch (err) {
      console.error("Report data error:", err);
      setError("Unable to retrieve report data.");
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
      const text = [
        event.title,
        event.action,
        event.path,
        event.agent,
        event.severity,
        event.category,
      ]
        .flat()
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return text.includes(search.toLowerCase());
    });
  }, [events, search]);

  const counts = {
    created: events.filter(
      (e) => e.action?.toLowerCase() === "created"
    ).length,
    modified: events.filter(
      (e) => e.action?.toLowerCase() === "modified"
    ).length,
    deleted: events.filter(
      (e) => e.action?.toLowerCase() === "deleted"
    ).length,
  };

  const downloadCSV = () => {
    const headers = [
      "Event ID",
      "Event",
      "Category",
      "File or Registry Path",
      "Endpoint",
      "Agent ID",
      "Severity",
      "Timestamp",
    ];

    const rows = filteredEvents.map((event) => [
      event.id,
      event.action,
      Array.isArray(event.category)
        ? event.category.join(", ")
        : event.category,
      event.path,
      event.agent,
      event.agentId,
      event.severity,
      event.timestamp,
    ]);

    // Escape CSV values safely.
    const escapeCSV = (value) => {
      const text = String(value ?? "");
      return `"${text.replace(/"/g, '""')}"`;
    };

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `securewatch-report-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex min-h-screen bg-[#0b1120]">
      <Sidebar />

      <main className="flex-1 min-w-0 p-8">
        {/* Header */}
        <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Reports
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Review and export endpoint monitoring activity
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setLoading(true);
                fetchEvents();
              }}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:bg-gray-800 text-sm"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              onClick={downloadCSV}
              disabled={loading || filteredEvents.length === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>
        </header>

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          {[
            {
              label: "Retrieved Findings",
              value: events.length,
              icon: FileText,
              color: "text-blue-400",
            },
            {
              label: "Files Created",
              value: counts.created,
              icon: FileSpreadsheet,
              color: "text-green-400",
            },
            {
              label: "Files Modified",
              value: counts.modified,
              icon: FileText,
              color: "text-yellow-400",
            },
            {
              label: "Files Deleted",
              value: counts.deleted,
              icon: FileText,
              color: "text-red-400",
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
                    {item.label}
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

        {/* Report table */}
        <div className="bg-[#111c30] border border-gray-800 rounded-xl p-5">
          <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Monitoring Activity Report
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {filteredEvents.length} records displayed from the latest
                retrieved findings
              </p>
            </div>

            <span className="text-xs text-green-400">
              ● Live Wazuh data
            </span>
          </div>

          <div className="relative mb-5">
            <Search
              size={18}
              className="absolute left-3 top-3 text-gray-500"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search report records..."
              className="w-full bg-[#0b1120] border border-gray-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          {loading ? (
            <p className="text-gray-400 text-center py-8">
              Loading report data...
            </p>
          ) : error ? (
            <p className="text-red-400 text-center py-8">
              {error}
            </p>
          ) : filteredEvents.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No report records found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-gray-500 border-b border-gray-800">
                  <tr>
                    <th className="py-3 pr-4">Event</th>
                    <th className="pr-4">Category</th>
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
                        {event.action || "Unknown"}
                      </td>

                      <td className="text-gray-400 pr-4">
                        {Array.isArray(event.category)
                          ? event.category.join(", ")
                          : event.category || "Unknown"}
                      </td>

                      <td className="text-gray-400 pr-4 min-w-[250px] break-all">
                        {event.path || "Unknown"}
                      </td>

                      <td className="text-gray-300 pr-4">
                        {event.agent || "Unknown"}
                      </td>

                      <td className="text-gray-400 pr-4 capitalize">
                        {event.severity || "Unknown"}
                      </td>

                      <td className="text-gray-400 whitespace-nowrap">
                        {event.timestamp
                          ? new Date(event.timestamp).toLocaleString()
                          : "Unknown"}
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
