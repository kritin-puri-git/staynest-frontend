import store from "../../../redux/store.js"

function authorizationTokenInterceptor(api) {
    api.interceptors.request.use(
        (request)=>{

            const token = store.getState().jwt.token;

            if(token){
                request.headers.authorization = "Bearer " + token;
            }

            return request;
        }
    )
}

export default authorizationTokenInterceptor;