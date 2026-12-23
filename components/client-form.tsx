"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import Button from "@/components/button";
import Field from "@/components/field";
import { api, getErrorMessage } from "@/services/api";
import { useNoticeStore } from "@/store/notice-store";
import { Client } from "@/types/client";

const clientSchema = z.object({
    name: z.string().trim().min(1, "Indiquez le nom du client."),
    phone: z.string().trim(),
    email: z.email("Cette adresse email n'est pas valide.").or(z.literal("")),
    address: z.string().trim(),
});

type ClientFormData = z.infer<typeof clientSchema>;

const fields = [
    { name: "name", label: "Nom", type: "text", hint: undefined },
    { name: "phone", label: "Numéro WhatsApp", type: "tel", hint: "Il sert à préparer les relances." },
    { name: "email", label: "Email (facultatif)", type: "email", hint: undefined },
    { name: "address", label: "Adresse (facultatif)", type: "text", hint: undefined },
] as const;

type Props = {
    /** Client à modifier ; sans lui, le formulaire en ajoute un. */
    client?: Client;
    onSaved: (client: Client) => void;
    onClose?: () => void;
};

export default function ClientForm({ client, onSaved, onClose }: Props) {
    const formId = useId();
    const queryClient = useQueryClient();
    const showNotice = useNoticeStore((state) => state.show);
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<ClientFormData>({
        resolver: zodResolver(clientSchema),
        defaultValues: {
            name: client?.name ?? "",
            phone: client?.phone ?? "",
            email: client?.email ?? "",
            address: client?.address ?? "",
        },
    });

    async function onSubmit(data: ClientFormData) {
        // L'API refuse une adresse email vide : on envoie null.
        const payload = { ...data, email: data.email || null };

        try {
            const { data: saved } = client
                ? await api.put<Client>(`/clients/${client.id}`, payload)
                : await api.post<Client>("/clients/", payload);

            // Attendu, pour que le nouveau client soit déjà dans la liste.
            await queryClient.invalidateQueries({ queryKey: ["clients"] });
            queryClient.invalidateQueries({ queryKey: ["invoices"] });
            queryClient.invalidateQueries({ queryKey: ["dashboard"] });
            showNotice(client ? "Client modifié." : `${saved.name} ajouté aux clients.`);
            onSaved(saved);
        } catch (err) {
            setError("root", { message: getErrorMessage(err, "Impossible d'enregistrer ce client.") });
        }
    }

    return (
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
            {fields.map(({ name, label, type, hint }) => {
                const id = `${formId}_${name}`;
                const error = errors[name]?.message;
                return (
                    <Field key={name} id={id} label={label} hint={hint} error={error}>
                        <input
                            id={id}
                            type={type}
                            className="field"
                            aria-invalid={Boolean(error)}
                            aria-describedby={error ? `${id}_error` : undefined}
                            {...register(name)}
                        />
                    </Field>
                );
            })}

            {errors.root && <p role="alert" className="sm:col-span-2 text-late">{errors.root.message}</p>}

            <div className="sm:col-span-2 flex flex-wrap gap-4">
                <Button type="submit" disabled={isSubmitting}>
                    {client ? "Enregistrer le client" : "Ajouter le client"}
                </Button>
                {onClose && <Button variant="quiet" onClick={onClose}>Fermer</Button>}
            </div>
        </form>
    );
}
