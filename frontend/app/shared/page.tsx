"use client";

import Link from "next/link";
import { Search, FileText, Clock3, Users, FolderOpen, MoreHorizontal, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAppShell } from "@/components/layouts/AppShellContent";
import { useAuth } from "../lib/authContext";
import { useCallback, useEffect, useState } from "react";
import { Roles, SharedDocument, SharedDocumentsResponse } from "../lib/types";
import { getSharedDocuments } from "../lib/doc";
import { formatRelativeTime, getRoleStyle } from "../lib/utils";

export default function SharedPage() {
    const { token } = useAuth();
    const { searchQuery, setSearchQuery } = useAppShell();

    const [documents, setDocuments] = useState<SharedDocument[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchSharedDocuments = useCallback(async () => {
        if (!token) return;

        try {
            setIsLoading(true);
            setError(null);

            const result = await getSharedDocuments(token);
            setDocuments(result.sharedDocuments);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load shared documents."
            );
        } finally {
            setIsLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchSharedDocuments();
    }, [fetchSharedDocuments]);

    const filteredDocuments = documents.filter((doc) =>
        `${doc.title} ${doc.sharedBy} ${doc.category}`
            .toLowerCase()
            .includes(searchQuery.trim().toLowerCase())
    );

    if (!token) return null;

    if (isLoading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                Loading shared documents...
            </div>
        );
    }

    if (error) {
        return (
            <div className="py-10 text-center text-destructive">
                {error}
                <Button onClick={fetchSharedDocuments} variant="outline">
                    Try again
                </Button>
            </div>
        );
    }

    return (
    <main className="min-h-screen p-5 sm:p-8">
        <div className="mx-auto max-w-6xl">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-800">
                    Shared With Me
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                    Documents your teammates have shared with you.
                </p>
            </div>

            <div className="relative mb-6">
                <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search documents or owners..."
                    aria-label="Search shared documents"
                    className="h-12 border-slate-200 bg-white pl-11"
                />
            </div>
                
            <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-slate-800">
                    Shared documents
                </h2>
                <Badge variant="secondary">
                    {filteredDocuments.length}{" "}
                    {filteredDocuments.length === 1 ? "document" : "documents"}
                </Badge>
            </div>
            
            <Card className="gap-0 overflow-hidden rounded-xl border-slate-200 py-0 shadow-sm">
                <CardContent className="max-h-[60vh] overflow-y-auto p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {filteredDocuments.length > 0 ? (                 
                        filteredDocuments.map((doc, index) => (
                            <Link
                                key={doc.documentID}
                                href={`/documents/${doc.documentID}?from=shared`}
                                className={`flex items-center gap-3 p-4 transition hover:bg-slate-50 sm:gap-4 sm:p-5 ${
                                    index < filteredDocuments.length - 1
                                        ? "border-b border-slate-100"
                                        : ""
                                }`}
                            >
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                    <FileText size={21} />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-slate-800">
                                        {doc.title}
                                    </p>

                                    <p className="mt-1 truncate text-xs text-slate-500">
                                        {doc.category} · Shared by {doc.sharedBy}
                                    </p>

                                    <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                                        <Clock3 size={13} />
                                        <span>Updated {formatRelativeTime(doc.updatedAt)}</span>
                                    </div>
                                </div>

                                <span className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium ${getRoleStyle(doc.role)}`}>
                                    {doc.role}
                                </span>

                                <ExternalLink
                                    size={17}
                                    className="shrink-0 text-slate-400"
                                />
                            </Link>
                        ))
                    ) : (
                        documents.length === 0 ? (
                            <div className="py-12 text-center">
                                <FolderOpen size={30} className="mx-auto text-slate-400" />
                                <h3 className="mt-3 text-sm font-semibold text-slate-700">
                                    No shared documents yet
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                    Documents shared with you will appear here.
                                </p>
                            </div>
                    ) : 
                        <div className="py-12 text-center">
                            <FolderOpen size={30} className="mx-auto text-slate-400" />
                            <h3 className="mt-3 text-sm font-semibold text-slate-700">
                                No matching documents
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Try a different search term.
                            </p>
                            <Button
                                variant="outline"
                                size="sm"
                                className="mt-4"
                                onClick={() => setSearchQuery("")}
                            >
                                Clear search
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    </main>
    );
}
