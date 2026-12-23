import { Invoice } from "@/types/invoice";
import { formatAmount, formatDate } from "@/lib/format";

const TOGO_PREFIX = "228";
const TOGO_LOCAL_LENGTH = 8;

export function reminderMessage(invoice: Invoice): string {
    const due = invoice.due_date ? `, prévue le ${formatDate(invoice.due_date)},` : "";
    const balance =
        (invoice.amount_paid ?? 0) > 0
            ? `le solde de ${formatAmount(invoice.remaining)} de la facture n° ${invoice.invoice_number}`
            : `la facture n° ${invoice.invoice_number} de ${formatAmount(invoice.remaining)}`;

    return (
        `Bonjour ${invoice.client.name}, sauf erreur de notre part, ${balance}${due} ` +
        "reste à régler. Pouvez-vous nous indiquer la date de paiement ? Merci."
    );
}

/** Lien WhatsApp avec le message prêt, ou `null` si le client n'a pas de numéro. */
export function whatsappLink(invoice: Invoice): string | null {
    let digits = (invoice.client.phone ?? "").replace(/\D/g, "").replace(/^00/, "");
    if (!digits) return null;
    if (digits.length === TOGO_LOCAL_LENGTH) digits = TOGO_PREFIX + digits;

    return `https://wa.me/${digits}?text=${encodeURIComponent(reminderMessage(invoice))}`;
}
