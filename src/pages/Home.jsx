
import {USER, ADMIN} from "../constants/Roles.js";

import {useSelector} from "react-redux";
import PublicHome from "./Public/PublicHome.jsx";
import UserHome from "./User/UserHome.jsx";

function Home(){
    const isAuthenticated = useSelector((state)=>state.auth.isAuthenticated);

    const role = useSelector((state)=>state.auth.role);

    if (!isAuthenticated) {
        return <PublicHome />;
    }

    if (role === USER) {
        return <UserHome />;
    }

    if (role === ADMIN) {
        return <></>;
    }

    return <PublicHome />;
}

export default Home