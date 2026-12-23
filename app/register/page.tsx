"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthLayout from "@/components/auth-layout";
import Button, { buttonClass } from "@/components/button";
import Field from "@/components/field";
import { api, getErrorMessage } from "@/services/api";
import { useNoticeStore } from "@/store/notice-store";

const MIN_PASSWORD_LENGTH = 6;

export default function RegisterPage() {
    const router = useRouter();
    const showNotice = useNoticeStore((state) => state.show);
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleRegister(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await api.post("/auth/register", { full_name: fullName, phone, password });
            showNotice("Compte créé. Vous pouvez vous connecter.");
            router.push("/login");
        } catch (err) {
            setError(getErrorMessage(err, "Impossible de créer le compte."));
            setLoading(false);
        }
    }

    return (
        <AuthLayout title="Créer un compte">
            <form onSubmit={handleRegister} className="space-y-5">
                <Field id="full_name" label="Votre nom" hint="Un compte correspond à une seule entreprise.">
                    <input id="full_name" autoComplete="name" required className="field" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </Field>
                <Field id="phone" label="Téléphone">
                    <input id="phone" type="tel" autoComplete="tel" required className="field" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </Field>
                <Field id="password" label="Mot de passe" hint={`${MIN_PASSWORD_LENGTH} caractères au minimum.`}>
                    <input id="password" type="password" autoComplete="new-password" required minLength={MIN_PASSWORD_LENGTH} className="field" value={password} onChange={(e) => setPassword(e.target.value)} />
                </Field>
                {error && <p role="alert" className="text-late">{error}</p>}
                <Button type="submit" disabled={loading} className="w-full">
                    {loading ? "Création…" : "Créer le compte"}
                </Button>
            </form>
            <p className="mt-6 text-soft">
                Déjà un compte ? <Link href="/login" className={buttonClass("quiet")}>Se connecter</Link>
            </p>
        </AuthLayout>
    );
}
