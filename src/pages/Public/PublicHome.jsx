import Login_Signup from "../../components/Public/Login_Signup.jsx";
function PublicHome() {

    return (
        <>
            <div className={` w-full h-full justify-items-center`}>
                <div
                    className={`h-full mt-15`}
                >
                    <Login_Signup/>
                </div>
            </div>
        </>
    )
}

export default PublicHome;