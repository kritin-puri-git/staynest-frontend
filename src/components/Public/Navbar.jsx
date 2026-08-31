import {useState, useCallback} from "react";
import {useDispatch, useSelector} from "react-redux";
import {toggleTheme} from "../../redux/slices/themeSlice.js";

import {Link} from "react-router-dom";
import logo from "../../assets/img/logo.png";
import favicon from "../../assets/img/favicon.png";
import arrowUp from "../../assets/img/arrowUp.png"
import darkModeImg from "../../assets/img/darkMode.png"
import lightModeImg from "../../assets/img/lightMode.png"

import LoginSignup from "./Login_Signup.jsx";

function Navbar() {

    //useState
        //Hamburger Menu Open/Close
    const [open, setOpen] = useState(false);
        //Nav Open/Close
    const [nav, setNav] = useState(true);
        //Link Open/Close
    const [atHome, setHome] = useState(false);
    const [atAbout, setAbout] = useState(false);
    const [atContact, setContact] = useState(false);
        //Link tabbing Enabled/disabled
    const [tabbing, setTabbing] = useState(true);
        //Login Popup Enabled/disabled
    const [loginPopup, setLoginPopup] = useState(false);
        //Element popupVisible
    const [popupVisible,setPopupVisible] = useState(false);

    //Colour Scheme
    const headerBgColor = "bg-slate-950";
    const navBgColor = "bg-slate-950";
    const textColor = "text-white";

    //Tailwind animations
    const underlineAnimation = "relative before:content-[''] before:bg-white before:absolute before:-bottom-1 before:w-0 before:left-1/2 before:-translate-x-1/2 before:h-[2px] before:origin-center before:transition-all before:duration-300 hover:before:w-full";
    const scaleUp = "hover:scale-105 active:scale-90";

    //Theme variables
    const darkMode = useSelector(state => state.theme.darkMode);
    const dispatch = useDispatch();

    const removeUnderline = useCallback(()=> {
        setHome(false);
        setAbout(false);
        setContact(false);
    },[])

    const openLoginSignup=useCallback(()=>{
        setTabbing(false);
        setLoginPopup(true);
        requestAnimationFrame(() =>
            requestAnimationFrame(() => setPopupVisible(true))
        );
    },[])

    const closeLoginSignup= useCallback(()=>{
            setPopupVisible(false);
            setTimeout(()=>{
                setTabbing(true);setLoginPopup(false);},200)
    },[])

    //Navigation Links
    const headerBtn=[{name:"Login/Signup", function: openLoginSignup }];
    const navLinks=[
        {name:"Home", link:"/", popupVisible:atHome, setPopupVisible:setHome},
        {name:"About", link:"/About", popupVisible:atAbout, setPopupVisible:setAbout},
        {name:"Contact", link:"/Contact", popupVisible:atContact, setPopupVisible:setContact}
    ]

    return (
        <>
            <div className={`container select-none`}>

                <header id={`Top-Header`}
                    className={`fixed w-full ${headerBgColor} z-100`}>
                    <div className={`relative flex w-full items-center justify-between`}>
                        <img src={`${logo}`} alt="Logo" className={`w-32 m-0 p-3 hidden md:block`}/>
                        <img src={`${favicon}`} alt="Logo" className={`w-14 p-3 mx-auto block md:hidden`}/>
                        <ul className={`hidden md:flex items-center justify-center`}>
                            {headerBtn.map(Btn => (
                                <li key={Btn.name}>
                                    <button type="button" className={`${textColor} mx-2 inline-flex cursor-pointer duration-300  ${scaleUp} ${underlineAnimation}`}  onClick={()=>{Btn.function()}} tabIndex={tabbing?0:-1}>{Btn.name}</button>
                                </li>
                            ))}
                            <li>
                                <button className={`w-6 m-2 cursor-pointer hover:scale-110  active:scale-90`} onClick={()=>{
                                    dispatch(toggleTheme());
                                }} tabIndex={tabbing?0:-1}>
                                <figure>
                                    <img src={` ${darkMode?darkModeImg:lightModeImg}`} alt=""/>
                                </figure>
                                </button>
                            </li>

                        </ul>

                        <button type="button" className={`md:hidden ${textColor} text-xl  absolute right-4 cursor-pointer select-none 
                                        transition-transform ${scaleUp}
                                                ${open ? "rotate-90" : "rotate-0"}
                                   `} onClick={() => {
                            setOpen(!open);
                        }} tabIndex={tabbing?0:-1}>
                            {open ? "✕" : "☰"}
                        </button>

                    </div>

                    <div>
                        <ul className={`md:hidden max-h-0 overflow-y-auto z-102 transition-all duration-300 ease-out ${open ? "ease-linear max-h-60 opacity-100 pointer-events-auto" : "ease-out max-h-0 opacity-0 pointer-events-none"}`} tabIndex={-1}>
                            <li className={`flex items-center justify-center`}>
                                <button className={`w-6 m-2 cursor-pointer hover:scale-110 active:scale-90`} onClick={()=>{
                                    dispatch(toggleTheme());
                                }} tabIndex={tabbing&&open?0:-1}>
                                    <figure>
                                        <img src={`${darkMode?darkModeImg:lightModeImg}`} alt=""/>
                                    </figure>
                                </button>
                            </li>
                            {headerBtn.map(Btn => (
                                <li className={`flex items-center justify-center`} key={Btn.name}>
                                    <button type="button" tabIndex={tabbing&&open?0:-1} className={`${textColor} inline-block cursor-pointer mx-auto my-3 origin-left duration-300 ${scaleUp} ${underlineAnimation} transition-transform active:bg-slate-700`} onClick={()=>{Btn.function()}} >{Btn.name}</button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </header>




                <nav id={`Navigation-Panel`}
                    className={`${navBgColor} inset-shadow-sm inset-shadow-slate-800/50 rounded-2xl fixed bottom-3 left-1/2 -translate-x-1/2 z-101 transition-transform ${nav ? " duration-300 delay-350 translate-y-0 pointer-events-auto" : "duration-200 translate-y-[calc(100%+12px)] pointer-events-none"}`}>
                    <ul className="flex items-center gap-10 my-2 mx-6">
                        {navLinks.map(Links => (
                            <li key={Links.name}>
                                <Link to={Links.link} className={`${textColor} md:text-lg m-1 inline-flex transition-transform duration-300 ${scaleUp} ${underlineAnimation} ${Links.popupVisible?"before:w-full":"before:w-0"}`} tabIndex={tabbing&&nav?0:-1}
                                      onClick={()=>{
                                          removeUnderline();
                                          Links.setPopupVisible(true)
                                      }
                                      }>{Links.name}</Link>
                            </li>
                        ))}

                        <li>
                            <button type="button"
                                    className={`${textColor} md:text-lg m-1 inline-flex cursor-pointer transition-transform duration-200 hover:scale-110 active:scale-90`}
                                    onClick={() => {
                                        setNav(false)
                                    }} tabIndex={tabbing&&nav?0:-1}>⮟
                            </button>
                        </li>
                    </ul>
                </nav>



                <nav id={`arrowNav`}
                    className={`flex-row items-center justify-center rounded-t-md fixed bottom-0 left-1/2 -translate-x-1/2 z-101 transition-transform  ${nav ? "duration-200 translate-y-[calc(100%+12px)] pointer-events-none" : "duration-300 delay-350 translate-y-0 pointer-events-auto"}`}>
                    <div className="flex justify-center">
                        <button type="button" className={`${navBgColor} h-4 px-4 ${textColor} rounded-t-md block text-lg`} onClick={() => {
                            setNav(true);
                        }} tabIndex={tabbing&&!nav?0:-1}>
                            <img className="w-5 cursor-pointer transition-transform duration-200 hover:scale-130 active:scale-90"
                                 src={`${arrowUp}`} alt=""/>
                        </button>
                    </div>
                    <div className={`${navBgColor} h-2.5 w-72 rounded-t-lg`} onClick={() => {
                        setNav(true);
                    }}>
                    </div>
                </nav>

            </div>


            <div id={`Login-Signup`}
                className={`fixed inset-0 overflow-y-auto bg-black/40 backdrop-blur-sm z-104 ${loginPopup?"block":"hidden"}`}>
                <div className="w-full h-full " onClick={()=>{closeLoginSignup()}}>
                </div>
                <div className="md:mt-0 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-wrap items-center justify-center ">
                    <div className={`transition-all duration-200 ${popupVisible?"opacity-100 translate-x-0":"opacity-0 -translate-y-16 "}`}>
                        {loginPopup && <LoginSignup/> }
                    </div>
                </div>
            </div>
        </>
    );
}

export default Navbar;
