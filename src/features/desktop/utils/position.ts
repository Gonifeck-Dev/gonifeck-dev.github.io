import {clamp} from "@/features/desktop/utils/clamp.ts"
import type {Size, WindowPosition} from "@/features/desktop/types/window.ts"

/**
 * Píxeles de la ventana que siempre quedan dentro del área por la derecha y por abajo.
 * Por la izquierda se suman los botones _ □ X (ver getMinVisibleLeft en useWindowPlacement).
 */
export const WINDOW_MIN_VISIBLE = 80
/** Píxeles que se desplaza cada ventana nueva respecto de la anterior. */
export const NEW_WINDOW_DISPLACEMENT = 24
/** Píxeles que debe moverse el puntero sobre la barra de una ventana maximizada para que se restaure. */
export const RESTORE_DRAG_THRESHOLD = 4

/**
 * Límites de la esquina superior izquierda de una ventana, en px.
 * Es la regla única que usan {@link clampPosition} y el marco del arrastre.
 *
 * @param size - Tamaño de la ventana.
 * @param area - Tamaño del escritorio.
 * @param minVisibleLeft - Píxeles visibles al salir por la izquierda.
 * @returns `minX`/`maxX` y `minY`/`maxY`: hasta dónde puede ir la esquina en cada eje.
 */
export function windowLimits(size: Size, area: Size, minVisibleLeft = WINDOW_MIN_VISIBLE) {
    return {
        minX: minVisibleLeft - size.width,
        maxX: area.width - WINDOW_MIN_VISIBLE,
        minY: 0,
        maxY: area.height - WINDOW_MIN_VISIBLE,
    }
}

/**
 * Mantiene una ventana dentro del área, dejando siempre una parte visible.
 *
 * Por arriba no sale nunca, para que la barra de título siempre se pueda agarrar.
 * Por los lados y abajo puede salir hasta dejar {@link WINDOW_MIN_VISIBLE} px dentro.
 *
 * @param position - Posición que se quiere dar a la ventana (esquina superior izquierda).
 * @param size - Tamaño de la ventana.
 * @param area - Tamaño del escritorio.
 * @param minVisibleLeft - Píxeles visibles al salir por la izquierda.
 * @returns La posición corregida.
 */
export function clampPosition(position: WindowPosition, size: Size, area: Size, minVisibleLeft = WINDOW_MIN_VISIBLE): WindowPosition {
    const {minX, maxX, minY, maxY} = windowLimits(size, area, minVisibleLeft)

    return {
        x: clamp(position.x, minX, maxX),
        y: clamp(position.y, minY, maxY),
    }
}

/**
 * Calcula dónde aparece una ventana recién abierta.
 *
 * Con posición anterior: en cascada, {@link NEW_WINDOW_DISPLACEMENT} px más abajo y a la derecha.
 * Sin posición anterior: centrada en horizontal y a un cuarto de la altura.
 * La ventana nueva no se ubica con el pie fuera del área si cabe en alto; si no cabe, queda arriba (y = 0).
 * Se redondea para no quedar en medio píxel y se ajusta con {@link clampPosition}.
 *
 * @param previousPosition - Esquina superior izquierda de la ventana anterior en la lista, o null si es la primera.
 * @param size - Tamaño de la ventana nueva.
 * @param area - Tamaño del escritorio.
 * @param minVisibleLeft - Píxeles visibles al salir por la izquierda (se pasa a {@link clampPosition}).
 * @returns La posición inicial de la ventana, ya dentro del área.
 */
export function nextPosition(previousPosition: WindowPosition | null, size: Size, area: Size, minVisibleLeft = WINDOW_MIN_VISIBLE): WindowPosition {
    const positionX = previousPosition ? previousPosition.x + NEW_WINDOW_DISPLACEMENT : (area.width - size.width) / 2
    const preferredY = previousPosition ? previousPosition.y + NEW_WINDOW_DISPLACEMENT : area.height / 4
    const positionY = Math.min(preferredY, Math.max(0, area.height - size.height))

    return clampPosition({x: Math.round(positionX), y: Math.round(positionY)}, size, area, minVisibleLeft)
}
