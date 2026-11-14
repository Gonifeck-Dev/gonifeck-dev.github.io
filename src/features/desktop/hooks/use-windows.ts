import {useCallback, useState} from "react"
import type {AppData} from "@/features/desktop/types/app.ts"
import type {WindowPosition, WindowState} from "@/features/desktop/types/window.ts"

/** Z que debe tener una ventana nueva para quedar encima de todas. */
function nextZ(windows: WindowState[]): number {
    return Math.max(0, ...windows.map(windowState => windowState.z)) + 1
}

/** Sube la ventana `id` al frente y la saca de minimizada. No toca `maximized`. */
function bringToFront(windows: WindowState[], id: string): WindowState[] {
    const z = nextZ(windows)
    return windows.map(windowState =>
        windowState.id === id ? {...windowState, z, minimized: false} : windowState
    )
}

/**
 * Estado de las ventanas abiertas y de cuál está activa. No mide el DOM: las posiciones
 * llegan calculadas desde useWindowPlacement.
 *
 * @param apps - Catálogo de apps. Al cargar se abren las que tienen `openAtStart`, en su orden.
 * @param startMaximized - Si es `true`, las ventanas que se creen (al cargar o con `open`) nacen maximizadas. No cambia las ya abiertas.
 * @returns `windows` y `activeId` (null si ninguna está activa), y las acciones para cambiarlos.
 */
export function useWindows(apps: AppData[], startMaximized = false) {
    const [windows, setWindows] = useState<WindowState[]>(() =>
        apps
            .filter(app => app.openAtStart)
            .map((app, index) => ({id: app.id, z: index + 1, minimized: false, maximized: startMaximized, position: null}))
    )
    const [activeId, setActiveId] = useState<string | null>(() =>
        apps.find(app => app.openAtStart)?.id ?? null
    )

    /** Trae la ventana al frente, la restaura si estaba minimizada y la marca activa. */
    function activate(id: string) {
        setWindows(previousWindows => bringToFront(previousWindows, id))
        setActiveId(id)
    }

    /**
     * Abre la app `id`: si no tiene ventana, la crea al frente (sin posición; useWindowPlacement la ubica en cascada).
     * Si ya está abierta, la trae al frente y la restaura si estaba minimizada. Una ventana maximizada sigue maximizada.
     */
    function open(id: string) {
        setWindows(previousWindows => {
            if (previousWindows.some(windowState => windowState.id === id)) return bringToFront(previousWindows, id)
            return [...previousWindows, {id, z: nextZ(previousWindows), minimized: false, maximized: startMaximized, position: null}]
        })
        setActiveId(id)
    }

    /** Deja el escritorio sin ventana activa. */
    function deactivate() {
        setActiveId(null)
    }

    /** Cierra la ventana `id` y la quita de la lista. Si era la activa, el escritorio queda sin ventana activa. */
    function close(id: string) {
        setWindows(previousWindows => previousWindows.filter(windowState => windowState.id !== id))
        setActiveId(previousActiveId => previousActiveId === id ? null : previousActiveId)
    }

    /** Oculta la ventana sin cerrarla. Si era la activa, el escritorio queda sin ventana activa. */
    function minimize(id: string) {
        setWindows(previousWindows => previousWindows.map(windowState =>
            windowState.id === id ? {...windowState, minimized: true} : windowState
        ))
        setActiveId(previousActiveId => previousActiveId === id ? null : previousActiveId)
    }

    /** Pone o quita `maximized` en la ventana `id`. No toca la posición guardada. */
    function setMaximized(id: string, maximized: boolean) {
        setWindows(previousWindows => previousWindows.map(windowState =>
            windowState.id === id ? {...windowState, maximized} : windowState
        ))
    }

    /** Alterna entre maximizada y tamaño normal. No toca la posición guardada: al restaurar, la ventana vuelve a ella. */
    function toggleMaximize(id: string) {
        setWindows(previousWindows => previousWindows.map(windowState =>
            windowState.id === id ? {...windowState, maximized: !windowState.maximized} : windowState
        ))
    }

    /** Saca la ventana de maximizada. No toca la posición guardada. */
    function restore(id: string) {
        setMaximized(id, false)
    }

    function setPosition(id: string, position: WindowPosition) {
        setWindows(previousWindows => previousWindows.map(windowState =>
            windowState.id === id ? {...windowState, position} : windowState
        ))
    }

    /**
     * Ubica las ventanas que aún no tienen posición, en orden de apertura.
     * Cada una recibe la posición de la anterior, para salir en cascada.
     */
    const placeNew = useCallback((calculatePosition: (id: string, previousPosition: WindowPosition | null) => WindowPosition) => {
        // useCallback: useWindowPlacement usa placeNew y keepInside como dependencias de sus efectos
        setWindows(previousWindows => {
            let previousPosition: WindowPosition | null = null
            return previousWindows.map(windowState => {
                if (windowState.position) {
                    previousPosition = windowState.position
                    return windowState
                }
                const position = calculatePosition(windowState.id, previousPosition)
                previousPosition = position
                return {...windowState, position}
            })
        })
    }, [])

    /**
     * Recalcula la posición de todas las ventanas ya ubicadas (p. ej. al cambiar el tamaño del área),
     * salvo las maximizadas: ocupan todo el área y conservan su posición guardada.
     * Si ninguna cambia, devuelve el mismo estado para no redibujar.
     */
    const keepInside = useCallback((calculatePosition: (id: string, position: WindowPosition) => WindowPosition) => {
        setWindows(previousWindows => {
            let anyMoved = false
            const updatedWindows = previousWindows.map(windowState => {
                if (!windowState.position || windowState.maximized) return windowState
                const newPosition = calculatePosition(windowState.id, windowState.position)
                const isSamePosition = newPosition.x === windowState.position.x && newPosition.y === windowState.position.y
                if (isSamePosition) return windowState
                anyMoved = true
                return {...windowState, position: newPosition}
            })
            return anyMoved ? updatedWindows : previousWindows
        })
    }, [])

    return {windows, activeId, activate, open, deactivate, minimize, toggleMaximize, restore, close, setPosition, placeNew, keepInside}
}
