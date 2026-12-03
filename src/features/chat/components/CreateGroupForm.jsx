import {useSelector} from "react-redux";
import {CREATE_GROUP} from "../../../constants/websocket/MessageType.js";
import {socket} from "../../../services/User/websocketService.js";
import {useState} from "react";

function CreateGroupForm({setCreateGroup}){

    const darkMode = useSelector(state => state.theme.darkMode)

    const [text, setText] = useState("");

    const clear = ()=> {
        setText("");
    };

    const createGroup= ()=>{

        if(text == null || text ==="") return;

        const name = text.trim();

        if(!name || name === "") return;

        setCreateGroup(false)

        const type = CREATE_GROUP
        const clientMessageId = crypto.randomUUID()+Date.now().toString()

        const message = JSON.stringify({
            type,
            data:{
                clientMessageId,
                name
            }
        })

        socket.send(message)

        setText("")
    }


    return <>
        <div className={"p-1"}>

            <div className={"relative starting:opacity-0 opacity-100 starting:translate-y-10 translate-y-0 ease-out delay-300 duration-300 transition-all "}>
                <input
                    autoComplete={`off`}
                    autoFocus
                    id={"createGroupInput"}
                    type="text"
                    placeholder={"Enter Group Name"}
                    value={text}
                    className={
                        `w-full h-8 pl-5 pr-11 rounded-xl text-black ` +
                        ` ${darkMode ? "bg-gray-200" : "bg-gray-300"} `+
                        ` focus:bg-white ` +
                        " outline-none border-2 border-transparent focus:border-black/50 " +
                        "text-medium   "
                    }

                    onKeyDown={(e)=>{
                        if(e.key === "Enter") {
                            e.preventDefault();

                            createGroup()
                        }
                    }}

                    onChange={(event)=> {

                        const text = event.target.value;

                        setText(text);
                    }}
                />

                <button
                    type = "button"
                    className={`absolute right-4 top-1/2 -translate-y-1/2 hover:scale-125 active:scale-100`+
                        ` select-none ${text.length !== 0? " block " : " hidden "}`}

                    onClick={clear}
                >
                    ✕
                </button>
            </div>


            <div
                className={`starting:opacity-0 opacity-100 starting:translate-y-10 translate-y-0 ease-out delay-400 duration-400 transition-all `}
            >
                <button

                    onClick={()=>{createGroup()}}
                    className={` w-full rounded-md h-7 mt-2 text-black ` +
                        ` ${darkMode ? "bg-white" : "bg-gray-300"} ${darkMode ? "hover:bg-gray-400" : "hover:bg-gray-400"} active:scale-95 `
                }
                >
                    Create
                </button>
            </div>



        </div>
    </>
}

export default CreateGroupForm;