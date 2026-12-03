import {socket} from "./websocketService.js";
import {chatGroupDb} from "../../db/chatDb.js";
import {GROUP_MESSAGE} from "../../constants/websocket/MessageType.js";
import store from "../../redux/store.js";

async function sendGroupMessage(User, messageText, setMessageText){

    const user = store.getState().user.user;

    const trimmedMessage = messageText.trim();

    if (!trimmedMessage || !user) return;

    const messageId = crypto.randomUUID() + Date.now().toString();

    const type = GROUP_MESSAGE;

    const messageType = "TEXT"

    const groupId = User.groupId;

    const senderId = user

    const status = "PENDING"

    const messageSequence = null

    const sentAt = Date.now()

    await chatGroupDb.messages.put({
        messageId,
        messageType,
        groupId,
        senderId,
        message: trimmedMessage,
        status,
        messageSequence,
        sentAt
    })

    const message = JSON.stringify({
        type,
        data:{
            clientMessageId: messageId,
            groupId,
            message:trimmedMessage
        }
    })

    socket.send(message);

    setMessageText("");
}

export default sendGroupMessage;