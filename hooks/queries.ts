import { useQuery } from "@tanstack/react-query";
import { Company } from "@/components/company-form";
import { api } from "@/services/api";
import { Client } from "@/types/client";
import { Invoice } from "@/types/invoice";

type Me = Company & { full_name: string };

function useGet<T>(queryKey: string[], url: string) {
    return useQuery<T>({
        queryKey,
        queryFn: async () => (await api.get(url)).data,
    });
}

export const useMe = () => useGet<Me>(["me"], "/users/me");

export const useClients = () => useGet<Client[]>(["clients"], "/clients/");

export const useInvoices = () => useGet<Invoice[]>(["invoices"], "/invoices/");

export const useUnpaidInvoices = () => useGet<Invoice[]>(["invoices", "unpaid"], "/invoices/unpaid");

/** Nom qui signe les relances et figure en haut des factures. */
export function useSenderName(): string {
    const { data } = useMe();
    return data ? data.company_name || data.full_name : "";
}
