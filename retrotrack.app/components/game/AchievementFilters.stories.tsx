import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { AchievementFilters } from './AchievementFilters'

const meta = {
  component: AchievementFilters,
  args: { hideUnlocked: false, showProgressionOnly: false, onToggleHideUnlocked: fn(), onToggleProgressionOnly: fn() },
} satisfies Meta<typeof AchievementFilters>

export default meta
type Story = StoryObj<typeof meta>

export const Off: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByRole('switch', { name: 'Hide Unlocked' })).not.toBeChecked()

    await userEvent.click(canvas.getByRole('switch', { name: 'Hide Unlocked' }))
    await expect(args.onToggleHideUnlocked).toHaveBeenCalledOnce()

    await userEvent.click(canvas.getByRole('switch', { name: 'Progression Only' }))
    await expect(args.onToggleProgressionOnly).toHaveBeenCalledOnce()
  },
}

export const BothOn: Story = {
  args: { hideUnlocked: true, showProgressionOnly: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('switch', { name: 'Hide Unlocked' })).toBeChecked()
    await expect(canvas.getByRole('switch', { name: 'Progression Only' })).toBeChecked()
  },
}
