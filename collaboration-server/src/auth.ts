import jwt from "jsonwebtoken";

export interface AuthUser {
    userID: string;
    username: string;
}

interface GoJWTClaims {
    user_id: string;
    username: string;
    exp?: number;
    iat?: number;
}

export function verifyToken(token: string): AuthUser {
    const secret = process.env.SECRET_KEY;
    if (!secret) {
        throw new Error("JWT_SECRET is not configured");
    }

    const decoded = jwt.verify(token, secret, {
        algorithms: ["HS256"],
    }) as GoJWTClaims;

    if (!decoded.user_id || !decoded.username) {
        throw new Error("Invalid token claims");
    }

    return {
        userID: decoded.user_id,
        username: decoded.username,
    };
}
