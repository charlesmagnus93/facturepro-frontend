import Amount from "@/components/amount";
import Field from "@/components/field";

/** Valeurs telles que saisies, converties en nombres à l'envoi. */
export type ItemDraft = {
    description: string;
    quantity: string;
    unit_price: string;
};

type Props = {
    item: ItemDraft;
    index: number;
    canRemove: boolean;
    onChange: (field: keyof ItemDraft, value: string) => void;
    onRemove: () => void;
};

export default function InvoiceItemRow({ item, index, canRemove, onChange, onRemove }: Props) {
    const id = (name: string) => `item_${index}_${name}`;
    const hideLabel = index > 0;

    return (
        <li className="grid grid-cols-2 md:grid-cols-[1fr_6rem_9rem_9rem_2.75rem] gap-3 items-end py-4 md:py-2 border-b border-rule md:border-0">
            <Field id={id("description")} label="Description" hideLabel={hideLabel} className="col-span-2 md:col-span-1">
                <input
                    id={id("description")}
                    required
                    className="field"
                    value={item.description}
                    onChange={(e) => onChange("description", e.target.value)}
                />
            </Field>
            <Field id={id("quantity")} label="Quantité" hideLabel={hideLabel}>
                <input
                    id={id("quantity")}
                    type="number"
                    required
                    min="1"
                    step="1"
                    className="field text-right"
                    value={item.quantity}
                    onChange={(e) => onChange("quantity", e.target.value)}
                />
            </Field>
            <Field id={id("price")} label="Prix unitaire" hideLabel={hideLabel}>
                <input
                    id={id("price")}
                    type="number"
                    required
                    min="1"
                    step="any"
                    className="field text-right"
                    value={item.unit_price}
                    onChange={(e) => onChange("unit_price", e.target.value)}
                />
            </Field>
            <p className="min-h-11 flex items-center md:justify-end">
                <span className="sr-only">Total de la ligne : </span>
                <Amount value={Number(item.quantity) * Number(item.unit_price)} />
            </p>
            {canRemove && (
                <button
                    type="button"
                    onClick={onRemove}
                    aria-label={`Supprimer la ligne ${index + 1}`}
                    className="min-h-11 w-11 justify-self-end flex items-center justify-center text-soft hover:text-late"
                >
                    <svg aria-hidden viewBox="0 0 20 20" className="w-5 h-5" stroke="currentColor" strokeWidth={2}>
                        <path d="M5 5l10 10M15 5L5 15" />
                    </svg>
                </button>
            )}
        </li>
    );
}
