type Props = {
    title: string;
    children: React.ReactNode;
};

const promises = [
    "Ce que chaque client vous doit, et depuis combien de jours.",
    "Une relance WhatsApp prête à envoyer.",
    "Les versements notés au fur et à mesure, en espèces ou par mobile money.",
];

/** Cadre de la connexion et de l'inscription. */
export default function AuthLayout({ title, children }: Props) {
    return (
        <div className="min-h-screen grid lg:grid-cols-[5fr_6fr] grid-rows-[auto_1fr] lg:grid-rows-1">
            <div className="bg-brand text-white px-5 py-5 sm:px-10 lg:p-14 flex flex-col">
                <p className="font-display text-xl font-bold tracking-tight">FacturePro</p>
                <div className="hidden lg:block my-auto max-w-md">
                    <p className="font-display text-4xl font-bold tracking-tight leading-tight mb-8">
                        Sachez qui vous doit de l&apos;argent.
                    </p>
                    <ul className="border-t-4 border-double border-white">
                        {promises.map((promise) => (
                            <li key={promise} className="py-4 border-b border-white/25">{promise}</li>
                        ))}
                    </ul>
                </div>
            </div>
            <div className="bg-white px-5 py-10 sm:px-10 lg:p-14 flex flex-col lg:justify-center">
                <div className="w-full max-w-sm">
                    <h1 className="text-3xl font-bold tracking-tight mb-6">{title}</h1>
                    {children}
                </div>
            </div>
        </div>
    );
}
