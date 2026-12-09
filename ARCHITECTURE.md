# Architecture — StayNest Frontend

This document details the client-side architecture, state management split (Redux vs. Dexie IndexedDB), Axios interceptor pipeline, authentication bootstrap lifecycle, and real-time WebSocket message reconciliation of **`staynest-frontend`**.

---

## 1. High-Level Client Architecture

The frontend uses a **hybrid state architecture**:
- **Redux Toolkit** holds ephemeral session/UI state (`auth`, in-memory `jwt`, `user`, `theme`, `loading`).
- **Dexie.js (IndexedDB)** acts as the reactive local-first data store for all chat entities, observed directly by React components via `useLiveQuery`.

```mermaid
flowchart TB
    subgraph UI["React 19 UI Layer"]
        App["App.jsx (Bootstrap & Routing)"]
        PubUI["Public Views (Login / Signup OTP)"]
        ChatUI["ChatPage (ChatSidebar, ChatBox, CreateGroupForm)"]
    end

    subgraph State["State & Local Persistence"]
        Redux["Redux Store\n(auth, jwt, user, theme, loading)"]
        Dexie[("Dexie.js / IndexedDB\n(UserMessages, GroupMessages,\nConversations, Groups)")]
    end

    subgraph Networking["API & Realtime Layer"]
        PubAPI["public_api (Axios)\n+ refreshCookieInterceptor"]
        PrivAPI["private_api (Axios)\n+ authorizationTokenInterceptor"]
        WS["websocketService\n(/ws/chat?userId=...)"]
    end

    AuthSvc["staynest-auth-*"]
    ProfileSvc["staynest-profile-reactive"]
    ChatSvc["staynest-chat-reactive"]

    App --> PubUI
    App --> ChatUI
    ChatUI <-->|"useLiveQuery"| Dexie
    UI <--> Redux

    PubUI --> PubAPI
    ChatUI --> PrivAPI
    ChatUI --> WS

    PubAPI -->|"Cookies + Bearer Header"| AuthSvc
    PubAPI -->|"Dispatch setToken()"| Redux
    PrivAPI -->|"Bearer JWT"| ProfileSvc
    PrivAPI -->|"Bearer JWT"| ChatSvc
    WS <-->|"Full-Duplex JSON Frames"| ChatSvc
    WS -->|"Reconcile & Save"| Dexie
```

---

## 2. State Management Split

### 2.1 Redux Toolkit Slices (`src/redux/slices/`)

| Slice | State Shape | Responsibility |
| :--- | :--- | :--- |
| **`auth`** | `{ isAuthenticated, role }` | Controls role-based layout (`PublicLayout` vs. `UserLayout`) and route gating. |
| **`jwt`** | `{ token }` | Stores the short-lived Ed25519 access token **in memory only**. Cleared automatically on `logout` via `extraReducers`. |
| **`user`** | `{ user }` | Stores the authenticated user's `publicId`. Cleared automatically on `logout`. |
| **`theme`** | `{ darkMode }` | Persists dark/light preference to `localStorage` and toggles `.dark` on `document.documentElement`. |
| **`loading`** | `{ loading }` | Reference-counted global loading indicator managed by `loadingControl.js`. |

### 2.2 Dexie.js IndexedDB Databases (`src/db/chatDb.js`)

| Database | Store | Indexed Schema | Purpose |
| :--- | :--- | :--- | :--- |
| **`UserMessages`** (`chatDb`) | `messages` | `messageId, conversationId, [conversationId+sentAt], sentAt` | 1:1 message history + optimistic `PENDING` messages; compound index enables O(log N) newest/oldest lookups. |
| **`GroupMessages`** (`chatGroupDb`) | `messages` | `messageId, groupId, [groupId+sentAt], sentAt` | Group message history + optimistic `PENDING` messages. |
| **`Conversations`** (`chatUsers`) | `users` | `receiverId, conversationId` | 1:1 conversation metadata (`username`, `name`, `lastSeenSequence`). |
| **`Groups`** (`chatGroups`) | `groups` | `groupId` | Group metadata (`groupName`, `role`, `lastSeenSequence`). |

---

## 3. Core Runtime Flows

### 3.1 App Bootstrap & Silent Session Restoration

1. On mount, `App.jsx` calls `reInitializeDbs()` to wipe and reopen all four IndexedDB databases, ensuring no stale data from a previous user session remains.
2. Calls `refreshTokenService()` (`POST /v1/auth/refresh` with `withCredentials: true`).
3. `refreshCookieInterceptor` intercepts the response, validates the `Authorization: Bearer <token>` header, and dispatches `setToken(accessToken)` to Redux.
4. `App.jsx` dispatches `login({ role: USER })`.
5. A reactive `useEffect` watching `isAuthenticated` fetches the user's identity via `profileService.getMe()`, establishes the WebSocket via `connectSocket(userId)`, and dispatches `setUser(userId)`.
6. Once `user` is set in Redux, `ChatSidebar` triggers `fetchConversationData()` (joining conversation IDs with `profileService.usersNames`) and `fetchGroupData()` to hydrate IndexedDB.

### 3.2 Optimistic Messaging & WebSocket Reconciliation

```mermaid
sequenceDiagram
    actor U as User
    participant UI as ChatBox / MessageBox
    participant Svc as sendUserMessage / sendGroupMessage
    participant DB as Dexie (IndexedDB)
    participant WS as websocketService
    participant Chat as staynest-chat-reactive

    U->>UI: Type message & press Enter
    UI->>Svc: sendUserMessage(User, text)
    Svc->>DB: put({ messageId: clientMessageId, status: "PENDING" })
    DB-->>UI: useLiveQuery updates immediately (PENDING)
    Svc->>WS: socket.send({ type: "USER_MESSAGE", data: { clientMessageId, ... } })
    WS->>Chat: WebSocket Frame

    Chat-->>WS: Echo confirmed event { clientMessageId, messageId, messageSequence, sentAt }
    WS->>DB: Transaction: delete(clientMessageId) + put({ messageId, messageSequence, status: "SENT" })
    DB-->>UI: useLiveQuery updates bubble to SENT
```

- **New 1:1 Conversations:** If a user receives or sends a message for a `receiverId` not yet in `chatUsers`, `userMessageService.js` fetches the peer's `username` and `name` via `profileService.usersNames` and inserts/updates the `conversationId` in `chatUsers`.

### 3.3 Read Receipts & Unread Counter Synchronization

- `ChatBox` computes `maxSeenSequence` reactively using the compound index `[conversationId+sentAt]` (or `[groupId+sentAt]`).
- Whenever `userData.lastSeenSequence < maxSeenSequence`, `ChatBox` dispatches a `USER_READ_RECEIPT` or `GROUP_READ_RECEIPT` WebSocket frame and updates `lastSeenSequence` in `chatUsers` / `chatGroups`.
- `UserCard` calculates `unseenMessagesCount = lastMessage.messageSequence - user.lastSeenSequence` (debounced 500ms) and displays `1`–`99+` badges.

---

## 4. Axios Interceptor Pipeline

| Client | Interceptor | Behavior |
| :--- | :--- | :--- |
| **`public_api`** | `refreshCookieInterceptor` | Intercepts `verifySignup`, `verifyLogin`, and `refreshToken` responses, extracts `Authorization: Bearer <token>`, and dispatches `setToken` to Redux. Rejects if header is missing/malformed. |
| **`profile_api` / `chat_api`** | `authorizationTokenInterceptor` | Reads `store.getState().jwt.token` on every outgoing request and attaches `Authorization: Bearer <token>`. |
| **All Clients** | `errorInterceptor` | Unwraps StayNest's `ApiResponseDTO<ErrorResponseDTO>` (`error.response.data.data`) when `errorCode` is present, or normalizes network/HTTP failures into `{ code, status, message }`. |

---

## 5. WebSocket Lifecycle & Reconnection (`websocketService.js`)

- **Connection:** Opens `ws://.../ws/chat?userId=<currentUser>`.
- **Handshake:** On `onopen`, immediately sends `{ type: "AUTH", data: { clientMessageId, accessToken } }`.
- **Event Dispatch:** Routes `AUTHENTICATED` (resets `retryCount = 0`), `USER_MESSAGE` (`saveUserMessage`), `GROUP_MESSAGE` (`saveGroupMessage`), and `GROUP_JOINED` (`joinGroup`).
- **Auto-Reconnect:** On `onclose`, if the close code is outside `4000–5000` (auth/protocol errors) and not `1000` (normal logout), retries up to **3 times** with quadratic delay (`retryCount^2 * 100` ms).