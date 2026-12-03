import Dexie from 'dexie'

export const chatDb = new Dexie("UserMessages")

chatDb.version(1).stores({
    messages: "messageId, conversationId, [conversationId+sentAt], sentAt",
})

export const chatGroupDb = new Dexie("GroupMessages")

chatGroupDb.version(1).stores({
    messages: "messageId, groupId, [groupId+sentAt], sentAt",
})

export const chatUsers = new Dexie("Conversations")

chatUsers.version(1).stores({
    users: "receiverId, conversationId",
})

export const chatGroups = new Dexie("Groups")

chatGroups.version(1).stores({
    groups: "groupId",
})