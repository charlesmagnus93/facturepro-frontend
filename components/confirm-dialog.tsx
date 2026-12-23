import { useEffect, useRef } from "react";
import Button from "@/components/button";

type Props = {
    title: string;
    text: string;
    confirmLabel: string;
    cancelLabel: string;
    onConfirm: () => void;
    onClose: () => void;
};

/** À monter seulement quand la question se pose. */
export default function ConfirmDialog({ title, text, confirmLabel, cancelLabel, onConfirm, onClose }: Props) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        ref.current?.showModal();
    }, []);

    return (
        <dialog
            ref={ref}
            onClose={onClose}
            aria-labelledby="confirm_title"
            className="m-auto w-[calc(100%-2rem)] max-w-md p-6 bg-white text-ink rounded-sm backdrop:bg-ink/50"
        >
            <h2 id="confirm_title" className="text-lg font-semibold">{title}</h2>
            <p className="text-soft mt-2 mb-6">{text}</p>
            <div className="flex flex-wrap justify-end gap-3">
                <Button variant="secondary" onClick={() => ref.current?.close()}>{cancelLabel}</Button>
                <Button
                    variant="dangerSolid"
                    onClick={() => {
                        ref.current?.close();
                        onConfirm();
                    }}
                >
                    {confirmLabel}
                </Button>
            </div>
        </dialog>
    );
}
