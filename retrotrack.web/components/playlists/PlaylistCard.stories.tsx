import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import { getRouter } from '@storybook/nextjs-vite/navigation.mock'
import { daysFromNow } from '../../.storybook/dates'
import { PlaylistCard } from './PlaylistCard'

const meta = {
  component: PlaylistCard,
  args: {
    id: 'pl-1',
    title: 'Sonic marathon',
    username: 'RetroBen',
    likes: 12,
    isPublic: true,
    gameIcons: ['/Images/000001.png', '/Images/000002.png', '/Images/000003.png', '/Images/000004.png', '/Images/000005.png'],
    createdAt: daysFromNow(-30),
    updatedAt: daysFromNow(-2),
    description: 'Every Mega Drive Sonic game, in release order',
  },
  decorators: [(Story) => <div style={{ maxWidth: 320 }}><Story /></div>],
} satisfies Meta<typeof PlaylistCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText('Sonic marathon')).toBeVisible()
    await expect(canvas.getByText('12 likes')).toBeVisible()

    // Only the first four games show
    await expect(canvas.getAllByRole('img')).toHaveLength(4)

    await userEvent.click(canvas.getByText('Sonic marathon'))
    await expect(getRouter().push).toHaveBeenCalledWith('/playlist/pl-1')
  },
}

/** No description: the line is left out */
export const NoDescription: Story = {
  args: { description: '', gameIcons: ['/Images/000001.png'] },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText('Every Mega Drive Sonic game, in release order')).toBeNull()
  },
}

export const Dark: Story = { globals: { scheme: 'dark' } }
