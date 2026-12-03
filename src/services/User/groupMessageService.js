import store from "../../redux/store.js";
import {chatGroupDb} from "../../db/chatDb.js";
import {RECEIVED, SENT} from "../../constants/ChatStatus.js";

async function saveGroupMessage(data){
    const user = store.getState().user.user;

    if(!user)
        return;

    const clientMessageId = data.clientMessageId;

    const messageId = data.messageId;

    const messageSequence = data.messageSequence;

    const groupId = data.groupId;

    const senderId = data.senderId;

    const messageType = data.type;

    const message = data.message

    const sentAt = typeof data.sentAt === "number"
        ? data.sentAt
        : new Date(data.sentAt).getTime();

    const status =  user === senderId ? SENT : RECEIVED

    const document = await chatGroupDb.messages.get(clientMessageId);

    if(!document){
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
    else{

        await chatGroupDb.transaction("rw", chatGroupDb.messages, async ()=>{
            await chatGroupDb.messages.delete(clientMessageId)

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
        })
    }




}
export default saveGroupMessage;