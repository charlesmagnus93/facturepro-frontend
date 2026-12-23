import { useState } from "react";
import { Invoice } from "@/types/invoice";
import StatusBadge from "./status-badge";
import { formatAmount, formatDate } from "@/lib/format";
import { api, getErrorMessage } from "@/services/api";

type Props = {
    invoice: Invoice;
};

export default function InvoiceCard({ invoice }: Props) {
    const [error, setError] = useState("");

    async function markAsPaid() {
        setError("");
        const remaining = invoice.total_amount - (invoice.amount_paid || 0);
        try {
            await api.post(`/invoices/${invoice.id}/pay`, { amount: remaining });
            window.location.reload();
        } catch (err) {
            setError(getErrorMessage(err, "Impossible d'enregistrer le paiement"));
        }
    }

    async function downloadPdf() {
        const response = await api.get(`/invoices/${invoice.id}/pdf`, {
            responseType: "blob",
        });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.download = `${invoice.invoice_number}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
    }

    return (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:shadow-md transition">
            <div className="flex items-start justify-between mb-3">
                <div>
                    <h3 className="font-semibold text-gray-900">{invoice.invoice_number}</h3>
                    <p className="text-sm text-gray-500">{invoice.client.name}</p>
                </div>
                <StatusBadge status={invoice.status} />
            </div>

            <p className="text-2xl font-bold text-gray-900 mb-1">
                {invoice.total_amount.toLocaleString("fr-FR")} <span className="text-sm font-normal text-gray-500">FCFA</span>
            </p>

            {(invoice.amount_paid ?? 0) > 0 && invoice.status !== "paid" && (
                <p className="text-xs text-gray-500">
                    Payé: {formatAmount(invoice.amount_paid ?? 0)}
                </p>
            )}

            {invoice.due_date && invoice.status !== "paid" && (
                <p className={`text-xs ${invoice.days_late > 0 ? "text-red-600 font-medium" : "text-gray-500"}`}>
                    Échéance {formatDate(invoice.due_date)}
                    {invoice.days_late > 0 && ` · ${invoice.days_late} j de retard`}
                </p>
            )}

            {error && (
                <p role="alert" className="text-xs text-red-600 mt-2">{error}</p>
            )}

            <div className="flex gap-2 mt-4 pt-4 border-t border-gray-50">
                <button
                    onClick={downloadPdf}
                    className="flex-1 text-center text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 py-2 rounded-lg transition"
                >
                    PDF
                </button>

                {invoice.status !== "paid" && (
                    <button
                        onClick={markAsPaid}
                        className="flex-1 text-center text-sm font-medium text-green-600 hover:text-green-700 bg-green-50 hover:bg-green-100 py-2 rounded-lg transition"
                    >
                        Marquer Payée
                    </button>
                )}
            </div>
        </div>
    );
}
