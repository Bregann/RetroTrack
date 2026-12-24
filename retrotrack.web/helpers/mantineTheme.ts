import { createTheme, type MantineColorsTuple } from '@mantine/core'
import { readableColours } from './readableColours'

const dark: MantineColorsTuple = [
  '#F3F4F6',
  '#DFE2E6',
  '#C3C7CD',
  '#9BA1A9',
  '#6E757E',
  '#4A4F57',
  '#2F333B',
  '#23272E',
  '#1D2026',
  '#15171C'
]

// The site's Mantine theme, shared by the root layout and Storybook. Overrides the background colours for dark mode
export const mantineTheme = createTheme({
  // Mantine's close buttons are only an icon, so give them a name screen readers can read out. Plain objects, not
  // Component.extend: the layout builds the theme on the server, where Mantine's client components aren't loaded
  components: {
    Modal: { defaultProps: { closeButtonProps: { 'aria-label': 'Close' } } },
    Drawer: { defaultProps: { closeButtonProps: { 'aria-label': 'Close' } } },
    Notification: { defaultProps: { closeButtonProps: { 'aria-label': 'Close notification' } } },
  },
  colors: {
    // Mantine's shades for coloured text, dimmed text and buttons, made dark (or light) enough to meet WCAG AA contrast
    // with the same hues. Dark text is checked against dark.6, the lightest dark surface (inputs, cards in cards)
    ...readableColours(dark[6]),
    dark,
  },
})
