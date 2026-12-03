import profileService from "./profileService.js";
import {chatDb, chatUsers} from "../../db/chatDb.js";
import chatService from "./chatService.js";
import {RECEIVED, SENT} from "../../constants/ChatStatus.js";
import {USER} from "../../constants/ChatType.js"
import store from "../../redux/store.js";
async function fetchConversationData(signal){

    const res =
        await chatService.getConversationList(signal)

    const conversationDataList = res.data;

    if(conversationDataList.length === 0)
        return;

    const currentUser = store.getState().user.user;

    const conversationMap = new Map();

    const userIdSet = new Set();

    for (const conversationData of conversationDataList){

        const user1 = conversationData.data.user1;
        const user2 = conversationData.data.user2
        if(user1 !== currentUser && user2 !== currentUser)
            continue;
        let receiverId = user1;

        if(currentUser === user1){
            receiverId = user2
        }

        conversationMap.set(receiverId, conversationData)

        userIdSet.add(receiverId)
    }

    const res3 = await profileService.usersNames(
        {userIds: Array.from(userIdSet)},
        signal
    )


    for(const receiverData of res3.data){
        const conversationData = conversationMap.get(receiverData.userId)

        chatUsers.users.put({
            conversationId: conversationData.data.conversationId,
            receiverId: receiverData.userId,
            username: receiverData.username,
            name: receiverData.name,
            type: USER,
            lastSeenSequence: conversationData.data.lastSeenSequence
        })

        const lastMessageData = conversationData.lastMessageData

        const messageId = lastMessageData.messageId;
        const conversationId = conversationData.data.conversationId;
        const senderId = lastMessageData.senderId;
        const receiverId = lastMessageData.receiverId;
        const message = lastMessageData.message;
        const messageType = lastMessageData.type;
        const messageSequence = lastMessageData.messageSequence;
        const status = currentUser === senderId ? SENT : RECEIVED;
        const sentAt = typeof lastMessageData.sentAt === "number"
            ? lastMessageData.sentAt
            : new Date(lastMessageData.sentAt).getTime();


        await chatDb.messages.put({
            messageId,
            conversationId,
            senderId,
            receiverId,
            message,
            messageType,
            messageSequence,
            status,
            sentAt
        });

    }

}

export default fetchConversationData