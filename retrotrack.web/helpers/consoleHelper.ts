import { ConsoleType } from '@/enums/consoleType'

export default class consoleHelper {
  // Badge colours, with white text on top. Each is the brand colour darkened just enough for the text to meet WCAG AA
  // contrast (4.5:1)
  static getConsoleColour(consoleType: ConsoleType): string {
    switch (consoleType) {
      case ConsoleType.Nintendo:
        return '#d44143' // Nintendo Red
      case ConsoleType.Sony:
        return '#2559af' // Sony Blue
      case ConsoleType.Atari:
        return '#b85e1a' // Atari Orange
      case ConsoleType.Sega:
        return '#007db8' // Sega Blue
      case ConsoleType.NEC:
        return '#ee0000' // NEC Red
      case ConsoleType.SNK:
        return '#000000' // SNK Black
      case ConsoleType.Other:
        return '#836d6d' // Other grey ish
      case ConsoleType.NotSet:
        return '#FFFFFF' // Not Set White
      default:
        return '#000000' // Default to Black for unknown types
    }
  }
}
