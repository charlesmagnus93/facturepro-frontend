import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, getErrorMessage } from "@/services/api";
import { Invoice } from "@/types/invoice";

type Props = {
    invoice: Invoice;
    onClose: () => void;
};

export default function DueDateForm({ invoice, onClose }: Props) {
    const queryClient = useQueryClient();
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
            queryClient.invalidateQueries({ queryKey: ["invoices"] });
            onClose();
        } catch (err) {
            setError(getErrorMessage(err, "Impossible de modifier l'échéance"));
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="print:hidden mt-3 flex flex-wrap items-center gap-2">
            <label htmlFor={inputId} className="text-sm text-gray-700">Échéance</label>
            <input
                id={inputId}
                type="date"
                min={invoice.issue_date}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="px-3 py-1.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm"
            />
            <button
                type="submit"
                disabled={saving}
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
            >
                Enregistrer
            </button>
            <button type="button" onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 px-2 py-2">
                Annuler
            </button>
            {error && <p role="alert" className="w-full text-sm text-red-600">{error}</p>}
        </form>
    );
}
