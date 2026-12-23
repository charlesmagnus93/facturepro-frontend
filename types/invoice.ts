export type InvoiceItem = {
    description: string;

    quantity: number;

    unit_price: number;
};

export type Invoice = {
    id: number;

    invoice_number: string;

    total_amount: number;

    amount_paid?: number;

    remaining: number;

    issue_date: string;

    due_date: string | null;

    days_late: number;

    client: { id: number; name: string; phone: string | null };

    status: string;
};