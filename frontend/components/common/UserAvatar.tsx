import { getAvatarColor, getInitials } from "@/app/lib/avatars";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { UserAvatarProps } from "@/app/lib/props";

export default function UserAvatar({
    userID,
    name,
    isOwner = false,
    isYou = false,
}: UserAvatarProps) {
    const tooltip = isYou
        ? isOwner
            ? "You (Owner)"
            : "You"
        : isOwner
            ? "Owner"
            : name;

    return (
        <Tooltip>
            <TooltipTrigger>
                <Avatar className="h-8 w-8 border-2 border-white">
                    <AvatarFallback
                        className={`text-xs font-semibold ${getAvatarColor(userID)}`}
                    >
                        {getInitials(name)}
                    </AvatarFallback>
                </Avatar>
            </TooltipTrigger>

            <TooltipContent>
                <p>{tooltip}</p>
            </TooltipContent>
        </Tooltip>
    );
}