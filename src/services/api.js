
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://localhost:7191/api', // Adjust the port if your backend runs on a different one
});

export default api;
