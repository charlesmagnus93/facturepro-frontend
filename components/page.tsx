type Props = {
    title: string;
    description?: React.ReactNode;
    action?: React.ReactNode;
    children: React.ReactNode;
};

/** Cadre commun des écrans : titre, action principale, contenu. */
export default function Page({ title, description, action, children }: Props) {
    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-28 md:pb-16">
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 mb-6">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{title}</h1>
                    {description && <p className="text-soft mt-1 max-w-prose">{description}</p>}
                </div>
                {action}
            </div>
            {children}
        </div>
    );
}
