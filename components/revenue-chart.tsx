"use client";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    ResponsiveContainer,
} from "recharts";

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
    const formatted = MONTHS.slice(0, today.getMonth() + 1).map((month, index) => ({
        month,
        revenue: amounts.get(index + 1) ?? 0,
    }));

    return (
        <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Encaissements par mois en {today.getFullYear()}
            </h2>

            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={formatted}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                    <YAxis
                        stroke="#94a3b8"
                        fontSize={12}
                        width={80}
                        tickFormatter={(value: number) => value.toLocaleString("fr-FR")}
                    />
                    <Tooltip
                        cursor={{ fill: "#f1f5f9" }}
                        formatter={(value) => [formatAmount(Number(value)), "Encaissé"]}
                        contentStyle={{
                            borderRadius: "8px",
                            border: "1px solid #e2e8f0",
                            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                        }}
                    />
                    <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={40} isAnimationActive={false} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
