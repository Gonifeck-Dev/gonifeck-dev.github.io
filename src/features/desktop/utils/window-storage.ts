import type {Size, WindowPosition, WindowState} from "@/features/desktop/types/window.ts"
import {clamp} from "@/features/desktop/utils/clamp.ts"
import {WINDOW_MIN_HEIGHT, WINDOW_MIN_WIDTH} from "@/features/desktop/utils/position.ts"

/** Clave de localStorage. Si cambia la forma de lo guardado, sube la versión. */
export const DESKTOP_STORAGE_KEY = "gonifeck:desktop:v1"

/** Lo que se guarda del escritorio. */
export type SavedDesktop = {
    windows: WindowState[]
    activeId: string | null
}

function getStorage(): Storage | null {
    try {
        return window.localStorage
    } catch {
        return null
    }
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value)
}

function parsePosition(value: unknown): WindowPosition | null {
    if (!isRecord(value)) return null
    const {x, y} = value
    if (typeof x !== "number" || typeof y !== "number") return null
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null
    return {x: Math.round(x), y: Math.round(y)}
}

/** Tope de lo leído de localStorage: un valor absurdo no debe fabricar ventanas gigantes (el CSS ya las limita al área). */
const MAX_SAVED_SIZE = 10000

/** Tamaño guardado válido, o null (tamaño automático) si falta, es de forma mala o no es número. Se ajusta a [mínimo, tope]. */
function parseSize(value: unknown): Size | null {
    if (!isRecord(value)) return null
    const {width, height} = value
    if (typeof width !== "number" || typeof height !== "number") return null
    if (!Number.isFinite(width) || !Number.isFinite(height)) return null
    return {
        width: clamp(Math.round(width), WINDOW_MIN_WIDTH, MAX_SAVED_SIZE),
        height: clamp(Math.round(height), WINDOW_MIN_HEIGHT, MAX_SAVED_SIZE),
    }
}

/**
 * Convierte el texto guardado en un escritorio válido.
 * Descarta ventanas con forma mala, de apps que ya no existen o repetidas;
 * ordena por `z` y renumera `z` de 1 a n.
 *
 * @param raw - Texto leído de localStorage, o null si no había.
 * @param appIds - Ids de las apps que existen hoy.
 * @returns El escritorio guardado, o null si no hay nada utilizable (estado inicial).
 */
export function parseDesktop(raw: string | null, appIds: string[]): SavedDesktop | null {
    if (raw === null) return null
    let data: unknown
    try {
        data = JSON.parse(raw)
    } catch {
        return null
    }
    if (!isRecord(data) || !Array.isArray(data.windows)) return null

    const seenIds = new Set<string>()
    const valid: WindowState[] = []
    for (const entry of data.windows as unknown[]) {
        if (!isRecord(entry)) continue
        const {id, z, minimized, maximized} = entry
        if (typeof id !== "string" || !appIds.includes(id) || seenIds.has(id)) continue
        if (typeof z !== "number" || !Number.isFinite(z)) continue
        if (typeof minimized !== "boolean" || typeof maximized !== "boolean") continue
        seenIds.add(id)
        valid.push({id, z, minimized, maximized, position: parsePosition(entry.position), size: parseSize(entry.size)})
    }
    if (data.windows.length > 0 && valid.length === 0) return null

    const windows = valid
        .sort((first, second) => first.z - second.z)
        .map((windowState, index) => ({...windowState, z: index + 1}))
    const activeWindow = windows.find(windowState => windowState.id === data.activeId)
    const activeId = activeWindow && !activeWindow.minimized ? activeWindow.id : null
    return {windows, activeId}
}

/**
 * Lee el escritorio guardado.
 *
 * @param appIds - Ids de las apps que existen hoy.
 * @returns El escritorio guardado, o null si no hay, está dañado o localStorage falla.
 */
export function loadDesktop(appIds: string[]): SavedDesktop | null {
    try {
        return parseDesktop(getStorage()?.getItem(DESKTOP_STORAGE_KEY) ?? null, appIds)
    } catch {
        return null
    }
}

/** Guarda el escritorio. Si localStorage falla (modo privado, cuota), no hace nada. */
export function saveDesktop(windows: WindowState[], activeId: string | null): void {
    try {
        const saved: SavedDesktop = {windows, activeId}
        getStorage()?.setItem(DESKTOP_STORAGE_KEY, JSON.stringify(saved))
    } catch {
        return
    }
}

/** Borra el escritorio guardado. Si localStorage falla, no hace nada. */
export function clearDesktop(): void {
    try {
        getStorage()?.removeItem(DESKTOP_STORAGE_KEY)
    } catch {
        return
    }
}
