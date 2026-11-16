import type {AppData} from "@/features/desktop/types/app.ts"
import AboutMe from "@/features/about-me/components/about-me.tsx"
import {useTranslation} from "react-i18next"

// Catálogo: las apps del escritorio. Agregar una app = una feature nueva + una entrada aquí.
// Vive en app/ porque es el único lugar que puede conocer todas las features (bulletproof-react).
export function useApps(): AppData[] {
    const {t} = useTranslation()
    return [
        {
            id: "about",
            title: t("app.about.title"),
            menus: [
                {title: t("menu.file"), options: []},
                {title: t("menu.edit"), options: []},
                {title: t("menu.view"), options: []},
                {title: t("menu.help"), options: []},
            ],
            status: {text: t("status.text"), easterEggs: t("status.easterEggs")},
            field: true,
            openAtStart: true,
            content: <AboutMe/>,
        },
    ]
}
