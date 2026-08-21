
import axios from "axios";


export const BASE_URL = "http://127.0.0.1:8000/";

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const getOrgIdFromToken = () => {
  return localStorage.getItem("org_id");
};
