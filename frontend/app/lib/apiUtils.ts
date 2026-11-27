let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(
    handler: () => void
) {
    unauthorizedHandler = handler;
}

export class ApiError extends Error {
    constructor(
        message: string,
        public status: number
    ) {
        super(message);
        this.name = "ApiError";
    }
}