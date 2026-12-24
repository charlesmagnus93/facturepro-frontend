"use client";

import { useEffect } from "react";

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function frenchMessage(control: Control): string {
    const { validity } = control;
    const bound = (name: "min" | "max") => Number(control.getAttribute(name)).toLocaleString("fr-FR");

    if (validity.valueMissing) return "Remplissez ce champ.";
    if (validity.badInput) return "Écrivez un nombre.";
    if (validity.typeMismatch) return "Cette adresse email n'est pas valide.";
    if (validity.tooShort) return `Écrivez au moins ${control.getAttribute("minlength")} caractères.`;
    if (validity.rangeUnderflow) return `Indiquez au moins ${bound("min")}.`;
    if (validity.rangeOverflow) return `Indiquez au plus ${bound("max")}.`;
    if (validity.stepMismatch) return "Écrivez un nombre entier.";
    return "";
}

/** Le navigateur écrit ses messages d'erreur dans sa propre langue : on les remplace. */
export default function FrenchValidation() {
    useEffect(() => {
        // Seuls nos messages sont retirés : DateInput gère les siens.
        const translated = new WeakSet<EventTarget>();
        const translate = (event: Event) => {
            const control = event.target as Control;
            if (control.validity.customError) return;
            control.setCustomValidity(frenchMessage(control));
            translated.add(control);
        };
        // Un message posé rend le champ invalide jusqu'à ce qu'on le retire.
        const reset = (event: Event) => {
            if (event.target && translated.delete(event.target)) (event.target as Control).setCustomValidity("");
        };

        document.addEventListener("invalid", translate, true);
        document.addEventListener("input", reset, true);
        return () => {
            document.removeEventListener("invalid", translate, true);
            document.removeEventListener("input", reset, true);
        };
    }, []);

    return null;
}
