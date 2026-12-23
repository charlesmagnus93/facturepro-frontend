import { Company } from "@/components/company-form";

type Props = {
    company: Partial<Company>;
    accountName: string;
};

/** Reprend le haut du PDF, app/templates/invoice.html côté API. */
export default function InvoiceHeaderPreview({ company, accountName }: Props) {
    const lines = [
        company.company_address,
        company.company_phone && `Tél. : ${company.company_phone}`,
        company.company_email,
        company.company_nif && `NIF : ${company.company_nif}`,
        company.company_rccm && `RCCM : ${company.company_rccm}`,
    ].filter(Boolean);

    return (
        <section aria-label="Aperçu de la facture">
            <h2 className="font-semibold mb-2">Aperçu de la facture</h2>
            <div className="bg-white border border-rule p-6 sm:p-8">
                <div className="flex justify-between gap-4">
                    <div className="min-w-0 break-words">
                        <p className="font-display text-xl font-bold text-brand">{company.company_name || accountName}</p>
                        {lines.map((line) => (
                            <p key={line} className="text-sm text-soft mt-0.5">{line}</p>
                        ))}
                    </div>
                    <div className="text-right shrink-0">
                        <p className="font-display text-xl font-bold">Facture</p>
                        <p className="text-sm text-soft mt-0.5">N° 0001</p>
                    </div>
                </div>
                {/* Suite de la facture, seulement suggérée. */}
                <div aria-hidden className="mt-8 space-y-3">
                    <div className="h-px bg-ink" />
                    <div className="h-2.5 w-3/4 bg-paper" />
                    <div className="h-2.5 w-1/2 bg-paper" />
                    <div className="ledger-rule w-1/2 ml-auto" />
                </div>
            </div>
        </section>
    );
}
