import {useSelector} from "react-redux";
import noFaceProfile from "../../../assets/img/noFaceProfile.png";

function UserCardSkeleton(){


    const darkMode = useSelector(state => state.theme.darkMode);

    const cardHover = darkMode ? "hover:bg-gray-900" : "hover:bg-gray-800";

    const skeletonBg = darkMode ? "bg-gray-700" : "bg-gray-500";

    return (
        <>
            <div
                className={`${cardHover} relative  select-none p-2 active:bg-gray-700`}
            >

                <div
                    className={"m-2 ml-12"}
                >
                    <div
                        className={`mt-2 h-3 w-28 rounded ${skeletonBg} animate-pulse`}
                    >
                    </div>

                    <div
                        className={`mt-1 h-3 w-20 rounded ${skeletonBg} animate-pulse`}
                    >
                    </div>
                </div>

                <div
                    className={""}
                >
                    <img src={noFaceProfile} className={`absolute h-10 rounded-full left-2 top-1/2 -translate-y-1/2  animate-pulse`} alt=""/>
                </div>



            </div>
        </>
    );

}

export default UserCardSkeleton;