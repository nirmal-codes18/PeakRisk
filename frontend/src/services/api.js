
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getMountainCount = () => api.get("/mountains/count");
export const getExpeditionCount = () => api.get("/expeditions/count");
export const getMemberCount = () => api.get("/members/count");
export const getExpeditionSuccessRate = () => api.get("/expeditions/success-rate");
export const getRegionStatistics = () => api.get("/mountains/region-statistics");
export const getExpeditionYearStatistics = () => api.get("/expeditions/year-statistics");
export const getSuccessfulExpeditionYearStatistics = () => api.get("/expeditions/successful/year-statistics");
export const getExpeditionSeasonStatistics = () => api.get("/expeditions/season-statistics");
export const getExpeditionDeaths = () => api.get("/expeditions/deaths");

export default api;
