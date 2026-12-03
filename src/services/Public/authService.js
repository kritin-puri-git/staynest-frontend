import public_api from "../../api/public_api.js";
import {signup, verifySignup, login, verifyLogin, refreshToken} from "../../constants/endpoints/authEndpoints.js";

async function signupService(data){
    return await public_api.post(signup, data)
}

async function verifySignupService(data){
    return await public_api.post(verifySignup, data)
}

async function loginService(data){
    return await public_api.post(login, data)
}

async function verifyLoginService(data){
    return await public_api.post(verifyLogin, data)
}

async function refreshTokenService(signal){

    return await public_api.post(refreshToken, {}, {signal:signal})
}

const authService = {signupService, verifySignupService, loginService, verifyLoginService};

export {signupService, verifySignupService, loginService, verifyLoginService, refreshTokenService};

export default authService;
