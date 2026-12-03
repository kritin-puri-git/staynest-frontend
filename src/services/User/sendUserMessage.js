import {chatDb, chatUsers} from "../../db/chatDb.js";
import {socket} from "./websocketService.js";
import {USER_MESSAGE} from "../../constants/websocket/MessageType.js";
import {USER} from "../../constants/ChatType.js";
import store from "../../redux/store.js";

async function sendUserMessage(User, messageText, setMessageText){

    const user = store.getState().user.user;

    const trimmedMessage = messageText.trim();

    if (!trimmedMessage || !user) return;

    const messageId = crypto.randomUUID() + Date.now().toString()

    const type = USER_MESSAGE;

    const messageType = "TEXT"

    const conversationId = User.conversationId;

    const senderId = user;

    const receiverId = User.receiverId;

    const status = "PENDING";

    const messageSequence = null;

    const sentAt = Date.now()

    await chatDb.messages.put({
        messageId,
        conversationId,
        senderId,
        receiverId,
        message: trimmedMessage,
        messageType,
        messageSequence,
        status,
        sentAt
    });

    const receiver= await chatUsers.users.get(receiverId);

    if(!receiver){
        await chatUsers.users.put({
            conversationId: User.conversationId,
            receiverId: User.receiverId,
            username: User.username,
            name: User.name,
            type: USER,
            lastSeenSequence: User.lastSeenSequence
        })

    }

    const userMessage = JSON.stringify({
        type: type,
        data: {
            clientMessageId: messageId,
            conversationId,
            receiverId,
            message: trimmedMessage
        }
    })

    socket.send(userMessage)

    setMessageText("");
}


export default sendUserMessage;