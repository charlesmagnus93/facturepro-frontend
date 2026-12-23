"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatAmount } from "@/lib/format";

const MONTHS = [
    "Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin",
    "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc.",
];

type Props = {
    /** Couples ["2026-07", montant] ; les mois sans encaissement sont absents. */
    data: [string, number][];
};

export default function RevenueChart({ data }: Props) {
    const today = new Date();
    const amounts = new Map(data);
    // Les douze derniers mois, le mois en cours à droite.
    const months = MONTHS.map((_, index) => {
        const date = new Date(today.getFullYear(), today.getMonth() - 11 + index, 1);
        const year = date.getFullYear();
        const key = `${year}-${String(date.getMonth() + 1).padStart(2, "0")}`;
        return { key, label: `${MONTHS[date.getMonth()]} ${year}`, revenue: amounts.get(key) ?? 0 };
    });

    return (
        <section className="bg-white border border-rule p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-4">Argent reçu sur les douze derniers mois</h2>

            {data.length === 0 ? (
                <p className="text-soft">Rien pour le moment. Le premier versement enregistré apparaîtra ici.</p>
            ) : (
                <>
                    <div aria-hidden>
                        <ResponsiveContainer width="100%" height={200}>
                            <BarChart data={months} accessibilityLayer={false} margin={{ left: 0, right: 0 }}>
                                <CartesianGrid stroke="#cbd3cd" vertical={false} />
                                <XAxis dataKey="label" tickFormatter={(label: string) => label.split(" ")[0]} stroke="#56625c" fontSize={12} tickLine={false} />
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
                        {months.map(({ key, label, revenue }) => (
                            <li key={key}>{label} : {formatAmount(revenue)}</li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}
