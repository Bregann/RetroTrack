import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { router } from '../../.storybook/mocks/expoRouter'
import type { ConsoleProgressData } from '@/interfaces/api/navigation/GetLoggedInNavigationDataResponse'
import { ConsoleCard } from './ConsoleCard'

const noProgress: ConsoleProgressData = {
  consoleId: 7,
  consoleName: 'Virtual Boy',
  consoleType: 0,
  gamesBeatenHardcore: 0,
  gamesBeatenSoftcore: 0,
  gamesCompleted: 0,
  gamesMastered: 0,
  totalGamesInConsole: 0,
  percentageBeatenSoftcore: 0,
  percentageBeatenHardcore: 0,
  percentageCompleted: 0,
  percentageMastered: 0,
}

const meta = {
  component: ConsoleCard,
  args: {
    data: {
      ...noProgress,
      consoleId: 3,
      consoleName: 'SNES',
      gamesBeatenHardcore: 12,
      gamesBeatenSoftcore: 3,
      gamesMastered: 5,
      totalGamesInConsole: 40,
    },
  },
} satisfies Meta<typeof ConsoleCard>

export default meta
type Story = StoryObj<typeof meta>

/** Only the kinds of progress with games in them get a bar: nothing is completed here */
export const SomeProgress: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('40 games')).toBeVisible()
    await expect(canvas.getByText('Mastered')).toBeVisible()
    await expect(canvas.queryByText('Completed')).toBeNull()

    await userEvent.click(canvas.getByRole('button', { name: /SNES/ }))
    await expect(router.navigate).toHaveBeenCalledWith('/consoles/3')
  },
}

export const NoProgress: Story = {
  args: { data: noProgress },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('0 games')).toBeVisible()
    await expect(canvas.queryByText('Mastered')).toBeNull()
  },
}
