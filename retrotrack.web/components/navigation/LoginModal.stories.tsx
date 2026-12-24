import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'
import { expect, fn, screen, waitFor } from 'storybook/test'
import { login } from '../../.storybook/mocks/authContext'
import LoginModal from './LoginModal'

const meta = {
  component: LoginModal,
  args: { openedState: true, onClose: fn() },
  parameters: { user: null },
  // As in the navbar, closing the modal closes it, so only one modal is open at a time
  render: function Render(args) {
    const [opened, setOpened] = useState(args.openedState)

    return <LoginModal {...args} openedState={opened} onClose={(value) => { args.onClose(value); setOpened(value) }} />
  },
} satisfies Meta<typeof LoginModal>

export default meta
type Story = StoryObj<typeof meta>

// The modal renders in a portal outside the story's canvas, so these look in the whole page
export const SignIn: Story = {
  play: async ({ args, userEvent }) => {
    await screen.findByRole('dialog', { name: 'Login' })

    await userEvent.type(screen.getByRole('textbox', { name: /Username/ }), 'RetroBen')
    await userEvent.type(screen.getByLabelText(/Password/), 'hunter2')
    await userEvent.click(screen.getByRole('button', { name: 'Login' }))

    await waitFor(() => expect(login).toHaveBeenCalledWith('RetroBen', 'hunter2'))
    await waitFor(() => expect(args.onClose).toHaveBeenCalledWith(false))
    await expect(await screen.findByText('Successfully logged in!')).toBeVisible()
  },
}

/** Wrong details: the modal stays open and says so */
export const WrongPassword: Story = {
  beforeEach: () => {
    login.mockResolvedValue(false)
  },
  play: async ({ args, userEvent }) => {
    await screen.findByRole('dialog', { name: 'Login' })

    await userEvent.type(screen.getByRole('textbox', { name: /Username/ }), 'RetroBen')
    await userEvent.type(screen.getByLabelText(/Password/), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: 'Login' }))

    await expect(await screen.findByText('Invalid username or password. Please try again.')).toBeVisible()
    await expect(args.onClose).not.toHaveBeenCalled()
  },
}

/** "Sign up here" swaps to the register modal */
export const SwitchToRegister: Story = {
  play: async ({ args, userEvent }) => {
    await screen.findByRole('dialog', { name: 'Login' })
    await userEvent.click(screen.getByText('Sign up here'))

    await expect(args.onClose).toHaveBeenCalledWith(false)
    // The login modal fades out as the register modal fades in
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Login' })).toBeNull())
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'Register' })).toBeVisible())
  },
}

export const Dark: Story = { globals: { scheme: 'dark' } }
