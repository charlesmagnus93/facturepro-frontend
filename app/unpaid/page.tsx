"use client";

import { useState } from "react";
import Link from "next/link";
import Amount from "@/components/amount";
import Button, { buttonClass } from "@/components/button";
import OwedSummary from "@/components/owed-summary";
import Page from "@/components/page";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import UnpaidRow from "@/components/unpaid-row";
import { useSenderName, useUnpaidInvoices } from "@/hooks/queries";
import { useAuth } from "@/hooks/use-auth";
import { isLate, sumRemaining } from "@/lib/invoices";
import { Invoice } from "@/types/invoice";

type Order = "late" | "amount";

export default function UnpaidPage() {
    useAuth();

    const sender = useSenderName();
    const { data: unpaid, error, refetch } = useUnpaidInvoices();
    const [order, setOrder] = useState<Order>("late");

    // L'API trie déjà par échéance ; le tri par montant se fait ici.
    const sorted =
        order === "amount" ? unpaid && [...unpaid].sort((a, b) => b.remaining - a.remaining) : unpaid;

    return (
        <Page
            title="Impayés"
            description={`${sender && `${sender}, situation`} au ${new Date().toLocaleDateString("fr-FR")}`}
            action={
                sorted && sorted.length > 0 && (
                    <Button variant="secondary" onClick={() => window.print()} className="print:hidden">
                        Imprimer la liste
                    </Button>
                )
            }
        >
            {error ? (
                <ErrorState message="Impossible d'afficher les impayés." onRetry={refetch} />
            ) : !sorted ? (
                <LoadingState />
            ) : sorted.length === 0 ? (
                <EmptyState title="Aucun impayé" text="Aucun client ne vous doit d'argent. Les factures à encaisser apparaîtront ici.">
                    <Link href="/invoices/new" className={buttonClass()}>Ajouter une facture</Link>
                </EmptyState>
            ) : (
                <>
                    <OwedSummary unpaid={sorted} />

                    <div className="print:hidden flex flex-wrap items-center justify-between gap-3 mb-6">
                        <p className="text-sm text-soft max-w-prose">
                            « Relancer » ouvre WhatsApp avec le message prêt. Vous le relisez et l&apos;envoyez vous-même.
                        </p>
                        <label className="flex items-center gap-2 text-sm font-medium">
                            Trier par
                            <select value={order} onChange={(e) => setOrder(e.target.value as Order)} className="field w-auto">
                                <option value="late">Retard</option>
                                <option value="amount">Montant</option>
                            </select>
                        </label>
                    </div>

                    <UnpaidGroup title="En retard" invoices={sorted.filter(isLate)} sender={sender} />
                    <UnpaidGroup title="Pas encore en retard" invoices={sorted.filter((i) => !isLate(i))} sender={sender} />
                </>
            )}
        </Page>
    );
}

function UnpaidGroup({ title, invoices, sender }: { title: string; invoices: Invoice[]; sender: string }) {
    if (invoices.length === 0) return null;

    return (
        <section className="mb-8">
            <h2 className="text-lg font-semibold mb-2">{title}</h2>
            <div className="bg-white border border-rule">
                <ul className="divide-y divide-rule">
                    {invoices.map((invoice) => (
                        <UnpaidRow key={invoice.id} invoice={invoice} sender={sender} />
                    ))}
                </ul>
                <p className="ledger-rule flex justify-between gap-4 px-4 sm:px-5 py-3 font-semibold">
                    <span>Total</span>
                    <Amount value={sumRemaining(invoices)} className="font-display text-lg md:mr-48 print:mr-0" />
                </p>
            </div>
        </section>
    );
}
