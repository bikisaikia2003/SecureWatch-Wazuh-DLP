//ClipboardMonitoring.jsx


import { useEffect, useState } from "react";
import {
  Clipboard,
  Copy,
  ClipboardPaste,
  Activity,
  RefreshCw,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";
import { getClipboardEvents } from "../services/clipboardService";

export default function ClipboardMonitoring() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchClipboardEvents = async () => {
    try {
      setError("");

      const result = await getClipboardEvents(100);

      setEvents(result.events);
      setTotal(result.total);
    } catch (err) {
      console.error("Clipboard events error:", err);
      setError("Unable to fetch clipboard monitoring events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchClipboardEvents();

    const interval = setInterval(fetchClipboardEvents, 30000);

    return () => clearInterval(interval);
  }, []);

  const copyCount = events.filter(
    (event) => event.action === "COPY"
  ).length;

  const pasteCount = events.filter(
    (event) => event.action === "PASTE"
  ).length;

  const filteredEvents =
    filter === "all"
      ? events
      : events.filter((event) => event.action === filter);

  const formatDate = (timestamp) =>
    new Date(timestamp).toLocaleString();

  return (
    <div className="flex min-h-screen bg-[#0b1120]">
      <Sidebar />

      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Clipboard Monitoring
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Monitor copy and paste shortcut activity on your endpoint.
            </p>
          </div>

          <button
            onClick={() => {
              setLoading(true);
              fetchClipboardEvents();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <StatCard
            title="Total Clipboard Events"
            value={loading ? "..." : total}
            subtitle="Total indexed events"
            icon={Activity}
          />

          <StatCard
            title="Copy Activities"
            value={loading ? "..." : copyCount}
            subtitle="Ctrl + C detected"
            icon={Copy}
          />

          <StatCard
            title="Paste Activities"
            value={loading ? "..." : pasteCount}
            subtitle="Ctrl + V detected"
            icon={ClipboardPaste}
          />
        </div>

        <section className="mt-8 bg-[#111c30] border border-gray-800 rounded-xl p-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-lg font-semibold text-white">
              Clipboard Activity History
            </h2>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-[#0b1120] border border-gray-700 rounded-lg px-3 py-2 text-gray-300"
            >
              <option value="all">All Activities</option>
              <option value="COPY">Copy</option>
              <option value="PASTE">Paste</option>
            </select>
          </div>

          {loading ? (
            <p className="text-gray-400">
              Loading clipboard events...
            </p>
          ) : error ? (
            <p className="text-red-400">{error}</p>
          ) : filteredEvents.length === 0 ? (
            <p className="text-gray-400">
              No clipboard events found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-gray-400 border-b border-gray-700">
                  <tr>
                    <th className="py-3">Activity</th>
                    <th>Endpoint</th>
                    <th>Event ID</th>
                    <th>Source</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEvents.map((event) => (
                    <tr
                      key={event.id}
                      className="border-b border-gray-800 text-gray-300"
                    >
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          {event.action === "COPY" ? (
                            <Copy
                              size={17}
                              className="text-blue-400"
                            />
                          ) : (
                            <ClipboardPaste
                              size={17}
                              className="text-purple-400"
                            />
                          )}

                          <span
                            className={
                              event.action === "COPY"
                                ? "text-blue-400"
                                : "text-purple-400"
                            }
                          >
                            {event.action}
                          </span>
                        </div>
                      </td>

                      <td>{event.agent}</td>
                      <td>{event.eventId}</td>
                      <td>{event.source}</td>
                      <td>{formatDate(event.timestamp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="mt-4 text-xs text-gray-500">
          Monitoring records Ctrl + C and Ctrl + V shortcut activity.
          Clipboard contents and actual typed keys are not collected.
        </p>
      </main>
    </div>
  );
}
