import { useEffect, useRef, useState } from "react";
import Button from "@/components/button";
import { addDays, addMonths, MONTH_NAMES, monthDays } from "@/lib/dates";
import { isoDate } from "@/lib/format";

const WEEKDAYS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

const KEY_MOVES: Record<string, (date: string) => string> = {
    ArrowLeft: (date) => addDays(date, -1),
    ArrowRight: (date) => addDays(date, 1),
    ArrowUp: (date) => addDays(date, -7),
    ArrowDown: (date) => addDays(date, 7),
    PageUp: (date) => addMonths(date, -1),
    PageDown: (date) => addMonths(date, 1),
};

type Props = {
    value: string;
    min?: string;
    max?: string;
    canClear: boolean;
    /** Reçoit la date choisie, ou une chaîne vide pour l'effacer. */
    onPick: (date: string) => void;
};

function monthLabel(date: string): string {
    return `${MONTH_NAMES[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)}`;
}

function dayLabel(date: string): string {
    return `${Number(date.slice(8))} ${monthLabel(date)}`;
}

export default function Calendar({ value, min, max, canClear, onPick }: Props) {
    const today = isoDate();
    const panel = useRef<HTMLDivElement>(null);
    /** Jour atteint au clavier ; son mois est celui affiché. */
    const [current, setCurrent] = useState(value || today);
    const isAllowed = (date: string) => (!min || date >= min) && (!max || date <= max);

    const focusDay = (date: string) =>
        panel.current?.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)?.focus();

    useEffect(() => {
        panel.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus({ preventScroll: true });
        panel.current?.scrollIntoView({ block: "nearest" });
    }, []);

    function handleKeyDown(e: React.KeyboardEvent) {
        const move = KEY_MOVES[e.key];
        if (!move) return;
        e.preventDefault();
        const next = move(current);
        setCurrent(next);
        // Le jour visé n'existe qu'après l'affichage du nouveau mois.
        requestAnimationFrame(() => focusDay(next));
    }

    return (
        <div
            ref={panel}
            role="dialog"
            aria-label="Choisir une date"
            className="absolute left-0 top-full mt-1 z-30 w-80 max-w-[calc(100vw-3rem)] p-3 bg-white border border-ink scroll-mb-20 scroll-mt-16"
        >
            <div className="flex items-center justify-between">
                <MonthButton label="Mois précédent" path="M12 5l-5 5 5 5" onClick={() => setCurrent(addMonths(current, -1))} />
                <p aria-live="polite" className="font-semibold first-letter:uppercase">{monthLabel(current)}</p>
                <MonthButton label="Mois suivant" path="M8 5l5 5-5 5" onClick={() => setCurrent(addMonths(current, 1))} />
            </div>

            <div aria-hidden className="grid grid-cols-7 text-center text-sm text-soft py-1">
                {WEEKDAYS.map((day) => <span key={day}>{day.slice(0, 2)}</span>)}
            </div>

            <div className="grid grid-cols-7" onKeyDown={handleKeyDown}>
                {monthDays(current).map((date) => {
                    const isSelected = date === value;
                    const isOtherMonth = date.slice(0, 7) !== current.slice(0, 7);
                    return (
                        <button
                            key={date}
                            type="button"
                            data-date={date}
                            tabIndex={date === current ? 0 : -1}
                            aria-label={dayLabel(date)}
                            aria-pressed={isSelected}
                            aria-current={date === today ? "date" : undefined}
                            aria-disabled={!isAllowed(date)}
                            onClick={() => isAllowed(date) && onPick(date)}
                            className={`min-h-10 text-sm rounded-sm aria-disabled:line-through aria-disabled:cursor-not-allowed ${
                                isSelected ? "bg-brand text-white font-semibold" : "hover:bg-brand-tint"
                            } ${isOtherMonth && !isSelected ? "text-soft" : ""} ${date === today ? "font-bold underline underline-offset-4" : ""}`}
                        >
                            {Number(date.slice(8))}
                        </button>
                    );
                })}
            </div>

            <div className="flex justify-between mt-1">
                {canClear ? <Button variant="quiet" onClick={() => onPick("")}>Effacer</Button> : <span />}
                {isAllowed(today) && <Button variant="quiet" onClick={() => onPick(today)}>Aujourd&apos;hui</Button>}
            </div>
        </div>
    );
}

function MonthButton({ label, path, onClick }: { label: string; path: string; onClick: () => void }) {
    return (
        <button type="button" aria-label={label} onClick={onClick} className="w-11 h-11 flex items-center justify-center text-brand hover:bg-brand-tint rounded-sm">
            <svg aria-hidden viewBox="0 0 20 20" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d={path} />
            </svg>
        </button>
    );
}
