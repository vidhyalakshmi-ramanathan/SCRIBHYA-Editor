"use client";

import { type ReactNode, Suspense } from "react";
import AppShellContent from "./AppShellContent";

export default function AppShell({ children }: { children: ReactNode }) {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center">
                    Loading...
                </div>
            }
        >
            <AppShellContent>{children}</AppShellContent>
        </Suspense>
    );
}