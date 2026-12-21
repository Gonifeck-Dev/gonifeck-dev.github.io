import {useLayoutEffect, useState} from "react"
import "./boot.css"

const MIN_BOOT_MS = 2000
/** Al reiniciar no hay pausa antes del logo (350 ms): el fondo ya cubrió el escritorio. */
const MIN_RESTART_MS = 1650
const MAX_BOOT_MS = 3000
/** Salida del logo y pausa sin logo, ver boot.css. Incluidas en las duraciones de arriba. */
const EXIT_MS = 750
/** Lo que tarda el fondo en cubrir el escritorio al reiniciar, ver boot.css. */
const COVER_MS = 500

function wait(ms: number) {
    return new Promise<void>(resolve => window.setTimeout(resolve, ms))
}

/** Pide las fuentes y espera a que lleguen, al menos `minMs`, sin contar la salida (EXIT_MS). Si se agota el máximo, la visita sigue con la fuente de reemplazo. */
async function waitForFonts(minMs: number) {
    const fonts = Promise.allSettled([
        document.fonts.load('13px "Pixelify Sans"'),
        document.fonts.load('13px "Jersey 10"'),
    ]).then(() => true)
    const timeout = wait(MAX_BOOT_MS - EXIT_MS).then(() => false)
    const [inTime] = await Promise.all([Promise.race([fonts, timeout]), wait(minMs - EXIT_MS)])
    if (!inTime) document.documentElement.dataset.fonts = "fallback"
}

/**
 * Controla la pantalla de arranque de `index.html` mediante `data-boot` en `<html>`:
 * `running` → `leaving` → `done`, y `closing` mientras el fondo cubre el escritorio al reiniciar.
 *
 * @returns `ready` (montar el escritorio) y `restart` (recalcula el tema, cubre el escritorio, llama a `onCovered` y repite el arranque).
 */
export function useBoot() {
    const [run, setRun] = useState<"first" | "restart" | null>("first")

    useLayoutEffect(() => {
        const root = document.documentElement
        if (!run) {
            root.dataset.boot = "done"
            document.querySelector('meta[name="color-scheme"]')?.remove()
            return
        }
        root.dataset.boot = "running"
        let cancelled = false
        void waitForFonts(run === "first" ? MIN_BOOT_MS : MIN_RESTART_MS).then(() => {
            if (!cancelled) root.dataset.boot = "leaving"
            return wait(EXIT_MS)
        }).then(() => {
            if (!cancelled) setRun(null)
        })
        return () => {
            cancelled = true
        }
    }, [run])

    function restart(onCovered: () => void) {
        const root = document.documentElement
        if (root.dataset.boot !== "done") return
        if (window.matchMedia("(prefers-color-scheme: light)").matches) root.dataset.theme = "day"
        else delete root.dataset.theme
        root.dataset.boot = "closing"
        root.dataset.bootRun = "restart"
        void wait(COVER_MS).then(() => {
            onCovered()
            setRun("restart")
        })
    }

    return {ready: run === null, restart}
}
