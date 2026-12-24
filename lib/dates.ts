/** Calculs sur des dates « 2027-01-18 », en UTC pour éviter tout décalage d'un jour. */

const DAY_MS = 24 * 60 * 60 * 1000;

export const MONTH_NAMES = [
    "janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

const toIso = (time: number) => new Date(time).toISOString().slice(0, 10);

export function addDays(date: string, days: number): string {
    return toIso(Date.parse(date) + days * DAY_MS);
}

/** Même jour `months` mois plus loin, ramené au dernier jour si le mois est plus court. */
export function addMonths(date: string, months: number): string {
    const [year, month, day] = date.split("-").map(Number);
    const lastDay = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
    return toIso(Date.UTC(year, month - 1 + months, Math.min(day, lastDay)));
}

/** Lit « 18/01/2027 » ou « 18012027 » ; `null` si ce n'est pas une date réelle. */
export function parseFrenchDate(text: string): string | null {
    const match = text.trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/) ?? text.trim().match(/^(\d{2})(\d{2})(\d{4})$/);
    if (!match) return null;

    const iso = `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
    const time = Date.parse(iso);
    // JavaScript accepte le 31/02 et le décale en mars.
    return !Number.isNaN(time) && toIso(time) === iso ? iso : null;
}

/** Semaines du mois de `date`, du lundi au dimanche, avec les jours voisins. */
export function monthDays(date: string): string[] {
    const first = `${date.slice(0, 8)}01`;
    const mondayOffset = (new Date(first).getUTCDay() + 6) % 7;
    const daysInMonth = Number(addDays(addMonths(first, 1), -1).slice(8));
    const cells = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;
    return Array.from({ length: cells }, (_, i) => addDays(first, i - mondayOffset));
}
