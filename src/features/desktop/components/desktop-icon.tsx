import type {KeyboardEvent, MouseEvent} from "react"
import "./desktop-icon.css"

type DesktopIconProps = {
    /** Texto bajo el ícono (el título de la app). */
    label: string
    /** Ruta de la imagen de 32 px. Sin ella se dibuja un respaldo con la inicial de `label`. */
    icon?: string
    /** Se ve resaltado, como un ícono seleccionado de Windows 98. */
    selected?: boolean
    /** Clic: selecciona el ícono y desactiva la ventana activa. */
    onSelect: () => void
    /** Foco (p. ej. con Tab): selecciona el ícono sin tocar la ventana activa. */
    onFocus: () => void
    /** Doble clic, un toque en pantalla táctil o Enter: abre la app. */
    onOpen: () => void
}

/**
 * Ícono del escritorio: imagen con etiqueta. Es un `<button>`, así que tiene foco y se lee como botón.
 * El foco también lo selecciona; Enter lo abre.
 */
function DesktopIcon({label, icon, selected, onSelect, onFocus, onOpen}: DesktopIconProps) {
    function handleClick(event: MouseEvent<HTMLButtonElement>) {
        if ((event.nativeEvent as PointerEvent).pointerType === "touch") {
            onOpen()
            return
        }
        onSelect()
    }

    function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        if (event.key !== "Enter") return
        event.preventDefault()
        onOpen()
    }

    return (
        <button type="button"
                className={"desktop-icon" + (selected ? " desktop-icon-selected" : "")}
                aria-pressed={selected}
                onClick={handleClick}
                onFocus={onFocus}
                onDoubleClick={onOpen}
                onKeyDown={handleKeyDown}>
            {icon
                ? <img className="desktop-icon-image" src={icon} alt="" draggable={false}/>
                : <span className="desktop-icon-image desktop-icon-fallback" aria-hidden="true">
                    {label.charAt(0).toUpperCase()}
                  </span>}
            <span className="desktop-icon-label">{label}</span>
        </button>
    )
}

export default DesktopIcon
