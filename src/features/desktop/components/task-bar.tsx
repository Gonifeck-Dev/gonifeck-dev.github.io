import {useEffect, useId, useRef, useState, type ReactNode, type Ref} from "react"
import "./task-bar.css"
import Button from "@/components/button/button.tsx"
import StartMenu from "@/features/desktop/components/start-menu.tsx"
import type {AppData} from "@/features/desktop/types/app.ts"

type TaskBarProps = {
    /** Botones de tarea: uno por ventana abierta. */
    children?: ReactNode
    /** Apps que lista el menú Inicio. */
    apps?: AppData[]
    /** Se eligió una app en el menú Inicio. */
    onOpenApp?: (id: string) => void
    /** Se eligió Reiniciar en el menú Inicio. */
    onRestart?: () => void
    /** El escritorio lo mide para saber dónde termina el área de trabajo. */
    ref?: Ref<HTMLDivElement>
}

/**
 * Barra de tareas: botón Inicio con su menú, tareas y reloj.
 * El menú Inicio cierra con Escape, al elegir una app y con un clic fuera; en los dos primeros el foco vuelve a Inicio.
 */
function TaskBar({children, apps = [], onOpenApp, onRestart, ref}: TaskBarProps) {
    const [startOpen, setStartOpen] = useState(false)
    const startRef = useRef<HTMLDivElement>(null)
    const startButtonRef = useRef<HTMLButtonElement>(null)
    const menuId = useId()

    useEffect(() => {
        if (!startOpen) return
        function closeOnOutsidePointer(event: PointerEvent) {
            if (startRef.current?.contains(event.target as Node)) return
            setStartOpen(false)
        }
        document.addEventListener("pointerdown", closeOnOutsidePointer, true)
        return () => document.removeEventListener("pointerdown", closeOnOutsidePointer, true)
    }, [startOpen])

    function closeStart() {
        setStartOpen(false)
        startButtonRef.current?.focus()
    }

    function handleSelect(id: string) {
        onOpenApp?.(id)
        closeStart()
    }

    function handleRestart() {
        closeStart()
        onRestart?.()
    }

    return (
        <div className="taskbar" ref={ref}>
            <div className="taskbar-start" ref={startRef}>
                <Button variant="normal" label="Inicio" pressed={startOpen}
                        ariaExpanded={startOpen} ariaControls={startOpen ? menuId : undefined}
                        ref={startButtonRef} action={() => setStartOpen(open => !open)}/>
                {startOpen && <StartMenu id={menuId} apps={apps} onSelect={handleSelect} onRestart={onRestart && handleRestart} onClose={closeStart}/>}
            </div>
            <div className="taskbar-separator" aria-hidden="true"/>
            <div className="taskbar-task">{children}</div>
            <div className="taskbar-separator" aria-hidden="true"/>
            <div className="taskbar-tray">
                4:20 PM
            </div>
        </div>
    )
}

export default TaskBar
