import Amount from "@/components/amount";
import { isLate, sumRemaining } from "@/lib/invoices";
import { Invoice } from "@/types/invoice";

/** Total dû et part en retard, à l'échelle sur une seule barre. */
export default function OwedSummary({ unpaid }: { unpaid: Invoice[] }) {
    const total = sumRemaining(unpaid);
    const late = sumRemaining(unpaid.filter(isLate));
    const latePercent = total > 0 ? (late / total) * 100 : 0;

    return (
        <section aria-label="Montants à encaisser" className="mb-8">
            <p className="text-soft">On vous doit</p>
            <p className="font-display text-4xl sm:text-6xl font-bold tracking-tight">
                <Amount value={total} />
            </p>

            <div aria-hidden className="flex h-3 mt-5 bg-brand print:[print-color-adjust:exact]">
                <div className="bg-late" style={{ width: `${latePercent}%` }} />
            </div>

            <dl className="flex flex-wrap justify-between gap-x-8 gap-y-1 mt-2">
                <div className="flex gap-2">
                    <dt>En retard</dt>
                    <dd className="font-semibold text-late"><Amount value={late} /></dd>
                </div>
                <div className="flex gap-2">
                    <dt>Pas encore en retard</dt>
                    <dd className="font-semibold text-brand"><Amount value={total - late} /></dd>
                </div>
            </dl>
        </section>
    );
}
