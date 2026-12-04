import "dotenv/config";
import { Server } from "@hocuspocus/server";
import { verifyToken } from "./auth.js";
import { authorizeDocument } from "./authorization.js";
import { fetchDocument, storeDocument } from "./persistence.js";
import * as Y from "yjs";

const port = Number(process.env.PORT ?? 1234);
const host = process.env.HOST ?? "127.0.0.1";
const accessCheckIntervalMs = Number(process.env.ACCESS_CHECK_INTERVAL_MS ?? 5000);

type ConnectionContext = {
    userID: string;
    username: string;
    role: Awaited<ReturnType<typeof authorizeDocument>>;
    token: string;
};

async function reauthorizeConnection(connection: {
    context: ConnectionContext;
    document: { name: string };
    readOnly: boolean;
    webSocket: { close: (code?: number, reason?: string) => void };
}): Promise<"ok" | "role-changed" | "revoked"> {
    try {
        const role = await authorizeDocument(connection.context.token, connection.document.name);
        const roleChanged = role !== connection.context.role;
        connection.context.role = role;
        connection.readOnly = role === "viewer";

        if (roleChanged) {
            connection.webSocket.close(4001, "Document role changed");
            return "role-changed";
        }

        return "ok";
    } catch {
        connection.webSocket.close(4403, "Document access revoked");
        return "revoked";
    }
}

const server = new Server({
    name: "documentation-collaboration",
    port,
    address: host,
    // timeout: 60_000,
    debounce: 300,
    maxDebounce: 1000,

    // Verify the shared Go JWT, then ask Go for the current document role.
    async onAuthenticate({ token, documentName, connectionConfig }) {
        if (!token) {
            throw new Error("Authentication required");
        }

        const user = verifyToken(token);
        const role = await authorizeDocument(token, documentName);

        connectionConfig.readOnly = role === "viewer";

        console.log(`${user.username} connected to ${documentName} as ${role}`);

        return {
            userID: user.userID,
            username: user.username,
            role,
            token,
        };
    },

    async onListen() {
        console.log(`Hocuspocus server running at ws://${host}:${port}`);
    },

    // persistence hooks
    async onLoadDocument({ documentName, document }) {
        const savedState = await fetchDocument(documentName);

        if (savedState) {
            Y.applyUpdate(document, savedState);
        }
    },
    async onStoreDocument({ documentName, document }) {
        await storeDocument(documentName, document);
    },

//     async onConnect({ documentName, socketId }) {
//     console.log("[SERVER CONNECT]", {
//         documentName,
//         socketId,
//         time: new Date().toISOString(),
//     });
// },

// async onDisconnect({ documentName, socketId }) {
//     console.log("[SERVER DISCONNECT]", {
//         documentName,
//         socketId,
//         time: new Date().toISOString(),
//     });
// },
});

server.listen();

// Also close idle sockets that would otherwise keep receiving updates after
// their document access has been revoked.
const accessCheckTimer = setInterval(() => {
    for (const document of server.hocuspocus.documents.values()) {
        for (const connection of document.getConnections()) {
            void reauthorizeConnection(connection);
        }
    }
}, accessCheckIntervalMs);
accessCheckTimer.unref();

process.on("SIGINT", async () => {
    clearInterval(accessCheckTimer);
    await server.destroy();
    process.exit(0);
});

process.on("SIGTERM", async () => {
    clearInterval(accessCheckTimer);
    await server.destroy();
    process.exit(0);
});
