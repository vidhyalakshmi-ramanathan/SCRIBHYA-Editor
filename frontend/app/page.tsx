"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardContent from "@/components/dashboard/DashboardContents";
import { useAppShell } from "@/components/layouts/AppShellContent";
import { useAuth } from "./lib/authContext";
import { DashboardResponse } from "./lib/types";
import { getDashboard } from "./lib/doc";

export default function Home() {
    const {searchQuery} = useAppShell();
    const { token } = useAuth();

    const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refreshDashboard = useCallback(async (): Promise<boolean> => {
        if (!token) return false;

        try {
            const result = await getDashboard(token);
            setDashboard(result);
            setError(null);
            return true;
        } catch (err) {
            const message = err instanceof Error
                ? err.message
                : "Failed to refresh dashboard.";

            setError(message);
            return false;
        }
    }, [token]);

    useEffect(() => {
        if (!token) return;

        let cancelled = false;

        async function fetchDashboard() {
            setIsLoading(true);
            setError(null);

            try {
                const result = await getDashboard(token!);

                if (!cancelled) {
                    setDashboard(result);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Failed to load dashboard."
                    );
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        }

        fetchDashboard();

        return () => {
            cancelled = true;
        };
    }, [token]);

    const filteredDocuments = (dashboard?.myDocuments ?? []).filter((doc) =>
        doc.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

    if (!token) return null;

    if (isLoading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                Loading dashboard...
            </div>
        );
    }

    if (error && !dashboard) {
        return (
            <div className="py-10 text-center text-destructive">
                {error}
            </div>
        );
    }

    if (!dashboard) return null;
  
    return (
        <DashboardContent
            documents={filteredDocuments}
            searchQuery={searchQuery}
            recentDocuments={dashboard.recentDocuments}
            sharedDocuments={dashboard.sharedDocuments}
            pendingInvites={dashboard.pendingInvites}
            refreshDashboard={refreshDashboard}
        />
  );
}
