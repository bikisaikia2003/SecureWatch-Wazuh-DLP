
import express from "express";
import { searchIndexer } from "../services/indexerService.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const result = await searchIndexer(
      ".ds-wazuh-findings-v5-system-activity-000001",
      {
        size: 50,
        sort: [{ "@timestamp": { order: "desc" } }],
        query: {
          bool: {
            filter: [
              { term: { "event.dataset": "wazuh.fim" } },
              { term: { "wazuh.agent.id": "001" } }
            ]
          }
        }
      }
    );

    const events = result.hits.map((hit) => {
      const source = hit._source;

      return {
        id: hit._id,
        agent: source.wazuh?.agent?.name || "Unknown",
        agentId: source.wazuh?.agent?.id || "Unknown",
        timestamp: source["@timestamp"],
        action: source.event?.action || "Unknown",
        category: source.event?.category || [],
        path:
          source.file?.path ||
          source.registry?.path ||
          source.registry?.key ||
          "Not available",
        severity: source.wazuh?.rule?.level || "Unknown",
        title: source.wazuh?.rule?.title || "FIM event",
        dataset: source.event?.dataset || "Unknown",
      };
    });

    res.json({
      success: true,
      total: result.total?.value ?? result.total,
      data: events,
    });
  } catch (error) {
    console.error("FIM API error:", error.response?.data || error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch FIM findings",
    });
  }
});

export default router;
