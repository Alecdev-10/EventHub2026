import axios from "axios";
import { apiBaseUrl } from "./apiConfig";

const axiosClient = axios.create({
    baseURL: apiBaseUrl,
});

axiosClient.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

axiosClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.dispatchEvent(new Event("eventhub:unauthorized"));
        }
        return Promise.reject(error);
    }
);

export default axiosClient;
