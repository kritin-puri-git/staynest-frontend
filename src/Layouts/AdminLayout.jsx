import {Outlet} from "react-router-dom";
import Navbar from "../components/Admin/Navbar.jsx"
function AdminLayout(){
    return (
        <>
            <Navbar/>
            <Outlet/>
        </>
    );
}
export default AdminLayout;