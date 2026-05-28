// Useful for tips on axios/config defaults/interceptors/handling errors: https://axios-http.com/docs/api_intro

// Import Axios:
// (used for making HTTP requests)
import axios from "axios";
// Import Async Storage:
// (used due to React Native not using sessionStorage)
import AsyncStorage from "@react-native-async-storage/async-storage";

// ================================================================= //

// Define the BASE_URL for the API:
const BASE_URL = "https://api.berriedevelopment.io";

// Create axios instance with BASE_URL (and timeout):
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000, // 10 seconds
});

// ================================================================= //

// REQUEST interceptor to add auth token to all requests:
api.interceptors.request.use(

  async (config) => {
    // Get jwtToken from AsyncStorage:
    const token = await AsyncStorage.getItem("jwtToken");
    // If token exists, add to config authorization config header:
    if (token) {
      config.headers.authorization = `Bearer ${token}`;
      console.log("Adding token to Authorization header...");
    }
    // Return the config (with or without token):
    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);

// ================================================================= //

// RESPONSE interceptor for error handling:
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      error.userMessage = "Session expired. Please login again.";
    } else if (error.response?.status === 403) {
      error.userMessage = "Access denied.";
    } else if (error.response?.status === 404) {
      error.userMessage = "Resource not found.";
    } else if (error.request) {
      error.userMessage = "Network error. Please check your connection.";
    } else {
      error.userMessage = "An unexpected error occurred.";
    }

    return Promise.reject(error);
  }
);

// ================================================================= //

export default api;