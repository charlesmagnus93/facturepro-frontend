"use client";

import { useEffect } from "react";
import { useNoticeStore } from "@/store/notice-store";

const VISIBLE_MS = 6000;

export default function Notice() {
    const { message, clear } = useNoticeStore();

    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(clear, VISIBLE_MS);
        return () => clearTimeout(timer);
    }, [message, clear]);

    return (
        <div role="status" className="print:hidden fixed inset-x-4 bottom-20 md:bottom-6 z-50 flex justify-center pointer-events-none">
            {message && (
                <p className="bg-ink text-white text-sm px-4 py-3 rounded-sm max-w-lg">{message}</p>
            )}
        </div>
    );
}
