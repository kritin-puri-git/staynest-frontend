import store from "../../redux/store.js";
import {chatGroupDb, chatGroups} from "../../db/chatDb.js";
import {RECEIVED, SENT} from "../../constants/ChatStatus.js";
import {GROUP} from "../../constants/ChatType.js";

async function joinGroup(data){
    const user = store.getState().user.user;

    if(!user)
        return;

    const clientMessageId = data.clientMessageId;

    const groupId = data.groupId;
    const role = data.role;
    const userId = data.userId;
    const groupName = data.name;
    let lastSeenSequence = 0;

    const lastMessageData = data.lastMessageData

    if(lastMessageData){
        const messageId = lastMessageData.messageId;
        const messageType = lastMessageData.type;
        const senderId = lastMessageData.senderId;
        const message = lastMessageData.message;
        const status = user === senderId ? SENT : RECEIVED;
        const messageSequence = lastMessageData.messageSequence;

        const sentAt = typeof lastMessageData.sentAt === "number"
            ? lastMessageData.sentAt
            : new Date(lastMessageData.sentAt).getTime();

        await chatGroupDb.messages.put({
            messageId,
            messageType,
            groupId,
            senderId,
            message,
            status,
            messageSequence,
            sentAt
        })

        lastSeenSequence = messageSequence;
    }

    if(user === userId){

        await chatGroups.groups.put({
            groupId,
            groupName,
            type: GROUP,
            lastSeenSequence: lastSeenSequence,
            role
        })

    }



}

export default joinGroup;