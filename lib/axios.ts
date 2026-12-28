import axios from "axios";

const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL || "https://va-api.staging.hyi.ai/api",
});

export default api;
