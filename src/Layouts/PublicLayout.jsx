import {Outlet} from "react-router-dom";
import Navbar from "../components/Public/Navbar.jsx"
function PublicLayout(){
    return (
        <>
            <Navbar/>
            <Outlet/>
        </>
    );
}
export default PublicLayout;