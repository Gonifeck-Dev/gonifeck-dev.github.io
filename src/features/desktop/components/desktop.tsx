import {Fragment, useEffect, useRef, useState, type CSSProperties, type PointerEvent} from "react"
import {Rnd} from "react-rnd"
import "./desktop.css"
import LightBeam from "@/features/desktop/components/light-beam.tsx"
import TaskBar from "@/features/desktop/components/task-bar.tsx"
import DesktopIcon from "@/features/desktop/components/desktop-icon.tsx"
import Button from "@/components/button/button.tsx"
import AppWindow from "@/components/app-window/app-window.tsx"
import type {AppData} from "@/features/desktop/types/app.ts"
import {useWindows} from "@/features/desktop/hooks/use-windows.ts"
import {useWindowPlacement} from "@/features/desktop/hooks/use-window-placement.ts"
import {useIsMobile, useStartMaximized} from "@/features/desktop/hooks/use-is-mobile.ts"

/** Ms que dura la pantalla apagada al reiniciar. */
const RESTART_DELAY_MS = 400

type DesktopProps = {
    /** Apps que el escritorio puede mostrar como ventanas. */
    apps: AppData[]
}

/**
 * Escritorio: fondo, ventanas arrastrables y barra de tareas.
 * El estado vive en useWindows y la medición del DOM en useWindowPlacement. Si la sesión pasó por móvil, no guarda hasta recargar. Reiniciar (menú Inicio) borra lo guardado y vuelve al estado inicial.
 */
function Desktop({apps}: DesktopProps) {
    const isMobile = useIsMobile()
    const [wasMobile, setWasMobile] = useState(isMobile)
    if (isMobile && !wasMobile) setWasMobile(true)
    const startMaximized = useStartMaximized()
    const {
        windows,
        activeId,
        activate,
        open,
        deactivate,
        minimize,
        toggleMaximize,
        restore,
        close,
        setPosition,
        placeNew,
        keepInside,
        reset
    } = useWindows(apps, startMaximized, !wasMobile)
    const {layerRef, taskBarRef, windowRef, boundsRef, area, startDrag, drag, startRestoreDrag} =
        useWindowPlacement(windows, {setPosition, placeNew, keepInside, restore}, isMobile)
    const [selectedIconId, setSelectedIconId] = useState<string | null>(null)
    const [restarting, setRestarting] = useState(false)
    const restartTimerRef = useRef<number | undefined>(undefined)

    useEffect(() => () => window.clearTimeout(restartTimerRef.current), [])

    function restart() {
        if (restarting) return
        setSelectedIconId(null)
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            reset()
            return
        }
        setRestarting(true)
        restartTimerRef.current = window.setTimeout(() => {
            reset()
            setRestarting(false)
        }, RESTART_DELAY_MS)
    }
    // En móvil solo se ve la ventana de mayor z que no esté minimizada; las demás siguen montadas y ocultas
    const visibleId = windows
        .filter(windowState => !windowState.minimized)
        .reduce<{id: string, z: number} | null>((top, windowState) =>
            !top || windowState.z > top.z ? windowState : top, null)?.id

    function selectIcon(id: string) {
        setSelectedIconId(id)
        deactivate()
    }

    function focusIcon(id: string) {
        setSelectedIconId(id)
    }

    function getApp(appId: string) {
        return apps.find(app => app.id === appId)
    }

    function handleBackgroundPointerDown(event: PointerEvent) {
        if (event.target !== event.currentTarget) return
        deactivate()
        setSelectedIconId(null)
    }

    function handleWindowPointerDown(id: string, maximized: boolean, event: PointerEvent) {
        event.stopPropagation()
        activate(id)
        setSelectedIconId(null)
        if (maximized) startRestoreDrag(id, event)
    }

    const areaStyle = area.width > 0
        ? {"--area-width": `${area.width}px`, "--area-height": `${area.height}px`} as CSSProperties
        : undefined
    const currentId = isMobile ? (visibleId ?? null) : activeId

    return (
        <div className="desktop" data-restarting={restarting || undefined}>
            <div className="desktop-wall" aria-hidden="true"/>
            <LightBeam/>
            <div className="desktop-windows" onPointerDown={handleBackgroundPointerDown} ref={layerRef} style={areaStyle}>
                <ul role="list" className="desktop-icons">
                    {apps.map(app => (
                        <li key={app.id}>
                            <DesktopIcon label={app.title} icon={app.icon}
                                         selected={app.id === selectedIconId}
                                         onSelect={() => selectIcon(app.id)}
                                         onFocus={() => focusIcon(app.id)}
                                         onOpen={() => {
                                             setSelectedIconId(null)
                                             open(app.id)
                                         }}/>
                        </li>
                    ))}
                </ul>
                {windows.map(({id, position, z, minimized, maximized}) => {
                    const app = getApp(id)
                    if (!app) return null
                    const hidden = minimized || (maximized ? area.width === 0 : !position)
                    const windowNode = (
                        <div ref={windowRef(id)}
                             className={maximized ? "desktop-window-maximized" : undefined}
                             onPointerDown={event => handleWindowPointerDown(id, maximized && !isMobile, event)}>
                            <AppWindow title={app.title} menus={app.menus} status={app.status} field={app.field}
                                       maximized={maximized} onMaximize={() => toggleMaximize(id)}
                                       onClose={() => close(id)} onMinimize={() => minimize(id)}>
                                {app.content}
                            </AppWindow>
                        </div>
                    )
                    if (isMobile) {
                        return (
                            <div key={id} className="phone-window" hidden={id !== visibleId}
                                 data-maximized={maximized || undefined} style={{zIndex: z}}>
                                {windowNode}
                            </div>
                        )
                    }
                    const boundsId = `bounds-${id}`
                    return (
                        <Fragment key={id}>
                            <div className="desktop-window-bounds" id={boundsId} aria-hidden="true"
                                 ref={boundsRef(id)}/>
                            <Rnd position={maximized ? {x: 0, y: 0} : position ?? {x: 0, y: 0}}
                                 size={maximized ? area : {width: "auto", height: "auto"}}
                                 disableDragging={maximized}
                                 bounds={`#${boundsId}`}
                                 onDragStart={() => startDrag(id)}
                                 onDrag={(_event, dragData) => drag(id, {x: dragData.x, y: dragData.y})}
                                 dragHandleClassName="window-title-bar"
                                 cancel=".window-controls"
                                 enableResizing={false}
                                 style={{
                                     zIndex: z,
                                     visibility: hidden ? "hidden" : undefined,
                                     pointerEvents: minimized ? "none" : undefined,
                                 }}>
                                {windowNode}
                            </Rnd>
                        </Fragment>
                    )
                })}
            </div>
            <TaskBar ref={taskBarRef} apps={apps} onOpenApp={open} onRestart={restart}>
                {windows.map(({id}) => (
                    <Button key={id} variant="normal"
                            label={getApp(id)?.title}
                            pressed={id === currentId}
                            action={() => id === currentId ? minimize(id) : activate(id)}/>
                ))}
            </TaskBar>
        </div>
    )
}

export default Desktop
