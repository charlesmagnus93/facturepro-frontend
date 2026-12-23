import { useState } from "react";
import Button from "@/components/button";
import Field from "@/components/field";
import { useRefreshInvoices } from "@/hooks/use-refresh-invoices";
import { formatAmount, isoDate } from "@/lib/format";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { api, getErrorMessage } from "@/services/api";
import { useNoticeStore } from "@/store/notice-store";
import { Invoice } from "@/types/invoice";

type Props = {
    invoice: Invoice;
    onClose: () => void;
};

export default function PaymentForm({ invoice, onClose }: Props) {
    const refreshInvoices = useRefreshInvoices();
    const showNotice = useNoticeStore((state) => state.show);
    const today = isoDate();
    const [amount, setAmount] = useState(String(invoice.remaining));
    const [paidOn, setPaidOn] = useState(today);
    const [method, setMethod] = useState("cash");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setSaving(true);

        try {
            await api.post(`/invoices/${invoice.id}/pay`, {
                amount: Number(amount),
                paid_on: paidOn,
                method,
            });
        } catch (err) {
            setError(getErrorMessage(err, "Impossible d'enregistrer le versement."));
            setSaving(false);
            return;
        }

        const remaining = invoice.remaining - Number(amount);
        showNotice(
            `Versement de ${formatAmount(Number(amount))} enregistré. ` +
                (remaining > 0 ? `Reste à payer : ${formatAmount(remaining)}.` : "La facture est soldée.")
        );
        refreshInvoices();
        onClose();
    }

    return (
        <form onSubmit={handleSubmit} className="mt-2 mb-3 p-4 bg-paper grid gap-4 sm:grid-cols-3 max-w-3xl">
            <Field id={`amount_${invoice.id}`} label="Montant reçu (FCFA)">
                <input
                    id={`amount_${invoice.id}`}
                    type="number"
                    autoFocus
                    required
                    min="0.01"
                    max={invoice.remaining}
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="field"
                />
            </Field>
            <Field id={`paid_on_${invoice.id}`} label="Reçu le">
                <input
                    id={`paid_on_${invoice.id}`}
                    type="date"
                    required
                    max={today}
                    value={paidOn}
                    onChange={(e) => setPaidOn(e.target.value)}
                    className="field"
                />
            </Field>
            <Field id={`method_${invoice.id}`} label="Moyen de paiement">
                <select
                    id={`method_${invoice.id}`}
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    className="field"
                >
                    {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
            </Field>
            {error && <p role="alert" className="sm:col-span-3 text-sm text-late">{error}</p>}
            <div className="sm:col-span-3 flex gap-4">
                <Button type="submit" disabled={saving}>Enregistrer le versement</Button>
                <Button variant="quiet" onClick={onClose}>Fermer</Button>
            </div>
        </form>
    );
}
