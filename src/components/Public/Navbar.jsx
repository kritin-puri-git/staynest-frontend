import {useState, useCallback} from "react";
import {useDispatch, useSelector} from "react-redux";
import {toggleTheme} from "../../redux/slices/ThemeSlice.js";

import {Link, useLocation} from "react-router-dom";
import logo from "../../assets/img/logo.png";
import favicon from "../../assets/img/favicon.png";
import darkModeImg from "../../assets/img/darkMode.png"
import lightModeImg from "../../assets/img/lightMode.png"


function Navbar() {

    //useState

        //Hamburger Menu Open/Close
    const [open, setOpen] = useState(false);

        //Link tabbing Enabled/disabled
    const [tabbing, setTabbing] = useState(true);

    //Colour Scheme
    const textColor = "text-white";

    //Tailwind animations
    const underlineAnimation = "relative before:content-[''] before:bg-white before:absolute before:-bottom-1 before:w-0 before:left-1/2 before:-translate-x-1/2 before:h-[2px] before:origin-center before:transition-all before:duration-300 hover:before:w-full";
    const scaleUp = "hover:scale-105 active:scale-90";

    //Theme variables
    const darkMode = useSelector(state => state.theme.darkMode);
    const dispatch = useDispatch();


    const nothing= useCallback(()=>{

    },[])

    //Navigation Links
    const headerBtn=[{name:"", function: nothing }];


    return (
        <>
            <div className={`select-none h-14`}>

                <header id={`Top-Header`}
                    className={`fixed top-0 left-0 w-full bg-transparent z-100 shadow-3xl`}>
                    <div className={`relative flex w-full items-center justify-between h-12`}>
                        <img src={`${logo}`} alt="Logo" className={`w-32 m-0 p-2 mt-2 hidden md:block ${darkMode ? "" : " invert-75 "}`}/>
                        <img src={`${favicon}`} alt="Logo" className={`w-14 p-2 mt-0.5  mx-auto block md:hidden ${darkMode ? "" : " invert-75 "}`}/>
                        <ul className={`hidden md:flex items-center justify-center`}>
                            {headerBtn.map(Btn => (
                                <li key={Btn.name}>
                                    <button type="button" className={`${textColor} mx-2 inline-flex cursor-pointer duration-300  ${scaleUp} ${underlineAnimation} ${darkMode ? "" : " invert-75 "} `}  onClick={()=>{Btn.function()}} tabIndex={tabbing?0:-1}>{Btn.name}</button>
                                </li>
                            ))}
                            <li>
                                <button className={`w-6 m-2 cursor-pointer hover:scale-110  active:scale-90 ${darkMode ? "" : " invert-75 "} `} onClick={()=>{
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
                                        ${open ? " rotate-90 " : " rotate-0 "} ${darkMode ? "" : " invert-75 "} 
                                   `} onClick={() => {
                            setOpen(!open);
                        }} tabIndex={tabbing?0:-1}>
                            {open ? "✕" : "☰"}
                        </button>

                    </div>

                    <div>
                        <ul className={`md:hidden max-h-0 overflow-y-auto z-100 transition-all duration-300 ease-out ${open ? "ease-linear max-h-60 opacity-100 pointer-events-auto" : "ease-out max-h-0 opacity-0 pointer-events-none"}`} tabIndex={-1}>
                            <li className={`flex items-center justify-center`}>
                                <button className={`w-6 m-2 cursor-pointer hover:scale-110 active:scale-90 ${darkMode ? "" : " invert-75 "}`} onClick={()=>{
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

            </div>
        </>
    );
}

export default Navbar;
