import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

import FrenchValidation from "@/components/french-validation";
import Navbar from "@/components/navbar";
import Notice from "@/components/notice";
import Providers from "@/components/providers";

const archivo = localFont({
    src: "./fonts/archivo.woff2",
    weight: "100 900",
    variable: "--font-archivo",
});

const publicSans = localFont({
    src: "./fonts/public-sans.woff2",
    weight: "100 900",
    variable: "--font-public-sans",
});

export const metadata: Metadata = {
    title: { default: "FacturePro", template: "%s | FacturePro" },
    description: "Suivez vos factures et relancez vos impayés",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="fr" className={`${archivo.variable} ${publicSans.variable}`}>
            <body className="min-h-screen">
                <Providers>
                    <Navbar />
                    <main>{children}</main>
                    <Notice />
                    <FrenchValidation />
                </Providers>
            </body>
        </html>
    );
}
