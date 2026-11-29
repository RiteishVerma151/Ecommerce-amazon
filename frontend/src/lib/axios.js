import axios from "axios";

const api = axios.create({
  baseURL: "https://ecommerce-amazon-egsz.onrender.com/api",
  withCredentials: true,
});

export default api;