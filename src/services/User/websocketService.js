import store from "../../redux/store.js";
import {webSocket} from "../../constants/endpoints/chatEndpoints.js";
import profileService from "./profileService.js";
import {AUTH, AUTHENTICATED, GROUP_JOINED, GROUP_MESSAGE, USER_MESSAGE} from "../../constants/websocket/MessageType.js";
import {saveUserMessage} from "./userMessageService.js";
import joinGroup from "./joinGroupService.js";
import saveGroupMessage from "./groupMessageService.js";

export let socket = null
let retryCount = 0;
let retryController = new AbortController()

export async function connectSocket(currentUser){

    if(socket !== null)
        return;

    const url = webSocket + "?userId=" + currentUser;

    const ws = new WebSocket(import.meta.env.VITE_CHAT_SOCKET_URL+url);

    socket = ws;

    socket.onmessage = (event)=>{
        try {
            const data = JSON.parse(event.data);

            if(data.type === AUTHENTICATED)
                retryCount = 0;
            else if(data.type === USER_MESSAGE)
                saveUserMessage(data.data)
            else if(data.type === GROUP_JOINED)
                joinGroup(data.data)
            else if (data.type === GROUP_MESSAGE)
                saveGroupMessage(data.data)
            // console.log(data)
        } catch (err) {
            console.error("Invalid JSON from WS:", err);
        }
    };

    socket.onopen = ()=>{

        const accessToken = store.getState().jwt.token;

        const type = AUTH

        const clientMessageId = crypto.randomUUID() + Date.now().toString();

        const message = JSON.stringify({type, data:{clientMessageId, accessToken}})
        socket?.send(message)

        console.log("Websocket Connected")
    };

    socket.onclose = (event)=>{
        console.log("WebSocket closed:", event.code, event.reason);

        if(ws === socket){
            socket = null
        }

        if((event.code < 4000 || event.code > 5000) && event.code !== 1000 ){
            if(retryCount < 3){
                retryCount = retryCount + 1

                setTimeout(()=>{
                    retryController.abort()
                    retryController = new AbortController()
                    connectSocket(currentUser);

                }, (retryCount**2)*100)
            }
            else{
                socket = null;
            }
        }
    };

    socket.onerror = (err) => {
        console.error("WebSocket error:", err);
        ws.close();
    };

}

export async function disconnectSocket(){
    if(!socket) return

    retryCount = 3
    await socket.close(1000);
    socket = null;

}


