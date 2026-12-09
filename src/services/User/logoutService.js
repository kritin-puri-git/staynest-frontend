import public_api from "../../api/public_api.js";
import {logout as userLogout} from "../../constants/endpoints/authEndpoints.js";
import {logout} from "../../redux/slices/AuthSlice.js"
import store from "../../redux/store.js";
import {reInitializeDbs} from "./dbService.js";
import {disconnectSocket} from "./websocketService.js";


async function logoutUser(signal){


    try{
        await public_api.post(userLogout, {}, { signal })
        await disconnectSocket()
    }
    catch(e){
        console.log(e)}
    finally {
        await reInitializeDbs();
        store.dispatch(logout())
    }



}

export default logoutUser;