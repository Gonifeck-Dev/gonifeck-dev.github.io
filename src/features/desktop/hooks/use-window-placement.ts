import {useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent} from "react"
import {flushSync} from "react-dom"
import {useTranslation} from "react-i18next"
import {clamp} from "@/features/desktop/utils/clamp.ts"
import type {Size, WindowPosition, WindowState} from "@/features/desktop/types/window.ts"
import {clampPosition, clampSize, WINDOW_MIN_VISIBLE, RESTORE_DRAG_THRESHOLD, nextPosition, windowLimits} from "@/features/desktop/utils/position.ts"
import {measureArea, measureHiddenHeight, measureMinVisibleLeft, measureSize} from "@/features/desktop/utils/measure.ts"

type WindowActions = {
    setPosition: (id: string, position: WindowPosition) => void
    setGeometry: (id: string, size: Size, position: WindowPosition) => void
    placeNew: (calculatePosition: (id: string, previousPosition: WindowPosition | null) => WindowPosition | null) => void
    keepInside: (calculatePosition: (id: string, position: WindowPosition) => WindowPosition) => void
    restore: (id: string) => void
}

/**
 * Conecta el estado de las ventanas con el DOM: mide el área y cada ventana, ubica las
 * ventanas nuevas, devuelve al área las que quedan fuera y limita el arrastre.
 * Las reglas de posición están en utils/position.ts.
 *
 * @param windows - Ventanas abiertas (de useWindows).
 * @param actions - `setPosition`, `setGeometry`, `placeNew`, `keepInside` y `restore` de useWindows.
 * @param isMobile - Si es `true`, no ubica ventanas: en móvil ocupan el área y quedan sin posición hasta pasar a escritorio.
 * @returns Refs para conectar en Desktop (capa, barra de tareas, cada ventana y su marco),
 *   el área disponible (`area`) y los manejadores del arrastre (`startDrag`, `drag`, `startRestoreDrag`)
 *   y del redimensionado (`startResize`, `resizeStop`).
 */
export function useWindowPlacement(windows: WindowState[], {setPosition, setGeometry, placeNew, keepInside, restore}: WindowActions, isMobile: boolean) {
    const layerRef = useRef<HTMLDivElement>(null)
    const taskBarRef = useRef<HTMLDivElement>(null)
    const windowRefs = useRef(new Map<string, HTMLDivElement>())
    const boundsRefs = useRef(new Map<string, HTMLDivElement>())
    const [area, setArea] = useState<Size>({width: 0, height: 0})
    const {i18n} = useTranslation()
    const fittingIdsRef = useRef<string[]>([])
    const stopRestoreDragRef = useRef<(() => void) | null>(null)

    // Si el escritorio se desmonta en pleno gesto, suelta los listeners de window
    useEffect(() => () => stopRestoreDragRef.current?.(), [])

    function getArea(): Size {
        const layer = layerRef.current
        return layer ? measureArea(layer, taskBarRef.current) : {width: 0, height: 0}
    }

    function getSize(id: string): Size {
        const windowNode = windowRefs.current.get(id)
        return windowNode ? measureSize(windowNode) : {width: 0, height: 0}
    }

    function isHidden(size: Size): boolean {
        return size.width === 0 && size.height === 0
    }

    function getMinVisibleLeft(id: string): number {
        const windowNode = windowRefs.current.get(id)
        return windowNode ? measureMinVisibleLeft(windowNode) : WINDOW_MIN_VISIBLE
    }

    // Refs por ID: guardan el nodo al montarse y lo borran al desmontarse
    function windowRef(id: string) {
        return (node: HTMLDivElement | null) => {
            if (node) windowRefs.current.set(id, node)
            else windowRefs.current.delete(id)
        }
    }

    function boundsRef(id: string) {
        return (node: HTMLDivElement | null) => {
            if (node) boundsRefs.current.set(id, node)
            else boundsRefs.current.delete(id)
        }
    }

    // Ubica las ventanas nuevas después de dibujarlas (recién ahí se conoce su tamaño) y antes de que el navegador pinte. Las maximizadas sin posición esperan a que se restauren o a que se pase a escritorio
    useLayoutEffect(() => {
        if (isMobile) return
        const allWindowsPlaced = windows.every(windowState => windowState.position !== null || windowState.maximized)
        if (allWindowsPlaced) return
        const maximizedIds = new Set(windows.filter(windowState => windowState.maximized).map(windowState => windowState.id))
        const currentArea = getArea()
        placeNew((id, previousPosition) => {
            if (maximizedIds.has(id)) return null
            const size = getSize(id)
            return isHidden(size) ? null : nextPosition(previousPosition, size, currentArea, getMinVisibleLeft(id))
        })
    }, [windows, placeNew, isMobile, area])

    const maximizedKey = windows.filter(windowState => windowState.maximized).map(windowState => windowState.id).join(",")
    const previousMaximizedRef = useRef<Set<string>>(new Set())

    // Al restaurar una ventana maximizada, su posición guardada pudo quedar fuera si el área cambió mientras tanto
    useLayoutEffect(() => {
        const maximizedIds = new Set(maximizedKey ? maximizedKey.split(",") : [])
        const restoredIds = [...previousMaximizedRef.current].filter(id => !maximizedIds.has(id))
        previousMaximizedRef.current = maximizedIds
        if (restoredIds.length === 0) return
        const currentArea = getArea()
        keepInside((id, position) => {
            if (!restoredIds.includes(id)) return position
            const size = getSize(id)
            return isHidden(size) ? position : clampPosition(position, size, currentArea, getMinVisibleLeft(id))
        })
    }, [maximizedKey, keepInside])

    // Si la capa de ventanas cambia de tamaño, guarda el área nueva y devuelve al área las ventanas que quedaron fuera
    useEffect(() => {
        const layer = layerRef.current
        if (!layer) return
        setArea(getArea())
        const observer = new ResizeObserver(() => {
            const currentArea = getArea()
            setArea(currentArea)
            keepInside((id, position) => {
                const size = getSize(id)
                return isHidden(size) ? position : clampPosition(position, size, currentArea, getMinVisibleLeft(id))
            })
        })
        observer.observe(layer)
        return () => observer.disconnect()
    }, [keepInside])

    // Ajusta el marco invisible de la ventana: la caja donde debe caber entera para cumplir
    // las reglas de clampPosition. React-rnd lo usa como límite durante el arrastre.
    function startDrag(id: string) {
        const boundsBox = boundsRefs.current.get(id)
        if (!boundsBox) return
        const {width, height} = getSize(id)
        const {minX, maxX, minY, maxY} = windowLimits({width, height}, getArea(), getMinVisibleLeft(id))
        boundsBox.style.left = `${minX}px`
        boundsBox.style.top = `${minY}px`
        boundsBox.style.width = `${maxX + width - minX}px`
        boundsBox.style.height = `${maxY + height - minY}px`
    }

    function drag(id: string, position: WindowPosition) {
        setPosition(id, clampPosition(position, getSize(id), getArea(), getMinVisibleLeft(id)))
    }

    /** Antes de redimensionar: el marco invisible pasa a ser el área entera, para que el borde de la ventana no salga de ella. */
    function startResize(id: string) {
        const boundsBox = boundsRefs.current.get(id)
        if (!boundsBox) return
        const {width, height} = getArea()
        boundsBox.style.left = "0px"
        boundsBox.style.top = "0px"
        boundsBox.style.width = `${width}px`
        boundsBox.style.height = `${height}px`
        // Sin tamaño guardado la ventana mide lo que su contenido y no sigue al marco que se arrastra: se fija antes de empezar
        const windowState = windows.find(candidate => candidate.id === id)
        if (windowState?.position && !windowState.size) setGeometry(id, clampSize(getSize(id), getArea()), windowState.position)
    }

    /** Al soltar: guarda tamaño y posición una sola vez, ajustados al mínimo y al área. */
    function resizeStop(id: string, size: Size, position: WindowPosition) {
        const currentArea = getArea()
        const fittedSize = clampSize(size, currentArea)
        const roundedPosition = {x: Math.round(position.x), y: Math.round(position.y)}
        setGeometry(id, fittedSize, clampPosition(roundedPosition, fittedSize, currentArea, getMinVisibleLeft(id)))
    }

    // Antes de cambiar el idioma, anota qué ventanas muestran todo su contenido: el DOM aún tiene el texto anterior
    useEffect(() => {
        function rememberFitting() {
            fittingIdsRef.current = [...windowRefs.current]
                .filter(([, windowNode]) => measureHiddenHeight(windowNode) === 0)
                .map(([id]) => id)
        }
        i18n.on("languageChanging", rememberFitting)
        return () => i18n.off("languageChanging", rememberFitting)
    }, [i18n])

    // Con el texto nuevo ya dibujado, crecen las ventanas redimensionadas que dejaron de mostrarlo todo; si no caben hacia abajo, suben lo justo. Sin dependencias: solo actúa si hay ventanas anotadas
    useLayoutEffect(() => {
        const fittingIds = fittingIdsRef.current
        if (fittingIds.length === 0) return
        fittingIdsRef.current = []
        if (isMobile) return
        const areaHeight = getArea().height
        for (const {id, size, position, maximized} of windows) {
            const windowNode = windowRefs.current.get(id)
            if (!windowNode || !size || !position || maximized || !fittingIds.includes(id)) continue
            const hiddenHeight = measureHiddenHeight(windowNode)
            if (hiddenHeight === 0) continue
            const height = Math.min(size.height + hiddenHeight, Math.floor(areaHeight))
            resizeStop(id, {width: size.width, height}, {x: position.x, y: Math.min(position.y, Math.max(0, areaHeight - height))})
        }
    })

    /**
     * Arrastrar la barra de título de una ventana maximizada la restaura y la lleva con el puntero.
     * Hasta que el puntero se mueve RESTORE_DRAG_THRESHOLD px no pasa nada, para no romper clic ni doble clic.
     * El puntero queda sobre la barra en la misma proporción horizontal que tenía.
     */
    function startRestoreDrag(id: string, event: ReactPointerEvent) {
        if (!event.isPrimary) return
        if (stopRestoreDragRef.current) return
        const target = event.target
        if (event.button !== 0 || !(target instanceof Element)) return
        const titleBar = target.closest(".window-title-bar")
        if (!titleBar || target.closest(".window-controls")) return

        const barRect = titleBar.getBoundingClientRect()
        const pointerId = event.pointerId
        const startX = event.clientX
        const startY = event.clientY
        const grabRatio = clamp((startX - barRect.left) / barRect.width, 0, 1)
        const grabOffsetY = startY - barRect.top
        let restored = false

        function follow(moveEvent: PointerEvent) {
            const layerRect = layerRef.current?.getBoundingClientRect()
            if (!layerRect) return
            const {width} = getSize(id)
            drag(id, {
                x: Math.round(moveEvent.clientX - layerRect.left - grabRatio * width),
                y: Math.round(moveEvent.clientY - layerRect.top - grabOffsetY),
            })
        }

        function handleMove(moveEvent: PointerEvent) {
            if (moveEvent.pointerId !== pointerId) return
            if (!restored) {
                const distance = Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY)
                if (distance < RESTORE_DRAG_THRESHOLD) return
                restored = true
                flushSync(() => restore(id))
                flushSync(() => follow(moveEvent))
                return
            }
            follow(moveEvent)
        }

        function stop() {
            window.removeEventListener("pointermove", handleMove)
            window.removeEventListener("pointerup", stop)
            window.removeEventListener("pointercancel", stop)
            stopRestoreDragRef.current = null
        }

        window.addEventListener("pointermove", handleMove)
        window.addEventListener("pointerup", stop)
        window.addEventListener("pointercancel", stop)
        stopRestoreDragRef.current = stop
    }

    return {layerRef, taskBarRef, windowRef, boundsRef, area, startDrag, drag, startResize, resizeStop, startRestoreDrag}
}
