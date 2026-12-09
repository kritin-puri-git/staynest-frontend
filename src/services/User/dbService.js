import {chatDb, chatGroupDb, chatGroups, chatUsers} from "../../db/chatDb.js";


export const deleteChatData = async ()=>{
    await Promise.all([
        chatDb.delete(),
        chatUsers.delete(),
        chatGroups.delete(),
        chatGroupDb.delete()
    ])
}

export const openUserDbs = async ()=>{
    await Promise.all([
        chatDb.open(),
        chatUsers.open(),
        chatGroups.open(),
        chatGroupDb.open()
    ])
}

export const reInitializeDbs = async ()=>{

    await deleteChatData();
    await openUserDbs();
}