import favicon from "../../assets/img/favicon.png"

import {useState} from "react";
import LoginPage from "./Login.jsx";
import SignupPage from "./Signup.jsx";


function Login_Signup() {

    const [isLogin, setIsLogin] = useState(true);

    const bodyBgColor = "bg-slate-900";

    return (
        <>
            <div className={`w-72 md:w-90 py-4 p-3 rounded-2xl select-none`}>

            {/*    <div*/}
            {/*        className={` flex flex-col gap-10 `}*/}
            {/*    >*/}
            {/*        <LoginPage />*/}
            {/*        <SignupPage/>*/}
            {/*    </div>*/}

                {isLogin ? <LoginPage setIsLogin={setIsLogin}  /> :  <SignupPage setIsLogin={setIsLogin}/>  }
            </div>


        </>
    )
}

export default Login_Signup;