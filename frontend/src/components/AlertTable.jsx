//AlertTable.jsx


export default function AlertTable({
  events = [],
  loading = false,
  error = "",
}) {
  const formatTime = (timestamp) => {
    if (!timestamp) return "Unknown";

    return new Date(timestamp).toLocaleString();
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case "high":
      case "critical":
        return "text-red-400";

      case "medium":
        return "text-yellow-400";

      case "low":
        return "text-blue-400";

      default:
        return "text-gray-400";
    }
  };

  const formatAction = (action, category) => {
    const type = Array.isArray(category)
      ? category.join(", ")
      : category || "unknown";

    return `${type} ${action || "event"}`;
  };

  return (
    <div className="bg-[#111827] border border-gray-800 rounded-xl p-5 mt-6">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-lg font-semibold text-white">
          Recent FIM Findings
        </h2>

        <span className="text-xs text-green-400">
          ● Live Wazuh data
        </span>
      </div>

      {loading ? (
        <p className="text-gray-400 py-6">
          Loading FIM findings...
        </p>
      ) : error ? (
        <p className="text-red-400 py-6">{error}</p>
      ) : events.length === 0 ? (
        <p className="text-gray-400 py-6">
          No FIM findings available.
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
                <th>Time</th>
              </tr>
            </thead>

            <tbody>
              {events.map((event) => (
                <tr
                  key={event.id}
                  className="border-b border-gray-800 hover:bg-[#1a263a]"
                >
                  <td className="py-4 pr-4 text-gray-200 capitalize">
                    {formatAction(event.action, event.category)}
                  </td>

                  <td className="text-gray-400 pr-4 max-w-xs">
                    <p className="break-all">
                      {event.path}
                    </p>
                  </td>

                  <td className="text-gray-300 pr-4">
                    {event.agent}
                  </td>

                  <td
                    className={`capitalize pr-4 font-medium ${getSeverityColor(
                      event.severity
                    )}`}
                  >
                    {event.severity}
                  </td>

                  <td className="text-gray-400 whitespace-nowrap">
                    {formatTime(event.timestamp)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
