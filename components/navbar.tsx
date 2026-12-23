"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { getQueryClient } from "@/lib/query-client";
import { useAuthStore } from "@/store/auth-store";

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();
    const { token, logout } = useAuthStore();
    const [mounted, setMounted] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);

    function handleLogout() {
        logout();
        // Sans cela, le compte suivant verrait un instant les données de celui-ci.
        getQueryClient().clear();
        router.push("/login");
    }

    if (!mounted) return null;

    const isLoggedIn = token || localStorage.getItem("access_token");
    if (!isLoggedIn) return null;

    const links = [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/clients", label: "Clients" },
        { href: "/invoices", label: "Factures" },
        { href: "/unpaid", label: "Impayés" },
        { href: "/company", label: "Mon entreprise" },
    ];

    return (
        <nav className="print:hidden bg-white border-b border-gray-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <div className="flex items-center justify-between h-14 sm:h-16">
                    <Link href="/dashboard" className="text-lg sm:text-xl font-bold text-blue-600">
                        FacturePro
                    </Link>

                    {/* Desktop nav */}
                    <div className="hidden md:flex items-center gap-1">
                        {links.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                                    pathname === link.href
                                        ? "bg-blue-50 text-blue-700"
                                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                                }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    <div className="hidden md:block">
                        <button
                            onClick={handleLogout}
                            className="text-sm text-gray-500 hover:text-red-600 font-medium transition"
                        >
                            Déconnexion
                        </button>
                    </div>

                    {/* Mobile hamburger */}
                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
                    >
                        {menuOpen ? (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        ) : (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {menuOpen && (
                <div className="md:hidden border-t border-gray-100 bg-white px-4 pb-4 pt-2 space-y-1">
                    {links.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`block px-4 py-2.5 rounded-lg text-sm font-medium ${
                                pathname === link.href
                                    ? "bg-blue-50 text-blue-700"
                                    : "text-gray-600 hover:bg-gray-50"
                            }`}
                        >
                            {link.label}
                        </Link>
                    ))}
                    <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                        Déconnexion
                    </button>
                </div>
            )}
        </nav>
    );
}
