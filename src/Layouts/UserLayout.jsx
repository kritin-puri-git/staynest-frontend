import {Outlet} from "react-router-dom";
import Navbar from "../components/User/Navbar.jsx"
function UserLayout(){
    return (
        <>
            <Outlet/>
        </>
    );
}
export default UserLayout;