export const PAYMENT_METHODS = {
    cash: "Espèces",
    mixx: "Mixx by Yas (T-Money)",
    flooz: "Flooz",
    transfer: "Virement",
    cheque: "Chèque",
    other: "Autre",
} as const;

export type PaymentMethod = keyof typeof PAYMENT_METHODS;
