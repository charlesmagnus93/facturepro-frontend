"use client";

import CompanyForm from "@/components/company-form";
import Page from "@/components/page";
import { ErrorState, LoadingState } from "@/components/states";
import { useMe } from "@/hooks/queries";
import { useAuth } from "@/hooks/use-auth";

export default function CompanyPage() {
    useAuth();

    const { data, error, refetch } = useMe();

    return (
        <Page
            title="En-tête des factures"
            description="Indiquez l'entreprise qui envoie les factures et reçoit l'argent, pas le client qui paie. Tous les champs sont facultatifs."
        >
            {error ? (
                <ErrorState message="Impossible d'afficher l'en-tête." onRetry={refetch} />
            ) : !data ? (
                <LoadingState />
            ) : (
                <CompanyForm company={data} accountName={data.full_name} />
            )}
        </Page>
    );
}
