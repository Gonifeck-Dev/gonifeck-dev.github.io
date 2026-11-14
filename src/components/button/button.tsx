import type {Ref} from "react"
import "./button.css"

type Variant = "normal" | "small" | "medium" | "large"
type Emphasis = "primary" | "secondary"

type ButtonProps = {
    variant: Variant
    emphasis?: Emphasis
    pressed?: boolean
    label?: string
    /** Texto para lectores de pantalla cuando el label no describe la acción (p. ej. un símbolo como "□"). */
    ariaLabel?: string
    /** Estado de un botón que despliega algo (p. ej. el menú Inicio). */
    ariaExpanded?: boolean
    /** Id del elemento que el botón despliega. */
    ariaControls?: string
    /** Para devolver el foco al botón desde fuera. Solo botones: con `href` se ignora. */
    ref?: Ref<HTMLButtonElement>
    icon?: string
    action?: () => void
    href?: string
    newTab?: boolean
    download?: boolean
}

const variantClasses: Record<Variant, string> = {
    normal: "button",
    small: "button button-small",
    medium: "button button-medium",
    large: "button button-large",
}

const emphasisClasses: Record<Emphasis, string> = {
    primary: "button-primary",
    secondary: "button-secondary",
}

function Button({variant, emphasis, pressed, label, ariaLabel, ariaExpanded, ariaControls, ref, icon, action, href, newTab, download}: ButtonProps) {
    const className =
        variantClasses[variant] +
        (emphasis ? " " + emphasisClasses[emphasis] : "") +
        (pressed ? " bevel-sunken" : " bevel-raised")

    if (href) {
        return (
            <a className={className} href={href} aria-label={ariaLabel}
               target={newTab ? "_blank" : undefined}
               rel={newTab ? "noopener noreferrer" : undefined}
               download={download || undefined}>
                {icon && <img src={icon} alt=""/>}
                {label}
            </a>
        )
    }

    return (
        <button className={className} onClick={action} aria-label={ariaLabel}
                aria-expanded={ariaExpanded} aria-controls={ariaControls} ref={ref}>
            {icon && <img src={icon} alt=""/>}
            {label}
        </button>
    )
}

export default Button
