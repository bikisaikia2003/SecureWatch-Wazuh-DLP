//keyloggerRoutes.js


import express from "express";
import { searchIndexer } from "../services/indexerService.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const size = Math.min(Number(req.query.size) || 100, 500);

    const result = await searchIndexer(
      ".ds-wazuh-events-v5-system-activity-000001",
      {
        size,
        sort: [{ "@timestamp": { order: "desc" } }],
        query: {
          bool: {
            filter: [
              { term: { "event.dataset": "sysmon" } },
              { term: { "event.code": "1" } },
              { term: { "wazuh.agent.id": "001" } },
              {
                wildcard: {
                  "process.name": {
                    value: "*keylog*",
                    case_insensitive: true
                  }
                }
              }
            ]
          }
        }
      }
    );

    const events = result.hits.map((hit) => {
      const source = hit._source;

      return {
        id: hit._id,
        agent: source.wazuh?.agent?.name || source.host?.name || "Unknown",
        agentId: source.wazuh?.agent?.id || "001",
        timestamp: source["@timestamp"],
        processName: source.process?.name || "Unknown",
        executable: source.process?.executable || "Not available",
        commandLine: source.process?.command_line || "Not available",
        parentProcess: source.process?.parent?.name || "Unknown",
        pid: source.process?.pid || null,
        username: source.user?.name || "Unknown",
        severity: "Medium",
        status: "Detected",
        dataset: source.event?.dataset || "Unknown"
      };
    });

    res.json({
      success: true,
      total: result.total?.value ?? result.total,
      data: events
    });

  } catch (error) {
    console.error(
      "Keylogger API error:",
      error.response?.data || error.message
    );

    res.status(500).json({
      success: false,
      message: "Unable to fetch keylogger events"
    });
  }
});

export default router;
