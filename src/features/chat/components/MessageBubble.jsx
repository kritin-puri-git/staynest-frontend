function MessageBubble({message, isOwnMessage, status, sentAt}){


    return (
        <>
            <div
                className={`flex ${isOwnMessage ? "justify-end" : "justify-start" }`}
            >

                <div
                    className={`flex flex-col max-w-[85%] `}
                >
                    <div
                        className={`bg-gray-800 text-white rounded-2xl px-4 py-2 my-2 text-sm`}
                    >
                        <div
                        >
                            <p
                                className={`wrap-anywhere`}
                            >
                                {message}
                            </p>
                        </div>

                        <div
                            className={`flex justify-end`}
                        >
                            <p
                                className={`text-xs`}
                            >

                                {
                                    new Date(sentAt).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                        hour12: true
                                    })
                                }
                            </p>
                        </div>
                    </div>

                    <div
                        className={`w-full flex justify-end text-sm pr-1 text-yellow-600 ${status === `PENDING` ? "block" : "hidden" }`}
                    >
                        PENDING
                    </div>

                </div>

            </div>
        </>
    );
}

export default MessageBubble;