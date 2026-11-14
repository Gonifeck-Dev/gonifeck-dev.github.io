import type {Meta, StoryObj} from "@storybook/react-vite"
import {fn} from "storybook/test"
import StartMenu from "@/features/desktop/components/start-menu.tsx"

const sampleIcon =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><rect width='32' height='32' fill='#3A2378'/><rect x='6' y='6' width='20' height='20' fill='#F2C48D'/></svg>"
    )

const meta = {
    title: "Escritorio/Menú Inicio",
    component: StartMenu,
    tags: ["autodocs"],
    decorators: [
        (Story) => (
            <div style={{position: "relative", width: 360, height: 300, background: "var(--desktop-bg)"}}>
                <div style={{position: "absolute", left: 8, bottom: 8, width: 96, height: 24}}>
                    <Story/>
                </div>
            </div>
        ),
    ],
    args: {
        id: "start-menu",
        apps: [
            {id: "about", title: "Símbolo de MS-DOS", content: null},
            {id: "notes", title: "Bloc de notas", content: null, icon: sampleIcon},
            {id: "paint", title: "Paint", content: null},
        ],
        onSelect: fn(),
        onClose: fn(),
    },
    argTypes: {
        id: {description: "Id del nav, para aria-controls"},
        apps: {description: "Apps del catálogo, una entrada por app"},
        onSelect: {description: "Clic, Enter o Espacio sobre una entrada"},
        onClose: {description: "Escape o Tab"},
        onRestart: {description: "Clic en Reiniciar; sin ella no hay entrada"},
    },
} satisfies Meta<typeof StartMenu>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {name: "Con apps"}

export const OneApp: Story = {name: "Una app", args: {apps: [{id: "about", title: "Símbolo de MS-DOS", content: null}]}}

export const LongTitle: Story = {
    name: "Título largo",
    args: {apps: [{id: "long", title: "Documento con un nombre larguísimo para probar el ancho.txt", content: null}]},
}

export const WithRestart: Story = {name: "Con Reiniciar", args: {onRestart: fn()}}
