"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { Invoice } from "@/types/invoice";
import { useAuth } from "@/hooks/use-auth";
import { formatAmount } from "@/lib/format";
import UnpaidRow from "@/components/unpaid-row";

function sumRemaining(invoices: Invoice[]): number {
    return invoices.reduce((sum, invoice) => sum + invoice.remaining, 0);
}

export default function UnpaidPage() {
    useAuth();

    const { data: invoices = [], isLoading, error } = useQuery<Invoice[]>({
        queryKey: ["invoices", "unpaid"],
        queryFn: async () => (await api.get("/invoices/unpaid")).data,
    });

    const { data: me } = useQuery<{ company_name: string | null; full_name: string }>({
        queryKey: ["me"],
        queryFn: async () => (await api.get("/users/me")).data,
    });

    const late = invoices.filter((invoice) => invoice.days_late > 0);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Factures impayées</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        {me && `${me.company_name || me.full_name} · `}
                        Bilan du {new Date().toLocaleDateString("fr-FR")}
                    </p>
                </div>
                <button
                    onClick={() => window.print()}
                    className="print:hidden bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition w-full sm:w-auto"
                >
                    Imprimer le bilan
                </button>
            </div>

            {isLoading ? (
                <div className="h-44 bg-gray-100 rounded-xl animate-pulse"></div>
            ) : error ? (
                <div role="alert" className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    Impossible de charger les factures impayées
                </div>
            ) : invoices.length === 0 ? (
                <div className="text-center py-12 sm:py-16 text-gray-500 text-sm">
                    Aucune facture impayée
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-2 gap-3 sm:gap-6 mb-6 sm:mb-8">
                        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6">
                            <p className="text-xs sm:text-sm font-medium text-gray-500 mb-1">Reste à encaisser</p>
                            <p className="text-lg sm:text-2xl font-bold text-gray-900">{formatAmount(sumRemaining(invoices))}</p>
                        </div>
                        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6">
                            <p className="text-xs sm:text-sm font-medium text-gray-500 mb-1">Dont en retard</p>
                            <p className="text-lg sm:text-2xl font-bold text-red-600">{formatAmount(sumRemaining(late))}</p>
                        </div>
                    </div>

                    <ul className="bg-white rounded-xl border border-gray-100 shadow-sm divide-y divide-gray-100">
                        {invoices.map((invoice) => (
                            <UnpaidRow key={invoice.id} invoice={invoice} />
                        ))}
                    </ul>
                </>
            )}
        </div>
    );
}
