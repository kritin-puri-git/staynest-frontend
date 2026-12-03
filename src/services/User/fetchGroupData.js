import chatService from "./chatService.js";
import {chatGroupDb, chatGroups} from "../../db/chatDb.js";
import {RECEIVED, SENT} from "../../constants/ChatStatus.js";
import store from "../../redux/store.js";
import {GROUP} from "../../constants/ChatType.js";

async function fetchGroupData(signal){

    const user = store.getState().user.user;

    if(!user)
        return;

    const list = await chatService.getGroupsList(signal)


    for(const data of list.data){


        await chatGroups.groups.put({
            groupId: data.groupId,
            groupName: data.groupName,
            type: GROUP,
            lastSeenSequence: data.lastSeenSequence,
            role: data.role
        })

        const lastMessageData = data.lastMessageData;

        if(lastMessageData){

            const messageId = lastMessageData.messageId;
            const messageType = lastMessageData.type;
            const groupId = data.groupId;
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
        }

    }
}

export default fetchGroupData;