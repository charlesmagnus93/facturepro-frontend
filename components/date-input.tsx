import { useEffect, useRef, useState } from "react";
import Calendar from "@/components/calendar";
import { parseFrenchDate } from "@/lib/dates";
import { formatDate } from "@/lib/format";

type Props = {
    id: string;
    /** Date « 2027-01-18 », ou vide. */
    value: string;
    onChange: (value: string) => void;
    min?: string;
    max?: string;
    required?: boolean;
    autoFocus?: boolean;
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
};

/**
 * Date en jour/mois/année. Le champ natif du navigateur ne convient pas : il suit
 * la langue du navigateur, pas celle de la page.
 */
export default function DateInput({ id, value, onChange, min, max, required, autoFocus, ...aria }: Props) {
    const wrapper = useRef<HTMLDivElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const [draft, setDraft] = useState("");
    const [isOpen, setIsOpen] = useState(false);

    // Tant que la saisie n'est pas une date, `value` est vide et on montre le brouillon.
    const text = value ? formatDate(value) : draft;

    let problem = "";
    if (!value && draft) problem = "Écrivez la date ainsi : jour/mois/année, par exemple 31/01/2027.";
    else if (!value && required) problem = "Indiquez une date.";
    else if (value && min && value < min) problem = `Choisissez une date à partir du ${formatDate(min)}.`;
    else if (value && max && value > max) problem = `Choisissez une date jusqu'au ${formatDate(max)}.`;

    useEffect(() => {
        input.current?.setCustomValidity(problem);
    }, [problem]);

    function handleType(typed: string) {
        const isGrowing = typed.length > text.length;
        // Les claviers numériques des téléphones n'ont pas toujours la barre oblique.
        const next = isGrowing ? typed.replace(/^(\d{2}|\d{2}\/\d{2})$/, "$1/").replace("//", "/") : typed;
        const parsed = parseFrenchDate(next);
        setDraft(parsed ? "" : next);
        onChange(parsed ?? "");
    }

    function handlePick(date: string) {
        setDraft("");
        onChange(date);
        setIsOpen(false);
        input.current?.focus();
    }

    return (
        <div
            ref={wrapper}
            className="relative"
            onBlur={(e) => {
                if (!wrapper.current?.contains(e.relatedTarget)) setIsOpen(false);
            }}
            onKeyDown={(e) => {
                if (e.key === "Escape" && isOpen) {
                    setIsOpen(false);
                    input.current?.focus();
                }
            }}
        >
            <input
                ref={input}
                id={id}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="jj/mm/aaaa"
                maxLength={10}
                required={required}
                autoFocus={autoFocus}
                value={text}
                onChange={(e) => handleType(e.target.value)}
                className="field pr-12"
                {...aria}
            />
            <button
                type="button"
                aria-label="Ouvrir le calendrier"
                aria-expanded={isOpen}
                onClick={() => setIsOpen(!isOpen)}
                className="absolute inset-y-0 right-0 w-11 flex items-center justify-center text-brand"
            >
                <svg aria-hidden viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8}>
                    <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" />
                </svg>
            </button>
            {isOpen && <Calendar value={value} min={min} max={max} canClear={!required} onPick={handlePick} />}
        </div>
    );
}
