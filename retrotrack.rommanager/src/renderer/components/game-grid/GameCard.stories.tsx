import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { trackedGames } from '../../../../.storybook/fixtures'
import GameCard from './GameCard'

const [inProgress, mastered, , untracked] = trackedGames

const meta = {
  component: GameCard,
  args: { game: inProgress, onClick: fn(), onContextMenu: fn() },
  decorators: [(Story) => <div style={{ width: 180 }}><Story /></div>],
} satisfies Meta<typeof GameCard>

export default meta
type Story = StoryObj<typeof meta>

export const InProgress: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getByText('48/96 achievements')).toBeVisible()

    await userEvent.click(canvas.getByRole('button', { name: /Super Mario World/ }))
    await expect(args.onClick).toHaveBeenCalled()

    await userEvent.pointer({ keys: '[MouseRight]', target: canvas.getByRole('button', { name: /Super Mario World/ }) })
    await expect(args.onContextMenu).toHaveBeenCalled()
  },
}

export const Mastered: Story = {
  args: { game: mastered },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('✅ Complete')).toBeVisible()
  },
}

/** Not started: no progress yet */
export const NotStarted: Story = {
  args: { game: untracked },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('0/30 achievements')).toBeVisible()
  },
}

/** A game RetroAchievements has no box art or icon for shows its title instead */
export const NoArt: Story = {
  args: { game: { ...untracked, imageBoxArt: '', imageIcon: '', achievementCount: 0 } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('img')).toBeNull()
    await expect(canvas.getAllByText('Crash Bandicoot')).toHaveLength(2)
  },
}

export const Light: Story = { globals: { scheme: 'light' } }
