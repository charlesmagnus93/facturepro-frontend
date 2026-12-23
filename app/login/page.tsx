"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthLayout from "@/components/auth-layout";
import Button, { buttonClass } from "@/components/button";
import Field from "@/components/field";
import { api, getErrorMessage } from "@/services/api";
import { useAuthStore } from "@/store/auth-store";

export default function LoginPage() {
    const router = useRouter();
    const { token, setToken } = useAuthStore();
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (token || localStorage.getItem("access_token")) {
            router.push("/dashboard");
        }
    }, [token, router]);

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const credentials = new URLSearchParams({ username: phone, password });
            const response = await api.post("/auth/login", credentials);
            setToken(response.data.access_token);
        } catch (err) {
            const isRefused = axios.isAxiosError(err) && err.response?.status === 401;
            setError(
                isRefused
                    ? "Le téléphone ou le mot de passe est incorrect."
                    : getErrorMessage(err, "Connexion impossible pour le moment.")
            );
            setLoading(false);
        }
    }

    return (
        <AuthLayout title="Connexion">
            <form onSubmit={handleLogin} className="space-y-5">
                <Field id="phone" label="Téléphone">
                    <input id="phone" type="tel" autoComplete="username" required className="field" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </Field>
                <Field id="password" label="Mot de passe">
                    <input id="password" type="password" autoComplete="current-password" required className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
                </Field>
                {error && <p role="alert" className="text-late">{error}</p>}
                <Button type="submit" disabled={loading} className="w-full">
                    {loading ? "Connexion…" : "Se connecter"}
                </Button>
            </form>
            <p className="mt-6 text-soft">
                Pas encore de compte ? <Link href="/register" className={buttonClass("quiet")}>Créer un compte</Link>
            </p>
        </AuthLayout>
    );
}
