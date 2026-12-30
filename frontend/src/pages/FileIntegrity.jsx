//FileIntegrity.jsx


import { useEffect, useMemo, useState } from "react";
import {
  FileSearch,
  RefreshCw,
  Search,
  FilePlus,
  FilePen,
  FileX,
  Clock,
  Monitor,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import { getFimEvents } from "../services/fimService";

export default function FileIntegrity() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("All");

  const fetchEvents = async () => {
    try {
      const result = await getFimEvents("file", 100);

      const allEvents = result.events || [];

      // Keep file events only; exclude registry events.
      const fileEvents = allEvents.filter((event) => {
        const category = Array.isArray(event.category)
          ? event.category
          : [event.category];

        return category.some(
          (item) => item?.toLowerCase() === "file"
        );
      });

      setEvents(fileEvents);
      setTotal(fileEvents.length);
      setError("");
    } catch (err) {
      console.error("File integrity error:", err);
      setError("Unable to retrieve file integrity events.");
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
      const searchText = [
        event.title,
        event.action,
        event.path,
        event.agent,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(
        search.toLowerCase()
      );

      const matchesAction =
        action === "All" ||
        event.action?.toLowerCase() === action.toLowerCase();

      return matchesSearch && matchesAction;
    });
  }, [events, search, action]);

  const counts = {
    created: events.filter(
      (event) => event.action?.toLowerCase() === "created"
    ).length,
    modified: events.filter(
      (event) => event.action?.toLowerCase() === "modified"
    ).length,
    deleted: events.filter(
      (event) => event.action?.toLowerCase() === "deleted"
    ).length,
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "Unknown";

    const date = new Date(timestamp);

    return Number.isNaN(date.getTime())
      ? "Unknown"
      : date.toLocaleString();
  };

  const getActionStyle = (value) => {
    switch (value?.toLowerCase()) {
      case "created":
        return "text-blue-400 bg-blue-500/10";
      case "modified":
        return "text-yellow-400 bg-yellow-500/10";
      case "deleted":
        return "text-red-400 bg-red-500/10";
      default:
        return "text-gray-400 bg-gray-500/10";
    }
  };

  const getActionIcon = (value) => {
    switch (value?.toLowerCase()) {
      case "created":
        return FilePlus;
      case "modified":
        return FilePen;
      case "deleted":
        return FileX;
      default:
        return FileSearch;
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0b1120]">
      <Sidebar />

      <main className="flex-1 min-w-0 p-8">
        {/* Header */}
        <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">
              File Integrity Monitoring
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Track file creation, modification and deletion on endpoints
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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          {[
            {
              label: "Files Created",
              value: counts.created,
              icon: FilePlus,
              color: "text-blue-400",
            },
            {
              label: "Files Modified",
              value: counts.modified,
              icon: FilePen,
              color: "text-yellow-400",
            },
            {
              label: "Files Deleted",
              value: counts.deleted,
              icon: FileX,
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

        {/* Search and filter */}
        <div className="bg-[#111c30] border border-gray-800 rounded-xl p-5 mb-6">
          <div className="flex flex-wrap gap-4">
            <div className="relative flex-1 min-w-[220px]">
              <Search
                size={18}
                className="absolute left-3 top-3 text-gray-500"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search file path or endpoint..."
                className="w-full bg-[#0b1120] border border-gray-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={action}
              onChange={(e) => setAction(e.target.value)}
              className="bg-[#0b1120] border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white"
            >
              <option value="All">All File Actions</option>
              <option value="created">Created</option>
              <option value="modified">Modified</option>
              <option value="deleted">Deleted</option>
            </select>
          </div>
        </div>

        {/* File events */}
        <div className="bg-[#111c30] border border-gray-800 rounded-xl p-5">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
            <div>
              <h2 className="text-lg font-semibold text-white">
                File Activity History
              </h2>

              <p className="text-xs text-gray-500 mt-1">
                {filteredEvents.length} displayed of {total} file events
                in the latest retrieved records
              </p>
            </div>

            <span className="text-xs text-green-400">
              ● Live Wazuh data
            </span>
          </div>

          {loading ? (
            <p className="text-gray-400 text-center py-8">
              Loading file events...
            </p>
          ) : error ? (
            <p className="text-red-400 text-center py-8">{error}</p>
          ) : filteredEvents.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No file events match your filters.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-gray-500 border-b border-gray-800">
                  <tr>
                    <th className="py-3 pr-4">Action</th>
                    <th className="pr-4">File Path</th>
                    <th className="pr-4">Endpoint</th>
                    <th className="pr-4">Severity</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEvents.map((event) => {
                    const Icon = getActionIcon(event.action);

                    return (
                      <tr
                        key={event.id}
                        className="border-b border-gray-800 hover:bg-[#1a263a]"
                      >
                        <td className="py-4 pr-4">
                          <span
                            className={`inline-flex items-center gap-2 px-2 py-1 rounded-md capitalize ${getActionStyle(event.action)}`}
                          >
                            <Icon size={14} />
                            {event.action || "Unknown"}
                          </span>
                        </td>

                        <td className="text-gray-300 pr-4 min-w-[280px]">
                          <p className="break-all">
                            {event.path || "Unknown path"}
                          </p>
                        </td>

                        <td className="text-gray-300 pr-4">
                          <span className="inline-flex items-center gap-2">
                            <Monitor size={14} />
                            {event.agent || "Unknown"}
                          </span>
                        </td>

                        <td className="text-gray-400 pr-4 capitalize">
                          {event.severity || "Unknown"}
                        </td>

                        <td className="text-gray-400 whitespace-nowrap">
                          <span className="inline-flex items-center gap-2">
                            <Clock size={14} />
                            {formatTime(event.timestamp)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
