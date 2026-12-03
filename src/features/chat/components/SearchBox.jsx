import {useSelector} from "react-redux";
import {Search} from "lucide-react"
import {useEffect, useState} from "react";

function SearchBox({setSearchActive, setSearchUser}){

    const darkMode = useSelector(state => state.theme.darkMode)

    const searchBoxBg = darkMode ? "bg-gray-900" : "bg-gray-300"

    const searchBoxFocusBg = darkMode ? "focus:bg-gray-800" : "focus:bg-white"

    const [searchText, setSearchText] = useState("");

    const clear = ()=> {
        setSearchText("");
        setSearchActive(false);
    };

    useEffect(()=>{
        setSearchUser(searchText);
    }, [searchText, setSearchUser]);

    return (
        <>
            <div className={"p-1"}>

                <div className={"relative"}>
                    <input
                        autoComplete={"off"}
                        id={"chatSearchBox"}
                        type="text"
                        placeholder={"Search users..."}
                        value={searchText}
                        className={
                            `w-full h-10 pl-11 pr-11 rounded-3xl ${searchBoxBg} ${searchBoxFocusBg} ` +
                            " outline-none border-2 border-transparent focus:border-black/30 transition-colors " +
                            "text-lg shadow"
                        }

                        onChange={(event)=> {

                            const text = event.target.value;

                            setSearchActive(text !== "" && text.trim() !== "")

                            setSearchText(text);
                        }}
                    />

                    <button
                        type = "button"
                        className={`absolute right-4 top-1/2 -translate-y-1/2 hover:scale-125 active:scale-100 select-none ${searchText.length !== 0? " block " : " hidden "}`}

                        onClick={clear}
                    >
                        ✕
                    </button>

                    <Search className={"absolute left-4 top-1/2 -translate-y-1/2 scale-90"} />
                </div>
            </div>
            
        </>
    );
}

export default SearchBox;