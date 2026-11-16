import {useLayoutEffect} from "react"
import Desktop from "@/features/desktop/components/desktop.tsx"
import Monitor from "@/components/monitor/monitor.tsx"
import {useApps} from "@/app/catalog.tsx"
import {useIsMobile} from "@/features/desktop/hooks/use-is-mobile.ts"

function App() {
    const apps = useApps()
    const isMobile = useIsMobile()

    useLayoutEffect(() => {
        document.documentElement.toggleAttribute("data-mobile", isMobile)
    }, [isMobile])

    return (
        <Monitor>
            <Desktop apps={apps}/>
        </Monitor>
    )
}

export default App
