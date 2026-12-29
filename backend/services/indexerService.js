
// import axios from "axios";
// import https from "https";

// const indexer = axios.create({
//   baseURL: process.env.WAZUH_INDEXER_URL,
//   httpsAgent: new https.Agent({
//     rejectUnauthorized: false,
//   }),
//   auth: {
//     username: process.env.WAZUH_INDEXER_USERNAME,
//     password: process.env.WAZUH_INDEXER_PASSWORD,
//   },
//   timeout: 20000,
// });

// export async function searchIndexer(index, query) {
//   const response = await indexer.post(`/${index}/_search`, query);
//   return response.data.hits;
// }

//indexerService.js

import "dotenv/config";
import axios from "axios";
import https from "https";

const indexerUrl = process.env.WAZUH_INDEXER_URL?.trim();

console.log("Indexer URL:", JSON.stringify(indexerUrl));
console.log("Username loaded:", Boolean(process.env.WAZUH_INDEXER_USERNAME));
console.log("Password loaded:", Boolean(process.env.WAZUH_INDEXER_PASSWORD));

if (!indexerUrl || !URL.canParse(indexerUrl)) {
  throw new Error("Invalid or missing WAZUH_INDEXER_URL in backend/.env");
}

const indexer = axios.create({
  baseURL: indexerUrl,
  httpsAgent: new https.Agent({
    rejectUnauthorized: false,
  }),
  auth: {
    username: process.env.WAZUH_INDEXER_USERNAME,
    password: process.env.WAZUH_INDEXER_PASSWORD,
  },
  timeout: 20000,
});

export async function searchIndexer(index, query) {
  const response = await indexer.post(`/${index}/_search`, query);
  return response.data.hits;
}