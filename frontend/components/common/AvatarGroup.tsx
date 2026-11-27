import { TooltipProvider } from "../ui/tooltip";
import UserAvatar from "./UserAvatar";
import { AvatarGroupProps } from "@/app/lib/props";

export default function AvatarGroup({
    members,
    ownerID,
    currentUserID,
    max = 2,
}: AvatarGroupProps) {
    const visibleMembers = members.slice(0, max);
    const remaining = members.length - visibleMembers.length;

    return (
        <TooltipProvider>
            <div
                className="hidden items-center -space-x-2 sm:flex"
                aria-label="Document members"
            >
                {visibleMembers.map((member) => (
                    <UserAvatar
                        key={member.userID}
                        userID={member.userID}
                        name={member.username}
                        isOwner={member.userID === ownerID}
                        isYou={member.userID === currentUserID}
                    />
                ))}

                {remaining > 0 && (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-xs font-semibold text-slate-600">
                        +{remaining}
                    </div>
                )}
            </div>
        </TooltipProvider>
    );
}