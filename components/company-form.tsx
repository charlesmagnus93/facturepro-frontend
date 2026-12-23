"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import Button from "@/components/button";
import Field from "@/components/field";
import InvoiceHeaderPreview from "@/components/invoice-header-preview";
import { api, getErrorMessage } from "@/services/api";
import { useNoticeStore } from "@/store/notice-store";

const fields = [
    { name: "company_name", label: "Nom de l'entreprise", type: "text" },
    { name: "company_phone", label: "Téléphone", type: "tel" },
    { name: "company_address", label: "Adresse", type: "text" },
    { name: "company_email", label: "Email", type: "email" },
    { name: "company_nif", label: "NIF (numéro fiscal)", type: "text" },
    { name: "company_rccm", label: "RCCM (registre du commerce)", type: "text" },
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
    const showNotice = useNoticeStore((state) => state.show);
    const [error, setError] = useState("");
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
        setError("");
        try {
            await api.put("/users/me/company", data);
            queryClient.invalidateQueries({ queryKey: ["me"] });
            showNotice("En-tête enregistré.");
        } catch (err) {
            setError(getErrorMessage(err, "Impossible d'enregistrer l'en-tête."));
        }
    }

    return (
        <div className="grid gap-8 lg:grid-cols-2 items-start">
            <form onSubmit={handleSubmit(onSubmit)} className="bg-white border border-rule p-4 sm:p-6 grid gap-4 sm:grid-cols-2">
                {fields.map(({ name, label, type }) => (
                    <Field key={name} id={name} label={label}>
                        <input id={name} type={type} className="field" {...register(name)} />
                    </Field>
                ))}
                {error && <p role="alert" className="sm:col-span-2 text-late">{error}</p>}
                <div className="sm:col-span-2">
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Enregistrement…" : "Enregistrer l'en-tête"}
                    </Button>
                </div>
            </form>

            <InvoiceHeaderPreview company={values} accountName={accountName} />
        </div>
    );
}
