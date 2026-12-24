import { fn } from 'storybook/test'
import type { ReactNode } from 'react'

// Stands in for context/authContext (see main.ts): never touches cookies or the API. Stories are signed in as the
// story user unless they say otherwise with `parameters: { user: null }` (preview.tsx hands it in here)
type User = {
  username: string
}

export const storyUser: User = { username: 'RetroBen' }

let currentUser: User | null = storyUser

export const setStoryUser = (user: User | null | undefined) => {
  currentUser = user === undefined ? storyUser : user
}

/** Signing in works unless a story says otherwise: `beforeEach: () => { login.mockResolvedValue(false) }` */
export const login = fn<(username: string, password: string) => Promise<boolean>>(async () => true).mockName('login')
export const logout = fn(async () => undefined).mockName('logout')

export const AuthProvider = ({ children }: { children: ReactNode }) => children

export const useAuth = () => ({ isAuthenticated: currentUser !== null, user: currentUser, login, logout })
