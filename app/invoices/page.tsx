"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { buttonClass } from "@/components/button";
import InvoiceRow, { INVOICE_COLUMNS } from "@/components/invoice-row";
import Page from "@/components/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { useInvoices, useSenderName } from "@/hooks/queries";
import { useAuth } from "@/hooks/use-auth";
import { isLate, isOpen } from "@/lib/invoices";
import { Invoice } from "@/types/invoice";

const filters: { label: string; matches: (invoice: Invoice) => boolean }[] = [
    { label: "Toutes", matches: () => true },
    { label: "En retard", matches: isLate },
    { label: "Pas encore en retard", matches: (invoice) => isOpen(invoice) && !isLate(invoice) },
    { label: "Payées", matches: (invoice) => invoice.status === "paid" },
    { label: "Annulées", matches: (invoice) => invoice.status === "cancelled" },
];

export default function InvoicesPage() {
    useAuth();

    return (
        <Page
            title="Factures"
            action={<Link href="/invoices/new" className={buttonClass()}>Ajouter une facture</Link>}
        >
            {/* useSearchParams impose cette limite pour le rendu statique. */}
            <Suspense fallback={<LoadingState />}>
                <InvoiceList />
            </Suspense>
        </Page>
    );
}

function InvoiceList() {
    const sender = useSenderName();
    const { data: invoices, error, refetch } = useInvoices();
    const requestedId = Number(useSearchParams().get("facture"));
    const [expandedId, setExpandedId] = useState<number | null>(requestedId || null);
    const [filter, setFilter] = useState(filters[0]);
    const [search, setSearch] = useState("");

    if (error) return <ErrorState message="Impossible d'afficher les factures." onRetry={refetch} />;
    if (!invoices) return <LoadingState />;

    if (invoices.length === 0) {
        return (
            <EmptyState title="Aucune facture" text="Commencez par une facture que l'on vous doit encore, même si elle a déjà été envoyée." />
        );
    }

    const needle = search.trim().toLowerCase();
    const shown = invoices.filter(
        (invoice) =>
            filter.matches(invoice) &&
            `${invoice.invoice_number} ${invoice.client.name}`.toLowerCase().includes(needle)
    );

    return (
        <>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
                <div role="group" aria-label="Filtrer les factures" className="flex overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0 py-1">
                    {filters.map((option) => (
                        <button
                            key={option.label}
                            onClick={() => setFilter(option)}
                            aria-pressed={option === filter}
                            className={`min-h-11 px-3 text-sm font-medium whitespace-nowrap border-b-4 -outline-offset-2 ${
                                option === filter ? "border-brand" : "border-transparent text-soft hover:text-ink"
                            }`}
                        >
                            {option.label} ({invoices.filter(option.matches).length})
                        </button>
                    ))}
                </div>
                <input
                    type="search"
                    aria-label="Rechercher une facture"
                    placeholder="Numéro ou client"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="field md:max-w-64"
                />
            </div>

            <div className="bg-white border border-rule">
                <div aria-hidden className={`hidden ${INVOICE_COLUMNS} px-5 py-2 text-sm text-soft border-b border-ink`}>
                    <span>Numéro</span>
                    <span>Client</span>
                    <span>Échéance</span>
                    <span>État</span>
                    <span className="text-right">Total</span>
                    <span className="text-right">Reste à payer</span>
                    <span />
                </div>
                {shown.length === 0 ? (
                    <p className="p-5 text-soft">Aucune facture ne correspond à cette recherche.</p>
                ) : (
                    <ul className="divide-y divide-rule">
                        {shown.map((invoice) => (
                            <InvoiceRow
                                key={invoice.id}
                                invoice={invoice}
                                sender={sender}
                                isExpanded={invoice.id === expandedId}
                                onToggle={() => setExpandedId(invoice.id === expandedId ? null : invoice.id)}
                            />
                        ))}
                    </ul>
                )}
            </div>
        </>
    );
}
