"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatAmount } from "@/lib/format";

const MONTHS = [
    "Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin",
    "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc.",
];

type Props = {
    /** Couples [numéro du mois, montant] ; les mois sans encaissement sont absents. */
    data: [number, number][];
};

export default function RevenueChart({ data }: Props) {
    const today = new Date();
    const amounts = new Map(data);
    const months = MONTHS.slice(0, today.getMonth() + 1).map((month, index) => ({
        month,
        revenue: amounts.get(index + 1) ?? 0,
    }));

    return (
        <section className="bg-white border border-rule p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-4">Argent reçu par mois en {today.getFullYear()}</h2>

            {data.length === 0 ? (
                <p className="text-soft">Rien pour le moment. Le premier versement enregistré apparaîtra ici.</p>
            ) : (
                <>
                    <div aria-hidden>
                        <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={months} accessibilityLayer={false} margin={{ left: 0, right: 0 }}>
                                <CartesianGrid stroke="#cbd3cd" vertical={false} />
                                <XAxis dataKey="month" stroke="#56625c" fontSize={12} tickLine={false} />
                                <YAxis
                                    stroke="#56625c"
                                    fontSize={12}
                                    width={64}
                                    tickCount={4}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={(value: number) => value.toLocaleString("fr-FR")}
                                />
                                <Tooltip
                                    cursor={{ fill: "#e3ece6" }}
                                    formatter={(value) => [formatAmount(Number(value)), "Reçu"]}
                                    contentStyle={{ borderRadius: 2, borderColor: "#7f8c85" }}
                                />
                                <Bar dataKey="revenue" fill="#0f4c3a" maxBarSize={36} isAnimationActive={false} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <ul className="sr-only">
                        {months.map(({ month, revenue }) => (
                            <li key={month}>{month} : {formatAmount(revenue)}</li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}
