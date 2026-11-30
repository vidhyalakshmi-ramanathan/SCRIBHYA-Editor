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
- Language: **Go**
- HTTP Router: **Chi**
- Database: **PostgreSQL**
- ORM: **GORM**
- Authentication: **JWT**
- Real-Time Communication: **WebSockets**
- Database Migrations: **Atlas**
- Containerization: **Docker**
- Frontend: **Next.jx, TypeScript, TailwindCSS**
- Rich Text Editor: **Tiptap**
- Collaboration Framework: **Yjs**
- Collaboration Server:	**Hocuspocus (Node.js)**
- Communication: **REST API, WebSocket**

## Architecture 
The backend is organized into handlers, services, models, entities, middleware, and collaboration components. The collaboration server runs separately from the Go backend and handles real-time document synchronization using Yjs and Hocuspocus.

<img src="backend/images/architecture.png" alt="system architecture" width="500"/>

## 🔐 Role-Based Access Control
Permissions are enforced on protected document operations and during WebSocket connection authorization.

<img src="backend/images/roles.png" alt="roles" width="500"/>

* Admins cannot change the role of or remove another Admin.

## ⚡ Real-Time Collaboration
I'm using Yjs for collaborative document editing and Hocuspocus as the WebSocket collaboration server.

When a client connects to a document:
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

OCC answers:

"Has someone else updated the document since I last read it?"

It does not answer:

"How can these two edits be merged?"

That is where CRDTs come in. The project uses Yjs, a CRDT-based framework, to handle concurrent editing and real-time synchronization.

## Persistence & Snapshot Management
I'm using Yjs to manage collaborative document state, but persisting every individual update indefinitely can cause the update history to grow over time.

To address this, I'm using a snapshot-based persistence approach. The current Yjs state can be periodically persisted as a snapshot or when the last editor disconnects.

These snapshots can be used to generate the document's JSON content, searchable text, and application-level version history.

OCC remains useful for operations outside collaborative editing, such as updating document titles, categories, permissions, and restoring previous versions.

The document body is managed through Yjs, while the Go backend handles document metadata and version management.

## 📝 Versioning and Concurrency
Every document starts at version 1. Updates create new versions, preserving previous document states. Restoring an older version creates a new version instead of deleting or modifying existing history.
- v1 → Initial document
- v2 → Edit
- v3 → Edit
- v4 → Restore v2

Document updates and version creation are handled in the same database transaction so they either both succeed or both roll back.

## 📊Dashboard
The dashboard provides a single endpoint for the main document-related information a user needs after login.

GET /dashboard - It returns:
- Documents owned by the user
- Recently updated accessible documents
- Documents shared with the user
- Pending document invitations

## ✨  API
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
Create a .env file with the required database and JWT configuration, then run the database migrations and start the application.

Do not commit .env or other secrets to the repository.

Run the database migrations using the project's Atlas configuration before starting the application.

### Collaboration Server Setup
Navigate to the collaboration server:

cd collaboration-server

Initialize the Node.js project and install dependencies:

npm init -y
npm install @hocuspocus/server @hocuspocus/extension-database yjs pg dotenv
npm install -D typescript tsx @types/node @types/pg
npx tsc --init

Configure the collaboration server environment and start it using the configured npm scripts.

## ✨ Current Scope

The current implementation focuses primarily on backend functionality, including authentication, document management, access control, invitations, versioning, concurrency control, and WebSocket-based collaboration.


Snapshot persistence: Does your Hocuspocus database extension actually compact updates into snapshots, or does it just persist Yjs updates?

Version history: Are versions created from Yjs document snapshots, or does your Go backend still create versions from its own document content?

OCC: Does OCC apply only to metadata and restoration, or does your Go API still accept document-body updates with a base version?

Collaboration revisions: Are these actually tracked independently in your database, or is this planned?