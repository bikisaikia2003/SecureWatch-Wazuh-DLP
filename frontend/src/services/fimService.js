//firmService.js

import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

export const getFimEvents = async () => {
  const response = await API.get("/fim-events");

  return {
    total: response.data.total || 0,
    events: response.data.data || [],
  };
};