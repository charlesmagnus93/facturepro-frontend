"use client";

import InvoiceForm from "@/components/invoice-form";
import Page from "@/components/page";
import { useAuth } from "@/hooks/use-auth";

export default function NewInvoicePage() {
    useAuth();

    return (
        <Page
            title="Ajouter une facture"
            description="Créez une facture, ou saisissez-en une déjà envoyée avec son numéro et ses dates."
        >
            <InvoiceForm />
        </Page>
    );
}
