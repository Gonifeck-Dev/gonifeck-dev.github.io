import {useSyncExternalStore} from "react"

/**
 * Corte de la interfaz móvil: ventana angosta (cualquier dispositivo) o ventana baja con puntero principal táctil
 * (teléfono en horizontal). Es la única copia de esta cadena: el CSS lee el atributo `data-mobile` que escribe App.
 */
export const MOBILE_QUERY = "(max-width: 767px), (max-height: 500px) and (pointer: coarse)"

function subscribe(onChange: () => void) {
    const mediaQuery = window.matchMedia(MOBILE_QUERY)
    mediaQuery.addEventListener("change", onChange)
    return () => mediaQuery.removeEventListener("change", onChange)
}

function getSnapshot() {
    return window.matchMedia(MOBILE_QUERY).matches
}

/**
 * Dice si hay que mostrar la interfaz móvil. Se actualiza al girar o redimensionar la ventana.
 *
 * @returns `true` si se cumple {@link MOBILE_QUERY}.
 */
export function useIsMobile(): boolean {
    return useSyncExternalStore(subscribe, getSnapshot, () => false)
}
