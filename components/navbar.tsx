"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useSenderName, useUnpaidInvoices } from "@/hooks/queries";
import { isLate } from "@/lib/invoices";
import { getQueryClient } from "@/lib/query-client";
import { useAuthStore } from "@/store/auth-store";

const links = [
    { href: "/dashboard", label: "Accueil", icon: "M3 11l9-7 9 7v9H3zM9 20v-6h6v6" },
    { href: "/unpaid", label: "Impayés", icon: "M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18z" },
    { href: "/invoices", label: "Factures", icon: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" },
    { href: "/clients", label: "Clients", icon: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.5-6 8-6s8 2 8 6" },
    { href: "/company", label: "En-tête", icon: "M4 4h16v16H4zM4 10h16M7 7h5" },
];

const noSubscription = () => () => {};

export default function Navbar() {
    const { token } = useAuthStore();
    // Le jeton est dans le navigateur : rien à afficher pendant le rendu serveur.
    const isLoggedIn = useSyncExternalStore(
        noSubscription,
        () => Boolean(token || localStorage.getItem("access_token")),
        () => false
    );

    return isLoggedIn ? <LoggedInNavbar /> : null;
}

function LoggedInNavbar() {
    const router = useRouter();
    const pathname = usePathname();
    const logout = useAuthStore((state) => state.logout);
    const sender = useSenderName();
    const { data: unpaid = [] } = useUnpaidInvoices();
    const lateCount = unpaid.filter(isLate).length;

    function handleLogout() {
        logout();
        // Sans cela, le compte suivant verrait un instant les données de celui-ci.
        getQueryClient().clear();
        router.push("/login");
    }

    const isCurrent = (href: string) => pathname.startsWith(href) || (pathname === "/" && href === "/dashboard");

    const lateBadge = lateCount > 0 && (
        <span className="bg-late text-white text-xs font-semibold rounded-sm px-1.5 leading-5">
            {lateCount}
            <span className="sr-only"> en retard</span>
        </span>
    );

    return (
        <header className="print:hidden bg-brand text-white sticky top-0 z-40">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-6 min-h-14">
                <Link href="/dashboard" className="font-display text-lg font-bold tracking-tight outline-white">
                    FacturePro
                </Link>

                <nav aria-label="Principale" className="hidden md:flex self-stretch">
                    {links.map(({ href, label }) => (
                        <Link
                            key={href}
                            href={href}
                            aria-current={isCurrent(href) ? "page" : undefined}
                            className={`flex items-center gap-2 px-3 text-sm font-medium border-b-4 border-t-4 border-t-transparent -outline-offset-2 outline-white ${
                                isCurrent(href) ? "border-b-white" : "border-b-transparent hover:border-b-white/40"
                            }`}
                        >
                            {label}
                            {href === "/unpaid" && lateBadge}
                        </Link>
                    ))}
                </nav>

                <div className="ml-auto flex items-center gap-4 min-w-0 text-sm">
                    <span className="truncate">{sender}</span>
                    <button onClick={handleLogout} className="min-h-11 whitespace-nowrap underline underline-offset-4 decoration-white/40 hover:decoration-white outline-white">
                        Déconnexion
                    </button>
                </div>
            </div>

            <nav aria-label="Principale" className="md:hidden fixed inset-x-0 bottom-0 grid grid-cols-5 bg-white text-ink border-t border-rule pb-[env(safe-area-inset-bottom)]">
                {links.map(({ href, label, icon }) => (
                    <Link
                        key={href}
                        href={href}
                        aria-current={isCurrent(href) ? "page" : undefined}
                        className={`relative flex flex-col items-center justify-center gap-1 h-16 text-xs font-medium border-t-4 -outline-offset-2 ${
                            isCurrent(href) ? "border-brand text-brand" : "border-transparent text-soft"
                        }`}
                    >
                        <svg aria-hidden viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round">
                            <path d={icon} />
                        </svg>
                        {label}
                        {href === "/unpaid" && <span className="absolute top-0.5 left-[55%]">{lateBadge}</span>}
                    </Link>
                ))}
            </nav>
        </header>
    );
}
