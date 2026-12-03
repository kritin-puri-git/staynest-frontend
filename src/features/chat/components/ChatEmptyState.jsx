
import {MessagesSquare} from "lucide-react";


function ChatEmptyState(){

    return (
        <>
            <div
                className={"h-screen flex flex-col justify-center"}
            >
                <div
                    className={`justify-items-center`}
                >
                    <MessagesSquare size={100} />

                    <div
                        className={`pt-2`}
                    >
                        <h1 className={`text-lg font-normal`}>Your messages will appear here</h1>
                    </div>

                </div>
            </div>
        </>
    );
}

export default ChatEmptyState;