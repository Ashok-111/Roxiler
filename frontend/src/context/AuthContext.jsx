import React, { createContext, useState, useEffect, useContext } from "react";
import axios from "axios";

// Create the context
const AuthContext = createContext();

// Custom hook for consuming context
export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [authUser, setAuthUser] = useState(null);
  const [authToken, setAuthToken] = useState(
    () => localStorage.getItem("token") || null
  );

  // Create axios instance
  const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api",
    headers: { "Content-Type": "application/json" },
  });

  // Attach token to all requests
  apiClient.interceptors.request.use(
    (config) => {
      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        config.headers.Authorization = `Bearer ${storedToken}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Keep localStorage in sync with state
  useEffect(() => {
    if (authToken) {
      localStorage.setItem("token", authToken);

      const savedUser = localStorage.getItem("user");
      if (savedUser) {
        setAuthUser(JSON.parse(savedUser));
      }
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setAuthUser(null);
    }
  }, [authToken]);

  // Handle login
  const login = async (email, password) => {
    try {
      const res = await apiClient.post("/api/auth/login", { email, password });
      if (res.data) {
        setAuthToken(res.data.token);
        setAuthUser(res.data.user);
        localStorage.setItem("user", JSON.stringify(res.data.user));
      }
      return res;
    } catch (err) {
      console.error("Login failed:", err);
      throw err;
    }
  };

  // Handle logout
  const logout = () => {
    setAuthToken(null);
    setAuthUser(null);
  };

  const contextValue = {
    user: authUser,
    token: authToken,
    api: apiClient,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};
