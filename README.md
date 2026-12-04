# 📄 Real-Time Collaborative Document Editor

A full-stack collaborative documentation platform that allows users to create, manage, share, and collaboratively edit documents in real time.

This is an intermediate-level project, built with Go, PostgreSQL, Tiptap, Yjs, and Hocuspocus, this project focuses on backend architecture, authentication, role-based access control, document sharing, version management, optimistic concurrency control, and real-time collaboration.

## ✨ Features
- JWT-based user authentication
- Document CRUD operations
- Role-based access control (Owner, Admin, Editor, Viewer)
- Document sharing, member management and accept/ decline invitations.
- Real-time collaborative editing using Yjs
- WebSocket authentication and document-level authorization
- Document version history and restoration
- Optimistic concurrency control (OCC)
- Atomic document and version updates using database transactions
- Dashboard API

## 🛠️ Tech Stack

- **Backend** - ![Go](https://img.shields.io/badge/Go-00ADD8?style=flat-square&logo=go&logoColor=white) ![Chi](https://img.shields.io/badge/Chi-000000?style=flat-square&logo=go&logoColor=white) ![GORM](https://img.shields.io/badge/GORM-00ADD8?style=flat-square&logo=go&logoColor=white) ![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)

- **Database & Infrastructure** - ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white) ![Atlas](https://img.shields.io/badge/Atlas-46A2F1?style=flat-square&logo=atlas&logoColor=white) ![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)

- **Frontend** - ![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=next.js&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

- **Real-Time Collaboration** - ![Tiptap](https://img.shields.io/badge/Tiptap-000000?style=flat-square&logo=tiptap&logoColor=white) ![Yjs](https://img.shields.io/badge/Yjs-FF4088?style=flat-square&logo=yjs&logoColor=white) ![Hocuspocus](https://img.shields.io/badge/Hocuspocus-7C3AED?style=flat-square&logoColor=white) ![WebSocket](https://img.shields.io/badge/WebSocket-010101?style=flat-square&logo=websocket&logoColor=white)

- **Communication** - ![REST API](https://img.shields.io/badge/REST_API-009688?style=flat-square&logo=fastapi&logoColor=white) ![WebSocket](https://img.shields.io/badge/WebSocket-010101?style=flat-square&logo=socketdotio&logoColor=white)

## Architecture

![System Architecture](backend/images/architecture.png)

The collaboration server runs separately from the Go backend and handles real-time document synchronization using Yjs and Hocuspocus.

## Role-Based Access Control
Permissions are enforced on protected document operations and during WebSocket connection authorization.

![Roles](backend/images/roles.png)

**Admins cannot change the role of or remove another Admin.*

## Real-Time Collaboration
I'm using **Yjs** for collaborative document editing and **Hocuspocus** as the WebSocket collaboration server.

*When a client connects to a document:*
- The collaboration server verifies the client's JWT and asks the Go backend to authorize the document before establishing the connection.
- Existing connections are reauthorized on messages and every five seconds, so deleted documents and removed members lose their live connection; role changes update server-side write access.
- Hocuspocus manages the collaboration session.
- Yjs synchronizes document changes between connected clients, and Hocuspocus persists encoded Yjs state in `collaboration_states`.

The browser uses `@hocuspocus/provider` and Tiptap's Collaboration extension. The old Go WebSocket hub remains in the repository for the earlier implementation, but it is not the collaboration transport when the Hocuspocus URL is configured.

### Why Hocuspocus? (Collaboration Server)
Instead of implementing the entire collaboration synchronization layer in Go, I'm using Hocuspocus as a separate Node.js service.

It provides WebSocket connection management, authentication hooks, document persistence, and awareness support.

The Go backend remains responsible for authentication, authorization, document management, and version history, while Hocuspocus handles real-time synchronization.

This keeps the application logic separate from the collaboration infrastructure.

### Collaboration Features
- Multiple users can edit the same document simultaneously.
- Document updates are synchronized using Yjs.
- WebSocket connections are authenticated.
- Document access is validated before collaboration begins.
- Collaboration revisions are tracked separately from document versions.

## Optimistic Concurrency Control (OCC)

The backend implements optimistic concurrency control to prevent stale document updates from overwriting newer changes.
Each update includes a base document version. If a client submits an update based on an outdated version, the server rejects it.

### Why OCC Alone Is Not Enough

OCC detects conflicting updates but cannot automatically merge concurrent changes.
For example, if two users edit different parts of a document simultaneously, OCC can reject the stale update but cannot combine both edits.

*OCC answers:*

> "Has someone else updated the document since I last read it?"

*It does not answer:*

> "How can these two edits be merged?"

That is where CRDTs come in. The project uses Yjs, a CRDT-based framework, to handle concurrent editing and real-time synchronization.

## Persistence & Snapshot Management
I'm using Yjs to manage collaborative document state, but persisting every individual update indefinitely can cause the update history to grow over time.

To address this, I'm using a **snapshot-based persistence approach**. The current Yjs state can be periodically persisted as a snapshot or when the last editor disconnects.

The frontend also checkpoints the current Tiptap JSON to the Go document row after edits settle. This keeps document reads and the existing transactional version history current; `collabVersion` advances with Go's optimistic concurrency check. Manual Save Version flushes that checkpoint before creating the history snapshot.

OCC protects those checkpoint writes and remains useful for operations outside live editing, such as updating document titles, categories, permissions, and restoring previous versions.

The document body is managed through Yjs, while the Go backend handles document metadata and version management.

## 📝 Versioning and Concurrency
Every document starts at version 1. Updates create new versions, preserving previous document states. Restoring an older version creates a new version instead of deleting or modifying existing history.
- *v1 → Initial document*
- *v2 → Edit*
- *v3 → Edit*
- *v4 → Restore v2*

Document updates and version creation are handled in the same database transaction so they either both succeed or both roll back.

## 📊Dashboard
The dashboard provides a single endpoint for the main document-related information a user needs after login.

`GET /dashboard` - It returns:
- Documents owned by the user
- Recently updated accessible documents
- Documents shared with the user
- Pending document invitations

## ✨ APIs
| Area | Endpoints |
| --- | --- |
| Authentication | Register, Login |
| Documents | Create, Get, Update, Delete |
| Members | Add, List, Update Role, Remove |
| Invitations | Create, Accept, Get |
| Versions | History, Get, Restore |
| Dashboard | Get Dashboard |
| Collaboration | WebSocket, Internal |

## 💻 Running Locally
### Prerequisites
- Go
- Node.js and npm
- PostgreSQL
- Docker
- Atlas

### Configuration
Create a `.env` file with the required database and JWT configuration.

Then:
1. Configure the required environment variables.
2. Run the database migrations using the project's Atlas configuration.
3. Start the Go backend.
4. Start the collaboration server.

**Important:** Do not commit `.env` or other secrets to the repository.

Run the database migrations using the project's Atlas configuration before starting the application.

### Collaboration Server Setup
Navigate to the collaboration server:

```bash
cd collaboration-server
```

Initialize the Node.js project and install dependencies:

```bash
npm init -y
npm install @hocuspocus/server @hocuspocus/extension-database yjs pg dotenv
npm install -D typescript tsx @types/node @types/pg
npx tsc --init
```

Configure the collaboration server environment and start it using the configured npm scripts. It needs `DATABASE_URL`, `SECRET_KEY`, and `GO_API_URL` (for example, `http://localhost:8080`); `PORT` defaults to `1234`, `HOST` defaults to `127.0.0.1`, and `ACCESS_CHECK_INTERVAL_MS` defaults to `5000`. The frontend needs `NEXT_PUBLIC_COLLAB_URL` (for example, `ws://localhost:1234`) and its Go API URL.

The Go API and collaboration server must use the same PostgreSQL database and JWT secret.In deployments where the browser is on another machine, bind Hocuspocus to a reachable interface and use a public `wss://` URL for `NEXT_PUBLIC_COLLAB_URL`.

## ✨ Current Scope

The current implementation uses Yjs and Hocuspocus for live collaborative editing, while Go remains responsible for authentication, document permissions, metadata, and transactional version history.

The project is designed to demonstrate practical backend engineering concepts and the integration of real-time collaborative technologies into a full-stack application.
---