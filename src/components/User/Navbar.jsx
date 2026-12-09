import {useState, useCallback, useEffect, useRef} from "react";
import {useDispatch, useSelector} from "react-redux";
import {toggleTheme} from "../../redux/slices/ThemeSlice.js";
import logo from "../../assets/img/logo.png";
import darkModeImg from "../../assets/img/darkMode.png"
import lightModeImg from "../../assets/img/lightMode.png"
import {EllipsisVertical} from "lucide-react";
import logoutUser from "../../services/User/logoutService.js";

function Navbar({setCreateGroup}) {

    //useState

    //Link tabbing Enabled/disabled
    const [tabbing, setTabbing] = useState(true);


    const [enableMenu, setEnableMenu] = useState(false);

    //Theme variables
    const darkMode = useSelector(state => state.theme.darkMode);
    const loading = useSelector(state => state.loading.loading);


    const dispatch = useDispatch();

    const openCreateGroupScreen= useCallback(()=>{
        setEnableMenu(false)
        setCreateGroup(true);
    },[setCreateGroup, setEnableMenu])

    //Navigation Links
    const headerBtn=[
        {index: 1, name:"Create Group", function: openCreateGroupScreen },
        {index: 2, name: "Logout", function: logoutUser}
    ];

    const menuRef = useRef()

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

    return (
        <>

            <div className={` select-none`}>

                <header id={`Top-Header`}
                        className={`relative w-full bg-transparent shadow-3xl`}>
                    <div className={`flex w-full items-center justify-between h-12`}>

                        <div
                            className={`flex`}
                        >
                            <img src={`${logo}`} alt="Logo" className={`w-32 m-0 p-2 mt-2 ${darkMode ? "" : " invert-75 "}`}/>
                            <div
                                className={`flex flex-col justify-center mt-3`}
                            >
                                <div
                                    className={`bg-transparent w-5 h-5 rounded-full ` +
                                        `${loading ? `animate-spin border-4  ${darkMode ? " border-gray-700 border-t-white " : " border-gray-300 border-b-gray-900 "}` : ``} `
                                }
                                >
                                </div>
                            </div>

                        </div>

                        <ul className={`flex items-center justify-center`}>

                            <li
                                ref={menuRef}
                                className={`relative z-30`}
                            >
                                <button
                                    onClick={()=>{
                                        setEnableMenu(!enableMenu);
                                    }}
                                    className={`mt-2.5 cursor-pointer scale-80 hover:scale-90  active:scale-75 ${darkMode ? "" : " invert-20 "} `}
                                        tabIndex={tabbing?0:-1}>
                                    <EllipsisVertical />
                                </button>

                                <ul
                                    className={` absolute z-30 top-8 right-2 w-max rounded-2xl ${darkMode? "bg-gray-900" : "bg-gray-300"} border border-gray-900 ` +
                                        ` ${enableMenu ? " block " : " hidden "} ` +
                                        ` starting:scale-90 scale-100 starting:opacity-0 opacity-100 transition-all ease-out duration-100 `+
                                        ` starting:-translate-y-1 starting:translate-x-1 translate-x-0 translate-y-0 ` +
                                        ` flex flex-col justify-items-center py-2 px-1 `}
                                >
                                    {headerBtn.map(Btn => (
                                        <li key={Btn.index}>
                                            <button
                                                type="button"
                                                className={`text-xs mx-1 my-1 cursor-pointer flex justify-start rounded-2xl` +
                                                    `  w-40 hover:scale-105 active:scale-95  p-2 `+
                                                    ` active:scale-95 shadow ${darkMode? "hover:bg-gray-700" : "hover:bg-gray-500"} `}
                                                onClick={()=>{
                                                    Btn.function();
                                                    setEnableMenu(false)
                                                }}
                                                tabIndex={tabbing?0:-1}
                                            >
                                                {Btn.name}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </li>

                            <li>
                                <button className={`w-6 m-2 cursor-pointer hover:scale-110  active:scale-90 ${darkMode ? "" : " invert-75 "} `}
                                        onClick={()=>{
                                            dispatch(toggleTheme());
                                        }}
                                        tabIndex={tabbing?0:-1}>
                                    <figure>
                                        <img src={` ${darkMode?darkModeImg:lightModeImg}`} alt=""/>
                                    </figure>
                                </button>
                            </li>

                        </ul>
                    </div>
                </header>

            </div>
        </>
    );
}

export default Navbar;
