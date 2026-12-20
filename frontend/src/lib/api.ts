import axios from "axios";
import { useAuth0 } from "@auth0/auth0-react";

export const BACKEND_URL = (
  import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export const API_URL = `${BACKEND_URL}/api`;

const API = axios.create({
  baseURL: BACKEND_URL,
});

// Custom hook to attach token automatically
export const useApi = () => {
  const { getAccessTokenSilently } = useAuth0();

  API.interceptors.request.use(async (config) => {
    try {
      const token = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
        },
      });

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (err) {
      console.warn("token error:", err);
    }

    return config;
  });

  return API;
};

export default API;
