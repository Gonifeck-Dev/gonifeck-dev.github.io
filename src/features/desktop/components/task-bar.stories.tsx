import type {Meta, StoryObj} from "@storybook/react-vite"
import TaskBar from "@/features/desktop/components/task-bar.tsx"
import {fn, userEvent, within} from "storybook/test"
import Button from "@/components/button/button.tsx"

const meta = {
    title: "Escritorio/Barra de tareas",
    component: TaskBar,
    tags: ["autodocs"],
    // La barra se pega abajo con position: absolute; esta caja simula el escritorio
    decorators: [
        (Story) => (
            <div style={{
                position: "relative",
                width: 800,
                height: 260,
                background: "var(--desktop-bg)",
            }}>
                <Story/>
            </div>
        ),
    ],
    argTypes: {
        children: {control: false},
    },
} satisfies Meta<typeof TaskBar>

export default meta
type Story = StoryObj<typeof meta>

/** Solo Inicio, separadores y reloj. */
export const NoTasks: Story = {
    name: "Sin tareas",
}

/** La tarea de la ventana activa se ve hundida. */
export const OneActiveTask: Story = {
    name: "Una tarea activa",
    args: {
        children: <Button variant="normal" label="Símbolo de MS-DOS" pressed/>,
    },
}

/** Varias ventanas abiertas: una activa y el resto normales. */
export const ManyTasks: Story = {
    name: "Varias tareas",
    args: {
        children: (
            <>
                <Button variant="normal" label="Símbolo de MS-DOS" pressed/>
                <Button variant="normal" label="Bloc de notas"/>
                <Button variant="normal" label="foto.png"/>
            </>
        ),
    },
}

/** Clic en Inicio: abre el menú con las apps. */
export const WithStartMenu: Story = {
    name: "Con menú Inicio",
    args: {
        apps: [
            {id: "about", title: "Símbolo de MS-DOS", content: null},
            {id: "notes", title: "Bloc de notas", content: null},
        ],
        onOpenApp: fn(),
        onRestart: fn(),
    },
    play: async ({canvasElement}) => {
        await userEvent.click(within(canvasElement).getByRole("button", {name: "Inicio"}))
    },
}
