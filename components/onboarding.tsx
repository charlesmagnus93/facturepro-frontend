import Link from "next/link";
import { buttonClass } from "@/components/button";

type Props = {
    hasCompany: boolean;
    hasClients: boolean;
};

export default function Onboarding({ hasCompany, hasClients }: Props) {
    const steps = [
        { done: hasCompany, label: "Indiquez le nom et l'adresse à imprimer sur les factures", href: "/company", action: "Remplir l'en-tête" },
        { done: hasClients, label: "Ajoutez un client, avec son numéro WhatsApp", href: "/clients", action: "Ajouter un client" },
        { done: false, label: "Ajoutez une facture que l'on vous doit encore", href: "/invoices/new", action: "Ajouter une facture" },
    ];
    const next = steps.findIndex((step) => !step.done);

    return (
        <section className="bg-white border border-rule p-5 sm:p-8">
            <h2 className="text-xl font-semibold mb-4">Trois étapes pour suivre vos impayés</h2>
            <ol className="divide-y divide-rule">
                {steps.map(({ done, label, href, action }, index) => (
                    <li key={href} className="flex flex-wrap items-center justify-between gap-3 py-4">
                        <span className={done ? "text-soft" : "font-medium"}>
                            {index + 1}. {label}
                        </span>
                        {done ? (
                            <span className="text-brand font-semibold text-sm">Fait</span>
                        ) : (
                            <Link href={href} className={buttonClass(index === next ? "primary" : "secondary")}>{action}</Link>
                        )}
                    </li>
                ))}
            </ol>
        </section>
    );
}
