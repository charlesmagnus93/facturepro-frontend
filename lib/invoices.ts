import { Invoice } from "@/types/invoice";

export const isOpen = (invoice: Invoice) =>
    invoice.status !== "paid" && invoice.status !== "cancelled";

export const isLate = (invoice: Invoice) => isOpen(invoice) && invoice.days_late > 0;

export const sumRemaining = (invoices: Invoice[]) =>
    invoices.reduce((sum, invoice) => sum + invoice.remaining, 0);

export function daysLateLabel(days: number): string {
    return `${days} ${days > 1 ? "jours" : "jour"} de retard`;
}

export function statusLabel(invoice: Invoice): { text: string; className: string } {
    if (invoice.status === "cancelled") return { text: "Annulée", className: "text-soft line-through" };
    if (invoice.status === "paid") return { text: "Payée", className: "text-brand" };
    if (isLate(invoice)) return { text: daysLateLabel(invoice.days_late), className: "text-late font-semibold" };
    if (invoice.status === "partially_paid") return { text: "Payée en partie", className: "text-partial" };
    return { text: "À payer", className: "text-ink" };
}
