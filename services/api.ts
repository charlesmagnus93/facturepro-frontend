import axios from "axios";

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

/** Message renvoyé par l'API, ou `fallback` si elle n'en fournit pas de lisible. */
export function getErrorMessage(error: unknown, fallback: string): string {
    const detail = axios.isAxiosError(error) ? error.response?.data?.detail : undefined;
    return typeof detail === "string" ? detail : fallback;
}
