import {useEffect, useRef, type KeyboardEvent} from "react"
import "./start-menu.css"
import {useTranslation} from "react-i18next"
import type {AppData} from "@/features/desktop/types/app.ts"

type StartMenuProps = {
    /** Id del `<nav>`; el botón Inicio lo apunta con `aria-controls`. */
    id: string
    /** Apps del catálogo: una entrada por app. */
    apps: AppData[]
    /** Se eligió una app. */
    onSelect: (id: string) => void
    /** Se eligió Reiniciar. Sin esta función no se muestra la entrada. */
    onRestart?: () => void
    /** Escape o Tab: cerrar el menú. */
    onClose: () => void
}

/**
 * Menú Inicio: franja de marca y una entrada por app. Con `onRestart`, al pie y tras un separador, la entrada Reiniciar. Se monta solo cuando está abierto.
 * Al montarse enfoca la primera entrada; flechas, Inicio y Fin mueven el foco; Escape y Tab cierran.
 * Quien lo usa lo posiciona (lo hace `.taskbar-start`) y decide cuándo desmontarlo.
 */
function StartMenu({id, apps, onSelect, onRestart, onClose}: StartMenuProps) {
    const {t} = useTranslation()
    const menuRef = useRef<HTMLElement>(null)

    useEffect(() => {
        menuRef.current?.querySelector("button")?.focus()
    }, [])

    function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
        if (event.key === "Escape" || event.key === "Tab") {
            event.preventDefault()
            onClose()
            return
        }
        const items = Array.from(event.currentTarget.querySelectorAll("button"))
        if (items.length === 0) return
        const index = items.indexOf(event.target as HTMLButtonElement)
        let next: number
        if (event.key === "ArrowDown") next = index === items.length - 1 ? 0 : index + 1
        else if (event.key === "ArrowUp") next = index <= 0 ? items.length - 1 : index - 1
        else if (event.key === "Home") next = 0
        else if (event.key === "End") next = items.length - 1
        else return
        event.preventDefault()
        items[next]?.focus()
    }

    return (
        <nav id={id} ref={menuRef} className="start-menu" aria-label={t("startMenu")} tabIndex={-1}
             onKeyDown={handleKeyDown}>
            <div className="start-menu-brand" aria-hidden="true">
                <span className="start-menu-brand-name">Gonifeck</span>
                <span>-DEV</span>
            </div>
            <ul className="start-menu-list">
                {apps.map(app => (
                    <li key={app.id}>
                        <button type="button" className="start-menu-item" onClick={() => onSelect(app.id)}>
                            {app.icon
                                ? <img className="start-menu-icon" src={app.icon} alt="" draggable={false}/>
                                : <span className="start-menu-icon start-menu-icon-fallback" aria-hidden="true">
                                    {app.title.charAt(0).toUpperCase()}
                                  </span>}
                            <span className="start-menu-label">{app.title}</span>
                        </button>
                    </li>
                ))}
                {onRestart && (
                    <>
                        <li className="start-menu-separator" role="presentation" aria-hidden="true"/>
                        <li>
                            <button type="button" className="start-menu-item" onClick={onRestart}>
                                <span className="start-menu-icon start-menu-icon-fallback" aria-hidden="true">R</span>
                                <span className="start-menu-label">{t("restart")}</span>
                            </button>
                        </li>
                    </>
                )}
            </ul>
        </nav>
    )
}

export default StartMenu
