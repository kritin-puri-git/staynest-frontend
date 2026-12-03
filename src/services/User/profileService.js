import {profile_api} from "../../api/private_api.js";
import {searchUser, userNames, me} from "../../constants/endpoints/profileEndpoints.js";

async function searchUsers(data, signal){
    return await profile_api.get(searchUser, {
        params: {q: data},
        signal: signal
    })
}

async function usersNames(data, signal){
    return await profile_api.post(
        userNames,
        data,
        {
            signal: signal
        }
    )
}

async function getMe(signal){
    return await profile_api.get(
        me,
        {
            signal: signal
        }
    )
}

const profileService = {
    searchUsers,
    usersNames,
    getMe
};

export default profileService;