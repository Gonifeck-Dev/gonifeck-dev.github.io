import "./app-window.css"
import Button from "@/components/button/button.tsx"
import type {ReactNode} from "react"
import {useTranslation} from "react-i18next"

export type MenuData = {
    title: string,
    options: string[],
}

export type StatusData = {
    text: string,
    easterEggs: string,
}

type AppWindowProps = {
    title: string,
    icon?: string,
    menus?: MenuData[],
    status?: StatusData,
    field?: boolean,
    children?: ReactNode,
    /** Botón X: cierra la ventana. */
    onClose?: () => void,
    /** Botón _: oculta la ventana sin cerrarla. */
    onMinimize?: () => void,
    /** Ocupa todo el área del escritorio. El botón pasa de □ a ❐. */
    maximized?: boolean,
    /** Botón □/❐ y doble clic en la barra de título: alternan entre maximizada y normal. */
    onMaximize?: () => void,
}

function AppWindow({title, icon, menus, status, field, children, onClose, onMinimize, maximized, onMaximize}: AppWindowProps) {
    const {t} = useTranslation()
    return (
        <div className={maximized ? "window window-maximized" : "window"}>
            <div className="window-title-bar" onDoubleClick={onMaximize}>
                {icon && <img src={icon} alt=""/>}
                <span className="window-title">
                    {title}
                </span>

                <div className="window-controls" onDoubleClick={event => event.stopPropagation()}>
                    <Button variant="small" action={onMinimize} label="_" ariaLabel={t("minimize")}/>
                    <Button variant="small" action={onMaximize} label={maximized ? "❐" : "□"} ariaLabel={maximized ? t("restore") : t("maximize")}/>
                    <Button variant="small" action={onClose} label="X" ariaLabel={t("close")}/>
                </div>
            </div>

            {menus && (
                <ul className="window-menu">
                    {menus.map(menu => (
                        <li key={menu.title} className="window-menu-item">
                            {menu.title}
                        </li>
                    ))}
                </ul>
            )}

            <div className={field ? "window-content window-content-field" : "window-content"}>
                {children}
            </div>

            {status && (
                <div className="window-status">
                    <span className="window-status-item">{status.text}</span>
                    <span className="window-status-item">{status.easterEggs}</span>
                </div>
            )}
        </div>
    )
}

export default AppWindow

