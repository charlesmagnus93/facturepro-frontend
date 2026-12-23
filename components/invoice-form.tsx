"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Amount from "@/components/amount";
import Button from "@/components/button";
import ClientForm from "@/components/client-form";
import Field from "@/components/field";
import InvoiceItemRow, { ItemDraft } from "@/components/invoice-item-row";
import { useClients } from "@/hooks/queries";
import { useRefreshInvoices } from "@/hooks/use-refresh-invoices";
import { isoDate } from "@/lib/format";
import { api, getErrorMessage } from "@/services/api";
import { useNoticeStore } from "@/store/notice-store";
import { Invoice } from "@/types/invoice";

const emptyItem: ItemDraft = { description: "", quantity: "1", unit_price: "" };

/** Délais de paiement proposés, comptés depuis la date de la facture. */
const DUE_SHORTCUTS = [15, 30];
const DAY_MS = 24 * 60 * 60 * 1000;

function addDays(date: string, days: number): string {
    return new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);
}

export default function InvoiceForm() {
    const router = useRouter();
    const refreshInvoices = useRefreshInvoices();
    const showNotice = useNoticeStore((state) => state.show);
    const { data: clients, error: clientsError, refetch } = useClients();

    const [clientId, setClientId] = useState("");
    const [addingClient, setAddingClient] = useState(false);
    const [items, setItems] = useState([emptyItem]);
    const [invoiceNumber, setInvoiceNumber] = useState("");
    const [issueDate, setIssueDate] = useState(isoDate());
    const [dueDate, setDueDate] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const showClientForm = addingClient || clients?.length === 0;
    const total = items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.unit_price), 0);

    function updateItem(index: number, field: keyof ItemDraft, value: string) {
        setItems(items.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");

        if (!clientId) {
            setError("Choisissez un client.");
            return;
        }

        setSubmitting(true);

        try {
            const { data: invoice } = await api.post<Invoice>("/invoices/", {
                client_id: Number(clientId),
                items: items.map((item) => ({
                    description: item.description.trim(),
                    quantity: Number(item.quantity),
                    unit_price: Number(item.unit_price),
                })),
                invoice_number: invoiceNumber.trim() || undefined,
                issue_date: issueDate,
                due_date: dueDate || undefined,
            });
            refreshInvoices();
            showNotice(`Facture ${invoice.invoice_number} ajoutée.`);
            router.push(`/invoices?facture=${invoice.id}`);
        } catch (err) {
            setError(getErrorMessage(err, "Impossible d'ajouter la facture."));
            setSubmitting(false);
        }
    }

    return (
        <div className="bg-white border border-rule p-4 sm:p-6 max-w-4xl">
            {/* Hors du formulaire de facture : l'ajout d'un client a le sien. */}
            <section className="pb-6 mb-6 border-b border-rule">
                {!showClientForm && (
                    <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
                        <Field id="client_id" label="Client" className="w-full sm:w-80">
                            <select id="client_id" className="field" value={clientId} onChange={(e) => setClientId(e.target.value)}>
                                <option value="">Choisir un client</option>
                                {clients?.map((client) => (
                                    <option key={client.id} value={client.id}>{client.name}</option>
                                ))}
                            </select>
                        </Field>
                        <Button variant="quiet" onClick={() => setAddingClient(true)}>Ajouter un client</Button>
                    </div>
                )}
                {clientsError && (
                    <p role="alert" className="text-sm text-late mt-2">
                        Impossible de charger les clients.{" "}
                        <Button variant="quiet" onClick={() => refetch()}>Réessayer</Button>
                    </p>
                )}
                {showClientForm && (
                    <>
                        <h2 className="text-lg font-semibold mb-3">Nouveau client</h2>
                        <ClientForm
                            onSaved={(client) => {
                                setClientId(String(client.id));
                                setAddingClient(false);
                            }}
                            onClose={clients?.length ? () => setAddingClient(false) : undefined}
                        />
                    </>
                )}
            </section>

            <form onSubmit={handleSubmit}>
                <div className="grid gap-4 sm:grid-cols-3 mb-6">
                    <Field id="invoice_number" label="Numéro de facture" hint="Laissez vide pour un numéro automatique.">
                        <input
                            id="invoice_number"
                            className="field"
                            maxLength={50}
                            value={invoiceNumber}
                            onChange={(e) => setInvoiceNumber(e.target.value)}
                        />
                    </Field>
                    <Field id="issue_date" label="Date de la facture">
                        <input
                            id="issue_date"
                            type="date"
                            required
                            className="field"
                            value={issueDate}
                            onChange={(e) => setIssueDate(e.target.value)}
                        />
                    </Field>
                    <div>
                        <Field id="due_date" label="À payer avant le">
                            <input
                                id="due_date"
                                type="date"
                                min={issueDate}
                                className="field"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                            />
                        </Field>
                        <div className="flex gap-4">
                            {DUE_SHORTCUTS.map((days) => (
                                <Button key={days} variant="quiet" disabled={!issueDate} onClick={() => setDueDate(addDays(issueDate, days))}>
                                    {days} jours
                                </Button>
                            ))}
                        </div>
                    </div>
                </div>

                <h2 className="text-lg font-semibold">Articles ou services</h2>
                <ul className="mt-2">
                    {items.map((item, index) => (
                        <InvoiceItemRow
                            key={index}
                            item={item}
                            index={index}
                            canRemove={items.length > 1}
                            onChange={(field, value) => updateItem(index, field, value)}
                            onRemove={() => setItems(items.filter((_, i) => i !== index))}
                        />
                    ))}
                </ul>
                <Button variant="quiet" onClick={() => setItems([...items, emptyItem])}>Ajouter une ligne</Button>

                <div className="ledger-rule mt-4 pt-4 flex flex-wrap items-center justify-between gap-4">
                    <p className="font-display text-2xl font-bold">
                        Total <Amount value={total} className="ml-2" />
                    </p>
                    <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
                        {submitting ? "Ajout…" : "Ajouter la facture"}
                    </Button>
                </div>
                {error && <p role="alert" className="mt-3 text-late">{error}</p>}
            </form>
        </div>
    );
}
