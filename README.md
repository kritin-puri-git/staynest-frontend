# StayNest Frontend

A local-first, real-time web client built with **React 19**, **Vite (Rolldown)**, **Tailwind CSS v4**, **Redux Toolkit**, **Dexie.js (IndexedDB)**, and **Native WebSockets** for the StayNest microservices ecosystem.

It integrates with **`staynest-auth-*`**, **`staynest-profile-reactive`**, and **`staynest-chat-reactive`** to deliver passwordless email OTP authentication, instant 1:1 and group messaging, optimistic UI updates, cursor-based history pagination, live read receipts, and responsive dark/light theming.

---

## Features

### Authentication & Session Security
- **Passwordless Email OTP Flows:** Two-step Signup (`username` + `email` -> 6-digit OTP) and Login (`email` -> 6-digit OTP) powered by `react-hook-form`, with client-side regex validation and backend field-level error mapping (`VAL-002`).
- **Silent Session Restoration:** On every page reload, `App.jsx` resets local IndexedDB caches and calls `POST /v1/auth/refresh` using `HttpOnly` cookies to restore the session without prompting the user to log in again.
- **Zero-Storage JWT Handling:** Access tokens are extracted from the `Authorization: Bearer <token>` response header by `refreshCookieInterceptor` and kept strictly in **Redux memory** (never in `localStorage` or `sessionStorage`).
- **Clean Logout:** Revokes the session via `POST /v1/auth/logout`, closes the WebSocket (`1000`), wipes all four IndexedDB databases, and resets Redux auth/user/JWT state.

### Real-Time Messaging & Local-First UX
- **Instant Local-First Rendering (Dexie / IndexedDB):** Conversations, groups, and messages are stored locally in IndexedDB and observed reactively via `useLiveQuery`, keeping the UI responsive with zero prop-drilling.
- **Optimistic Sending & Server Reconciliation:**
  - Outgoing 1:1 and group messages appear immediately in the chat window with a `PENDING` badge and a client-generated `clientMessageId`.
  - When the backend echoes the persisted message over WebSocket, a Dexie read-write transaction atomically replaces the temporary `PENDING` record with the server's `messageId`, `messageSequence`, and `SENT` status.
- **1:1 Direct Messaging & Auto-Conversation Creation:** Search any user to start a new DM—even if no conversation exists yet, sending the first message automatically initializes the conversation on the server and updates the local `Conversations` store.
- **Group Chats & Member Management:** Create new groups from the top-right menu (`Create Group`) and add verified users to any group from the chat header (`Add Member`) using live debounced search.
- **Infinite Scroll (Cursor Pagination):** Scrolling within 50px of the top of a chat automatically fetches the next 30 older messages using `cursorSequence` pagination until `messageSequence === 1` is reached.
- **Live Read Receipts & Unread Badges:** Opening or receiving messages in an active chat automatically compares `lastSeenSequence` against the latest `messageSequence`, sends `USER_READ_RECEIPT` / `GROUP_READ_RECEIPT` over WebSocket, and updates unread counters (`1`–`99+`) in the sidebar.
- **Resilient WebSocket Reconnection:** Authenticates immediately on `onopen` via an `AUTH` frame and automatically reconnects up to 3 times with quadratic backoff on unexpected network drops.

### UI & Experience
- **Responsive Split-Pane Layout:** Full-width sidebar/chat switching on mobile (`ChevronLeft` back button) and a persistent `25% / 75%` split view on desktop (`lg:`).
- **Dark & Light Mode:** Smooth CSS variable transitions (`0.35s ease`) persisted in `localStorage` under `theme`.
- **Debounced User Search:** 500ms debounced search with `AbortController` request cancellation and animated skeleton loaders (`UserCardSkeleton`).

---

## Tech Stack

| Category | Technology |
| :--- | :--- |
| **UI & Routing** | React `19.2.0`, React Router DOM `7.9.6` |
| **Build Tool** | Vite (`rolldown-vite@7.2.2`), `@vitejs/plugin-react` |
| **Styling & Icons** | Tailwind CSS `4.1.17` (`@tailwindcss/vite`), Lucide React `0.556.0` |
| **State Management** | Redux Toolkit `2.11.2`, React Redux `9.2.0` |
| **Local Database** | Dexie.js `4.4.7`, `dexie-react-hooks` `4.4.0` (IndexedDB) |
| **HTTP & Realtime** | Axios `1.13.2` (custom interceptors), Native WebSocket API |
| **Forms** | React Hook Form `7.66.0` |

---

## Local Setup & Running Locally

> The Vite dev server runs on **`http://localhost:4000`** (`host: 0.0.0.0`), matching the CORS configuration of the StayNest backend services.

### 1. Prerequisites

- **Node.js 20+** and **npm**
- **StayNest Backend Services** running locally:
  - Auth Service (`staynest-auth-reactive` on `:9090` or `staynest-auth-mvc` on `:8080`)
  - Profile Service (`staynest-profile-reactive` on `:9091`)
  - Chat Service (`staynest-chat-reactive` on `:9089`)

### 2. Configure Environment Variables (`.env`)

Create a `.env` file in the project root:

```env
VITE_AUTH_API_URL=http://localhost:9090
VITE_PROFILE_API_URL=http://localhost:9091
VITE_CHAT_API_URL=http://localhost:8089
VITE_CHAT_SOCKET_URL=ws://localhost:8089
```

> Use `VITE_AUTH_API_URL=http://localhost:8080` if running `staynest-auth-mvc`.

### 3. Install & Start

```bash
# Install dependencies
npm install

# Start development server at http://localhost:4000
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Runs Vite dev server on `http://localhost:4000` |
| `npm run build` | Builds production bundle to `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint checks |

---

## Application Usage Guide

### 1. Sign Up / Log In (Email OTP)
1. Open `http://localhost:4000`.
2. Switch between **Log in** and **Sign up**.
3. Enter your email (and username for signup) and submit—an OTP is dispatched via `staynest-mailer`.
4. Enter the 6-digit OTP to verify. The app automatically stores the access token in Redux, fetches your profile (`/v1/profile/search/me`), opens the WebSocket connection, and loads your conversations and groups.

### 2. Starting a 1:1 Chat
1. Type a username or name in the sidebar **Search users...** input (debounced 500ms).
2. Click a user from the search results to open `ChatBox`.
3. Type a message and press **Enter** (or **Shift+Enter** for a new line). The message appears immediately as `PENDING` and transitions to `SENT` once confirmed by the server.

### 3. Creating a Group & Adding Members
1. Click the **⋮** menu in the top-left navbar and select **Create Group**.
2. Enter a group name and press **Enter** or click **Create** (sends a `CREATE_GROUP` WebSocket frame).
3. Open the newly created group, click the **⋮** menu in the chat header, select **Add Member**, search for a user, and click **Add** (sends a `JOIN_GROUP` WebSocket frame).

### 4. Loading History & Logging Out
- **Older Messages:** Scroll up in any 1:1 or group chat to trigger automatic cursor-based pagination (30 messages per batch).
- **Jump to Latest:** When scrolled up, click the floating **↓** button to smoothly scroll back to the newest message.
- **Logout:** Click the **⋮** menu in the navbar -> **Logout** to revoke tokens, disconnect the WebSocket, and clear local IndexedDB data.

---

## Backend API & WebSocket Integration

| Service | Client | Endpoints / Events |
| :--- | :--- | :--- |
| **Auth Service** | `public_api` | `POST /v1/auth/sign-up`, `/sign-up/verify-otp`, `/email-login`, `/login/verify-otp`, `/refresh`, `/logout` |
| **Profile Service** | `profile_api` | `GET /v1/profile/search/me`, `/search/user?q=...`, `POST /v1/profile/search/names` |
| **Chat Service (REST)** | `chat_api` | `GET /v1/chat/conversations/list`, `/groups/list`, `POST /v1/chat/user/messages/latest`, `/user/messages/old`, `/group/messages/latest`, `/group/messages/old` |
| **Chat Service (WS)** | `websocketService` | `ws://.../ws/chat?userId=<userId>` (`AUTH`, `AUTHENTICATED`, `USER_MESSAGE`, `GROUP_MESSAGE`, `CREATE_GROUP`, `JOIN_GROUP`, `GROUP_JOINED`, `USER_READ_RECEIPT`, `GROUP_READ_RECEIPT`) |

---

## Project Structure

```text
src/
├── api/
│   ├── public_api.js                 # Auth Axios client (withCredentials + refreshCookieInterceptor)
│   ├── private_api.js                # Profile & Chat Axios clients (Bearer token interceptor)
│   └── interceptors/
│       ├── request/                  # authorizationTokenInterceptor.js
│       └── response/                 # refreshCookieInterceptor.js, errorInterceptor.js
├── components/
│   ├── Public/                       # Login.jsx, Signup.jsx, Login_Signup.jsx, Navbar.jsx
│   ├── User/                         # Navbar.jsx, loadingControl.js
│   └── Admin/                        # Navbar.jsx
├── constants/
│   ├── endpoints/                    # authEndpoints.js, chatEndpoints.js, profileEndpoints.js
│   ├── websocket/                    # MessageType.js
│   └── ...                           # ChatStatus.js, ChatType.js, Roles.js
├── db/
│   └── chatDb.js                     # Dexie IndexedDB schemas (4 databases)
├── features/chat/
│   ├── ChatPage.jsx                  # Responsive split-pane container
│   └── components/                   # ChatSidebar, ChatBox, MessageBox, MessageBubble, SearchBox, CreateGroupForm, UserCard, UserDisplayCard, UserCardSkeleton, ChatEmptyState
├── Layouts/                          # Layout.jsx, PublicLayout.jsx, UserLayout.jsx, AdminLayout.jsx
├── pages/                            # Home.jsx, Public/PublicHome.jsx, User/UserHome.jsx, Test.jsx
├── redux/
│   ├── store.js                      # Redux Toolkit store
│   └── slices/                       # AuthSlice, JwtSlice, UserSlice, ThemeSlice, LoadingSlice
├── services/
│   ├── Public/                       # authService.js
│   └── User/                         # websocketService, chatService, profileService, dbService, logoutService, fetchConversationData, fetchGroupData, sendUserMessage, sendGroupMessage, userMessageService, groupMessageService, joinGroupService
├── App.jsx                           # Bootstrap, silent refresh, WS connection, lazy routes
├── main.jsx                          # React 19 entry point
└── index.css                         # Tailwind CSS v4 + dark mode & scrollbar styles
```