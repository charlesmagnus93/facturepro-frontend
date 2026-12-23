type Props = {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    className?: string;
    /** Masque le libellé sur grand écran, où un en-tête de colonne le remplace. */
    hideLabel?: boolean;
    children: React.ReactNode;
};

/** Libellé, champ, aide et erreur. Le champ doit porter le même `id`. */
export default function Field({ id, label, error, hint, className, hideLabel, children }: Props) {
    return (
        <div className={className}>
            <label htmlFor={id} className={`block text-sm font-medium mb-1 ${hideLabel ? "md:sr-only" : ""}`}>
                {label}
            </label>
            {children}
            {hint && !error && <p className="text-sm text-soft mt-1">{hint}</p>}
            {error && <p id={`${id}_error`} role="alert" className="text-sm text-late mt-1">{error}</p>}
        </div>
    );
}
