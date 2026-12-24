import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Amount from "@/components/amount";
import Button from "@/components/button";
import ClientForm from "@/components/client-form";
import ConfirmDialog from "@/components/confirm-dialog";
import { api, getErrorMessage } from "@/services/api";
import { useNoticeStore } from "@/store/notice-store";
import { Client } from "@/types/client";

type Props = {
    client: Client;
    owed: number;
    late: number;
    isExpanded: boolean;
    onToggle: () => void;
};

/** Partagé avec l'en-tête de la liste, pour garder les colonnes alignées. */
export const CLIENT_COLUMNS = "md:grid-cols-[1.5fr_1fr_1fr_1fr]";

export default function ClientRow({ client, owed, late, isExpanded, onToggle }: Props) {
    const queryClient = useQueryClient();
    const showNotice = useNoticeStore((state) => state.show);
    const [confirming, setConfirming] = useState(false);
    const panelId = `client_${client.id}`;

    const removal = useMutation({
        mutationFn: () => api.delete(`/clients/${client.id}`),
        onSuccess: () => {
            showNotice(`${client.name} supprimé.`);
            queryClient.invalidateQueries({ queryKey: ["clients"] });
            queryClient.invalidateQueries({ queryKey: ["dashboard"] });
        },
    });

    return (
        <li>
            <button
                onClick={onToggle}
                aria-expanded={isExpanded}
                aria-controls={panelId}
                className={`w-full text-left px-4 sm:px-5 py-3 min-h-14 grid grid-cols-[1fr_auto] ${CLIENT_COLUMNS} items-center gap-x-6 -outline-offset-2 hover:bg-brand-tint ${isExpanded ? "bg-brand-tint" : ""}`}
            >
                <span className="font-semibold min-w-0">{client.name}</span>
                <span className="order-3 md:order-none col-span-2 md:col-span-1 text-sm text-soft">{client.phone || "Sans numéro"}</span>
                <span className="order-4 md:order-none col-span-2 md:col-span-1 text-sm md:text-right text-late">
                    {late > 0 && <><span className="md:sr-only">En retard : </span><Amount value={late} /></>}
                </span>
                <span className="order-2 md:order-none text-right font-semibold">
                    {owed > 0 ? <><span className="md:sr-only font-normal">Doit </span><Amount value={owed} /></> : <span className="font-normal text-soft">Rien à payer</span>}
                </span>
            </button>

            <div id={panelId}>
                {isExpanded && (
                    <div className="px-4 sm:px-5 py-5 border-t border-rule max-w-3xl">
                        <ClientForm client={client} onSaved={onToggle} onClose={onToggle} />
                        {removal.error && (
                            <p role="alert" className="mt-4 text-late">
                                {getErrorMessage(removal.error, "Impossible de supprimer ce client.")}
                            </p>
                        )}
                        <Button variant="danger" className="mt-4" disabled={removal.isPending} onClick={() => setConfirming(true)}>
                            Supprimer ce client
                        </Button>
                    </div>
                )}
            </div>

            {confirming && (
                <ConfirmDialog
                    title={`Supprimer ${client.name} ?`}
                    text="Vous ne pourrez pas rétablir ce client."
                    confirmLabel="Supprimer le client"
                    cancelLabel="Garder le client"
                    onConfirm={() => removal.mutate()}
                    onClose={() => setConfirming(false)}
                />
            )}
        </li>
    );
}
