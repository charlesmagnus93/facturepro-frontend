import "./globals.css";

import Navbar from "@/components/navbar";
import Providers from "@/components/providers";

export const metadata = {
    title: "FacturePro",
    description: "Gestion de factures simplifiée",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="fr">
            <head>
                <meta name="viewport" content="width=device-width, initial-scale=1" />
            </head>
            <body className="min-h-screen">
                <Providers>
                    <Navbar />
                    <main>{children}</main>
                </Providers>
            </body>
        </html>
    );
}
