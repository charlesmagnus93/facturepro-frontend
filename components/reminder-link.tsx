import Link from "next/link";
import { buttonClass } from "@/components/button";
import { whatsappLink } from "@/lib/reminder";
import { Invoice } from "@/types/invoice";

type Props = {
    invoice: Invoice;
    sender: string;
};

/** Ouvre WhatsApp avec la relance prête, ou mène au client s'il n'a pas de numéro. */
export default function ReminderLink({ invoice, sender }: Props) {
    const link = whatsappLink(invoice, sender);

    if (!link) {
        return (
            <Link href={`/clients?client=${invoice.client.id}`} className={`${buttonClass("secondary")} w-full`}>
                Ajouter un numéro
                <span className="sr-only"> pour {invoice.client.name}</span>
            </Link>
        );
    }

    return (
        <a href={link} target="_blank" rel="noopener noreferrer" className={`${buttonClass(invoice.days_late > 0 ? "primary" : "secondary")} w-full`}>
            Relancer
            <span className="sr-only"> {invoice.client.name} sur WhatsApp</span>
        </a>
    );
}
