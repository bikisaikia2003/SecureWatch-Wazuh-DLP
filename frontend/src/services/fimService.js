//firmService.js


import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

export const getFimEvents = async (type = "all", size = 100) => {
  const response = await API.get("/fim-events", {
    params: {
      type,
      size,
    },
  });

  return {
    total: response.data.total || 0,
    events: response.data.data || [],
  };
};
