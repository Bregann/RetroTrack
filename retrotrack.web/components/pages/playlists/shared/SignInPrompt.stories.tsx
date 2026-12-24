import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn } from 'storybook/test'
import { SignInPrompt } from './SignInPrompt'

const meta = {
  component: SignInPrompt,
  args: { onSignIn: fn() },
} satisfies Meta<typeof SignInPrompt>

export default meta
type Story = StoryObj<typeof meta>

/** The banner above a public playlist */
export const Banner: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('Sign in to track your progress on these games!')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Sign In' }))
    await expect(args.onSignIn).toHaveBeenCalledOnce()
  },
}

/** The strip under the table, with a way to sign up too */
export const Footer: Story = {
  args: { variant: 'footer', onRegister: fn() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Create Account' }))
    await expect(args.onRegister).toHaveBeenCalledOnce()
  },
}

/** No onRegister: only the sign in button */
export const FooterSignInOnly: Story = {
  args: { variant: 'footer' },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: 'Create Account' })).toBeNull()
  },
}

export const Dark: Story = { globals: { scheme: 'dark' } }
