export function formatAmount(amount: number): string {
    return `${amount.toLocaleString("fr-FR")} FCFA`;
}

/** « 2027-01-05 » devient « 05/01/2027 », sans décalage de fuseau horaire. */
export function formatDate(isoDate: string): string {
    return isoDate.split("-").reverse().join("/");
}
