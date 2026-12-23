type Props = {
    item: {
        description: string;
        quantity: number;
        unit_price: number;
    };
    index: number;
    onChange: (index: number, field: string, value: any) => void;
    onRemove: (index: number) => void;
};

export default function InvoiceItemRow({ item, index, onChange, onRemove }: Props) {
    return (
        <div className="relative p-3 sm:p-4 bg-gray-50 rounded-lg border border-gray-100">
            <button
                onClick={() => onRemove(index)}
                className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition p-1"
                title="Supprimer"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pr-6 sm:pr-0">
                <div className="sm:col-span-6">
                    <label className="block text-xs text-gray-500 mb-1 sm:hidden">Description</label>
                    <input
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) => onChange(index, "description", e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-2 gap-3 sm:contents">
                    <div className="sm:col-span-2">
                        <label className="block text-xs text-gray-500 mb-1 sm:hidden">Quantité</label>
                        <input
                            type="number"
                            min="1"
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                            placeholder="Qté"
                            value={item.quantity}
                            onChange={(e) => {
                                const val = Math.max(1, Number(e.target.value));
                                onChange(index, "quantity", val);
                            }}
                        />
                    </div>

                    <div className="sm:col-span-4">
                        <label className="block text-xs text-gray-500 mb-1 sm:hidden">Prix unitaire</label>
                        <input
                            type="number"
                            min="0"
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                            placeholder="Prix unitaire"
                            value={item.unit_price || ""}
                            onChange={(e) => onChange(index, "unit_price", Number(e.target.value))}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
