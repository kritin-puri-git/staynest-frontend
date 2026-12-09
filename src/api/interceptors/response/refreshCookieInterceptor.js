import {verifySignup, verifyLogin, refreshToken} from "../../../constants/endpoints/authEndpoints.js"
import store from "../../../redux/store.js"
import {setToken} from "../../../redux/slices/JwtSlice.js";

const SIGNIN_TOKEN_ENDPOINTS = [verifySignup, verifyLogin, refreshToken]


function refreshCookieInterceptor(api){

    api.interceptors.response.use(
        (response) => {

            const url = response.config.url

            if(SIGNIN_TOKEN_ENDPOINTS.includes(url)){
                return setAuthenticationCookies(response)
            }

            return response;
        })
}



function setAuthenticationCookies(response){
    const authorization = response.headers.authorization
    if(!authorization){
        return createPromiseException(
            "AUTH_HEADER_MISSING",
            response.status,
            "Authorization header missing from response."
        )
    }
    if(!authorization.startsWith("Bearer ")){
        return createPromiseException(
            "AUTH_HEADER_INVALID",
            response.status,
            "Invalid Authorization header."
        )
    }

    const accessToken = authorization.substring(7).trim()

    // console.log(accessToken)

    if(!accessToken){
        return createPromiseException(
            "AUTH_TOKEN_MISSING",
            response.status,
            "Auth token missing"
        )
    }
    store.dispatch(setToken(accessToken))

    return response;
}

function createPromiseException(code, status = null, message) {
    return Promise.reject({
        code,
        status,
        message
    });
}



export default refreshCookieInterceptor;