import type {KeyboardEvent} from "react"
import "./desktop-icon.css"

type DesktopIconProps = {
    /** Texto bajo el ícono (el título de la app). */
    label: string
    /** Ruta de la imagen de 32 px. Sin ella se dibuja un respaldo con la inicial de `label`. */
    icon?: string
    /** Se ve resaltado, como un ícono seleccionado de Windows 98. */
    selected?: boolean
    /** Clic o foco: selecciona. */
    onSelect: () => void
    /** Doble clic o Enter: abre la app. */
    onOpen: () => void
}

/**
 * Ícono del escritorio: imagen con etiqueta. Es un `<button>`, así que tiene foco y se lee como botón.
 * El foco también lo selecciona; Enter lo abre.
 */
function DesktopIcon({label, icon, selected, onSelect, onOpen}: DesktopIconProps) {
    function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        if (event.key !== "Enter") return
        event.preventDefault()
        onOpen()
    }

    return (
        <button type="button"
                className={"desktop-icon" + (selected ? " desktop-icon-selected" : "")}
                onClick={onSelect}
                onFocus={onSelect}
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
