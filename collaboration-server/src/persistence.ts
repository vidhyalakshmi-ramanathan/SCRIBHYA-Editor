import { pool } from "./database.js";
import * as Y from "yjs";

export async function fetchDocument(documentName: string) {
    const result = await pool.query(
        `SELECT state FROM collaboration_states
        WHERE document_id = $1`,
        [documentName]
    );

    if (result.rows.length === 0) {
        return null;
    }

    return result.rows[0].state as Buffer;
}

export async function storeDocument(documentName: string, document: Y.Doc) {
    const state = Y.encodeStateAsUpdate(document);

    await pool.query(
        `INSERT INTO collaboration_states
            (document_id, state, updated_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (document_id)
         DO UPDATE SET
            state = EXCLUDED.state,
            updated_at = NOW()`,
        [documentName, Buffer.from(state)]
    );
}
