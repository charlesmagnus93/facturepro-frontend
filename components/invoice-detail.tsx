import { useState } from "react";
import Amount from "@/components/amount";
import Button from "@/components/button";
import ConfirmDialog from "@/components/confirm-dialog";
import InvoiceActions from "@/components/invoice-actions";
import ReminderLink from "@/components/reminder-link";
import { useRefreshInvoices } from "@/hooks/use-refresh-invoices";
import { formatAmount, formatDate } from "@/lib/format";
import { isOpen } from "@/lib/invoices";
import { PAYMENT_METHODS } from "@/lib/payment-methods";
import { api, getErrorMessage } from "@/services/api";
import { useNoticeStore } from "@/store/notice-store";
import { Invoice, Payment } from "@/types/invoice";

type Props = {
    invoice: Invoice;
    sender: string;
};

export default function InvoiceDetail({ invoice, sender }: Props) {
    const refreshInvoices = useRefreshInvoices();
    const showNotice = useNoticeStore((state) => state.show);
    const [error, setError] = useState("");
    const [downloading, setDownloading] = useState(false);
    const [toRemove, setToRemove] = useState<Payment | null>(null);
    const [cancelling, setCancelling] = useState(false);

    async function downloadPdf() {
        setError("");
        setDownloading(true);
        try {
            const response = await api.get(`/invoices/${invoice.id}/pdf`, { responseType: "blob" });
            const url = URL.createObjectURL(response.data);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${invoice.invoice_number}.pdf`;
            link.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            setError(getErrorMessage(err, "Impossible de télécharger le PDF."));
        } finally {
            setDownloading(false);
        }
    }

    async function removePayment(payment: Payment) {
        setError("");
        try {
            await api.delete(`/invoices/${invoice.id}/payments/${payment.id}`);
            showNotice(`Versement de ${formatAmount(payment.amount)} supprimé.`);
            refreshInvoices();
        } catch (err) {
            setError(getErrorMessage(err, "Impossible de supprimer le versement."));
        }
    }

    async function cancelInvoice() {
        setError("");
        try {
            await api.post(`/invoices/${invoice.id}/cancel`);
            showNotice(`Facture ${invoice.invoice_number} annulée.`);
            refreshInvoices();
        } catch (err) {
            setError(getErrorMessage(err, "Impossible d'annuler la facture."));
        }
    }

    return (
        <div className="px-4 sm:px-5 pt-4 pb-5 border-t border-rule space-y-5">
            <div className="grid gap-x-12 gap-y-5 md:grid-cols-2">
                <section>
                    <h3 className="font-semibold mb-1">Articles ou services</h3>
                    <ul className="divide-y divide-rule text-sm">
                        {invoice.items.map((item) => (
                            <li key={item.id} className="flex justify-between gap-4 py-2">
                                <span>
                                    {item.description}
                                    <span className="block text-soft">
                                        {item.quantity.toLocaleString("fr-FR")} × {formatAmount(item.unit_price)}
                                    </span>
                                </span>
                                <Amount value={item.total_price} />
                            </li>
                        ))}
                    </ul>
                    <p className="text-sm text-soft mt-1">
                        Facture du {formatDate(invoice.issue_date)}
                        {invoice.due_date && `, à payer avant le ${formatDate(invoice.due_date)}`}
                    </p>
                </section>

                <section>
                    <h3 className="font-semibold mb-1">Versements</h3>
                    {invoice.payments.length === 0 ? (
                        <p className="text-sm text-soft py-2">Aucun versement reçu.</p>
                    ) : (
                        <ul className="divide-y divide-rule text-sm">
                            {invoice.payments.map((payment) => (
                                <li key={payment.id} className="flex items-center justify-between gap-4">
                                    <span>
                                        {formatDate(payment.paid_on)}
                                        {payment.method && <span className="block text-soft">{PAYMENT_METHODS[payment.method]}</span>}
                                    </span>
                                    <span className="flex items-center gap-4">
                                        <Amount value={payment.amount} />
                                        <Button
                                            variant="danger"
                                            onClick={() => setToRemove(payment)}
                                            aria-label={`Supprimer le versement de ${formatAmount(payment.amount)}`}
                                        >
                                            Supprimer
                                        </Button>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                    {invoice.status !== "cancelled" && (
                        <p className="ledger-rule flex justify-between gap-4 pt-2 mt-1 font-semibold">
                            <span>Reste à payer</span>
                            <Amount value={invoice.remaining} />
                        </p>
                    )}
                </section>
            </div>

            {error && <p role="alert" className="text-late">{error}</p>}

            <div className="flex flex-wrap gap-3">
                <Button variant="secondary" onClick={downloadPdf} disabled={downloading}>
                    {downloading ? "Téléchargement…" : "Télécharger le PDF"}
                </Button>
                {isOpen(invoice) && (
                    <div><ReminderLink invoice={invoice} sender={sender} /></div>
                )}
            </div>

            {isOpen(invoice) && (
                <InvoiceActions invoice={invoice} sender={sender}>
                    {invoice.payments.length === 0 && (
                        <Button variant="danger" onClick={() => setCancelling(true)}>Annuler la facture</Button>
                    )}
                </InvoiceActions>
            )}

            {toRemove && (
                <ConfirmDialog
                    title={`Supprimer le versement de ${formatAmount(toRemove.amount)} ?`}
                    text="Ce montant sera de nouveau à payer."
                    confirmLabel="Supprimer le versement"
                    cancelLabel="Garder le versement"
                    onConfirm={() => removePayment(toRemove)}
                    onClose={() => setToRemove(null)}
                />
            )}
            {cancelling && (
                <ConfirmDialog
                    title={`Annuler la facture ${invoice.invoice_number} ?`}
                    text="Elle ne sera plus à encaisser. Vous ne pourrez pas la rétablir."
                    confirmLabel="Oui, annuler la facture"
                    cancelLabel="Garder la facture"
                    onConfirm={cancelInvoice}
                    onClose={() => setCancelling(false)}
                />
            )}
        </div>
    );
}
