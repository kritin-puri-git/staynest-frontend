import noFaceProfile from "../../assets/img/noFaceProfile.png"
import dragDrop from "../../assets/img/dragNdrop.png"
import {Plus} from "lucide-react";
import {useForm} from "react-hook-form";
import {useCallback, useEffect, useState, useMemo} from "react";
import {signupService} from "../../services/Public/authService.js";
function Signup({setIsLogin}) {

    const [tabbing, setTabbing] = useState(true);

    const [fileModalOpen, setFileModalOpen] = useState(false);
    const [fileModalVisible, setFileModalVisible] = useState(false);

    const buttonBgEnabled = "bg-slate-950 text-white";
    const textColor = "text-white";

    const {register,
        handleSubmit,
        reset,
        setFocus,
        formState: { errors, isSubmitting}
    } = useForm({mode:"onSubmit", reValidateMode:"onSubmit"});
    const openModal=useCallback(()=>{
        setFileModalOpen(true);
        setTabbing(false);
        requestAnimationFrame(() =>
            requestAnimationFrame(() => setFileModalVisible(true))
        );
    },[])

    const closeModal=useCallback(()=>{
        setFileModalVisible(false);
        setTimeout(()=>{
            setFileModalOpen(false);
            setTabbing(true);
        },350)
    },[])

    const maxDob = useMemo(()=>{
        const date = new Date();
        date.setFullYear(date.getFullYear() - 18)
        return (date.toISOString().split("T")[0]);
    },[])

    useEffect(() => {
        setFocus("firstName");
    }, [setFocus]);

    let [formErr, setFormErr] = useState(null);
    let [errDetail, setErrDetail] = useState({});
    const signUpSubmit=useCallback(async (data)=> {

        try{
            setErrDetail({});
            setFormErr(null);
            const res= await signupService(data);
            console.log(res);
            //reset();
        }catch (err) {
            if (err.errorId === "VAL-002"){
                setErrDetail(err.details);
            }
            if(err.message){
                setFormErr(err.message);
            }
            console.log(err);
        }

    },[reset]);

    return(
        <>

            <div className={``}>
                <div className={`flex flex-row`}>
                    <div className="relative w-fit">
                        <img src={`${noFaceProfile}`} alt="" className={`w-16 inline rounded-full`}/>
                        <button  type={`button`} className={` absolute right-0 bottom-0 border bg-white text-black rounded-full cursor-pointer active:scale-90`} tabIndex={tabbing?0:-1}> <Plus className={``} size={20} strokeWidth={2}
                                                                                                                                                                                                onClick={()=>{openModal()}} /> </button>
                    </div>
                    <div className={`flex items-center justify-center`}>
                        <span className={`ml-5 text-white text-2xl md:text-3xl font-bold`}>Profile Details</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit(signUpSubmit)} noValidate={true} >
                    <div className="">

                        <div className={`flex flex-col items-center justify-center`}>

                            <div className={``}>
                                <div className={``}>
                                    <input type="text" placeholder="First Name" {...register("firstName",{required:"Please enter First Name!", pattern: {value:/^[a-zA-Z]+(?: [a-zA-Z]+)*$/, message:"Invalid First Name"} })}
                                           className={`bg-gray-200 text-black focus:bg-white text-sm w-64 md:w-80 my-2 py-1 rounded-sm`} tabIndex={tabbing?0:-1}/>
                                    {errors.firstName ? <p className={`text-red-400 text-xs`}> {errors.firstName.message} </p>:
                                    errDetail.firstName && <p className={`text-red-400 text-xs`}> {errDetail.firstName} </p>}
                                </div>

                                <div>
                                    <input type="text" placeholder="Last Name" {...register("lastName",{required:"Please enter Last Name!", pattern: {value:/^[a-zA-Z]+(?: [a-zA-Z]+)*$/, message:"Invalid Last Name"} })}
                                           className={`bg-gray-200 text-black focus:bg-white text-sm w-64 md:w-80 my-2 py-1 rounded-sm`} tabIndex={tabbing?0:-1}/>
                                    {errors.lastName ? <p className={`text-red-400 text-xs`}> {errors.lastName.message} </p> :
                                    errDetail.lastName && <p className={`text-red-400 text-xs`}> {errDetail.lastName} </p>}
                                </div>
                            </div>


                            <div>
                                <select id={`gender`} className={`bg-gray-200 text-black focus:bg-white text-sm w-64 md:w-80 my-2 py-1 px-1 rounded-sm cursor-pointer`}
                                        {...register("gender", { required: "Please select a Gender!" })} tabIndex={tabbing?0:-1}>
                                    <option value="" hidden>Gender</option>
                                    <option value="MALE">Male</option>
                                    <option value="FEMALE">Female</option>
                                </select>
                                {errors.gender ? <p className={`text-red-400 text-xs`}> {errors.gender.message} </p> :
                                errDetail.gender && <p className={`text-red-400 text-xs`}> {errDetail.gender} </p>}
                            </div>

                            <div>
                                <label htmlFor="date" className={`block text-white italic text-sm mt-2`}>Date of Birth</label>
                                <input type="date"  id={`dob`} {...register("dob",{required:"Please Select Your Dob!",
                                    validate: (value)=> {
                                        if (!value) {
                                            return true
                                        }
                                        if(value > maxDob){
                                            return "You must be at least 18 years old";
                                        }
                                        return true;
                                    }}) }
                                       max={maxDob} className={`bg-gray-200 text-black focus:bg-white text-sm w-64 md:w-80 my-2 py-1 px-1 rounded-sm`} tabIndex={tabbing?0:-1}/>
                                {errors.dob ? <p className={`text-red-400 text-xs`}> {errors.dob.message} </p> :
                                errDetail.dob && <p className={`text-red-400 text-xs`}> {errDetail.dob} </p>}
                            </div>

                            <div>
                                <input type="email" placeholder="Email" {...register("email",{required:"Please enter Email/Username!", pattern:{value:/^(?:[a-zA-Z0-9]+\.?[a-zA-Z0-9]+)+@([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/,message:"Invalid email format"}})}
                                       className={`bg-gray-200 text-black focus:bg-white text-sm w-64 md:w-80 my-2 py-1 px-1 rounded-sm`} tabIndex={tabbing?0:-1}/>
                                {errors.email ? <p className={`text-red-400 text-xs`}> {errors.email.message} </p> :
                                errDetail.email && <p className={`text-red-400 text-xs`}> {errDetail.email} </p>}
                            </div>

                            <div>
                                <input type="password" placeholder="Password" {...register("password", {required:"Please enter Password!", pattern:{value:/^.{8,}$/, message:"Password should be at least 8 characters"}})}
                                       className={`bg-gray-200 text-black focus:bg-white text-sm w-64 md:w-80 my-2 py-1 px-1 rounded-sm`} tabIndex={tabbing?0:-1}/>
                                {errors.password ? <p className={`text-red-400 text-xs`}> {errors.password.message} </p> :
                                errDetail.password && <p className={`text-red-400 text-xs`}> {errDetail.password} </p>}
                            </div>

                            <div className={`fixed inset-0 h-full w-full   ${fileModalOpen?"block":"hidden"} ${!tabbing?"pointer-events-auto":"pointer-events-none"}`}>
                                <div className={`relative h-full w-full rounded-2xl bg-black/10 backdrop-blur-sm`} onClick={()=>{closeModal()}}>

                                </div>
                                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2`}>
                                    <div className={`bg-slate-950 rounded-2xl w-64 px-12 py-4 border-2 hover:scale-105 active:scale-95 border-white transition-all duration-350 ${fileModalVisible?"opacity-100 translate-x-0":"opacity-0 -translate-y-10 "}`}>
                                        <img className={``} src={`${dragDrop}`} alt=""/>
                                        <input type="file" accept="image/*" className={`absolute top-0 w-full h-full opacity-0 cursor-pointer`} {...register("profile",{
                                            validate: (files) => {
                                                if (!files || files.length === 0) return true;

                                                const file = files[0];

                                                if (!file.type.startsWith("image/")) {
                                                    return "Only image files are allowed";
                                                }

                                                // Block GIF specifically if you don't want it
                                                if (file.type === "image/gif") {
                                                    return "GIF images are not allowed";
                                                }

                                                return true;
                                            }
                                        })} tabIndex={!tabbing?0:-1}/>
                                    </div>
                                </div>
                            </div>

                            <div>
                                {formErr && <p className={`text-red-400 text-xs`}> {formErr} </p>}
                            </div>

                        </div>
                    </div>


                    <div className={`flex flex-col items-center justify-center my-10`}>
                        <input type="submit" className={`${buttonBgEnabled} w-64 md:w-80 mb-3 grid justify-center ${textColor} cursor-pointer rounded-lg active:scale-90`} value="Sign Up" tabIndex={tabbing?0:-1}/>
                        <p className={`text-white text-sm`}>Already have an Account? <button type={`button`} className={`text-blue-600 cursor-pointer active:scale-90`} onClick={()=>{setIsLogin(true)}} tabIndex={tabbing?0:-1}>Log In</button> </p>
                    </div>

                </form>
            </div>

        </>
    );
}

export default Signup;