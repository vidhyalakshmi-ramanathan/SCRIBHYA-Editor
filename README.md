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
<p><strong>Backend</strong></p>

![Go](https://img.shields.io/badge/Go-00ADD8?style=for-the-badge&logo=go&logoColor=white)
![Chi](https://img.shields.io/badge/Chi-000000?style=for-the-badge&logo=go&logoColor=white)
![GORM](https://img.shields.io/badge/GORM-00ADD8?style=for-the-badge&logo=go&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

<p><strong>Database & Infrastructure</strong></p>

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Atlas](https://img.shields.io/badge/Atlas-46A2F1?style=for-the-badge&logo=atlas&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

<p><strong>Frontend</strong></p>

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

<p><strong>Real-Time Collaboration</strong></p>

![Tiptap](https://img.shields.io/badge/Tiptap-000000?style=for-the-badge&logo=tiptap&logoColor=white)
![Yjs](https://img.shields.io/badge/Yjs-FF4088?style=for-the-badge&logo=yjs&logoColor=white)
![Hocuspocus](https://img.shields.io/badge/Hocuspocus-7C3AED?style=for-the-badge&logoColor=white)
![WebSocket](https://img.shields.io/badge/WebSocket-010101?style=for-the-badge&logo=websocket&logoColor=white)

<p><strong>Communication</strong></p>

![REST API](https://img.shields.io/badge/REST_API-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![WebSocket](https://img.shields.io/badge/WebSocket-010101?style=for-the-badge&logo=socketdotio&logoColor=white)

## 🏗️ Architecture 
The backend is organized into handlers, services, models, entities, middleware, and collaboration components. The collaboration server runs separately from the Go backend and handles real-time document synchronization using Yjs and Hocuspocus.

![System Architecture](backend/images/architecture.png)

## 🔐 Role-Based Access Control
Permissions are enforced on protected document operations and during WebSocket connection authorization.

![Roles](backend/images/roles.png)

**Admins cannot change the role of or remove another Admin.*

## ⚡ Real-Time Collaboration
I'm using **Yjs** for collaborative document editing and **Hocuspocus** as the WebSocket collaboration server.

*When a client connects to a document:*
- The collaboration server authenticates the client's JWT & Document access is verified before establishing the connection.
- Hocuspocus manages the collaboration session.
- Yjs synchronizes document changes between connected clients.

Each WebSocket connection uses a read pump and write pump, while a Hub manages connected clients and broadcasts document updates.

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

## 🔄 Optimistic Concurrency Control (OCC)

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

## 💾 Persistence & Snapshot Management
I'm using Yjs to manage collaborative document state, but persisting every individual update indefinitely can cause the update history to grow over time.

To address this, I'm using a **snapshot-based persistence approach**. The current Yjs state can be periodically persisted as a snapshot or when the last editor disconnects.

These snapshots can be used to generate the document's JSON content, searchable text, and application-level version history.

OCC remains useful for operations outside collaborative editing, such as updating document titles, categories, permissions, and restoring previous versions.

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

## ✨  APIs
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

Configure the collaboration server environment and start it using the configured npm scripts.

## ✨ Current Scope

The current implementation focuses primarily on backend functionality, including authentication, document management, access control, invitations, versioning, concurrency control, and WebSocket-based collaboration.

The project is designed to demonstrate practical backend engineering concepts and the integration of real-time collaborative technologies into a full-stack application.

---