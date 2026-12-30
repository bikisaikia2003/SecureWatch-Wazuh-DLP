//USBMonitoring.jsx


import { useEffect, useState } from "react";
import {
  Usb,
  Plug,
  Unplug,
  Activity,
  RefreshCw,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";
import { getUsbEvents } from "../services/usbService";

export default function USBMonitoring() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsbEvents = async () => {
    try {
      setError("");
      const result = await getUsbEvents(filter, 100);
      setEvents(result.events);
      setTotal(result.total);
    } catch (err) {
      console.error("USB events error:", err);
      setError("Unable to fetch USB monitoring events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchUsbEvents();

    const interval = setInterval(fetchUsbEvents, 30000);
    return () => clearInterval(interval);
  }, [filter]);

  const connected = events.filter(
    (event) => event.eventType === "usb_connected"
  ).length;

  const disconnected = events.filter(
    (event) => event.eventType === "usb_disconnected"
  ).length;

  const formatDate = (timestamp) =>
    new Date(timestamp).toLocaleString();

  return (
    <div className="flex min-h-screen bg-[#0b1120]">
      <Sidebar />

      <main className="flex-1 p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">
              USB Device Monitoring
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Monitor USB device connection and disconnection activity
            </p>
          </div>

          <button
            onClick={fetchUsbEvents}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <StatCard
            title="Total USB Events"
            value={loading ? "..." : total}
            subtitle="Indexed USB events"
            icon={Activity}
          />

          <StatCard
            title="USB Connections"
            value={loading ? "..." : connected}
            subtitle="Connection events in results"
            icon={Plug}
          />

          <StatCard
            title="USB Disconnections"
            value={loading ? "..." : disconnected}
            subtitle="Disconnection events in results"
            icon={Unplug}
          />
        </div>

        <section className="mt-8 bg-[#111c30] border border-gray-800 rounded-xl p-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-lg font-semibold text-white">
              USB Activity History
            </h2>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-[#0b1120] border border-gray-700 rounded-lg px-3 py-2 text-gray-300"
            >
              <option value="all">All Events</option>
              <option value="connected">Connected</option>
              <option value="disconnected">Disconnected</option>
            </select>
          </div>

          {loading ? (
            <p className="text-gray-400">Loading USB events...</p>
          ) : error ? (
            <p className="text-red-400">{error}</p>
          ) : events.length === 0 ? (
            <p className="text-gray-400">No USB events found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-gray-400 border-b border-gray-700">
                  <tr>
                    <th className="py-3">Device</th>
                    <th>Endpoint</th>
                    <th>Activity</th>
                    <th>Timestamp</th>
                    <th>Event ID</th>
                  </tr>
                </thead>

                <tbody>
                  {events.map((event) => (
                    <tr
                      key={event.id}
                      className="border-b border-gray-800 text-gray-300"
                    >
                      <td className="py-4">
                        <div className="flex items-center gap-2">
                          <Usb size={17} className="text-blue-400" />
                          {event.deviceName}
                        </div>
                      </td>

                      <td>{event.agent}</td>

                      <td>
                        <span
                          className={`px-2 py-1 rounded text-xs ${
                            event.eventType === "usb_connected"
                              ? "bg-green-500/10 text-green-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {event.eventType === "usb_connected"
                            ? "Connected"
                            : "Disconnected"}
                        </span>
                      </td>

                      <td>{formatDate(event.timestamp)}</td>
                      <td>{event.eventCode}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
