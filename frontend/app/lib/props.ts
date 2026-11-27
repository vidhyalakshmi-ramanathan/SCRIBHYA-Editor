import { Document, Members, MyDocument, PendingInvite, RecentDocument, SharedDocument } from "./types";

export type DashboardContentProps = {
    documents: MyDocument[];
    searchQuery: string;
    recentDocuments: RecentDocument[];
    sharedDocuments: SharedDocument[];
    pendingInvites: PendingInvite[];
    refreshDashboard: () => Promise<boolean>;
};

export type RecentDocumentsProps = {
    documents: RecentDocument[];
    searchQuery: string;
};

export type ShareDocumentDialogProps = {
    documentID: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export type VersionHistoryDialogProps = {
    docID: string;
    token: string;
    collabVersion: number;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onRestored: (document: Document) => void;
};

export type AvatarGroupProps = {
    members: Members[];
    ownerID: string;
    currentUserID: string;
    max?: number;
};

export type UserAvatarProps = {
    userID: string;
    name: string;
    isOwner?: boolean;
    isYou?: boolean;
};

export type HeaderProps = {
  onMenuClick: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
};

export type AllInvitationsDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    processingInviteID: string | null;
    invitations: PendingInvite[];
    onRequestAction: (
        invite: PendingInvite,
        action: "accept" | "decline"
    ) => void;
}