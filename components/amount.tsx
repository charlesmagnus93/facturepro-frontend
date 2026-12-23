/** Montant en FCFA, jamais coupé en fin de ligne. */
export default function Amount({ value, className = "" }: { value: number; className?: string }) {
    return (
        <span className={`whitespace-nowrap ${className}`}>
            {value.toLocaleString("fr-FR")} <span className="text-[0.75em] font-normal">FCFA</span>
        </span>
    );
}
