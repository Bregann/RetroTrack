import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, waitFor } from 'storybook/test'
import { login } from '../../../.storybook/mocks/authContext'
import { electronCalls } from '../../../.storybook/mocks/electron'
import LoginPage from './LoginPage'

const meta = {
  component: LoginPage,
  parameters: { user: null, layout: 'fullscreen' },
} satisfies Meta<typeof LoginPage>

export default meta
type Story = StoryObj<typeof meta>

export const SignIn: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'RetroTrack Username' }), ' RetroBen ')
    await userEvent.type(canvas.getByLabelText('Password'), 'hunter2')
    await userEvent.click(canvas.getByRole('button', { name: 'Sign In' }))

    // The username is trimmed, the password isn't
    await waitFor(() => expect(login).toHaveBeenCalledWith('RetroBen', 'hunter2'))
    await expect(canvas.queryByText('Invalid username or password.')).toBeNull()
  },
}

/** Wrong details: the page stays and says so */
export const WrongPassword: Story = {
  beforeEach: () => {
    login.mockResolvedValue(false)
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'RetroTrack Username' }), 'RetroBen')
    await userEvent.type(canvas.getByLabelText('Password'), 'wrong')
    await userEvent.click(canvas.getByRole('button', { name: 'Sign In' }))

    await expect(await canvas.findByText('Invalid username or password.')).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Sign In' })).toBeEnabled()
  },
}

/** Nothing typed: asks for both before trying */
export const MissingDetails: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Sign In' }))

    await expect(await canvas.findByText('Please enter both username and password.')).toBeVisible()
    await expect(login).not.toHaveBeenCalled()
  },
}

/** While signing in, the button says so and can't be pressed again */
export const SigningIn: Story = {
  beforeEach: () => {
    login.mockReturnValue(new Promise(() => undefined))
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'RetroTrack Username' }), 'RetroBen')
    await userEvent.type(canvas.getByLabelText('Password'), 'hunter2')
    await userEvent.click(canvas.getByRole('button', { name: 'Sign In' }))

    await expect(await canvas.findByRole('button', { name: 'Signing in...' })).toBeDisabled()
  },
}

/** The eye button shows the password as text */
export const ShowPassword: Story = {
  play: async ({ canvas, userEvent }) => {
    const password = canvas.getByLabelText('Password')
    await userEvent.type(password, 'hunter2')
    await expect(password).toHaveAttribute('type', 'password')

    await userEvent.click(canvas.getByRole('button', { name: 'Show password' }))

    await expect(password).toHaveAttribute('type', 'text')
    await expect(canvas.getByRole('button', { name: 'Hide password' })).toBeVisible()
  },
}

/** The window has no frame, so the page draws its own minimise and close buttons, which ask the main process */
export const WindowControls: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Close' }))

    await expect(electronCalls).toHaveBeenCalledWith('ipcRenderer.sendMessage', 'window-close')
  },
}

export const Light: Story = { globals: { scheme: 'light' } }
