import {BrowserRouter, Routes, Route} from "react-router-dom"
import {Suspense, lazy, useEffect} from "react";

import {useSelector} from "react-redux";



//Public
const PublicLayout = lazy(() => import("./Layouts/PublicLayout.jsx"));
const Home = lazy(() => import("./pages/Public/Home.jsx"));
const Test = lazy(() => import("./pages/Test.jsx"));

function App() {
    const darkMode = useSelector((state) => state.theme.darkMode);

    useEffect(() => {
        document.documentElement.classList.toggle("dark", darkMode);
    }, [darkMode]);

    return (
        <>

            <BrowserRouter>
                <Suspense fallback={<>
                    <div className={`fixed inset-0 bg-slate-950`}>
                    </div>
                    <img className={`absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-28 rounded-3xl w-24 animate-pulse`} src="/favicon.png" alt="logo" />
                </>}
                >
                    <Routes>
                        <Route path="/" element={<PublicLayout/>} >
                            <Route index element={<Home/>} />
                        </Route>
                        <Route path="/test" element={<Test/>} />
                    </Routes>
                </Suspense>
            </BrowserRouter>
        </>
        )

}

export default App
