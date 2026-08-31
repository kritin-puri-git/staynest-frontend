import public_api from "../../api/public_api.js";

async function signupService(data){
    return await public_api.post("/auth/signup",data)
}

export {signupService}