
import store from "../../redux/store.js";
import {chatDb, chatUsers} from "../../db/chatDb.js";
import profileService from "./profileService.js";
import {RECEIVED, SENT} from "../../constants/ChatStatus.js";
import {USER} from "../../constants/ChatType.js"

export async function saveUserMessage(data){

    const user = store.getState().user.user;

    if(!user)
        return;

    const clientMessageId = data.clientMessageId;

    const messageId = data.messageId;

    const messageSequence = data.messageSequence;

    const conversationId = data.conversationId;

    const senderId = data.senderId;

    const receiverId = data.receiverId;

    const messageType = data.type;

    const message = data.message

    const sentAt = typeof data.sentAt === "number"
        ? data.sentAt
        : new Date(data.sentAt).getTime();

    const status =  user === senderId ? SENT : RECEIVED

    const document = await chatDb.messages.get(clientMessageId)

    if(!document){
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
        })
    }
    else{

        await chatDb.transaction("rw", chatDb.messages, async ()=>{
            await chatDb.messages.delete(clientMessageId)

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
            })
        })


    }



    if(user === receiverId){
        const receiverData = await chatUsers.users.get(senderId)
        if(receiverData){
            if(!receiverData.conversationId){
                await chatUsers.users.update(
                    senderId,
                    {
                        conversationId: conversationId,
                    }
                )
            }
        }
        else{

            const res = await profileService.usersNames(
                {userIds: [senderId]}
            )

            const username = res.data[0].username;
            const name = res.data[0].name;

            await chatUsers.users.put({
                conversationId: conversationId,
                receiverId: senderId,
                username: username,
                name: name,
                type: USER,
                lastSeenSequence: null
            })
        }
    }

    else if(user === senderId){
        const receiverData = await chatUsers.users.get(receiverId)
        if(receiverData){
            if(!receiverData.conversationId){
                await chatUsers.users.update(
                    receiverId,
                    {
                        conversationId: conversationId,
                        lastSeenSequence: messageSequence
                    }
                )
            }
        }
        else{

            const res = await profileService.usersNames(
                {userIds: [receiverId]}
            )

            const username = res.data[0].username;
            const name = res.data[0].name;

            await chatUsers.users.put({
                conversationId: conversationId,
                receiverId: receiverId,
                username: username,
                name: name,
                type: USER,
                lastSeenSequence: messageSequence
            })
        }
    }

}