//clipboardRoutes.js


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
              { term: { "event.dataset": "securewatch" } },
              { term: { "wazuh.agent.id": "001" } },
              {
                terms: {
                  "event.code": ["2001", "2002"]
                }
              }
            ]
          }
        }
      }
    );

    const events = result.hits.map((hit) => {
      const source = hit._source;
      const eventCode = String(source.event?.code || "");

      return {
        id: hit._id,
        eventId: eventCode,
        action: eventCode === "2001" ? "COPY" : "PASTE",
        agent: source.wazuh?.agent?.name || "Unknown",
        agentId: source.wazuh?.agent?.id || "Unknown",
        computer: source.host?.name || "Unknown",
        timestamp: source["@timestamp"],
        source: "SecureWatchClipboard",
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
      "Clipboard API error:",
      error.response?.data || error.message
    );

    res.status(500).json({
      success: false,
      message: "Unable to fetch clipboard events"
    });
  }
});

export default router;
