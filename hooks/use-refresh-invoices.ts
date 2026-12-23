import { useQueryClient } from "@tanstack/react-query";

/** Recharge les factures, les impayés et le tableau de bord. */
export function useRefreshInvoices() {
    const queryClient = useQueryClient();

    return () => {
        queryClient.invalidateQueries({ queryKey: ["invoices"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    };
}
