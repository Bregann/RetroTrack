import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { router } from '../../.storybook/mocks/expoRouter'
import { LastPlayedCard } from './LastPlayedCard'

const meta = {
  component: LastPlayedCard,
  args: {
    game: {
      gameId: 228,
      title: 'Super Mario World',
      gameIcon: '/Images/066593.png',
      consoleName: 'SNES',
      consoleType: 0,
      achievementCount: '96',
      points: '715',
    },
  },
} satisfies Meta<typeof LastPlayedCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Super Mario World/ }))
    await expect(router.navigate).toHaveBeenCalledWith('/game/228')
  },
}

/** A long name is cut to one line */
export const LongTitle: Story = {
  args: {
    game: {
      gameId: 1,
      title: 'The Legend of Zelda: A Link to the Past & Four Swords [Subset - Bonus]',
      gameIcon: '/Images/1.png',
      consoleName: 'Game Boy Advance',
      consoleType: 0,
      achievementCount: '120',
      points: '1000',
    },
  },
}
