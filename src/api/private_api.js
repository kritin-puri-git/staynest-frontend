import axios from "axios";

const private_api = axios. create({
    baseURL:import.meta.env.VITE_API_URL,
    withCredentials: true
});

export default private_api;