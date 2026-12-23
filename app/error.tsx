"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/states";

export default function PageError({
    error,
    unstable_retry,
}: {
    error: Error & { digest?: string };
    unstable_retry: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
            <ErrorState message="Cette page n'a pas pu s'afficher." onRetry={unstable_retry} />
        </div>
    );
}
