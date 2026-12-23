"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, getErrorMessage } from "@/services/api";

const MIN_PASSWORD_LENGTH = 6;

const inputClass =
    "w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition";

export default function RegisterPage() {
    const router = useRouter();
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
            router.push("/login");
        } catch (err) {
            setError(getErrorMessage(err, "Impossible de créer le compte"));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center px-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
                <h1 className="text-2xl font-bold text-gray-900 text-center">Créer un compte</h1>
                <p className="text-gray-500 mt-2 mb-8 text-center">Un compte par entreprise suivie</p>

                {error && (
                    <div role="alert" className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleRegister} className="space-y-5">
                    <div>
                        <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 mb-1.5">Nom</label>
                        <input id="full_name" required className={inputClass} value={fullName} onChange={(e) => setFullName(e.target.value)} />
                    </div>
                    <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1.5">Téléphone</label>
                        <input id="phone" type="tel" required className={inputClass} placeholder="90 00 00 00" value={phone} onChange={(e) => setPhone(e.target.value)} />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                            Mot de passe ({MIN_PASSWORD_LENGTH} caractères minimum)
                        </label>
                        <input id="password" type="password" required minLength={MIN_PASSWORD_LENGTH} className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition disabled:opacity-50"
                    >
                        {loading ? "Création..." : "Créer le compte"}
                    </button>
                </form>

                <p className="text-sm text-gray-500 text-center mt-6">
                    Déjà un compte ? <Link href="/login" className="text-blue-600 font-medium">Se connecter</Link>
                </p>
            </div>
        </div>
    );
}
