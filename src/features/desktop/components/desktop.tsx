import {Fragment, type PointerEvent} from "react"
import {Rnd} from "react-rnd"
import "./desktop.css"
import LightBeam from "@/features/desktop/components/light-beam.tsx"
import TaskBar from "@/features/desktop/components/task-bar.tsx"
import Button from "@/components/button/button.tsx"
import AppWindow from "@/components/app-window/app-window.tsx"
import type {AppData} from "@/features/desktop/types/app.ts"
import {useWindows} from "@/features/desktop/hooks/use-windows.ts"
import {useWindowPlacement} from "@/features/desktop/hooks/use-window-placement.ts"

type DesktopProps = {
    /** Apps que el escritorio puede mostrar como ventanas. */
    apps: AppData[]
}

/**
 * Escritorio: fondo, ventanas arrastrables y barra de tareas.
 * El estado vive en useWindows y la medición del DOM en useWindowPlacement.
 */
function Desktop({apps}: DesktopProps) {
    const {
        windows,
        activeId,
        activate,
        deactivate,
        minimize,
        toggleMaximize,
        restore,
        close,
        setPosition,
        placeNew,
        keepInside
    } = useWindows(apps)
    const {layerRef, taskBarRef, windowRef, boundsRef, area, startDrag, drag, startRestoreDrag} =
        useWindowPlacement(windows, {setPosition, placeNew, keepInside, restore})

    function getApp(appId: string) {
        return apps.find(app => app.id === appId)
    }

    function handleBackgroundPointerDown(event: PointerEvent) {
        if (event.target === event.currentTarget) deactivate()
    }

    return (
        <div className="desktop">
            <div className="desktop-wall" aria-hidden="true"/>
            <LightBeam/>
            <div className="desktop-windows" onPointerDown={handleBackgroundPointerDown} ref={layerRef}>
                {windows.map(({id, position, z, minimized, maximized}) => {
                    const app = getApp(id)
                    if (!app) return null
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
                                     display: minimized ? "none" : undefined,
                                     visibility: position ? undefined : "hidden",
                                 }}>
                                <div ref={windowRef(id)}
                                     className={maximized ? "desktop-window-maximized" : undefined}
                                     onPointerDown={event => {
                                         event.stopPropagation()
                                         activate(id)
                                         if (maximized) startRestoreDrag(id, event)
                                     }}>
                                    <AppWindow title={app.title} menus={app.menus} status={app.status} field={app.field}
                                               maximized={maximized} onMaximize={() => toggleMaximize(id)}
                                               onClose={() => close(id)} onMinimize={() => minimize(id)}>
                                        {app.content}
                                    </AppWindow>
                                </div>
                            </Rnd>
                        </Fragment>
                    )
                })}
            </div>
            <TaskBar ref={taskBarRef}>
                {windows.map(({id}) => (
                    <Button key={id} variant="normal"
                            label={getApp(id)?.title}
                            pressed={id === activeId}
                            action={() => id === activeId ? minimize(id) : activate(id)}/>
                ))}
            </TaskBar>
        </div>
    )
}

export default Desktop
