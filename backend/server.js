//server.js

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";
import https from "https";
import fimRoutes from "./routes/fimRoutes.js";
import usbRoutes from "./routes/usbRoutes.js";
import keyloggerRoutes from "./routes/keyloggerRoutes.js";
import clipboardRoutes from "./routes/clipboardRoutes.js";

dotenv.config();

const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
app.use("/api/fim-events", fimRoutes);
app.use("/api/usb-events", usbRoutes);
app.use("/api/keylogger/alerts", keyloggerRoutes);
app.use("/api/clipboard-events", clipboardRoutes);
// For this local lab only: Wazuh uses a self-signed certificate.
// Later, we can configure proper CA certificate verification.
const httpsAgent = new https.Agent({
  rejectUnauthorized: false,
});

const wazuh = axios.create({
  baseURL: process.env.WAZUH_API_URL,
  httpsAgent,
  timeout: 15000,
});

async function getWazuhToken() {
  const response = await wazuh.post(
    "/security/user/authenticate?raw=true",
    null,
    {
      auth: {
        username: process.env.WAZUH_API_USERNAME,
        password: process.env.WAZUH_API_PASSWORD,
      },
    }
  );

  const token =
    typeof response.data === "string"
      ? response.data.trim()
      : response.data.data?.token;

  if (!token) {
    throw new Error("Wazuh authentication did not return a token");
  }

  return token;
}

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Wazuh DLP Backend is running",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    service: "Wazuh DLP API",
    status: "running",
  });
});

// Fetch actual agents from Wazuh
app.get("/api/agents", async (req, res) => {
  try {
    const token = await getWazuhToken();

    const response = await wazuh.get("/agents?limit=500", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    res.json({
      success: true,
      message: "Agents fetched successfully",
      data: response.data.data,
    });
  } catch (error) {
    console.error(
      "Wazuh API error:",
      error.response?.data || error.message
    );

    res.status(error.response?.status || 500).json({
      success: false,
      message: "Unable to fetch Wazuh agents",
      error: error.response?.data || error.message,
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});
