import MessageBox from "./MessageBox.jsx";
import MessageBubble from "./MessageBubble.jsx";
import {useSelector} from "react-redux";
import {ChevronLeft, ChevronDown, EllipsisVertical} from "lucide-react";
import {chatDb, chatGroupDb, chatGroups, chatUsers} from "../../../db/chatDb.js";
import {useCallback, useEffect, useRef, useState} from "react";
import {useLiveQuery} from "dexie-react-hooks";
import {MessageCircle} from "lucide-react";
import {
    GROUP_MESSAGE,
    GROUP_READ_RECEIPT,
    JOIN_GROUP,
    USER_MESSAGE,
    USER_READ_RECEIPT
} from "../../../constants/websocket/MessageType.js";
import {socket} from "../../../services/User/websocketService.js";
import SearchBox from "./SearchBox.jsx";
import {USER, GROUP} from "../../../constants/ChatType.js";
import profileService from "../../../services/User/profileService.js";
import UserCardSkeleton from "./UserCardSkeleton.jsx";
import sendUserMessage from "../../../services/User/sendUserMessage.js";
import sendGroupMessage from "../../../services/User/sendGroupMessage.js";
import UserDisplayCard from "./UserDisplayCard.jsx";
import Dexie from "dexie";
import chatService from "../../../services/User/chatService.js";
import {RECEIVED, SENT} from "../../../constants/ChatStatus.js";

function ChatBox({onBack, User}){

    const darkMode = useSelector(state => state.theme.darkMode);

    const user = useSelector((state) => state.user.user);

    const [messageText, setMessageText] = useState("");

    const [scrollable, setScrollable] = useState(false);

    const [enableMenu, setEnableMenu] = useState(false);

    const chatContainerRef = useRef(null);

    const handleScroll = ()=>{

        const container = chatContainerRef.current;
        if(!container)
            return;

        const clientHeight = container.clientHeight
        const scrollTop = Math.round(Math.abs(container.scrollTop))
        const scrollHeight = container.scrollHeight

        const isScrollable = scrollTop > 50;
        setScrollable(isScrollable);

        if((scrollTop + clientHeight) >= scrollHeight-50){
            fetchOldMessages()
        }
    }

    const scrollToBottom = ()=>{
        chatContainerRef.current?.scrollTo({
            top: 0,
            behavior: "smooth"
        })
    }

    const handleSend = async () => {

        if(User.type === USER){
            sendUserMessage(User, messageText, setMessageText)
        }
        else if(User.type === GROUP){
            sendGroupMessage(User, messageText, setMessageText)
        }
    };

    const messages = useLiveQuery(async ()=>{

        if(User.type === USER)
            return await chatDb.messages.orderBy("sentAt").reverse()
                .filter(m=>
                    ((m.receiverId === User.receiverId) && (m.senderId === user)) ||
                    ((m.receiverId === user) && (m.senderId === User.receiverId))
                )
                .toArray()

        else if(User.type === GROUP)
            return await chatGroupDb.messages.orderBy("sentAt").reverse()
                .filter(m=>
                    m.groupId === User.groupId
                )
                .toArray()
    }, [User.receiverId, user, User.groupId])



    const [activeSearch, setActiveSearch] = useState(false);

    const activateSearch = useCallback(()=>{
        setActiveSearch(true);
    }, [])

    const menuRef = useRef();

    useEffect(()=>{

        if(!enableMenu) return;

        function handleOutsideClicks(e){
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setEnableMenu(false);
            }
        }

        document.addEventListener("mousedown", handleOutsideClicks)

        return ()=>{document.removeEventListener("mousedown", handleOutsideClicks)}
    }, [enableMenu])


    const [searchActive, setSearchActive] = useState(false);

    const [searchUser, setSearchUser] = useState("");

    const [loadingUsers, setLoadingUsers] = useState(true);

    const [searchUsers, setSearchUsers] = useState([]);

    const userData = useLiveQuery(async ()=>{
        if(User.type === USER){
            return await chatUsers.users.get(User.receiverId)
        }
        if(User.type === GROUP){
            return await chatGroups.groups.get(User.groupId)
        }
    }, [])

    const fetchUserLatestData = useCallback(async (signal)=>{

        if(!userData?.conversationId) return;

        const res = await chatService.getUserLatestMessages(
            {
                conversationId: userData.conversationId,
                limit: 30
            },
            signal
        )

        const messages = res.data.data

        if(messages.length === 0) {
            return;
        }

        const formatted = messages.map(message=>{
            const sentAt = typeof message.sentAt === "number"
                ? message.sentAt
                : new Date(message.sentAt).getTime()

            return {
                messageId: message.messageId,
                conversationId: message.conversationId,
                senderId: message.senderId,
                receiverId: message.receiverId,
                message: message.content,
                messageType: message.type,
                messageSequence: message.messageSequence,
                status: user===message.senderId ? SENT : RECEIVED,
                sentAt: sentAt
            }
        })

        await chatDb.messages.bulkPut(formatted)

    }, [user, userData?.conversationId]);

    const fetchGroupLatestData = useCallback(async (signal)=>{

        if(!userData?.groupId) return;

        const res = await chatService.getGroupLatestMessages(
            {
                groupId: userData.groupId,
                limit: 30
            },
            signal
        )

        const messages = res.data.data

        if(messages.length === 0) {
            return;
        }

        const formatted = messages.map(message=>{
            const sentAt = typeof message.sentAt === "number"
                ? message.sentAt
                : new Date(message.sentAt).getTime()

            // console.log(message)

            return {
                messageId: message.messageId,
                messageType: message.type,
                groupId: message.groupId,
                senderId: message.senderId,
                message: message.content,
                status: user===message.senderId ? SENT : RECEIVED,
                messageSequence: message.messageSequence,
                sentAt: sentAt
            }
        })

        await chatGroupDb.messages.bulkPut(formatted)

    }, [user, userData?.groupId]);

    useEffect(() => {

        if(!messages) return;

        if(messages.length === 0){
            const controller = new AbortController()

            if(User.type === USER){
                fetchUserLatestData(controller.signal)
            }
            else if(User.type === GROUP){
                fetchGroupLatestData(controller.signal)
            }

            return ()=>{controller.abort()}
        }
    }, [User.type, fetchUserLatestData, fetchGroupLatestData, messages]);

    const maxSeenSequence = useLiveQuery(async ()=>{

        if(!userData) return;

        if(User.type === USER){

            if(!userData.conversationId){
                return 0;
            }

            const lastMessage = await chatDb.messages.where("[conversationId+sentAt]")
                .between([userData.conversationId, Dexie.minKey], [userData.conversationId, Dexie.maxKey])
                .last()

            return (lastMessage?.messageSequence || 0)
        }

        if(User.type === GROUP){
            const lastMessage = await chatGroupDb.messages.where("[groupId+sentAt]")
                .between([User.groupId, Dexie.minKey], [User.groupId, Dexie.maxKey])
                .last()

            return (lastMessage?.messageSequence || 0)
        }
    }, [userData], 0)

    useEffect(()=>{

        if(!userData)
            return;

        let lastSeenSequence = userData.lastSeenSequence
        if(!lastSeenSequence)
            lastSeenSequence = 0;

        if(lastSeenSequence < maxSeenSequence){

            if(User.type === USER){

                const message = JSON.stringify({
                    type: USER_READ_RECEIPT,
                    data:{
                        clientMessageId: crypto.randomUUID().toString()+Date.now().toString(),
                        conversationId: userData.conversationId,
                        lastSeenSequence: maxSeenSequence
                    }
                })

                socket.send(message)

                chatUsers.users.update(User.receiverId, {lastSeenSequence: maxSeenSequence})
            }
            else if(User.type === GROUP){
                const message = JSON.stringify({
                    type: GROUP_READ_RECEIPT,
                    data:{
                        clientMessageId: crypto.randomUUID().toString()+Date.now().toString(),
                        groupId: User.groupId,
                        lastSeenSequence: maxSeenSequence
                    }
                })

                socket.send(message)

                chatGroups.groups.update(User.groupId, {lastSeenSequence: maxSeenSequence})
            }

        }
    }, [userData, maxSeenSequence, User])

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

        if(!activeSearch) return;

        let timer = null;
        if(searchUser==="" || !searchUser || !searchUser.trim() || searchUser.trim()===""){

            timer = setTimeout(()=>{
                setActiveSearch(false)
            }, 5000)
        }

        return ()=>{
            if(timer)
                clearTimeout(timer)
        }

    }, [activeSearch, searchUser])


    const addMember = (participantId)=>{

        const clientMessageId = crypto.randomUUID() + Date.now().toString();

        const groupId = User.groupId;

        const type = JOIN_GROUP

        const message = JSON.stringify({
            type,
            data:{
                clientMessageId,
                groupId,
                participantId
            }
        })

        socket.send(message)
        setActiveSearch(false)
        setSearchActive(false)
        setEnableMenu(false)
        setSearchUsers([])
        setSearchUser("")
    }

    const oldestMessages = useLiveQuery(async ()=>{

        if(!userData) return;

        if(User.type === USER){
            if(!userData.conversationId) return;
            return await chatDb.messages.where("[conversationId+sentAt]")
                .between([userData.conversationId, Dexie.minKey], [userData.conversationId, Dexie.maxKey])
                .first()
        }
        if(User.type === GROUP)
            return await chatGroupDb.messages.where("[groupId+sentAt]")
                .between([userData.groupId, Dexie.minKey], [userData.groupId, Dexie.maxKey])
                .first()
    }, [userData])

    // useEffect(() => {
    //     if(!oldestMessages) return;
    //     console.log(oldestMessages)
    // }, [oldestMessages]);

    const hasMoreMessages = useRef(true)
    const isFetching = useRef(false);

    const fetchOldMessages = useCallback(async ()=>{

        if(!oldestMessages) return;
        if (!oldestMessages?.messageSequence) return;
        if(oldestMessages.messageSequence === 1) hasMoreMessages.current = false;
        if(!hasMoreMessages.current) return;
        if(isFetching.current) return;
        if(User.type === USER){
            try{
                isFetching.current = true
                const res = await chatService.getUserOldMessages({
                    conversationId: userData.conversationId,
                    cursorSequence: oldestMessages.messageSequence,
                    limit: 30
                })

                const messages = res.data.data

                if(messages.length === 0) {
                    hasMoreMessages.current = false
                    isFetching.current = false;
                    return;
                }

                const formatted = messages.map(message=>{
                    const sentAt = typeof message.sentAt === "number"
                        ? message.sentAt
                        : new Date(message.sentAt).getTime()

                    return {
                        messageId: message.messageId,
                        conversationId: message.conversationId,
                        senderId: message.senderId,
                        receiverId: message.receiverId,
                        message: message.content,
                        messageType: message.type,
                        messageSequence: message.messageSequence,
                        status: user===message.senderId ? SENT : RECEIVED,
                        sentAt: sentAt
                    }
                })

                isFetching.current = false;
                await chatDb.messages.bulkPut(formatted)
            }
            catch(e) {
                isFetching.current = false;
            }

        }
        else if(User.type === GROUP){

            try{
                isFetching.current = true;

                const res = await chatService.getGroupOldMessages({
                    groupId: userData.groupId,
                    cursorSequence: oldestMessages.messageSequence,
                    limit: 30
                })

                const messages = res.data.data

                if(messages.length === 0) {
                    hasMoreMessages.current = false
                    isFetching.current = false;
                    return;
                }

                const formatted = messages.map(message=>{
                    const sentAt = typeof message.sentAt === "number"
                        ? message.sentAt
                        : new Date(message.sentAt).getTime()


                    return {
                        messageId: message.messageId,
                        messageType: message.type,
                        groupId: message.groupId,
                        senderId: message.senderId,
                        message: message.content,
                        status: user===message.senderId ? SENT : RECEIVED,
                        messageSequence: message.messageSequence,
                        sentAt: sentAt
                    }
                })

                isFetching.current = false;
                await chatGroupDb.messages.bulkPut(formatted)

            }
            catch(e) {
                isFetching.current = false;
            }

        }

    }, [User.type, oldestMessages, user, userData])

    useEffect(()=>{
        const container = chatContainerRef.current;
        if (!container || !userData || !messages || messages.length === 0) return;

        if (container.scrollHeight <= container.clientHeight) {

            fetchOldMessages()
        }
    }, [fetchOldMessages, messages, userData])

    //Navigation Links
    const headerBtn=[
        {name:"Add Member", function: activateSearch }
    ];

    return (
        <>
            <div
                className={` h-dvh lg:h-screen w-full relative ${darkMode ? "bg-gray-950" : "bg-gray-100"} `}
            >
                <div
                    className={`sticky scale-85 rounded-3xl top-0 left-0 w-full z-50 ${darkMode ? "bg-gray-900" : "bg-white"} shadow-2xl flex justify-between`}
                >
                    <div
                        className={`flex `}
                    >
                        <button
                            className={`px-2 flex flex-col justify-center scale-115 active:scale-100 hover:scale-125 lg:hidden`}

                            onClick={onBack}
                        >
                            <ChevronLeft />
                        </button>
                        <div
                            className={`w-50 rounded-full overflow-hidden`}
                        >
                            {
                                User.type === USER &&
                                <UserDisplayCard name={User.name} username={User.username}/>
                            }
                            {
                                User.type === GROUP &&
                                <UserDisplayCard name={User.groupName}/>
                            }
                        </div>
                    </div>

                    {
                        User.type === GROUP
                        &&
                        <div
                            ref = {menuRef}
                            className={`mt-2 mr-2 relative`}
                        >
                            {
                                activeSearch
                                &&
                                <div
                                    className={`absolute top-0 right-0 md:right-10 w-max h-max scale-80 md:scale-100`}
                                >
                                    <div>
                                        <SearchBox setSearchActive={setSearchActive} setSearchUser={setSearchUser}/>
                                    </div>
                                    {
                                        searchActive
                                        &&
                                        <div
                                            className={`absolute max-h-120  rounded-2xl shadow w-70 top-15 right-1 ${darkMode ? "bg-gray-900" : "bg-gray-100"} p-2 overflow-y-auto`}
                                        >
                                            {
                                                loadingUsers
                                                    ? <div
                                                        className={`w-65 rounded-xl contain-content`}
                                                    >
                                                        <UserCardSkeleton/>
                                                    </div>
                                                    :(
                                                        searchUsers.length===0
                                                            ? <div className={`h-6 flex justify-center`} >No User Found</div>
                                                            :
                                                            searchUsers.map(user=>
                                                                <div
                                                                    key={user.publicId}
                                                                    className={`h-15 flex justify-between`}
                                                                >
                                                                    <div
                                                                        className={`w-49 overflow-hidden rounded-xl`}
                                                                    >
                                                                        <UserDisplayCard name={user.name} username={user.username}/>
                                                                    </div>

                                                                    <div
                                                                        className={`flex flex-col justify-center `}
                                                                    >
                                                                        <button
                                                                            onClick={()=>{addMember(user.publicId)}}
                                                                            className={`w-15 h-10 rounded-xl bg-gray-800 shadow hover:bg-gray-700 active:scale-95 p-3 text-white flex flex-col justify-center`}
                                                                        >
                                                                            Add
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            )
                                                    )
                                            }

                                        </div>
                                    }
                                </div>
                            }

                            <div>
                                <button
                                    onClick={()=>{
                                        setEnableMenu(!enableMenu);
                                    }}
                                    className={`mt-2.5 mr-2 cursor-pointer scale-80 hover:scale-90  active:scale-75 ${darkMode ? "" : " invert-20 "} `}
                                >
                                    <EllipsisVertical />
                                </button>

                                <ul
                                    className={` absolute z-30 top-12 right-7 w-max rounded-2xl ${darkMode? "bg-gray-900" : "bg-gray-300"} border border-gray-900 ` +
                                        ` ${enableMenu ? " block " : " hidden "} ` +
                                        ` starting:scale-90 scale-100 starting:opacity-0 opacity-100 transition-all ease-out duration-100 `+
                                        ` starting:-translate-y-1 starting:translate-x-1 translate-x-0 translate-y-0 ` +
                                        ` flex flex-col justify-items-center py-2 px-1 `}
                                >
                                    {headerBtn.map(Btn => (
                                        <li key={Btn.name}>
                                            <button
                                                type="button"
                                                className={`text-xs mx-1 my-1 cursor-pointer flex justify-start rounded-2xl` +
                                                    `  w-40 hover:scale-105 active:scale-95  p-2 `+
                                                    ` active:scale-95 shadow ${darkMode? "hover:bg-gray-700" : "hover:bg-gray-500"} `}
                                                onClick={()=>{
                                                    Btn.function();
                                                    setEnableMenu(false)
                                                }}
                                            >
                                                {Btn.name}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    }
                </div>

                <div

                    ref = {chatContainerRef}
                    onScroll={handleScroll}
                    className={`absolute top-0 bottom-0 w-full overflow-y-auto flex flex-col-reverse pt-20 pb-20 px-5`}
                >

                    {
                        !messages || messages?.length === 0 ?

                            <div
                                className={`absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-5 scale-200 flex flex-col select-none`}
                            >
                                <div
                                    className={` flex justify-center`}
                                >
                                    <MessageCircle/>
                                </div>

                                <div>
                                    Start Conversation
                                </div>

                            </div>
                            :
                            messages.map(userMessage=>
                                <div
                                    key={userMessage.messageId}
                                >
                                    <MessageBubble message={userMessage.message} isOwnMessage={user===userMessage.senderId} status={userMessage.status} sentAt={userMessage.sentAt} />
                                </div>
                            )
                    }
                </div>

                <div
                    className={`absolute bottom-0 w-full p-2 pb-6`}
                >
                    <MessageBox messageText={messageText} setMessageText={setMessageText} sendMessage={handleSend}/>
                </div>

                {
                    scrollable
                    ?
                        <button
                            onClick={scrollToBottom}

                            className={
                                ` absolute right-1/2 translate-x-1/2 bottom-25 bg-gray-900/95 shadow-black/90 text-white rounded-full ` +
                                ` w-9 h-9 flex justify-center ` +
                                `hover:bg-gray-800/95 hover:scale-105 active:bg-gray-700/95 active:scale-95 ` +
                                ` starting:opacity-0 opacity-100 `+
                                ` starting:scale-80 scale-100 duration-300 ease-out transition-all`
                            }

                        >
                            <div
                                className={`flex flex-col justify-center`}
                            >
                                <ChevronDown />
                            </div>
                        </button>
                        :
                        <></>

                }
            </div>
        </>
    );
}

export default ChatBox;