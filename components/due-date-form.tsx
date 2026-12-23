import { useState } from "react";
import Button from "@/components/button";
import Field from "@/components/field";
import { useRefreshInvoices } from "@/hooks/use-refresh-invoices";
import { api, getErrorMessage } from "@/services/api";
import { useNoticeStore } from "@/store/notice-store";
import { Invoice } from "@/types/invoice";

type Props = {
    invoice: Invoice;
    onClose: () => void;
};

export default function DueDateForm({ invoice, onClose }: Props) {
    const refreshInvoices = useRefreshInvoices();
    const showNotice = useNoticeStore((state) => state.show);
    const [dueDate, setDueDate] = useState(invoice.due_date ?? "");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const inputId = `due_date_${invoice.id}`;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setSaving(true);

        try {
            await api.patch(`/invoices/${invoice.id}/due-date`, { due_date: dueDate || null });
        } catch (err) {
            setError(getErrorMessage(err, "Impossible de modifier l'échéance."));
            setSaving(false);
            return;
        }

        showNotice(dueDate ? "Échéance enregistrée." : "Échéance retirée.");
        refreshInvoices();
        onClose();
    }

    return (
        <form onSubmit={handleSubmit} className="mt-2 mb-3 p-4 bg-paper max-w-3xl space-y-4">
            <Field id={inputId} label="À payer avant le" hint="Laissez vide pour retirer l'échéance." error={error} className="sm:max-w-56">
                <input
                    id={inputId}
                    type="date"
                    autoFocus
                    min={invoice.issue_date}
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${inputId}_error` : undefined}
                    className="field"
                />
            </Field>
            <div className="flex gap-4">
                <Button type="submit" disabled={saving}>Enregistrer l&apos;échéance</Button>
                <Button variant="quiet" onClick={onClose}>Fermer</Button>
            </div>
        </form>
    );
}
