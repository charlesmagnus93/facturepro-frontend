const variants = {
    primary: "bg-brand text-white hover:bg-brand-deep",
    secondary: "bg-white text-brand border border-brand hover:bg-brand-tint",
    quiet: "text-brand underline underline-offset-4 decoration-rule hover:decoration-brand",
    danger: "text-late underline underline-offset-4 decoration-rule hover:decoration-late",
    dangerSolid: "bg-late text-white hover:brightness-90",
} as const;

export type ButtonVariant = keyof typeof variants;

/** Style des boutons, à poser aussi sur les liens qui ont l'allure d'un bouton. */
export function buttonClass(variant: ButtonVariant = "primary"): string {
    const isText = variant === "quiet" || variant === "danger";
    const padding = isText ? "" : "px-4";
    return `inline-flex items-center justify-center gap-2 min-h-11 ${padding} rounded-sm text-sm font-semibold whitespace-nowrap transition-colors disabled:opacity-60 ${variants[variant]}`;
}

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
};

export default function Button({ variant, className = "", type = "button", ...props }: Props) {
    return <button type={type} className={`${buttonClass(variant)} ${className}`} {...props} />;
}
