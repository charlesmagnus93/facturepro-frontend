import Amount from "@/components/amount";
import InvoiceDetail from "@/components/invoice-detail";
import { formatDate } from "@/lib/format";
import { statusLabel } from "@/lib/invoices";
import { Invoice } from "@/types/invoice";

type Props = {
    invoice: Invoice;
    sender: string;
    isExpanded: boolean;
    onToggle: () => void;
};

/** Colonnes partagées avec l'en-tête de la liste. */
export const INVOICE_COLUMNS = "md:grid md:grid-cols-[1.2fr_1.6fr_1fr_1.2fr_1fr_1fr_1.25rem] md:gap-x-5";

export default function InvoiceRow({ invoice, sender, isExpanded, onToggle }: Props) {
    const status = statusLabel(invoice);
    const detailId = `invoice_${invoice.id}`;

    return (
        <li>
            <button
                onClick={onToggle}
                aria-expanded={isExpanded}
                aria-controls={detailId}
                className={`w-full text-left px-4 sm:px-5 py-3 min-h-14 items-center grid grid-cols-[1fr_auto] gap-x-4 -outline-offset-2 hover:bg-brand-tint ${INVOICE_COLUMNS} ${isExpanded ? "bg-brand-tint" : ""}`}
            >
                <span className="order-3 md:order-none text-sm text-soft md:text-ink break-words min-w-0">{invoice.invoice_number}</span>
                <span className="order-1 md:order-none font-semibold min-w-0">{invoice.client.name}</span>
                <span className="hidden md:block text-sm text-soft">
                    {invoice.due_date ? formatDate(invoice.due_date) : "Sans échéance"}
                </span>
                <span className={`order-4 md:order-none text-sm text-right md:text-left ${status.className}`}>{status.text}</span>
                <Amount value={invoice.total_amount} className="order-2 md:order-none text-right font-semibold md:font-normal" />
                <span className="hidden md:block text-right font-semibold">
                    {invoice.status === "cancelled" ? "" : <Amount value={invoice.remaining} />}
                </span>
                <svg aria-hidden viewBox="0 0 20 20" className={`hidden md:block w-5 h-5 text-soft ${isExpanded ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2}>
                    <path d="M5 8l5 5 5-5" />
                </svg>
            </button>
            <div id={detailId}>{isExpanded && <InvoiceDetail invoice={invoice} sender={sender} />}</div>
        </li>
    );
}
