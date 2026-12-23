"use client";

import { useQuery } from "@tanstack/react-query";
import { formatAmount } from "@/lib/format";
import { api } from "@/services/api";
import { useAuth } from "@/hooks/use-auth";
import RevenueChart from "@/components/revenue-chart";

export default function DashboardPage() {
    useAuth();

    const { data, isLoading, error } = useQuery({
        queryKey: ["dashboard"],
        queryFn: async () => {
            const response = await api.get("/dashboard");
            return response.data;
        },
    });

    if (isLoading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
                <div className="animate-pulse space-y-6">
                    <div className="h-8 bg-gray-200 rounded w-48"></div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    Impossible de charger le dashboard
                </div>
            </div>
        );
    }

    const kpis = [
        { label: "Clients", value: data.clients, color: "text-blue-700" },
        { label: "Factures", value: data.invoices, color: "text-purple-700" },
        { label: "Total Facturé", value: formatAmount(data.total_invoiced ?? 0), color: "text-amber-700" },
        { label: "Total Payé", value: formatAmount(data.total_paid ?? 0), color: "text-green-700" },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6 sm:mb-8">Dashboard</h1>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-8 sm:mb-10">
                {kpis.map((kpi) => (
                    <div
                        key={kpi.label}
                        className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6"
                    >
                        <p className="text-xs sm:text-sm font-medium text-gray-500 mb-1">{kpi.label}</p>
                        <p className={`text-lg sm:text-2xl font-bold ${kpi.color}`}>
                            {kpi.value}
                        </p>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6">
                <RevenueChart data={data.monthly_revenue} />
            </div>
        </div>
    );
}
