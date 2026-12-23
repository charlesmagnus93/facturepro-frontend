"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api, getErrorMessage } from "@/services/api";

const clientSchema = z.object({
    name: z.string().min(1, "Le nom est requis"),
    phone: z.string().optional(),
    email: z.email("Email invalide").optional().or(z.literal("")),
    address: z.string().optional(),
});

type ClientFormData = z.infer<typeof clientSchema>;

type Props = {
    onCreated: () => void;
};

export default function ClientForm({ onCreated }: Props) {
    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors, isSubmitting },
    } = useForm<ClientFormData>({
        resolver: zodResolver(clientSchema),
    });

    async function onSubmit(data: ClientFormData) {
        try {
            // L'API refuse une adresse email vide : on ne l'envoie pas.
            await api.post("/clients", { ...data, email: data.email || undefined });
        } catch (err) {
            setError("root", { message: getErrorMessage(err, "Impossible d'ajouter ce client") });
            return;
        }
        reset();
        onCreated();
    }

    return (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 sm:p-6 mb-6 sm:mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-5">Nouveau Client</h2>

            {errors.root && (
                <div role="alert" className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-5 text-sm">
                    {errors.root.message}
                </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
                    <input
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm"
                        placeholder="Nom du client"
                        {...register("name")}
                    />
                    {errors.name && (
                        <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
                    )}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                    <input
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm"
                        placeholder="+228 90 00 00 00"
                        {...register("phone")}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm"
                        placeholder="client@email.com"
                        {...register("email")}
                    />
                    {errors.email && (
                        <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                    )}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                    <input
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm"
                        placeholder="Adresse"
                        {...register("address")}
                    />
                </div>

                <div className="sm:col-span-2 flex justify-end pt-2">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition disabled:opacity-50 w-full sm:w-auto"
                    >
                        {isSubmitting ? "Ajout..." : "Ajouter le client"}
                    </button>
                </div>
            </form>
        </div>
    );
}
