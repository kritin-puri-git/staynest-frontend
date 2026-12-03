export const groupsList = "/v1/chat/groups/list";
export const groupsNames = "/v1/chat/groups/names";
export const conversationList = "/v1/chat/conversations/list"
export const webSocket = "/ws/chat"
export const userOldMessages = "/v1/chat/user/messages/old"
export const groupOldMessages = "/v1/chat/group/messages/old"
export const userLatestMessages = "/v1/chat/user/messages/latest"
export const groupLatestMessages = "/v1/chat/group/messages/latest"

const chatEndpoints = {
    groupsList,
    groupsNames,
    conversationList,
    webSocket,
    userOldMessages,
    userLatestMessages,
    groupOldMessages,
    groupLatestMessages
}

export default chatEndpoints;