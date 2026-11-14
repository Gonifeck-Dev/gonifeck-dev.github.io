import {useSyncExternalStore} from "react"

/**
 * Corte de la interfaz móvil: ventana angosta (cualquier dispositivo) o ventana baja con puntero principal táctil
 * (teléfono en horizontal). Es la única copia de esta cadena: el CSS lee el atributo `data-mobile` que escribe App.
 */
export const MOBILE_QUERY = "(max-width: 767px), (max-height: 500px) and (pointer: coarse)"

/** Orientación apaisada. Solo tiene sentido dentro de móvil: nunca se usa sola. */
export const LANDSCAPE_QUERY = "(orientation: landscape)"

/** Puntero principal preciso (ratón, lápiz de portátil). Sin él (tablet táctil) se desactiva redimensionar: los bordes de 6 px no se pueden agarrar con el dedo. */
export const FINE_POINTER_QUERY = "(pointer: fine)"

function subscribeTo(query: string) {
    return (onChange: () => void) => {
        const mediaQuery = window.matchMedia(query)
        mediaQuery.addEventListener("change", onChange)
        return () => mediaQuery.removeEventListener("change", onChange)
    }
}

const subscribeMobile = subscribeTo(MOBILE_QUERY)
const subscribeLandscape = subscribeTo(LANDSCAPE_QUERY)
const subscribeFinePointer = subscribeTo(FINE_POINTER_QUERY)

function getMobileSnapshot() {
    return window.matchMedia(MOBILE_QUERY).matches
}

function getLandscapeSnapshot() {
    return window.matchMedia(LANDSCAPE_QUERY).matches
}

function getFinePointerSnapshot() {
    return window.matchMedia(FINE_POINTER_QUERY).matches
}

/**
 * Dice si hay que mostrar la interfaz móvil. Se actualiza al girar o redimensionar la ventana.
 *
 * @returns `true` si se cumple {@link MOBILE_QUERY}.
 */
export function useIsMobile(): boolean {
    return useSyncExternalStore(subscribeMobile, getMobileSnapshot, () => false)
}

/**
 * Dice si las ventanas nuevas deben nacer maximizadas: móvil y en horizontal.
 *
 * @returns `true` si se cumplen {@link MOBILE_QUERY} y {@link LANDSCAPE_QUERY}.
 */
export function useStartMaximized(): boolean {
    const isMobile = useIsMobile()
    const isLandscape = useSyncExternalStore(subscribeLandscape, getLandscapeSnapshot, () => false)
    return isMobile && isLandscape
}

/**
 * Dice si se puede redimensionar ventanas: el puntero principal es preciso.
 *
 * @returns `true` si se cumple {@link FINE_POINTER_QUERY}.
 */
export function useCanResize(): boolean {
    return useSyncExternalStore(subscribeFinePointer, getFinePointerSnapshot, () => true)
}
