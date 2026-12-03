import SearchBox from "./SearchBox.jsx";
import UserCard from "./UserCard.jsx";
import UserCardSkeleton from "./UserCardSkeleton.jsx";
import {useEffect, useState} from "react";
import profileService from "../../../services/User/profileService.js";
import {USER, GROUP} from "../../../constants/ChatType.js"
import chatService from "../../../services/User/chatService.js";

import {chatUsers, chatGroups, chatDb, chatGroupDb} from "../../../db/chatDb.js";
import {useLiveQuery} from "dexie-react-hooks";
import fetchConversationData from "../../../services/User/fetchConversationData.js";
import fetchGroupData from "../../../services/User/fetchGroupData.js";
import Dexie from "dexie";
import UserDisplayCard from "./UserDisplayCard.jsx";
import {useSelector} from "react-redux";
import {socket} from "../../../services/User/websocketService.js";

function ChatSidebar({setUser}){

    const [searchActive, setSearchActive] = useState(false);

    const [searchUser, setSearchUser] = useState("");

    const [searchUsers, setSearchUsers] = useState([]);

    const [loadingUsers, setLoadingUsers] = useState(true);

    const loggedInUser = useSelector((state) => state.user.user);

    const conversations = useLiveQuery(async ()=>{
        const users = await chatUsers.users.toArray();
        const groups = await chatGroups.groups.toArray()

        const userItems = await Promise.all(
            users.map(async user=>{
                if(!user.conversationId) return;
                const lastUserMessage = await chatDb.messages.where("[conversationId+sentAt]")
                    .between([user.conversationId, Dexie.minKey], [user.conversationId, Dexie.maxKey])
                    .last();

                const maxSentAt = lastUserMessage?.sentAt || 0;
                return {
                    conversationId: user.conversationId,
                    receiverId: user.receiverId,
                    username: user.username,
                    name: user.name,
                    type: user.type,
                    lastSeenSequence: user.lastSeenSequence,
                    sentAt: maxSentAt
                }
            })
        )

        const groupItems = await Promise.all(
            groups.map(async group=>{
                const lastGroupMessage = await chatGroupDb.messages.where("[groupId+sentAt]")
                    .between([group.groupId, Dexie.minKey], [group.groupId, Dexie.maxKey])
                    .last();

                const maxSentAt = lastGroupMessage?.sentAt || 0;
                return {
                    groupId: group.groupId,
                    groupName: group.groupName,
                    type: group.type,
                    lastSeenSequence: group.lastSeenSequence,
                    role: group.role,
                    sentAt: maxSentAt
                }
            })
        )

        return userItems.concat(groupItems).sort((a,b)=>b.sentAt-a.sentAt)
    }, [], [])




    useEffect(()=>{

        if(searchUser === null || searchUser === "" || searchUser.trim() === ""){
            setLoadingUsers(true);
            return;
        }

        const controller = new AbortController();

        async function fetchUsers(user, signal){

            try{

                if(searchUser === null || searchUser === "" || searchUser.trim() === ""){
                    setLoadingUsers(true);
                }

                const timer = setTimeout(()=>{
                    setLoadingUsers(true);
                }, 500)

                const res = await profileService.searchUsers(
                    user,
                    signal
                )

                clearTimeout(timer);

                setSearchUsers(res.data)
            }
            finally {

                setLoadingUsers(false);
            }
        }

        const timer = setTimeout(async ()=>{

            await fetchUsers(searchUser, controller.signal);

        }, 500)

        return ()=>{
            clearTimeout(timer);
            controller.abort();
        }

    }, [searchUser])

    useEffect(()=>{

        if(loggedInUser===null || !loggedInUser){
            return;
        }

        if(socket == null){
            return;
        }
        const controller = new AbortController();

        fetchConversationData(controller.signal)

        fetchGroupData(controller.signal)

        return ()=>{controller.abort()}
    },[loggedInUser])

    return (
        <>

            <div
                className={`relative h-screen w-full border-gray-500 bg-gray-930`}
            >
                <div
                    className={`sticky top-0 left-0 z-50 outline-none pb-2 `}
                >
                    <SearchBox setSearchActive={setSearchActive} setSearchUser={setSearchUser}/>
                </div>

                <div
                    className={`absolute top-15 bottom-0 ${searchActive ? "hidden" : "block"} w-full overflow-y-auto`}
                >
                    {
                        conversations.length === 0
                        ?
                            <div
                                className={`flex justify-center select-none`}
                            >
                                No Conversation Found
                            </div>
                            :
                            <>
                                {
                                    conversations.map(conversation=>
                                        conversation
                                        &&
                                        <div
                                            key={conversation.receiverId ? conversation.receiverId : conversation.groupId}
                                            onClick={()=>{

                                                if(conversation.type === USER)
                                                    setUser({
                                                        conversationId: conversation.conversationId,
                                                        receiverId: conversation.receiverId,
                                                        username: conversation.username,
                                                        name: conversation.name,
                                                        type: conversation.type,
                                                        lastSeenSequence: conversation.lastSeenSequence,
                                                        sentAt: conversation.sentAt
                                                    })
                                                else if(conversation.type === GROUP)
                                                    setUser({
                                                        groupId: conversation.groupId,
                                                        groupName: conversation.groupName,
                                                        type: conversation.type,
                                                        lastSeenSequence: conversation.lastSeenSequence,
                                                        role: conversation.role,
                                                        sentAt: conversation.sentAt
                                                    })
                                            }}
                                        >
                                            {
                                                conversation.type === USER &&
                                                <UserCard id={conversation.receiverId} type={USER}/>
                                            }
                                            {
                                                conversation.type === GROUP &&
                                                <UserCard id={conversation.groupId} type={GROUP}/>
                                            }
                                        </div>
                                    )
                                }
                            </>
                    }
                </div>

                <div
                    className={`absolute top-15 bottom-0 overflow-y-auto ${searchActive ? "block" : "hidden"} w-full`}
                >
                    {
                        loadingUsers ?
                            <UserCardSkeleton/>

                            : searchUsers.length === 0
                                ?
                                <div
                                    className={`flex justify-center select-none`}
                                >
                                    No User Found!
                                </div>

                                : searchUsers.map( user =>{

                                    return <div
                                        key = {user.publicId}
                                        onClick={()=>setUser({
                                            username: user.username,
                                            name: user.name,
                                            type: USER,
                                            receiverId: user.publicId,
                                            conversationId: null,
                                            lastSeenSequence: null
                                        })}>
                                        <UserDisplayCard name={user.name} username={user.username} />
                                    </div>;

                                })
                    }
                </div>
            </div>
        </>
    );
}

export default ChatSidebar;