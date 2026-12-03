import {useSelector} from "react-redux";
import {Send} from "lucide-react"
import {useEffect, useState} from "react";
function MessageBox({messageText, setMessageText, sendMessage}){

    const darkMode = useSelector(state => state.theme.darkMode)

    const messageBoxBg = darkMode
        ? "bg-gray-900/40 border-gray-700/70 shadow-black/30"
        : "bg-white/40 border-gray-200 shadow-gray-400/30";

    const messageBoxFocusBg = darkMode ? "focus:bg-gray-800/60" : "focus:bg-white/60"

    const [messageButtonEnable, setMessageButtonEnable] = useState(false)

    const clear = ()=> {
        setMessageText("");
        document.getElementById("chatMessageBox").style.height="40px";
        setMessageButtonEnable(false);
    };

    useEffect(() => {
        function checkButtonEnabled(){
            if(messageText === "")
                setMessageButtonEnable(false);
        }

        checkButtonEnabled();
    }, [messageText]);

    return (
        <>
            <div className={"flex gap-2 transition-all"}>

                <div className={"relative flex-1"}>
                    <textarea
                        autoFocus
                        id={"chatMessageBox"}
                        placeholder={"Type a message..."}
                        value={messageText}
                        className={
                            `w-full h-10 pl-4 pr-11 py-2 ${darkMode ? "placeholder-white" : "placeholder-neutral-700"}` +
                            ` outline-none border-2 border-transparent focus:border-black/30 transition-colors ` +
                            " text-lg " +
                            " resize-none min-h-12 max-h-30 overflow-y-auto scroll-smooth lg:overflow-y-auto " +
                            " hide-scrollbar rounded-2xl border shadow-2xl shadow-neutral-800 backdrop-blur-lg transition-all " +
                            ` ${messageBoxBg} ${messageBoxFocusBg}  `
                        }

                        onChange={(event)=> {

                            const text = event.target.value

                            const textarea = event.target;

                            const messageButtonActive = text.trim() === "";

                            textarea.style.height = messageButtonActive
                                ? "40px"
                                : `${Math.min(textarea.scrollHeight, 120)}px`;

                            setMessageButtonEnable(!messageButtonActive)
                            setMessageText(text)
                        }}

                        onKeyDown={(e)=>{
                            if(e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                sendMessage();
                            }
                        }}
                    />

                    <button

                        type = "button"
                        className={`absolute right-4 top-1/2 -translate-y-4 hover:scale-125 active:scale-100 select-none ${messageButtonEnable ? "block" : "hidden"} `}

                        onClick={clear}
                    >
                        ✕
                    </button>
                </div>

                <div
                    className={`pt-1`}
                >
                    <button
                        type = "button"

                        onClick={()=>{
                            sendMessage();
                        }}
                        className={`${messageButtonEnable ? "flex" : "hidden"} pr-1 h-10 w-10 items-center justify-center rounded-3xl outline-none border-2 border-gray-900 bg-gray-800 hover:bg-gray-700 active:bg-gray-700 hover:scale-115 active:scale-95`}
                    >
                        <Send size={23} className={``}/>
                    </button>
                </div>
            </div>

        </>
    );
}

export default MessageBox;