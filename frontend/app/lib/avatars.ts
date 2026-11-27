const avatarColors = [
    "bg-blue-100 text-blue-700",
    "bg-purple-100 text-purple-700",
    "bg-emerald-100 text-emerald-700",
    "bg-orange-100 text-orange-700",
    "bg-pink-100 text-pink-700",
    "bg-cyan-100 text-cyan-700",
    "bg-amber-100 text-amber-700",
    "bg-indigo-100 text-indigo-700",
];

export function getInitials(name?: string | null): string {
    if (!name?.trim()) return "?";

    const parts = name.trim().split(/\s+/);

    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }

    return (
        parts[0][0] + parts[parts.length - 1][0]
    ).toUpperCase();
}

export function getAvatarColor(userID?: string | null): string {
    if (!userID?.trim()) {
        return "bg-slate-100 text-slate-600";
    }

    let hash = 0;

    for (let i = 0; i < userID.length; i++) {
        hash = (hash * 31 + userID.charCodeAt(i)) | 0;
    }

    return avatarColors[Math.abs(hash) % avatarColors.length];
}