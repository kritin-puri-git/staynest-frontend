import axios from "axios";
import errorInterceptor from "./interceptors/response/errorInterceptor.js";
import authorizationTokenInterceptor from "./interceptors/request/authorizationTokenInterceptor.js";

export const profile_api = axios. create({
    baseURL:import.meta.env.VITE_PROFILE_API_URL,
    withCredentials: true
});

authorizationTokenInterceptor(profile_api)
errorInterceptor(profile_api);

export const chat_api = axios. create({
    baseURL:import.meta.env.VITE_CHAT_API_URL,
    withCredentials: true
});
authorizationTokenInterceptor(chat_api);
errorInterceptor(chat_api);

const private_api = {
    profile_api,
    chat_api
}

export default private_api;