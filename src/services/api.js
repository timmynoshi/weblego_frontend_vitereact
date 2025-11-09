
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://localhost:7191/api', // Adjust the port if your backend runs on a different one
});

// Add a request interceptor to include the token in headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
