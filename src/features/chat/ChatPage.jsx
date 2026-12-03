import ChatSidebar from "./components/ChatSidebar.jsx";
import ChatBox from "./components/ChatBox.jsx";
import {useState} from "react";
import ChatEmptyState from "./components/ChatEmptyState.jsx";
import Navbar from "../../components/User/Navbar.jsx";
import CreateGroupForm from "./components/CreateGroupForm.jsx";

function ChatPage(){

    const [user, setUser] = useState(null)

    const [createGroup, setCreateGroup] = useState(false)


    return (
        <div
            className={``}
        >
            <div
                className={`flex h-dvh w-full overflow-y-hidden`}
            >
                <div
                    className={`relative min-w-full lg:min-w-[25%] ${user===null ? "block" : "hidden lg:block"}`}
                >
                    <div
                        className={``}
                    >
                        <Navbar setCreateGroup={setCreateGroup}   />
                    </div>
                    <div
                        className={`mt-1 relative z-10`}
                    >
                        <ChatSidebar setUser={setUser} />
                    </div>

                    {
                        createGroup
                        &&
                        <div
                            onClick={()=>{setCreateGroup(false)}}
                            className={` absolute z-30 top-0 left-0 h-full w-full transition-opacity  ` +
                                ` starting:opacity-0 opacity-100 backdrop-blur-sm duration-300 `
                        }
                        >
                            <div
                                onClick={(e)=>{e.stopPropagation()}}
                                className={`absolute top-1/10 left-1/2 -translate-x-1/2 w-full`}
                            >
                                <div
                                    className={`px-2`}
                                >
                                    <CreateGroupForm setCreateGroup={setCreateGroup}/>
                                </div>
                            </div>

                        </div>
                    }
                </div>

                <div
                    className={`min-w-full lg:min-w-[75%] ${user===null ? "hidden lg:block" : "block"} border-l`}

                >
                    {
                        user === null ? <ChatEmptyState/> :
                            <div
                                key={user.receiverId ? user.receiverId : user.groupId}
                            >
                                <ChatBox User={user} onBack={()=>setUser(null)}/>
                            </div>
                    }
                </div>
            </div>

        </div>
    );
}

export default ChatPage