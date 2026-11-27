"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Users, UserPlus, Loader2, Mail, X, Eye, Pencil, ShieldCheck, Lock, Link } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select,  SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { DocumentMemberList, Roles } from "@/app/lib/types";
import { useAuth } from "@/app/lib/authContext";
import { getRoleStyle } from "@/app/lib/utils";
import UserAvatar from "../common/UserAvatar";
import { ShareDocumentDialogProps } from "@/app/lib/props";
import { getDocumentMembers, inviteMember, updateRole } from "@/app/lib/doc";

export default function ShareDocumentDialog({
    documentID,
    open,
    onOpenChange,
}: ShareDocumentDialogProps) {
    const { token, user } = useAuth();

    const [email, setEmail] = useState("");
    const [role, setRole] = useState<Roles | null>(null);
    const [members, setMembers] = useState<DocumentMemberList[]>([]);
    const [updatingMemberID, setUpdatingMemberID] = useState<string | null>(null);

    const [errors, setErrors] = useState({
        email: "",
        role: "",
    });
    const [isLoading, setIsLoading] = useState(false);
    const [isInviting, setIsInviting] = useState(false);

    const resetForm = () => {
        setEmail("");
        setRole(null);
        setErrors({ email: "", role: "" });
    };

    const handleDialogChange = (nextOpen: boolean) => {
        onOpenChange(nextOpen);

        if (!nextOpen) {
            resetForm();
        }
    };

    const fetchMembers = useCallback(async () => {
        if (!token) return;

        try {
            setIsLoading(true);
            const result = await getDocumentMembers(documentID, token);
            setMembers(result);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to load members.");
        } finally {
            setIsLoading(false);
        }
    }, [documentID, token]);

    const currentMember = members.find(
        (member) => member.userID === user?.userID
    );

    const currentUserRole = currentMember?.roles;

    const canInviteMembers = currentUserRole === Roles.OWNER || currentUserRole === Roles.ADMIN;
    const canChangeRole = currentUserRole === Roles.OWNER || currentUserRole === Roles.ADMIN;
    const canManageMember = (member: DocumentMemberList) => {
        if (!canChangeRole) return false;

        if (member.roles === Roles.OWNER) return false;

        if (member.userID === user?.userID) return false;

        if ( currentUserRole === Roles.ADMIN && member.roles === Roles.ADMIN ) {
            return false;
        }

        return true;
    };

    useEffect(() => {
        if (open && token) {
            fetchMembers();
        }
    }, [open, token, fetchMembers]);

    useEffect(() => {
        setMembers([]);
        resetForm();
    }, [documentID]);

    function validateForm() {
        const nextErrors = {
            email: "",
            role: "",
        };

        if (!email.trim()) {
            nextErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            nextErrors.email = "Enter a valid email address";
        }

        if (!role) {
            nextErrors.role = "Please select a role";
        }

        setErrors(nextErrors);

        return !nextErrors.email && !nextErrors.role;
    }

    async function handleInvite() {
        if (!token || isInviting || !validateForm()) return;

        setIsInviting(true);

        try {
            await inviteMember(documentID, email.trim(), role!, token);

            toast.success("Invitation sent successfully!");

            resetForm();
            onOpenChange(false);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to send invitation.");
        } finally {
            setIsInviting(false);
        }
    }

    const handleCopyLink = async () => {
        const link = `${window.location.origin}/documents/${documentID}`;

        try {
            await navigator.clipboard.writeText(link);
            toast.success("Document link copied!");
        } catch {
            toast.error("Failed to copy document link.");
        }
    };

    async function handleRoleChange(member: DocumentMemberList, newRole: Roles) {
        if (!token || updatingMemberID) return;

        setUpdatingMemberID(member.userID);

        try {
            await updateRole(
                documentID,
                member.userID,
                newRole,
                token
            );

            toast.success("Member role updated successfully!");

            await fetchMembers();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to update member role.");
        } finally {
            setUpdatingMemberID(null);
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={handleDialogChange}
        >
            <DialogContent
                showCloseButton={false}
                className="flex max-h-[85dvh] w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden rounded-2xl border p-0 sm:max-w-[680px]"
            >
                <DialogHeader className="relative px-6 pb-5 pt-6 text-left">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDialogChange(false)}
                        className="absolute right-4 top-4 h-9 w-9 rounded-full text-muted-foreground"
                    >
                        <X className="h-5 w-5" />
                        <span className="sr-only">Close</span>
                    </Button>

                    <div className="flex items-center gap-3 pr-10">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <Users className="h-5 w-5" />
                        </div>

                        <div>
                            <DialogTitle className="text-lg font-semibold">
                                Share document
                            </DialogTitle>
                            <DialogDescription className="mt-1 text-xs">
                                Invite people and manage their access.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>
                
                <div className="border-t" />

                {/* Invite Section */}
                {canInviteMembers && (
                    <section className="space-y-4 px-6 py-5">
                        <div>
                            <h3 className="text-sm font-semibold">
                                Invite collaborators
                            </h3>
                        </div>

                        <div className="space-y-2">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_150px]">
                                <div className="space-y-2">
                                    <div className="relative">
                                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />

                                        <Input
                                            id="share-email"
                                            type="email"
                                            placeholder="name@example.com"
                                            value={email}
                                            disabled={isInviting}
                                            aria-invalid={!!errors.email}
                                            onChange={(event) => {
                                                setEmail(event.target.value);
                                                setErrors((prev) => ({ ...prev, email: "" }));
                                            }}
                                            onKeyDown={(event) => {
                                                if (event.key === "Enter") {
                                                    event.preventDefault();
                                                    handleInvite();
                                                }
                                            }}
                                            className="h-11 rounded-xl pl-10"
                                        />
                                    </div>

                                    {errors.email && (
                                        <p className="text-xs text-destructive">{errors.email}</p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                   <Select
                                        value={role ?? ""}
                                        onValueChange={(value) => {
                                            setRole(value as Roles);
                                            setErrors((prev) => ({ ...prev, role: "" }));
                                        }}
                                        disabled={isInviting}
                                    >
                                        <SelectTrigger aria-invalid={!!errors.role} className="h-11 w-full rounded-xl">
                                            <SelectValue placeholder="access level" />
                                        </SelectTrigger>

                                        <SelectContent className="w-[320px] max-w-[calc(100vw-3rem)] rounded-xl p-1">
                                            <SelectItem value={Roles.ADMIN} className="cursor-pointer rounded-xl px-3 py-3 focus:bg-accent">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-600">
                                                        <ShieldCheck className="h-5 w-5" />
                                                    </div>
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-sm font-semibold">Admin</span>
                                                        <span className="text-xs text-muted-foreground">
                                                            Full access to manage.
                                                        </span>
                                                    </div>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value={Roles.EDITOR} className="cursor-pointer rounded-xl px-3 py-3 focus:bg-accent">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
                                                        <Pencil className="h-5 w-5" />
                                                    </div>
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-sm font-semibold">Editor</span>
                                                        <span className="text-xs text-muted-foreground">
                                                            Can view, create, & edit content.
                                                        </span>
                                                    </div>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value={Roles.VIEWER} className="cursor-pointer rounded-xl px-3 py-3 focus:bg-accent">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                                                        <Eye className="h-5 w-5" />
                                                    </div>
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-sm font-semibold">Viewer</span>
                                                        <span className="text-xs text-muted-foreground">
                                                            Can view, but cannot make changes.
                                                        </span>
                                                    </div>
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.role && (
                                        <p className="text-xs text-destructive">{errors.role}</p>
                                    )}
                                </div>
                            </div>

                            <Button
                                type="button"
                                onClick={handleInvite}
                                disabled={isInviting || !email.trim() || !role}
                                className="h-11 w-full gap-2 rounded-xl"
                            >
                                {isInviting ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    <UserPlus className="h-5 w-5" />
                                )}

                                {isInviting ? "Sending invitation..." : "Send Invitation"}
                            </Button>
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                            They'll receive access through their invitation.
                        </p>
                    </section>
                )}

                <div className="border-t" />

                <section className="space-y-3 px-6 py-5">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-semibold">
                            General access
                        </h3>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleCopyLink}
                            className="gap-2 rounded-lg"
                        >
                            <Link className="h-4 w-4" />
                            Copy link
                        </Button>
                    </div>
                    <div className="flex items-start gap-3 rounded-xl border p-3">
                        <Lock className="mt-0.5 h-5 w-5 text-muted-foreground" />
                        <div>
                            <p className="text-sm font-medium">Restricted</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Only people with access can open this document.
                            </p>
                        </div>
                    </div>
                </section>
                
                <div className="border-t" />

                <section className="min-h-0 flex-1 px-6 py-5">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h3 className="text-sm font-semibold">
                                People with access
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                People who can access this document
                            </p>
                        </div>

                        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                            {members.length}
                        </span>
                    </div>
                
                    {isLoading ? (
                        <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            Loading people with access...
                        </div>
                    ) : members.length > 0 ? (
                        <div className="max-h-[180px] divide-y overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-xl border">
                            {members.map((member) => (
                                <div
                                    key={member.userID}
                                    className="flex items-center gap-3 px-3 py-3"
                                >
                                    <UserAvatar
                                        key={member.userID}                                                      
                                        userID={member.userID}
                                        name={member.username}
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-medium">
                                            {member.username}
                                            {member.userID === user?.userID && " (You)"}
                                        </p>
                                        <p className="truncate text-xs text-muted-foreground">
                                            {member.email}
                                        </p>
                                    </div>

                                    {canManageMember(member) ? (
                                        <Select
                                            value={member.roles}
                                            onValueChange={(value) =>
                                                handleRoleChange(member, value as Roles)
                                            }
                                            disabled={updatingMemberID !== null}
                                        >
                                            <SelectTrigger className="h-9 w-[80px] rounded-lg text-xs">
                                                <SelectValue />
                                            </SelectTrigger>

                                            <SelectContent className="w-[110px] rounded-xl p-1">
                                                {currentUserRole === Roles.OWNER && (
                                                    <SelectItem value={Roles.ADMIN}> Admin </SelectItem>
                                                )}
                                                <SelectItem value={Roles.EDITOR}> Editor </SelectItem>
                                                <SelectItem value={Roles.VIEWER}> Viewer </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    ) : (
                                        <span className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium ${getRoleStyle(member.roles)}`}>
                                            {member.roles}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-xl border border-dashed py-9 text-center">
                            <Users className="mx-auto mb-2 h-7 w-7 text-muted-foreground" />
                            <p className="text-sm font-medium">
                                No collaborators yet
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Invite someone to collaborate.
                            </p>
                        </div>
                    )}
                </section>

            </DialogContent>
        </Dialog>
    );
}
