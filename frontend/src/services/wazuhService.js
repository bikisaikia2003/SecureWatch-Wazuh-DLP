
import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

export const getAgents = async () => {
  const response = await API.get("/agents");
  return response.data.data.affected_items;
};
