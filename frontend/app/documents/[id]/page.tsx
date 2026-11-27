"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ArrowLeft, Save, Share2, MoreHorizontal, History, Pencil } from "lucide-react";
import { useAuth } from "@/app/lib/authContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import ShareDocumentDialog from "@/components/dashboard/ShareDocumentDialog";
import VersionHistoryDialog from "@/components/editor/VersionHistoryDialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { getDocument, updateDocument, saveVersion } from "@/app/lib/doc";

type EditorContent = Record<string, any>;

const EMPTY_DOCUMENT: EditorContent = {
    type: "doc",
    content: [{ type: "paragraph" }],
};

const RichTextEditor = dynamic(
    () => import("@/components/editor/RichTextEditor"),
    {
        ssr: false,
        loading: () => (
            <div className="min-h-[60vh] p-4 text-sm text-slate-400">
                Loading editor...
            </div>
        ),
    }
);

export default function DocumentEditorPage() {
    const params = useParams<{ id: string }>();
    const docID = params.id;
    const { token } = useAuth();
    const router = useRouter();

    const [title, setTitle] = useState("");
    const [content, setContent] = useState<EditorContent>(EMPTY_DOCUMENT);
    const [category, setCategory] = useState("General");
    const [collabVersion, setCollabVersion] = useState(0);
    const titleInputRef = useRef<HTMLInputElement>(null);
    const [showSaveVersionConfirm, setShowSaveVersionConfirm] = useState(false);

    const [isLoading, setIsLoading] = useState(true);
    const [isDocumentLoaded, setIsDocumentLoaded] = useState(false);
    const [loadError, setLoadError] = useState<string | null>(null);

    const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "error">("saved");
    const [isSavingVersion, setIsSavingVersion] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [isShareOpen, setIsShareOpen] = useState(false);

    const lastSavedRef = useRef({
        title: "",
        content: "",
        category: "",
    });

    const handleSaveVersion = async () => {
        if (!token || !docID || isSavingVersion) return;

        setIsSavingVersion(true);

        try {
            await updateDocument(
                docID,
                title,
                content,
                category,
                collabVersion,
                token
            );

            const serializedContent = JSON.stringify(content);

            lastSavedRef.current = {
                title,
                content: serializedContent,
                category,
            };

            setCollabVersion((current) => current + 1);

            await saveVersion(docID, token);

            setSaveStatus("saved");
            toast.success("Version saved successfully!");
        } catch (err) {
            toast.error(err instanceof Error ? `Failed to save version: ${err.message}` : "Failed to save version.");
        } finally {
            setIsSavingVersion(false);
        }
    };

    const handleBack = () => {
        if (window.history.length > 1) {
            router.back();
        } else {
            router.push("/documents");
        }
    };

    // Load document
    useEffect(() => {
        if (!token || !docID) return;

        let cancelled = false;

        async function loadDocument() {
            setIsLoading(true);
            setIsDocumentLoaded(false);
            setLoadError(null);

            try {
                const doc = await getDocument(docID, token!);

                if (cancelled) return;

                const loadedTitle = doc.title;
                const loadedContent = doc.content ?? EMPTY_DOCUMENT;
                const serializedContent = JSON.stringify(loadedContent);

                setTitle(loadedTitle);
                setContent(loadedContent);
                setCollabVersion(doc.collabVersion);
                setCategory(doc.category);

                lastSavedRef.current = {
                    title: loadedTitle,
                    content: serializedContent,
                    category: doc.category,
                };

                setSaveStatus("saved");
                setIsDocumentLoaded(true);
            } catch (err) {
                if (!cancelled) {
                    setLoadError(err instanceof Error ? err.message : "Failed to load document.");
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        }

        loadDocument();

        return () => {
            cancelled = true;
        };
    }, [docID, token]);

    // Autosave
    useEffect(() => {
        if (!token || !docID || !isDocumentLoaded) return;

        const serializedContent = JSON.stringify(content);

        if ( title === lastSavedRef.current.title && serializedContent === lastSavedRef.current.content && category === lastSavedRef.current.category ) {
            return;
        }

        setSaveStatus("saving");

        const timeout = setTimeout(async () => {
            try {
                const nextVersion = collabVersion;

                await updateDocument(
                    docID,
                    title,
                    content,
                    category,
                    nextVersion,
                    token
                );

                lastSavedRef.current = {
                    title,
                    content: serializedContent,
                    category,
                };

                setCollabVersion((current) => current + 1);
                setSaveStatus("saved");
            } catch (err) {
                setSaveStatus("error");
                toast.error(err instanceof Error ? `Save failed: ${err.message}` : "Failed to save document.");
            }
        }, 1000); //1 * 60 * 1000

        return () => clearTimeout(timeout);
    }, [title, content, docID, token, isDocumentLoaded, collabVersion]);

    useEffect(() => {
        setIsShareOpen(false);
    }, [docID]);

    const getText = (node: any): string => {
        if (!node || typeof node !== "object") return "";

        if (node.type === "text") {
            return typeof node.text === "string" ? node.text : "";
        }

        if (!Array.isArray(node.content)) return "";

        return node.content.map(getText).join(" ");
    };
    const wordCount = getText(content)
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;

    if (isLoading) {
        return (
            <main className="p-8 text-sm text-slate-500">
                Loading document...
            </main>
        );
    }

    if (loadError) {
        return (
            <main className="space-y-4 p-8">
                <p className="text-sm text-destructive">{loadError}</p>
                <Button variant="outline" onClick={() => window.location.reload()}>
                    Try again
                </Button>
            </main>
        );
    }

    return (
        <>
            <main className="min-h-screen bg-slate-50">
                <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Go back"
                                onClick={handleBack}
                                className="shrink-0 text-slate-500"
                            >
                                <ArrowLeft size={19} />
                            </Button>

                            <div className="min-w-0 flex-1 sm:flex-none">
                                <Input
                                    ref={titleInputRef}
                                    value={title}
                                    onChange={(event) => setTitle(event.target.value)}
                                    aria-label="Document title"
                                    className="h-9 max-w-64 rounded-lg border border-transparent px-3 text-sm font-semibold shadow-none hover:border-slate-200 focus-visible:border-blue-400 focus-visible:ring-2 focus-visible:ring-blue-100"
                                />
                            </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                            <span className={`hidden text-xs sm:inline ${
                                    saveStatus === "error"
                                        ? "text-red-600"
                                        : "text-slate-400"
                                }`}
                                role="status"
                                aria-live="polite"
                            >
                                {saveStatus === "saving"
                                    ? "Saving..."
                                    : saveStatus === "saved"
                                    ? "Saved"
                                    : "Save failed"}
                            </span>
                            <div className="hidden items-center -space-x-2 sm:flex" aria-label="Document collaborators">
                                <Avatar className="h-8 w-8 border-2 border-white">
                                    <AvatarFallback className="bg-blue-100 text-xs font-semibold text-blue-700">
                                        AR
                                    </AvatarFallback>
                                </Avatar>

                                <Avatar className="h-8 w-8 border-2 border-white">
                                    <AvatarFallback className="bg-purple-100 text-xs font-semibold text-purple-700">
                                        SK
                                    </AvatarFallback>
                                </Avatar>

                                <Avatar className="h-8 w-8 border-2 border-white">
                                    <AvatarFallback className="bg-green-100 text-xs font-semibold text-green-700">
                                        MJ
                                    </AvatarFallback>
                                </Avatar>
                            </div>

                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setShowSaveVersionConfirm(true)}
                                disabled={isSavingVersion || !isDocumentLoaded}
                                className="gap-2"
                            >
                                <Save size={16} />
                                Save Version
                            </Button>

                            <Button
                                type="button"
                                onClick={() => setIsShareOpen(true)}
                                className="gap-2 bg-blue-600 hover:bg-blue-700"
                            >
                                <Share2 size={16} />
                                <span className="hidden sm:inline">Share</span>
                            </Button>

                            <DropdownMenu>
                                <DropdownMenuTrigger>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="h-9 w-9 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                    >
                                        <MoreHorizontal size={20} />
                                    </Button>
                                </DropdownMenuTrigger>

                                <DropdownMenuContent
                                    align="end"
                                    sideOffset={8}
                                    className="w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-200/50"
                                >
                                    <div className="px-2.5 py-2">
                                        <p className="text-xs font-semibold text-slate-900">
                                            Document options
                                        </p>
                                        <p className="text-[11px] text-slate-400">
                                            Manage your document
                                        </p>
                                    </div>

                                    <DropdownMenuSeparator className="my-1 bg-slate-100" />

                                    <DropdownMenuItem
                                        onClick={() => {
                                            requestAnimationFrame(() => {
                                                titleInputRef.current?.focus();
                                                titleInputRef.current?.select();
                                            });
                                        }}
                                        className="flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm text-slate-700 focus:bg-slate-100"
                                    >
                                        <Pencil className="h-4 w-4 text-slate-400" />
                                        <span className="flex-1">Rename document</span>
                                        <span className="text-[10px] text-slate-400">Edit</span>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                        onClick={() => setIsHistoryOpen(true)}
                                        className="flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2.5 text-sm text-slate-700 focus:bg-slate-100 focus:text-slate-900"
                                    >
                                        <History className="h-4 w-4 text-slate-400" />
                                        <span className="flex-1">Version history</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </header>

                {/* Writing area */}
                <div className="mx-auto max-w-5xl px-3 py-6 sm:px-8 sm:py-10">
                    <div className="mx-auto min-h-[70vh] max-w-3xl rounded-xl border border-slate-200 bg-white px-6 py-8 shadow-sm sm:px-12 sm:py-12">
                        <RichTextEditor
                            key={docID}
                            initialContent={content}
                            onChange={setContent}
                        />
                    </div>
                    <div className="mx-auto mt-4 flex max-w-3xl flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-400">
                        <span>{wordCount} words</span>
                    </div>
                </div>

                {token && (
                    <>
                    <ShareDocumentDialog
                        documentID={docID}
                        open={isShareOpen}
                        onOpenChange={setIsShareOpen}
                    />
                    <VersionHistoryDialog
                        docID={docID}
                        token={token}
                        collabVersion={collabVersion}
                        open={isHistoryOpen}
                        onOpenChange={setIsHistoryOpen}
                        onRestored={(doc) => {
                            setTitle(doc.title);
                            setContent(doc.content);
                            setCollabVersion(doc.collabVersion);

                            lastSavedRef.current = {
                                title: doc.title,
                                content: JSON.stringify(doc.content),
                                category: doc.category
                            };
                        }}
                    />
                    </>
                )}
            </main>
            <AlertDialog
                open={showSaveVersionConfirm}
                onOpenChange={setShowSaveVersionConfirm}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle> Save version? </AlertDialogTitle>
                        <AlertDialogDescription> This will save the document version. A new version snapshot may be created by the server. </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isSavingVersion !== false}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(event) => {
                                event.preventDefault();
                                setShowSaveVersionConfirm(false);
                                handleSaveVersion();
                            }}
                            disabled={isSavingVersion !== false}
                        >
                            {isSavingVersion !== false ? "Saving..." : "Yes, save"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}