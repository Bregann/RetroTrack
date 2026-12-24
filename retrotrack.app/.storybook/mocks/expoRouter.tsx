import { fn } from 'storybook/test'
import type { ReactNode } from 'react'

// Stands in for 'expo-router': there's no navigator in Storybook, so moving around is a spy a story can check
export const router = {
  push: fn().mockName('router.push'),
  replace: fn().mockName('router.replace'),
  back: fn().mockName('router.back'),
  navigate: fn().mockName('router.navigate'),
  canGoBack: () => false,
  setParams: fn().mockName('router.setParams'),
}

export const useRouter = () => router

export const usePathname = () => '/'

export const navigation = {
  setOptions: fn().mockName('navigation.setOptions'),
}

export const useNavigation = () => navigation

export const useLocalSearchParams = () => ({})

export const useGlobalSearchParams = () => ({})

export const useSegments = () => []

export const useFocusEffect = () => undefined

export function Link({ children }: { children: ReactNode }) {
  return children
}
