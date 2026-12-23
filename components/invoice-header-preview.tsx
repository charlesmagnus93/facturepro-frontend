import { Company } from "@/components/company-form";

type Props = {
    company: Partial<Company>;
    accountName: string;
};

/** Reprend le haut du PDF, app/templates/invoice.html côté API. */
export default function InvoiceHeaderPreview({ company, accountName }: Props) {
    const lines = [
        company.company_address,
        company.company_phone && `Tel: ${company.company_phone}`,
        company.company_email,
        company.company_nif && `NIF: ${company.company_nif}`,
        company.company_rccm && `RCCM: ${company.company_rccm}`,
    ].filter(Boolean);

    return (
        <section aria-label="Aperçu de la facture" className="sm:col-span-2 mt-2">
            <p className="text-sm font-medium text-gray-700 mb-2">Aperçu du haut de la facture</p>
            <div className="border border-dashed border-gray-300 rounded-lg p-4 flex justify-between gap-4">
                <div className="min-w-0 break-words">
                    <p className="font-bold text-blue-800">{company.company_name || accountName}</p>
                    {lines.map((line) => (
                        <p key={line} className="text-xs text-gray-500 mt-1">{line}</p>
                    ))}
                </div>
                <div className="text-right shrink-0">
                    <p className="font-bold text-gray-900">FACTURE</p>
                    <p className="text-xs text-gray-500 mt-1">N° 0001</p>
                </div>
            </div>
        </section>
    );
}
