import ChatEmptyState from "../features/chat/components/ChatEmptyState.jsx";
import ChatPage from "../features/chat/ChatPage.jsx";
import ChatBox from "../features/chat/components/ChatBox.jsx";
import MessageBubble from "../features/chat/components/MessageBubble.jsx";
import ChatSidebar from "../features/chat/components/ChatSidebar.jsx";
import Navbar from "../components/User/Navbar.jsx";
import CreateGroupForm from "../features/chat/components/CreateGroupForm.jsx";
import UserCard from "../features/chat/components/UserCard.jsx";
function test(){
    return (
        <>
            {/*<UserCard name={'name'} username={'username'}/>*/}
            <CreateGroupForm/>
        </>
    )
}
export default test