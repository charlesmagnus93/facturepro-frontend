import { useState } from "react";
import { api, getErrorMessage } from "@/services/api";
import { useRefreshInvoices } from "@/hooks/use-refresh-invoices";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { Invoice } from "@/types/invoice";

type Props = {
    invoice: Invoice;
    onClose: () => void;
};

const fieldClass =
    "w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm";

export default function PaymentForm({ invoice, onClose }: Props) {
    const refreshInvoices = useRefreshInvoices();
    const today = new Date().toISOString().slice(0, 10);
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
            refreshInvoices();
            onClose();
        } catch (err) {
            setError(getErrorMessage(err, "Impossible d'enregistrer le versement"));
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="print:hidden mt-3 space-y-3">
            <div className="grid grid-cols-2 gap-3">
                <div>
                    <label htmlFor={`amount_${invoice.id}`} className="block text-xs text-gray-700 mb-1">Montant reçu (FCFA)</label>
                    <input
                        id={`amount_${invoice.id}`}
                        type="number"
                        required
                        min="0.01"
                        max={invoice.remaining}
                        step="any"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className={fieldClass}
                    />
                </div>
                <div>
                    <label htmlFor={`paid_on_${invoice.id}`} className="block text-xs text-gray-700 mb-1">Reçu le</label>
                    <input
                        id={`paid_on_${invoice.id}`}
                        type="date"
                        required
                        max={today}
                        value={paidOn}
                        onChange={(e) => setPaidOn(e.target.value)}
                        className={fieldClass}
                    />
                </div>
            </div>
            <div>
                <label htmlFor={`method_${invoice.id}`} className="block text-xs text-gray-700 mb-1">Moyen de paiement</label>
                <select
                    id={`method_${invoice.id}`}
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
                    className={fieldClass}
                >
                    {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                    ))}
                </select>
            </div>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-2">
                <button
                    type="submit"
                    disabled={saving}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
                >
                    Enregistrer
                </button>
                <button type="button" onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 px-2 py-2">
                    Fermer
                </button>
            </div>
        </form>
    );
}
