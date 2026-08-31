import favicon from "../../assets/img/favicon.png"

import {useState} from "react";
import LoginPage from "./Login.jsx";
import SignupPage from "./Signup.jsx";


function Login_Signup() {

    const [isLogin, setIsLogin] = useState(true);

    const bodyBgColor = "bg-slate-900";

    return (
        <>
            <div className={`w-72 md:w-90 ${bodyBgColor} py-4 p-3 rounded-2xl select-none`}>

                <div className={`grid justify-center m-2 mb-4`}>
                    <img className={`w-14`} src={`${favicon}`} alt=""/>
                </div>

                {isLogin ? <LoginPage setIsLogin={setIsLogin} /> :  <SignupPage setIsLogin={setIsLogin}/>  }
            </div>


        </>
    )
}

export default Login_Signup;