import {useForm} from "react-hook-form";
import {useCallback, useEffect, useRef, useState} from "react";
import {
    signupService,
    verifySignupService
} from "../../services/Public/authService.js";
import highFive from "../../assets/img/high-five.png";
import {useDispatch, useSelector} from "react-redux";
import {login} from "../../redux/slices/AuthSlice.js";
import {USER} from "../../constants/Roles.js";
function Signup({setIsLogin}) {

    const buttonBgEnabled = "bg-slate-900 text-white";
    const textColor = "text-white";

    const {register,
        handleSubmit,
        reset,
        setFocus,
        formState: { errors, isSubmitting}
    } = useForm({mode:"onSubmit", reValidateMode:"onSubmit"});

    let [otpForm, setOtpForm] = useState(false);

    useEffect(() => {
        setFocus("username");
    }, [setFocus]);

    let [formErr, setFormErr] = useState(null);
    let [errDetail, setErrDetail] = useState({});

    let [otpFormErr, setOtpFormErr] = useState(null);
    let [otpErrDetail, setOtpErrDetail] = useState({});

    const token = useRef(null);

    const darkMode = useSelector(state => state.theme.darkMode)

    const dispatch = useDispatch()

    const signUpSubmit=useCallback(async (data)=> {
        try{

            setErrDetail({});
            setFormErr(null);
            const res = await signupService({
                username: data.username,
                email: data.email
            });

            const response = res.data;

            if(!response.data.token || !response.data.email){
                setFormErr("Server Error, Data Corrupted!");
                return;
            }

            if(response.data.email !== data.email){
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

            const res = await verifySignupService({
                otp: data.signupOtp,
                token: token.current,
                email: data.email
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

    return(
        <>
            {!otpForm && (
                <div className={`signup`}>
                    <div className={`flex flex-col items-center justify-center`}>
                        <div className="mt-4 mb-4" >
                            <img src={`${highFive}`} alt="" className={`w-14 inline-block ${darkMode ? "" : " invert-75 "}`}/>
                            <span className={` text-md mx-1`}>Sign Up Here!</span>
                        </div>
                    </div>

                    <form onSubmit={(e)=> handleSubmit(signUpSubmit)(e)} noValidate={true} >
                        <div className="">
                            <div className={`flex flex-col items-center justify-center`}>
                                <div>
                                    <input type="text" placeholder="UserName" {...register("username",{required:"Please enter Username!"})}
                                           className={`bg-gray-200 text-black focus:bg-white text-sm w-64 md:w-80 my-2 py-1 px-1 rounded-sm`} />
                                    {errors.username ? <p className={`text-red-400 text-xs`}> {errors.username.message} </p> :
                                        errDetail.username && <p className={`text-red-400 text-xs`}> {errDetail.username} </p>}
                                </div>

                                <div>
                                    <input type="email" placeholder="Email" {...register("email",{required:"Please enter Email!", pattern:{value:/^(?:[a-zA-Z0-9]+\.?[a-zA-Z0-9]+)+@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/,message:"Invalid email format"}})}
                                           className={`bg-gray-200 text-black focus:bg-white text-sm w-64 md:w-80 my-2 py-1 px-1 rounded-sm`} />
                                    {errors.email ? <p className={`text-red-400 text-xs`}> {errors.email.message} </p> :
                                        errDetail.email && <p className={`text-red-400 text-xs`}> {errDetail.email} </p>}
                                </div>

                                <div>
                                    {formErr && <p className={`text-red-400 text-xs`}> {formErr} </p>}
                                </div>
                            </div>
                        </div>

                        <div className={`flex flex-col items-center justify-center`}>
                            <input type="submit" className={`${buttonBgEnabled} w-64 md:w-80 mt-3 mb-3 grid justify-center ${textColor} cursor-pointer rounded-lg active:scale-90`} value="Sign Up" />
                            <p className={` text-sm`}>Already have an Account? <button disabled = {isSubmitting} type={`button`} className={`text-blue-600 cursor-pointer active:scale-90`} onClick={()=>{setIsLogin(true)}}>Log In</button> </p>
                        </div>

                    </form>
                </div>
            )}

            {otpForm && (
                <div className={`otp`}>
                    <div className={`flex flex-col items-center justify-center`}>
                        <div className="mt-4 mb-4" >
                            <img src={`${highFive}`} alt="" className={`w-14 inline-block ${darkMode ? "" : " invert-75 "}`}/>
                            <span className={`${textColor} text-md mx-1`}>Enter OTP!</span>
                        </div>
                    </div>

                    <form onSubmit={(e)=> handleSubmit(otpSubmit)(e)} noValidate={true} >
                        <div className="">
                            <div className={`flex flex-col items-center justify-center`}>
                                <div>
                                    <input type="number" placeholder="Enter OTP" {...register("signupOtp",{required:"Please enter OTP!"})}
                                           className={`bg-gray-200 text-black focus:bg-white text-sm w-64 md:w-80 my-2 py-1 px-1 rounded-sm`} />
                                    {errors.signupOtp ? <p className={`text-red-400 text-xs`}> {errors.signupOtp.message} </p> :
                                        otpErrDetail.otp && <p className={`text-red-400 text-xs`}> {otpErrDetail.otp} </p>}
                                </div>


                                <div>
                                    {otpFormErr && <p className={`text-red-400 text-xs`}> {otpFormErr} </p>}
                                </div>
                            </div>
                        </div>

                        <div className={`flex flex-col items-center justify-center`}>
                            <input type="submit" className={`${buttonBgEnabled} w-64 md:w-80 mt-3 mb-3 grid justify-center ${textColor} cursor-pointer rounded-lg active:scale-90`} value="Sign Up" />
                            <p className={` text-sm`}>Back to sign up <button disabled = {isSubmitting} type={`button`} className={`text-blue-600 cursor-pointer active:scale-90`} onClick={()=>{setOtpForm(false)}}>Sign In</button> </p>
                        </div>

                    </form>
                </div>
            )}

        </>
    );
}

export default Signup;