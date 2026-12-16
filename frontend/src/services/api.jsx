import axios from "axios";



const api = axios.create({
  // baseURL: "https://speak-ai-uo4l.onrender.com/api",
  baseURL:"http://localhost:8000/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json"
  }
});

export default api;

// axios.create() creates a reusable Axios instance.
// baseURL means we don't have to write the full backend URL in every API request.
// withCredentials: true allows the browser to send and receive your JWT authentication cookie.