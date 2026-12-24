import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { router } from '../../.storybook/mocks/expoRouter'
import type { GameData } from '@/interfaces/api/games/GetRecentlyAddedAndUpdatedGamesResponse'
import { DaySection } from './DaySection'

const game = (gameId: number, title: string, consoleName: string, consoleType: number): GameData => ({
  gameId,
  title,
  gameIcon: `/Images/${gameId}.png`,
  consoleName,
  consoleType,
  achievementCount: '42',
  points: '400',
})

const meta = {
  component: DaySection,
  args: {
    day: {
      date: '24 December 2026',
      newSets: [game(1, 'Sonic the Hedgehog 3', 'Mega Drive', 3), game(2, 'Pokemon Red', 'Game Boy', 0)],
      updatedSets: [game(3, 'Crash Bandicoot', 'PlayStation', 1)],
    },
  },
} satisfies Meta<typeof DaySection>

export default meta
type Story = StoryObj<typeof meta>

export const NewAndUpdated: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('✨ New Sets')).toBeVisible()
    await expect(canvas.getByText('🔄 Updated Sets')).toBeVisible()

    await userEvent.click(canvas.getByRole('button', { name: /Crash Bandicoot/ }))
    await expect(router.navigate).toHaveBeenCalledWith('/game/3')
  },
}

export const OnlyUpdated: Story = {
  args: { day: { date: '23 December 2026', newSets: [], updatedSets: [game(3, 'Crash Bandicoot', 'PlayStation', 1)] } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText('✨ New Sets')).toBeNull()
  },
}

export const NoActivity: Story = {
  args: { day: { date: '22 December 2026', newSets: [], updatedSets: [] } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No activity this day')).toBeVisible()
  },
}
