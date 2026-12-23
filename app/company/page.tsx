"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { useAuth } from "@/hooks/use-auth";
import CompanyForm, { Company } from "@/components/company-form";

export default function CompanyPage() {
    useAuth();

    const { data, isLoading, error } = useQuery<Company & { full_name: string }>({
        queryKey: ["me"],
        queryFn: async () => (await api.get("/users/me")).data,
    });

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">En-tête des factures</h1>
            <p className="text-sm text-gray-500 mt-1 mb-6 sm:mb-8">
                Indiquez l&apos;entreprise qui envoie les factures et reçoit l&apos;argent, pas le client qui paie.
                Tous les champs sont facultatifs.
            </p>

            {isLoading && <div className="h-64 bg-gray-100 rounded-xl animate-pulse"></div>}
            {error && (
                <div role="alert" className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    Impossible de charger votre entreprise
                </div>
            )}
            {data && <CompanyForm company={data} accountName={data.full_name} />}
        </div>
    );
}
