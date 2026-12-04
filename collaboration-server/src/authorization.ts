export type DocumentRole = "owner" | "admin" | "editor" | "viewer";

interface AuthorizePayload {
    authorized: boolean;
    role: DocumentRole;
    documentID: string;
}

interface AuthorizeResponse extends Partial<AuthorizePayload> {
    data?: AuthorizePayload;
}

export async function authorizeDocument(token: string, documentID: string): Promise<DocumentRole> {
    const apiURL = process.env.GO_API_URL;

    if (!apiURL) {
        throw new Error("GO_API_URL is not configured");
    }

    const response = await fetch(
        `${apiURL.replace(/\/$/, "")}/internal/collaboration/authorize`,
        {
            method: "POST",
            signal: AbortSignal.timeout(4000),
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                documentID,
                access: "read",
            }),
        }
    );

    if (!response.ok) {
        throw new Error("Document authorization failed");
    }

    const result = await response.json() as AuthorizeResponse;
    const data = result.data ?? result;

    if (!data.authorized || data.documentID !== documentID) {
        throw new Error("You are not authorized");
    }

    const validRoles: DocumentRole[] = [
        "owner",
        "admin",
        "editor",
        "viewer",
    ];

    if (!data.role || !validRoles.includes(data.role)) {
        throw new Error("Invalid document role");
    }

    return data.role;
}
