//usbRoutes.js
import express from "express";
import { searchIndexer } from "../services/indexerService.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const { size = 100, type = "all" } = req.query;

    const filters = [
      { term: { "event.dataset": "securewatch" } },
      { term: { "wazuh.agent.id": "001" } },
    ];

    if (type === "connected") {
      filters.push({ term: { "event.code": "1001" } });
    }

    if (type === "disconnected") {
      filters.push({ term: { "event.code": "1002" } });
    }

    const result = await searchIndexer(
      ".ds-wazuh-events-v5-system-activity-000001",
      {
        size: Math.min(Number(size) || 100, 500),
        sort: [{ "@timestamp": { order: "desc" } }],
        query: {
          bool: {
            filter: filters,
          },
        },
      }
    );

    const events = result.hits.map((hit) => {
      const source = hit._source;

      let usbData = {};

      // Extract JSON payload from the Windows event XML.
      const original = source.event?.original || "";
      const match = original.match(/<Data>(\{.*?\})<\/Data>/);

      if (match) {
        try {
          usbData = JSON.parse(match[1]);
        } catch (error) {
          console.error("USB payload parsing error:", error.message);
        }
      }

      return {
        id: hit._id,
        agent: source.wazuh?.agent?.name || "Unknown",
        agentId: source.wazuh?.agent?.id || "Unknown",
        timestamp: source["@timestamp"],
        eventCode: source.event?.code || "Unknown",
        eventType: usbData.event_type || "Unknown",
        deviceName: usbData.device_name || "Unknown",
        instanceId: usbData.instance_id || "Unknown",
        computer: usbData.computer || source.host?.name || "Unknown",
        dataset: source.event?.dataset || "Unknown",
      };
    });

    res.json({
      success: true,
      total: result.total?.value ?? result.total,
      data: events,
    });
  } catch (error) {
    console.error("USB API error:", error.response?.data || error.message);

    res.status(500).json({
      success: false,
      message: "Unable to fetch USB events",
    });
  }
});

export default router;
