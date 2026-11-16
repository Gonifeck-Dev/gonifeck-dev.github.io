import i18n from "i18next"
import {initReactI18next} from "react-i18next"
import {es} from "@/i18n/es.ts"
import {en} from "@/i18n/en.ts"

/** Clave de localStorage del idioma. Si cambia la forma de lo guardado, sube la versión. */
export const LANGUAGE_STORAGE_KEY = "gonifeck:lang:v1"

/** Idiomas disponibles. */
export type Language = "es" | "en"

function isLanguage(value: unknown): value is Language {
    return value === "es" || value === "en"
}

/**
 * Idioma inicial: el guardado; si no hay, el primero de `navigator.languages` que sea español o inglés; si no, inglés.
 */
function readSavedLanguage(): unknown {
    try {
        return window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    } catch {
        return null
    }
}

export function detectLanguage(): Language {
    const saved = readSavedLanguage()
    if (isLanguage(saved)) return saved
    for (const language of navigator.languages) {
        const code = language.toLowerCase()
        if (code.startsWith("es")) return "es"
        if (code.startsWith("en")) return "en"
    }
    return "en"
}

i18n.use(initReactI18next).init({
    resources: {es: {translation: es}, en: {translation: en}},
    lng: detectLanguage(),
    fallbackLng: "en",
    keySeparator: false,
    interpolation: {escapeValue: false},
})

document.documentElement.lang = i18n.language

i18n.on("languageChanged", lng => {
    document.documentElement.lang = lng
    try {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lng)
    } catch {
        return
    }
})

export default i18n
