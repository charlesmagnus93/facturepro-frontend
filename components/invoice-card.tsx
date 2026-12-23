import { useState } from "react";
import { Invoice, Payment } from "@/types/invoice";
import StatusBadge from "./status-badge";
import { formatAmount, formatDate } from "@/lib/format";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { useRefreshInvoices } from "@/hooks/use-refresh-invoices";
import PaymentForm from "@/components/payment-form";
import { api, getErrorMessage } from "@/services/api";

type Props = {
    invoice: Invoice;
};

export default function InvoiceCard({ invoice }: Props) {
    const [error, setError] = useState("");
    const [addingPayment, setAddingPayment] = useState(false);
    const refreshInvoices = useRefreshInvoices();
    const isOpen = invoice.status !== "paid" && invoice.status !== "cancelled";

    async function removePayment(payment: Payment) {
        if (!window.confirm(`Supprimer le versement de ${formatAmount(payment.amount)} ?`)) return;
        setError("");
        try {
            await api.delete(`/invoices/${invoice.id}/payments/${payment.id}`);
            refreshInvoices();
        } catch (err) {
            setError(getErrorMessage(err, "Impossible de supprimer le versement"));
        }
    }

    async function cancelInvoice() {
        if (!window.confirm(`Annuler la facture ${invoice.invoice_number} ? Cette action est définitive.`)) return;
        setError("");
        try {
            await api.post(`/invoices/${invoice.id}/cancel`);
            refreshInvoices();
        } catch (err) {
            setError(getErrorMessage(err, "Impossible d'annuler la facture"));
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

            {invoice.payments.length > 0 && isOpen && (
                <p className="text-xs text-gray-500">
                    Reste à payer : {formatAmount(invoice.remaining)}
                </p>
            )}

            {invoice.due_date && isOpen && (
                <p className={`text-xs ${invoice.days_late > 0 ? "text-red-600 font-medium" : "text-gray-500"}`}>
                    Échéance {formatDate(invoice.due_date)}
                    {invoice.days_late > 0 && ` · ${invoice.days_late} j de retard`}
                </p>
            )}

            {invoice.payments.length > 0 && (
                <ul aria-label="Versements" className="mt-3 space-y-1">
                    {invoice.payments.map((payment) => (
                        <li key={payment.id} className="flex items-start justify-between gap-2 text-xs text-gray-600">
                            <span>
                                {formatDate(payment.paid_on)} · {formatAmount(payment.amount)}
                                {payment.method && ` · ${PAYMENT_METHODS[payment.method]}`}
                            </span>
                            <button onClick={() => removePayment(payment)} className="text-red-600 hover:text-red-700">
                                Supprimer
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {addingPayment && <PaymentForm invoice={invoice} onClose={() => setAddingPayment(false)} />}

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

                {isOpen && !addingPayment && (
                    <button
                        onClick={() => setAddingPayment(true)}
                        className="flex-1 text-center text-sm font-medium text-green-600 hover:text-green-700 bg-green-50 hover:bg-green-100 py-2 rounded-lg transition"
                    >
                        Ajouter un versement
                    </button>
                )}
            </div>

            {isOpen && invoice.payments.length === 0 && (
                <button
                    onClick={cancelInvoice}
                    className="mt-3 w-full text-center text-xs text-gray-500 hover:text-red-600 transition"
                >
                    Annuler la facture
                </button>
            )}
        </div>
    );
}
