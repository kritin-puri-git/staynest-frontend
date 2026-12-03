import noFaceProfile from "../../../assets/img/noFaceProfile.png"
import {useSelector} from "react-redux";
import {USER, GROUP} from "../../../constants/ChatType.js";
import {chatDb, chatGroupDb, chatGroups, chatUsers} from "../../../db/chatDb.js";
import Dexie from "dexie";
import {useLiveQuery} from "dexie-react-hooks";
import {useEffect, useState} from "react";
import store from "../../../redux/store.js";

function UserCard({id, type}){

    const darkMode = useSelector(state => state.theme.darkMode);

    const textColor = darkMode ? "text-white" : "text-black";

    const cardHover = darkMode ? "hover:bg-gray-800" : "hover:bg-gray-800";

    const currentUser = useSelector(state=>state.user.user);

    const user = useLiveQuery(async ()=>{
        if(type === USER){
            return await chatUsers.users.get(id)
        }
        if(type === GROUP){
            return await chatGroups.groups.get(id)
        }
    }, [])

    const lastMessage = useLiveQuery(async ()=>{
        if(user===null || !user) return;

        if(type === USER){

            if(!user.conversationId) return;
            return await chatDb.messages.where("[conversationId+sentAt]")
                .between([user.conversationId, Dexie.minKey], [user.conversationId, Dexie.maxKey])
                .last()
        }

        if(type === GROUP)
            return await chatGroupDb.messages.where("[groupId+sentAt]")
                .between([id, Dexie.minKey], [id, Dexie.maxKey])
                .last()
    }, [user])

    const [unseenMessagesCount, setUnseenMessagesCount] = useState(0);

    useEffect(()=>{

        const messageSequence = lastMessage?.messageSequence || 0;

        const lastSeenMessage = user?.lastSeenSequence || 0;

        let timer = null;
        function setMessageCount(a=0,b=0){

            if(a>=b) {
                timer = setTimeout(()=>{

                    setUnseenMessagesCount(a-b);
                }, 500)
            }
        }

        if(user && lastMessage)
            setMessageCount(
                messageSequence,
                lastSeenMessage
            )

        return ()=>{
            if(timer)
                clearTimeout(timer)
        }

    },[user, lastMessage])


    return (
        <>
            <div
                className={`${cardHover} relative  select-none p-2 ${darkMode ? "active:bg-gray-900" : "active:bg-gray-700"} `}
            >
                <div
                    className={"ml-12"}
                >
                    <div
                        className={"h-5"}
                    >
                        <h1 className={`${textColor} font-sans text-base font-semibold leading-6 whitespace-nowrap`}>
                            {user?.name || user?.username || user?.groupName}
                        </h1>
                    </div>

                    <div
                        className={`flex justify-between`}
                    >
                        <div
                            className={"h-7"}
                        >
                            <em className={`text-sm not-italic text-gray-500`}>
                                {lastMessage?.senderId === currentUser ? "You: " : ""}
                                {lastMessage?.message?.length > 17
                                    ? lastMessage?.message.substring(0, 22) + "..."
                                    : lastMessage?.message}
                            </em>
                        </div>

                        <div
                            className={`h-7 w-7 p-1 rounded-full`+
                                ` ${unseenMessagesCount === 0 ? "hidden" : " block"} `+
                                ` text-white bg-gray-900 flex justify-center text-sm`}
                        >
                            {unseenMessagesCount >= 100 ? "99+" : unseenMessagesCount}
                        </div>
                    </div>

                </div>

                <img src={noFaceProfile} className={"absolute h-10 rounded-full left-2 top-1/2 -translate-y-1/2"} alt=""/>
            </div>
        </>
    );
}

export default UserCard;