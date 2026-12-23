import { useState } from "react";
import Button from "@/components/button";
import DueDateForm from "@/components/due-date-form";
import PaymentForm from "@/components/payment-form";
import { reminderMessage } from "@/lib/reminder";
import { Invoice } from "@/types/invoice";

type Props = {
    invoice: Invoice;
    sender: string;
    /** Actions propres à l'écran, ajoutées à la suite. */
    children?: React.ReactNode;
};

/** Actions d'une facture encore à encaisser, avec leurs formulaires. */
export default function InvoiceActions({ invoice, sender, children }: Props) {
    const [openForm, setOpenForm] = useState<"payment" | "due-date" | null>(null);
    const [copyLabel, setCopyLabel] = useState("Copier la relance");

    async function copyMessage() {
        try {
            await navigator.clipboard.writeText(reminderMessage(invoice, sender));
            setCopyLabel("Relance copiée");
        } catch {
            setCopyLabel("Copie impossible");
        }
        setTimeout(() => setCopyLabel("Copier la relance"), 2000);
    }

    const toggle = (form: "payment" | "due-date") => setOpenForm(openForm === form ? null : form);

    return (
        <div className="print:hidden">
            <div className="flex flex-wrap gap-x-5">
                <Button variant="quiet" aria-expanded={openForm === "payment"} onClick={() => toggle("payment")}>
                    Versement reçu
                </Button>
                <Button variant="quiet" aria-expanded={openForm === "due-date"} onClick={() => toggle("due-date")}>
                    {invoice.due_date ? "Changer l'échéance" : "Fixer l'échéance"}
                </Button>
                <Button variant="quiet" onClick={copyMessage} className="max-sm:hidden">
                    <span aria-live="polite">{copyLabel}</span>
                </Button>
                {children}
            </div>
            {openForm === "payment" && <PaymentForm invoice={invoice} onClose={() => setOpenForm(null)} />}
            {openForm === "due-date" && <DueDateForm invoice={invoice} onClose={() => setOpenForm(null)} />}
        </div>
    );
}
