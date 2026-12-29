//Dashboard.jsx


import { useEffect, useState } from "react";

import {
  Monitor,
  ShieldAlert,
  FileCheck,
  Activity,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";
import AlertTable from "../components/AlertTable";

import { getAgents } from "../services/wazuhService";
import { getFimEvents } from "../services/fimService";

export default function Dashboard() {
  const [agents, setAgents] = useState([]);
  const [fimEvents, setFimEvents] = useState([]);
  const [fimTotal, setFimTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fimError, setFimError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [agentResult, fimResult] = await Promise.allSettled([
          getAgents(),
          getFimEvents(),
        ]);

        if (agentResult.status === "fulfilled") {
          setAgents(agentResult.value || []);
        } else {
          console.error("Agent API error:", agentResult.reason);
          setError("Unable to connect to Wazuh agents");
        }

        if (fimResult.status === "fulfilled") {
          setFimEvents(fimResult.value.events);
          setFimTotal(fimResult.value.total);
        } else {
          console.error("FIM API error:", fimResult.reason);
          setFimError("Unable to fetch FIM findings");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();

    // Refresh dashboard data every 30 seconds.
    const interval = setInterval(fetchDashboardData, 30000);

    return () => clearInterval(interval);
  }, []);

  const activeAgents = agents.filter(
    (agent) => agent.status === "active"
  );

  return (
    <div className="flex min-h-screen bg-[#0b1120]">
      <Sidebar />

      <main className="flex-1 p-8">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Security Dashboard
            </h1>

            <p className="text-sm text-gray-500 mt-1">
              Endpoint monitoring and data protection overview
            </p>
          </div>

          <div className="text-sm">
            {loading ? (
              <span className="text-yellow-400">
                ● Connecting...
              </span>
            ) : error ? (
              <span className="text-red-400">
                ● Agent connection issue
              </span>
            ) : (
              <span className="text-green-400">
                ● Monitoring active
              </span>
            )}
          </div>
        </header>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            title="Active Endpoints"
            value={loading ? "..." : activeAgents.length}
            subtitle="Connected Wazuh agents"
            icon={Monitor}
          />

          <StatCard
            title="FIM Findings"
            value={loading || fimError ? "..." : fimTotal}
            subtitle="Total indexed findings"
            icon={ShieldAlert}
          />

          <StatCard
            title="Recent FIM Events"
            value={loading || fimError ? "..." : fimEvents.length}
            subtitle="Latest findings retrieved"
            icon={FileCheck}
          />

          <StatCard
            title="Monitoring Status"
            value={
              loading
                ? "..."
                : error || fimError
                ? "Partial"
                : "Active"
            }
            subtitle="Wazuh monitoring services"
            icon={Activity}
          />
        </div>

        {/* Connected endpoints */}
        <div className="mt-8 bg-[#111c30] border border-gray-800 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            Connected Endpoints
          </h2>

          {loading ? (
            <p className="text-gray-400">
              Loading Wazuh agents...
            </p>
          ) : error ? (
            <p className="text-red-400">{error}</p>
          ) : agents.length === 0 ? (
            <p className="text-gray-400">
              No Wazuh agents found.
            </p>
          ) : (
            <div className="space-y-3">
              {agents.map((agent) => (
                <div
                  key={agent.id}
                  className="flex justify-between items-center bg-[#0b1120] rounded-lg p-4"
                >
                  <div>
                    <p className="text-white font-medium">
                      {agent.name}
                    </p>

                    <p className="text-sm text-gray-500">
                      Agent ID: {agent.id} | IP: {agent.ip}
                    </p>
                  </div>

                  <span
                    className={`text-sm font-medium ${
                      agent.status === "active"
                        ? "text-green-400"
                        : "text-red-400"
                    }`}
                  >
                    ● {agent.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live FIM findings */}
        <div className="mt-8">
          <AlertTable
            events={fimEvents}
            loading={loading}
            error={fimError}
          />
        </div>
      </main>
    </div>
  );
}
