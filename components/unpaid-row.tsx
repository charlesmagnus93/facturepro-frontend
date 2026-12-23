import { useState } from "react";
import { Invoice } from "@/types/invoice";
import { formatAmount, formatDate } from "@/lib/format";
import DueDateForm from "@/components/due-date-form";
import PaymentForm from "@/components/payment-form";
import { reminderMessage, whatsappLink } from "@/lib/reminder";

type Props = {
    invoice: Invoice;
};

export default function UnpaidRow({ invoice }: Props) {
    const [copyLabel, setCopyLabel] = useState("Copier le message");
    const [openForm, setOpenForm] = useState<"due-date" | "payment" | null>(null);
    const link = whatsappLink(invoice);

    async function copyMessage() {
        try {
            await navigator.clipboard.writeText(reminderMessage(invoice));
            setCopyLabel("Copié");
        } catch {
            setCopyLabel("Copie impossible");
        }
        setTimeout(() => setCopyLabel("Copier le message"), 2000);
    }

    return (
        <li className="p-4 sm:p-5 flex flex-col md:flex-row print:flex-row md:items-center gap-3 md:gap-6 break-inside-avoid">
            <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900">{invoice.client.name}</p>
                <p className="text-sm text-gray-500">
                    Facture n° {invoice.invoice_number}
                    {invoice.client.phone && ` · ${invoice.client.phone}`}
                </p>
                {openForm === "due-date" && <DueDateForm invoice={invoice} onClose={() => setOpenForm(null)} />}
                {openForm === "payment" && <PaymentForm invoice={invoice} onClose={() => setOpenForm(null)} />}
                {openForm === null && (
                    <div className="print:hidden mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-blue-600">
                        <button onClick={() => setOpenForm("payment")} className="hover:text-blue-700">
                            Ajouter un versement
                        </button>
                        <button onClick={() => setOpenForm("due-date")} className="hover:text-blue-700">
                            {invoice.due_date ? "Modifier l'échéance" : "Fixer l'échéance"}
                        </button>
                    </div>
                )}
            </div>

            <div className="md:text-right print:text-right">
                <p className="font-bold text-gray-900">{formatAmount(invoice.remaining)}</p>
                <p className={`text-sm ${invoice.days_late > 0 ? "text-red-600 font-medium" : "text-gray-500"}`}>
                    {invoice.due_date ? `Échéance ${formatDate(invoice.due_date)}` : "Sans échéance"}
                    {invoice.days_late > 0 && ` · ${invoice.days_late} j de retard`}
                </p>
            </div>

            <div className="flex gap-2 print:hidden">
                <button
                    onClick={copyMessage}
                    className="flex-1 md:flex-none text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-lg transition"
                >
                    {copyLabel}
                </button>
                {link && (
                    <a
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 md:flex-none text-center text-sm font-medium text-green-700 bg-green-50 hover:bg-green-100 px-3 py-2 rounded-lg transition"
                    >
                        WhatsApp
                    </a>
                )}
            </div>
        </li>
    );
}
