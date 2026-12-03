import handshake from "../../assets/img/handshaking.png"
import {useForm} from "react-hook-form";
import {useCallback, useEffect, useRef, useState} from "react";
import {Link} from "react-router-dom";
import {loginService, verifyLoginService} from "../../services/Public/authService.js";
import { login } from '../../redux/slices/AuthSlice.js'
import {useDispatch, useSelector} from "react-redux";
import {USER} from "../../constants/Roles.js";

function Login({setIsLogin}) {

    const buttonBgEnabled = "bg-slate-900 text-white";
    const textColor = "text-white";

    const {register,
        handleSubmit,
        reset,
        setFocus,
        resetField,
        formState: { errors, isSubmitting}
    } = useForm();

    const [formErr, setFormErr] = useState(null);
    const [errDetail, setErrDetail] = useState({});

    const [otpFormErr, setOtpFormErr] = useState(null);
    const [otpErrDetail, setOtpErrDetail] = useState({});

    const [otpForm, setOtpForm] = useState(false);

    const token = useRef(null);

    const darkMode = useSelector(state => state.theme.darkMode)

    const dispatch = useDispatch()

    const loginSubmit=useCallback(async (data)=> {
        try{

            setErrDetail({});
            setFormErr(null);

            const res = await loginService({
                email: data.loginEmail
            });

            const response = res.data;

            if(!response.data.token || !response.data.email){
                setFormErr("Server Error, Data Corrupted!");
                return;
            }

            if(response.data.email !== data.loginEmail){
                setFormErr("Server Error, Data Corrupted!");
                return;
            }

            token.current = response.data.token;

            setOtpForm(true);
        }catch (err) {
            if (err.errorId === "VAL-002"){
                setErrDetail(err.details);
            }
            if(err.message){
                setFormErr(err.message);
            }
        }
    }, [])

    const otpSubmit=useCallback(async (data)=> {
        try{
            setOtpErrDetail({});
            setOtpFormErr(null);

            const res = await verifyLoginService({
                otp: data.loginOtp,
                token: token.current,
                email: data.loginEmail
            });

            dispatch(login({
                role: USER
            }))

            setOtpForm(false);
            reset();
        }catch (err) {
            if (err.errorId === "VAL-002"){
                setOtpErrDetail(err.details);
            }
            if(err.message){
                setOtpFormErr(err.message);
            }
        }
    },[dispatch, reset])

    useEffect(() => {
        setFocus("loginEmail");
    }, [setFocus]);

    return(
        <>
            {!otpForm && (
                <div className={``}>
                    <div className={`flex flex-col items-center justify-center`}>
                        <div className="mt-4 mb-4" >
                            <img src={`${handshake}`} alt="" className={`w-14 inline-block ${darkMode ? "" : " invert-75 "}`}/>
                            <span className={` text-md mx-1`}>Welcome Back!</span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit(loginSubmit)} className="" noValidate={true}>
                        <div className={`flex flex-col items-center justify-center`}>
                            <div>
                                <input type="email" placeholder="Email" {...register("loginEmail",{required:"Please enter Email!", pattern:{value:/^(?:[a-zA-Z0-9]+\.?[a-zA-Z0-9]+)+@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/,message:"Invalid email format"}})}
                                       className={`bg-gray-300 text-black focus:bg-white text-sm w-64 md:w-80 my-2 py-1 px-1 rounded-sm`}/>
                                {errors.loginEmail ? <p className={`text-red-400 text-xs`}> {errors.loginEmail.message} </p> :
                                    errDetail.loginEmail && <p className={`text-red-400 text-xs`}> {errDetail.loginEmail} </p>}
                            </div>
                            <div>
                                {formErr && <p className={`text-red-400 text-xs`}> {formErr} </p>}
                            </div>
                        </div>

                        <div className={`flex flex-col items-center justify-center`}>
                            <input type="submit" className={`${buttonBgEnabled} w-64 md:w-80 mt-3 mb-3 grid justify-center ${textColor} cursor-pointer rounded-lg active:scale-90`} value='Log in' />
                            <p className={` text-sm mb-10`}>Don't Have an Account? <button disabled = {isSubmitting} type={`button`} className={`text-blue-600 cursor-pointer active:scale-90`} onClick={()=>{setIsLogin(false)}}>Sign up</button> </p>
                        </div>
                    </form>
                </div>
            )}

            {otpForm && (
                <div className={`otp`}>
                    <div className={`flex flex-col items-center justify-center`}>
                        <div className="mt-4 mb-4" >
                            <img src={`${handshake}`} alt="" className={`w-14 inline-block ${darkMode ? "" : " invert-75 "}`}/>
                            <span className={`text-md mx-1`}>Enter OTP!</span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit(otpSubmit)} noValidate={true} >
                        <div className="">
                            <div className={`flex flex-col items-center justify-center`}>
                                <div>
                                    <input type="number" placeholder="Enter OTP" {...register("loginOtp",{required:"Please enter OTP!"})}
                                           className={`bg-gray-200 text-black focus:bg-white text-sm w-64 md:w-80 my-2 py-1 px-1 rounded-sm`} />
                                    {errors.loginOtp ? <p className={`text-red-400 text-xs`}> {errors.loginOtp.message} </p> :
                                        otpErrDetail.otp && <p className={`text-red-400 text-xs`}> {otpErrDetail.otp} </p>}
                                </div>

                                <div>
                                    {otpFormErr && <p className={`text-red-400 text-xs`}> {otpFormErr} </p>}
                                </div>
                            </div>
                        </div>

                        <div className={`flex flex-col items-center justify-center`}>
                            <input type="submit" className={`${buttonBgEnabled} w-64 md:w-80 mt-3 mb-3 grid justify-center ${textColor} cursor-pointer rounded-lg active:scale-90`} value="Log In" />
                            <p className={`text-sm`}>Back to sign in <button disabled = {isSubmitting} type={`button`} className={`text-blue-600 cursor-pointer active:scale-90`} onClick={()=>{
                                setOtpForm(false);
                                resetField("loginOtp")
                            }}>Log In</button> </p>
                        </div>

                    </form>
                </div>
            )}
        </>
    );
}

export default Login;