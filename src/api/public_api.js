import axios from "axios";
import refreshCookieInterceptor from "./interceptors/response/refreshCookieInterceptor.js";
import errorInterceptor from "./interceptors/response/errorInterceptor.js";

const public_api = axios. create({
    baseURL:import.meta.env.VITE_AUTH_API_URL,
    withCredentials: true
});

refreshCookieInterceptor(public_api)
errorInterceptor(public_api);

export default public_api;