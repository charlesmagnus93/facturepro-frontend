"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import InvoiceHeaderPreview from "@/components/invoice-header-preview";
import { api, getErrorMessage } from "@/services/api";

const fields = [
    { name: "company_name", label: "Nom de l'entreprise", example: "Imprimerie Exemple" },
    { name: "company_phone", label: "Téléphone", example: "22 00 00 00" },
    { name: "company_address", label: "Adresse", example: "Quartier, Lomé" },
    { name: "company_email", label: "Email", example: "contact@exemple.tg" },
    { name: "company_nif", label: "NIF (numéro fiscal)", example: "" },
    { name: "company_rccm", label: "RCCM (registre du commerce)", example: "" },
] as const;

type FieldName = (typeof fields)[number]["name"];

export type Company = Record<FieldName, string | null>;

type Props = {
    company: Company;
    /** Nom imprimé sur les factures tant que l'entreprise n'a pas de nom. */
    accountName: string;
};

export default function CompanyForm({ company, accountName }: Props) {
    const queryClient = useQueryClient();
    const [message, setMessage] = useState<{ ok: boolean; text: string }>();
    const {
        control,
        register,
        handleSubmit,
        formState: { isSubmitting },
    } = useForm<Record<FieldName, string>>({
        defaultValues: Object.fromEntries(
            fields.map(({ name }) => [name, company[name] ?? ""])
        ),
    });

    const values = useWatch({ control });

    async function onSubmit(data: Record<FieldName, string>) {
        setMessage(undefined);
        try {
            await api.put("/users/me/company", data);
            queryClient.invalidateQueries({ queryKey: ["me"] });
            setMessage({ ok: true, text: "Informations enregistrées" });
        } catch (err) {
            setMessage({ ok: false, text: getErrorMessage(err, "Enregistrement impossible") });
        }
    }

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
            {fields.map(({ name, label, example }) => (
                <div key={name}>
                    <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                    <input
                        id={name}
                        placeholder={example && `Ex. : ${example}`}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm"
                        {...register(name)}
                    />
                </div>
            ))}

            <InvoiceHeaderPreview company={values} accountName={accountName} />

            <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-end gap-3 pt-2">
                {message && (
                    <p role="status" className={`text-sm ${message.ok ? "text-green-700" : "text-red-600"}`}>
                        {message.text}
                    </p>
                )}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition disabled:opacity-50 w-full sm:w-auto"
                >
                    {isSubmitting ? "Enregistrement..." : "Enregistrer"}
                </button>
            </div>
        </form>
    );
}
