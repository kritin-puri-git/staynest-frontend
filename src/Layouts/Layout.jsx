
import AdminLayout from "./AdminLayout.jsx";
import PublicLayout from "./PublicLayout.jsx";
import UserLayout from "./UserLayout.jsx";

import {USER, ADMIN} from "../constants/Roles.js";

import {useSelector} from "react-redux";

function Layout(){
    const isAuthenticated = useSelector((state)=>state.auth.isAuthenticated);

    const role = useSelector((state)=>state.auth.role);

    if (!isAuthenticated) {
        return <PublicLayout />;
    }

    if (role === USER) {
        return <UserLayout />;
    }

    if (role === ADMIN) {
        return <AdminLayout />;
    }

    return <PublicLayout />;
}

export default Layout