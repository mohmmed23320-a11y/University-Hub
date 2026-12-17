
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
});

// إضافة JWT Token تلقائيًا لكل Request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // السماح لـ Axios بتحديد Content-Type و multipart boundary تلقائيًا
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// التعامل مع انتهاء صلاحية التوكن
api.interceptors.response.use(
  (response) => {
    const { method, url } = response.config;
    if (method !== "get" && /^\/(tasks|dashboard\/events|study\/(focus|goals|exams)|notifications\/preferences)(\/|$)/.test(url)) {
      window.dispatchEvent(new Event("hub-reminders-changed"));
    }
    return response;
  },

  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";

    const isAuthRequest =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register");

    if (status === 401 && !isAuthRequest) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  }
);

export default api;
