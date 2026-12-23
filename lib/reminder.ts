import { Invoice } from "@/types/invoice";
import { formatAmount, formatDate } from "@/lib/format";

const TOGO_PREFIX = "228";
const TOGO_LOCAL_LENGTH = 8;

export function reminderMessage(invoice: Invoice, sender: string): string {
    const isPartlyPaid = (invoice.amount_paid ?? 0) > 0;
    const subject = isPartlyPaid
        ? `le solde de ${formatAmount(invoice.remaining)} de la facture n° ${invoice.invoice_number}`
        : `la facture n° ${invoice.invoice_number} de ${formatAmount(invoice.remaining)}`;
    const due = invoice.due_date && formatDate(invoice.due_date);

    const body =
        due && invoice.days_late === 0
            ? `nous vous rappelons que ${subject} est à payer avant le ${due}.`
            : `sauf erreur de notre part, ${subject}${due ? `, à payer avant le ${due},` : ""} ` +
              "reste à régler. Pouvez-vous nous indiquer la date de paiement ?";

    return `Bonjour ${invoice.client.name}, ${body} Merci.${sender && `\n${sender}`}`;
}

/** Lien WhatsApp avec le message prêt, ou `null` si le client n'a pas de numéro. */
export function whatsappLink(invoice: Invoice, sender: string): string | null {
    let digits = (invoice.client.phone ?? "").replace(/\D/g, "").replace(/^00/, "");
    if (!digits) return null;
    if (digits.length === TOGO_LOCAL_LENGTH) digits = TOGO_PREFIX + digits;

    return `https://wa.me/${digits}?text=${encodeURIComponent(reminderMessage(invoice, sender))}`;
}
