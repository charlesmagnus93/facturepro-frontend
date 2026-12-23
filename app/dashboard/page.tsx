"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { buttonClass } from "@/components/button";
import Onboarding from "@/components/onboarding";
import OwedSummary from "@/components/owed-summary";
import Page from "@/components/page";
import RevenueChart from "@/components/revenue-chart";
import { ErrorState, LoadingState } from "@/components/states";
import UnpaidRow from "@/components/unpaid-row";
import { useMe, useSenderName, useUnpaidInvoices } from "@/hooks/queries";
import { useAuth } from "@/hooks/use-auth";
import { isLate } from "@/lib/invoices";
import { api } from "@/services/api";

const SHOWN = 5;

type Dashboard = {
    clients: number;
    invoices: number;
    monthly_revenue: [string, number][];
};

export default function DashboardPage() {
    useAuth();

    const sender = useSenderName();
    const me = useMe();
    const unpaid = useUnpaidInvoices();
    const dashboard = useQuery<Dashboard>({
        queryKey: ["dashboard"],
        queryFn: async () => (await api.get("/dashboard/")).data,
    });

    if (me.error || unpaid.error || dashboard.error) {
        const retry = () => {
            me.refetch();
            unpaid.refetch();
            dashboard.refetch();
        };
        return <Page title="Accueil"><ErrorState message="Impossible d'afficher l'accueil." onRetry={retry} /></Page>;
    }

    if (!me.data || !unpaid.data || !dashboard.data) {
        return <Page title="Accueil"><LoadingState /></Page>;
    }

    if (dashboard.data.invoices === 0) {
        return (
            <Page title="Bienvenue">
                <Onboarding hasCompany={Boolean(me.data.company_name)} hasClients={dashboard.data.clients > 0} />
            </Page>
        );
    }

    const late = unpaid.data.filter(isLate);

    return (
        <Page
            title="Accueil"
            action={<Link href="/invoices/new" className={buttonClass("secondary")}>Ajouter une facture</Link>}
        >
            <OwedSummary unpaid={unpaid.data} />

            <section className="mb-8">
                <div className="flex items-center justify-between gap-4">
                    <h2 className="text-lg font-semibold">À relancer en premier</h2>
                    <Link href="/unpaid" className={buttonClass("quiet")}>Voir tous les impayés</Link>
                </div>
                {late.length === 0 ? (
                    <p className="bg-white border border-rule p-5 text-soft">Aucune facture n&apos;est en retard.</p>
                ) : (
                    <ul className="bg-white border border-rule divide-y divide-rule">
                        {late.slice(0, SHOWN).map((invoice) => (
                            <UnpaidRow key={invoice.id} invoice={invoice} sender={sender} compact />
                        ))}
                    </ul>
                )}
            </section>

            <RevenueChart data={dashboard.data.monthly_revenue} />
        </Page>
    );
}
