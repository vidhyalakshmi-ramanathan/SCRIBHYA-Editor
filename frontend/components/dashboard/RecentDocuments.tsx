"use client";

import { FileText, Clock3, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import AvatarGroup from "../common/AvatarGroup";
import { formatRelativeTime } from "@/app/lib/utils";
import { RecentDocumentsProps } from "@/app/lib/props";
import { useAuth } from "@/app/lib/authContext";

export default function RecentDocuments({ documents, searchQuery }: RecentDocumentsProps) {
    const { user } = useAuth();
    const filteredDocuments = documents.filter((doc) =>
        doc.title.toLowerCase().includes(searchQuery.trim().toLowerCase()),
    );

    return (
        <Card
            id="recent"
            className="mt-3 gap-0 rounded-2xl border-slate-200 py-0 shadow-sm"
        >
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">
            <div>
                <CardTitle className="text-base font-bold text-slate-900">
                    Recent documents
                </CardTitle>
                <p className="mt-1 text-sm text-slate-500">
                    Pick up where you left off
                </p>
            </div>
        </CardHeader>

        <CardContent className="p-0">
            {filteredDocuments.length > 0 ? (
                <div className="divide-y divide-slate-100">
                    {filteredDocuments.map((doc) => (
                        <Link href={`/documents/${doc.documentID}?from=dashboard`} key={doc.documentID} className="flex items-center gap-3 px-5 py-4 transition hover:bg-slate-50 sm:gap-4">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                                <FileText size={21} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <h3 className="truncate text-sm font-semibold text-slate-800">
                                    {doc.title}
                                </h3>
                                <p className="mt-1 truncate text-xs text-slate-500">
                                    {doc.category}
                                </p>
                            </div>

                            <div className="hidden w-28 shrink-0 items-center gap-1.5 text-xs text-slate-500 md:flex">
                                <Clock3 size={14} />
                                <span className="truncate"> {formatRelativeTime(doc.updatedAt)} </span>
                            </div>
                                
                            <div className="hidden w-28 shrink-0 justify-end sm:flex">
                                <AvatarGroup
                                    members={doc.members ?? []}
                                    ownerID={doc.ownerID}
                                    currentUserID={user?.userID ?? ""}
                                    max={2}
                                />
                            </div>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center px-5 py-12 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                        <FileText size={23} />
                    </div>

                    <h3 className="mt-4 text-sm font-semibold text-slate-800">
                        No documents found.
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        {searchQuery.trim()
                            ? "Try another search term."
                            : "Your recently edited documents will appear here."}
                    </p>
                </div>
            )}

            <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
                <p className="text-xs text-slate-500">
                    Showing {filteredDocuments.length} of {documents.length} documents
                </p>

                <div className="h-auto p-0 text-sm font-semibold text-blue-600">
                    <Link href="/documents" className="flex items-center gap-2 text-sm font-semibold text-blue-600">
                        View all
                        <ArrowRight size={15} className="ml-1" />
                    </Link>
                </div>
            </div>
        </CardContent>
        </Card>
    );
}