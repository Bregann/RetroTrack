import { fn } from 'storybook/test'
import type { ReactNode } from 'react'

// Stands in for context/authContext (see main.ts): always signed in, and never touches the keychain
export const logOut = fn(async () => undefined).mockName('logOut')
export const checkAuthStatus = fn().mockName('checkAuthStatus')
export const attemptLogin = fn(async () => true).mockName('attemptLogin')
export const attemptRegister = fn(async () => ({ success: true })).mockName('attemptRegister')

export const AuthProvider = ({ children }: { children: ReactNode }) => children

export const useAuth = () => ({ isAuthenticated: true, logOut, checkAuthStatus, attemptLogin, attemptRegister })
