import {BrowserRouter, Routes, Route} from "react-router-dom"
import {Suspense, lazy, useEffect, useState} from "react";

import {useDispatch, useSelector} from "react-redux";

import {refreshTokenService} from "./services/Public/authService.js";
import {login} from "./redux/slices/AuthSlice.js";
import {setUser} from "./redux/slices/UserSlice.js";

import {USER} from "./constants/Roles.js";

import {connectSocket} from "./services/User/websocketService.js";
import profileService from "./services/User/profileService.js";
import {reInitializeDbs} from "./services/User/dbService.js";

//Public
const Layout = lazy(() => import("./Layouts/Layout.jsx"));
const Home = lazy(() => import("./pages/Home.jsx"));
const Test = lazy(() => import("./pages/Test.jsx"));

function App() {
    const darkMode = useSelector((state) => state.theme.darkMode);
    const user = useSelector((state) => state.user.user);
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

    const [fetchingAuthentication, setFetchingAuthentication] = useState(true);

    useEffect(() => {
        document.documentElement.classList.toggle("dark", darkMode);
    }, [darkMode]);

    const dispatch = useDispatch();
    useEffect( ()=>{

        const controller = new AbortController();

        async function refresh(){
            try {

                await reInitializeDbs();
                
                await refreshTokenService(controller.signal);

                dispatch(login({
                    role: USER
                }))

            }finally {

                if (!controller.signal.aborted)
                    setFetchingAuthentication(false);
            }
        }
        refresh();

        return ()=>{controller.abort()}
    }, [dispatch])

    useEffect(()=>{

        const controller = new AbortController();

        async function authenticate(){
            const res = await profileService.getMe(controller.signal)

            await connectSocket(res.data.userId);

            dispatch(setUser(res.data.userId))
        }

        if(isAuthenticated){
            authenticate();
        }

        return ()=>{
            controller.abort()
        }
    }, [isAuthenticated, dispatch])

    return (
        <div
            className={`select-none`}
        >
            {
                fetchingAuthentication
                ? <>
                        <div className={`fixed inset-0 bg-slate-950`}>
                        </div>
                        <img className={`absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-28 rounded-3xl w-24 animate-pulse`} src="/favicon.png" alt="logo" />
                    </>
                    :
                    <BrowserRouter>
                        <Suspense fallback={<>
                            <div className={`fixed inset-0 bg-slate-950`}>
                            </div>
                            <img className={`absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-28 rounded-3xl w-24 animate-pulse`} src="/favicon.png" alt="logo" />
                        </>}
                        >
                            <Routes>
                                <Route path="/" element={<Layout/>} >
                                    <Route index element={<Home/>} />
                                </Route>
                                <Route path="/test" element={<Test/>} />
                            </Routes>
                        </Suspense>
                    </BrowserRouter>
            }
        </div>
        )
}

export default App
