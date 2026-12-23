import Button from "@/components/button";

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
    return (
        <div role="alert" className="bg-late-tint border-l-4 border-late p-4 sm:p-5">
            <p className="font-medium">{message}</p>
            <p className="text-sm text-soft mt-1 mb-3">Vérifiez votre connexion, puis réessayez.</p>
            <Button variant="secondary" onClick={onRetry}>Réessayer</Button>
        </div>
    );
}

type EmptyProps = {
    title: string;
    text: string;
    children?: React.ReactNode;
};

export function EmptyState({ title, text, children }: EmptyProps) {
    return (
        <div className="bg-white border border-rule p-6 sm:p-10">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="text-soft mt-1 mb-5 max-w-prose">{text}</p>
            {children}
        </div>
    );
}

export function LoadingState() {
    return (
        <div role="status" className="space-y-px">
            <span className="sr-only">Chargement…</span>
            {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-white animate-pulse motion-reduce:animate-none" />
            ))}
        </div>
    );
}
