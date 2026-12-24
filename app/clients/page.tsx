"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Button from "@/components/button";
import ClientForm from "@/components/client-form";
import ClientRow, { CLIENT_COLUMNS } from "@/components/client-row";
import Page from "@/components/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { useClients, useUnpaidInvoices } from "@/hooks/queries";
import { useAuth } from "@/hooks/use-auth";
import { isLate, sumRemaining } from "@/lib/invoices";

export default function ClientsPage() {
    useAuth();

    const [adding, setAdding] = useState(false);

    return (
        <Page
            title="Clients"
            description="Ceux qui vous doivent le plus sont en haut."
            action={!adding && <Button onClick={() => setAdding(true)}>Ajouter un client</Button>}
        >
            {adding && (
                <section className="bg-white border border-rule p-4 sm:p-6 mb-6">
                    <h2 className="text-lg font-semibold mb-3">Nouveau client</h2>
                    <ClientForm onSaved={() => setAdding(false)} onClose={() => setAdding(false)} />
                </section>
            )}
            {/* useSearchParams impose cette limite pour le rendu statique. */}
            <Suspense fallback={<LoadingState />}>
                <ClientList />
            </Suspense>
        </Page>
    );
}

function ClientList() {
    const clients = useClients();
    const unpaid = useUnpaidInvoices();
    const requestedId = Number(useSearchParams().get("client"));
    const [expandedId, setExpandedId] = useState<number | null>(requestedId || null);
    const [search, setSearch] = useState("");

    if (clients.error || unpaid.error) {
        const retry = () => {
            clients.refetch();
            unpaid.refetch();
        };
        return <ErrorState message="Impossible d'afficher les clients." onRetry={retry} />;
    }
    if (!clients.data || !unpaid.data) return <LoadingState />;

    if (clients.data.length === 0) {
        return <EmptyState title="Aucun client" text="Ajoutez votre premier client avec son numéro WhatsApp, pour pouvoir le relancer." />;
    }

    const needle = search.trim().toLowerCase();
    const rows = clients.data
        .filter((client) => client.name.toLowerCase().includes(needle))
        .map((client) => {
            const invoices = unpaid.data.filter((invoice) => invoice.client.id === client.id);
            return { client, owed: sumRemaining(invoices), late: sumRemaining(invoices.filter(isLate)) };
        })
        .sort((a, b) => b.owed - a.owed || a.client.name.localeCompare(b.client.name, "fr"));

    return (
        <>
            <input
                type="search"
                aria-label="Rechercher un client"
                placeholder="Rechercher un client"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="field sm:max-w-80 mb-4"
            />
            <div className="bg-white border border-rule">
                {rows.length === 0 ? (
                    <p className="p-5 text-soft">Aucun client ne porte ce nom.</p>
                ) : (
                    <>
                        <div aria-hidden className={`hidden md:grid ${CLIENT_COLUMNS} gap-x-6 px-5 py-2 text-sm text-soft border-b border-ink`}>
                            <span>Client</span>
                            <span>Téléphone</span>
                            <span className="text-right">En retard</span>
                            <span className="text-right">Doit en tout</span>
                        </div>
                        <ul className="divide-y divide-rule">
                            {rows.map((row) => (
                                <ClientRow
                                    key={row.client.id}
                                    {...row}
                                    isExpanded={row.client.id === expandedId}
                                    onToggle={() => setExpandedId(row.client.id === expandedId ? null : row.client.id)}
                                />
                            ))}
                        </ul>
                    </>
                )}
            </div>
        </>
    );
}
