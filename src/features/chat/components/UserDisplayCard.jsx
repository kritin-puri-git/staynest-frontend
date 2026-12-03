import noFaceProfile from "../../../assets/img/noFaceProfile.png"
import {useSelector} from "react-redux";


function UserDisplayCard({name, username}){

    const darkMode = useSelector(state => state.theme.darkMode);

    const textColor = darkMode ? "text-white" : "text-black";

    const cardHover = darkMode ? "hover:bg-gray-800" : "hover:bg-gray-800";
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
                            {name || username}
                        </h1>
                    </div>

                    <div
                        className={"h-7"}
                    >
                        <em className={`text-sm not-italic text-gray-500`}>
                            {(name ? username : "")}
                        </em>
                    </div>
                </div>

                <img src={noFaceProfile} className={"absolute h-10 rounded-full left-2 top-1/2 -translate-y-1/2"} alt=""/>
            </div>
        </>
    );
}

export default UserDisplayCard;