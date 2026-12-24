import { fn } from 'storybook/test'
import type { ReactNode } from 'react'
import { useColorScheme } from 'react-native'

// Stands in for context/themeContext (see main.ts): the scheme is the toolbar's (see preview-head.html), and the
// saved choice never reaches the keychain
export type ThemeMode = 'light' | 'dark' | 'system'

export const setThemeMode = fn().mockName('setThemeMode')

export const useAppColorScheme = (): 'light' | 'dark' => useColorScheme() === 'light' ? 'light' : 'dark'

export const useThemeMode = () => ({ themeMode: 'system' as ThemeMode, setThemeMode, resolvedScheme: useAppColorScheme() })

export const ThemeModeProvider = ({ children }: { children: ReactNode }) => children
