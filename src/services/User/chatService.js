import {chat_api} from "../../api/private_api.js";
import {
    groupsList,
    groupsNames,
    conversationList,
    userOldMessages,
    groupOldMessages, userLatestMessages, groupLatestMessages
} from "../../constants/endpoints/chatEndpoints.js";

async function getGroupsList(signal){
    return await chat_api.get(groupsList, {
        signal: signal
    })
}

async function getGroupsNames(data, signal){
    return await chat_api.post(groupsNames, data, {
        signal: signal
    })
}

async function getConversationList(signal){
    return await chat_api.get(conversationList, {
        signal: signal
    })
}

async function getUserOldMessages(data, signal){
    return await chat_api.post(userOldMessages, data, {
        signal: signal
    })
}

async function getUserLatestMessages(data, signal){
    return await chat_api.post(userLatestMessages, data, {
        signal: signal
    })
}

async function getGroupOldMessages(data, signal){
    return await chat_api.post(groupOldMessages, data, {
        signal: signal
    })
}

async function getGroupLatestMessages(data, signal){
    return await chat_api.post(groupLatestMessages, data, {
        signal: signal
    })
}

const chatService = {
    getGroupsList,
    getGroupsNames,
    getConversationList,
    getUserOldMessages,
    getGroupOldMessages,
    getUserLatestMessages,
    getGroupLatestMessages
};

export default chatService;