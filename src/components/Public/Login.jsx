import handshake from "../../assets/img/handshaking.png"
import {useForm} from "react-hook-form";
import {useCallback, useEffect} from "react";
import {Link} from "react-router-dom";

function Login({setIsLogin}) {

    const buttonBgEnabled = "bg-slate-950 text-white";
    const textColor = "text-white";


    const {register,
        handleSubmit,
        reset,
        setFocus,
        formState: { errors, isSubmitting}
    } = useForm();

    const loginSubmit=useCallback((data)=> {
        console.log(data);
        reset();
    },[reset])

    useEffect(() => {
        setFocus("loginUsername");
    }, [setFocus]);

    return(
        <>

            <div className={``}>
                <div className={`flex flex-col items-center justify-center`}>
                    <div className="mt-4 mb-4" >
                        <img src={`${handshake}`} alt="" className={`w-14 inline-block`}/>
                        <span className={`${textColor} text-md`}>Welcome Back!</span>
                    </div>
                </div>
                <form onSubmit={handleSubmit(loginSubmit)} className="" >
                    <div className={`flex flex-col items-center justify-center`}>
                        <div>
                            <input type="email" placeholder="Email/Username" {...register("loginUsername",{required:"Please enter Email/Username!"})}
                                   className={`bg-gray-300 text-black focus:bg-white text-sm w-64 md:w-80 my-2 py-1 px-1 rounded-sm`}/>
                            {errors.loginUsername && <p className={`text-red-400 text-xs`}> {errors.loginUsername.message} </p>}
                        </div>

                        <div>
                            <input type="password" placeholder="Password" {...register("loginPassword", {required:"Please enter Password!"})}
                                   className={`bg-gray-300 text-black focus:bg-white text-sm w-64 md:w-80 my-2 py-1 px-1 rounded-sm`}/>
                            {errors.loginPassword && <p className={`text-red-400 text-xs`}> {errors.loginPassword.message} </p>}
                        </div>

                        <div className={`w-full pl-2`}>
                            <span className={`${textColor}`}> Remember me </span> <input type="checkbox"
                                                                                         className={`${textColor} h-2.5 border cursor-pointer`}/>
                        </div>

                        <Link to={""} className={`${textColor} text-sm underline mt-2 active:scale-90`}>Forgot Password?</Link>
                    </div>

                    <div className={`flex flex-col items-center justify-center`}>
                        <input type="submit" className={`${buttonBgEnabled} w-64 md:w-80 mt-3 mb-3 grid justify-center ${textColor} cursor-pointer rounded-lg active:scale-90`} value='Login' />
                        <p className={`text-white text-sm mb-10`}>Don't Have an Account? <button type={`button`} className={`text-blue-600 cursor-pointer active:scale-90`} onClick={()=>{setIsLogin(false)}}>sign up</button> </p>
                    </div>
                </form>
            </div>

        </>
    );
}

export default Login;