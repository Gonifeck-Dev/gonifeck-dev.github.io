import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import './index.css'
import '@/i18n/i18n.ts'
import App from '@/app/app.tsx'

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App/>
    </StrictMode>,
)
