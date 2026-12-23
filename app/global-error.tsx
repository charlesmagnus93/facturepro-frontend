"use client";

import "./globals.css";
import { ErrorState } from "@/components/states";

export default function GlobalError({
    unstable_retry,
}: {
    error: Error & { digest?: string };
    unstable_retry: () => void;
}) {
    return (
        <html lang="fr">
            <body className="min-h-screen p-6">
                <ErrorState message="L'application a rencontré une erreur." onRetry={unstable_retry} />
            </body>
        </html>
    );
}
