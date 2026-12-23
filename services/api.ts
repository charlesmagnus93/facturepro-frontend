import axios from "axios";
import { useAuthStore } from "@/store/auth-store";

export const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export const api = axios.create({
    baseURL: baseUrl,
});

api.interceptors.request.use((config) => {

    const token = localStorage.getItem(
        "access_token"
    );

    if (token) {
        config.headers.Authorization =
            `Bearer ${token}`;
    }

    return config;
});

// Session expirée : on revient à la connexion plutôt que d'afficher des écrans en erreur.
api.interceptors.response.use(undefined, (error) => {
    const isExpired = error.response?.status === 401 && localStorage.getItem("access_token");

    if (isExpired) {
        useAuthStore.getState().logout();
        window.location.assign("/login");
    }

    return Promise.reject(error);
});

/** Message renvoyé par l'API, ou `fallback` si elle n'en fournit pas de lisible. */
export function getErrorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError(error) && !error.response) {
        return "Le serveur ne répond pas. Vérifiez votre connexion, puis réessayez.";
    }
    const detail = axios.isAxiosError(error) ? error.response?.data?.detail : undefined;
    return typeof detail === "string" ? detail : fallback;
}
