import {useLayoutEffect} from "react"
import Desktop from "@/features/desktop/components/desktop.tsx"
import Monitor from "@/components/monitor/monitor.tsx"
import {useApps} from "@/app/catalog.tsx"
import {useIsMobile} from "@/features/desktop/hooks/use-is-mobile.ts"
import {useBoot} from "@/features/boot/use-boot.ts"

function App() {
    const apps = useApps()
    const isMobile = useIsMobile()
    const {ready, restart} = useBoot()

    useLayoutEffect(() => {
        document.documentElement.toggleAttribute("data-mobile", isMobile)
    }, [isMobile])

    return (
        <Monitor>
            {ready && <Desktop apps={apps} onRestart={restart}/>}
        </Monitor>
    )
}

export default App
