export function formatAmount(amount: number): string {
    return `${amount.toLocaleString("fr-FR")} FCFA`;
}

/** « 2027-01-05 » devient « 05/01/2027 », sans décalage de fuseau horaire. */
export function formatDate(isoDate: string): string {
    return isoDate.split("-").reverse().join("/");
}

/** Date du jour, ou dans `offset` jours, au format des champs de date. */
export function isoDate(offset = 0): string {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    return date.toISOString().slice(0, 10);
}
