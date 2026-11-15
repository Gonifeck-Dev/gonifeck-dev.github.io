import type {Meta, StoryObj} from "@storybook/react-vite"
import {fn} from "storybook/test"
import DesktopIcon from "@/features/desktop/components/desktop-icon.tsx"

const sampleIcon =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><rect width='32' height='32' fill='#3A2378'/><rect x='6' y='6' width='20' height='20' fill='#F2C48D'/></svg>"
    )

const meta = {
    title: "Escritorio/Ícono del escritorio",
    component: DesktopIcon,
    tags: ["autodocs"],
    decorators: [
        (Story) => (
            <div style={{
                width: 240,
                height: 160,
                padding: 8,
                background: "linear-gradient(160deg, var(--desktop-bg), var(--desktop-bg-end))",
            }}>
                <Story/>
            </div>
        ),
    ],
    args: {
        label: "Símbolo de MS-DOS",
        onSelect: fn(),
        onFocus: fn(),
        onOpen: fn(),
    },
    argTypes: {
        label: {description: "Texto bajo el ícono"},
        icon: {description: "Ruta de la imagen de 32 px; sin ella se dibuja un respaldo"},
        selected: {description: "Se ve resaltado"},
        onSelect: {description: "Clic: selecciona y desactiva la ventana activa"},
        onFocus: {description: "Foco (Tab): selecciona sin tocar la ventana activa"},
        onOpen: {description: "Doble clic, un toque en táctil o Enter"},
    },
} satisfies Meta<typeof DesktopIcon>

export default meta
type Story = StoryObj<typeof meta>

export const ConRespaldo: Story = {name: "Con respaldo (sin imagen)"}

export const ConImagen: Story = {name: "Con imagen", args: {icon: sampleIcon}}

export const Seleccionado: Story = {args: {selected: true}}

export const EtiquetaLarga: Story = {
    name: "Etiqueta larga",
    args: {label: "Documento_con_un_nombre_larguísimo.txt", selected: true},
}
