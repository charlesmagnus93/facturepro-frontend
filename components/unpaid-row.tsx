import Amount from "@/components/amount";
import InvoiceActions from "@/components/invoice-actions";
import ReminderLink from "@/components/reminder-link";
import { formatDate } from "@/lib/format";
import { daysLateLabel } from "@/lib/invoices";
import { Invoice } from "@/types/invoice";

type Props = {
    invoice: Invoice;
    sender: string;
    /** Sans les actions secondaires, pour l'accueil. */
    compact?: boolean;
};

export default function UnpaidRow({ invoice, sender, compact }: Props) {
    return (
        <li className="px-4 sm:px-5 py-3 break-inside-avoid">
            <div className="grid grid-cols-[1fr_auto] md:grid-cols-[1fr_11rem_10rem_10.5rem] print:grid-cols-[1fr_11rem_10rem] items-center gap-x-6 gap-y-1">
                <div className="min-w-0">
                    <p className="font-semibold">{invoice.client.name}</p>
                    <p className="text-sm text-soft">N° {invoice.invoice_number}</p>
                </div>

                <Amount
                    value={invoice.remaining}
                    className="text-right text-lg font-semibold font-display md:order-3 print:order-3 self-start md:self-center"
                />

                <div className="text-sm md:order-2 print:order-2">
                    {invoice.days_late > 0 && (
                        <p className="text-late font-semibold">{daysLateLabel(invoice.days_late)}</p>
                    )}
                    <p className="text-soft">
                        {invoice.due_date ? `Échéance ${formatDate(invoice.due_date)}` : "Sans échéance"}
                    </p>
                </div>

                <div className="print:hidden md:order-4">
                    <ReminderLink invoice={invoice} sender={sender} />
                </div>
            </div>

            {!compact && <InvoiceActions invoice={invoice} sender={sender} />}
        </li>
    );
}
