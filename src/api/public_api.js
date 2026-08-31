import axios from "axios";
import responseInterceptors from "./responseInterceptors.js";

const public_api = axios. create({
    baseURL:import.meta.env.VITE_API_URL
});

responseInterceptors.setupErrorInterceptor(public_api);

export default public_api;