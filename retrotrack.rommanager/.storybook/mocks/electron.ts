import { fn } from 'storybook/test'
import type { ElectronHandler } from '../../src/main/preload'
import { isApiError, isApiLoading } from '../storyApi'

// Stands in for the Electron bridge that main/preload.ts puts on window.electron: no main process, no SQLite, no file
// system. preview.tsx installs it before every story. A story answers bridge calls in `parameters.electron`, keyed by
// namespace and method:
//   'scanner.getScannedGames': [...]                       what the call resolves to
//   'scanner.scanFolder': (folder, consoleId) => ({ ... }) worked out from the arguments
//   'launcher.launchGame': apiError(0, 'No emulator')      a call that rejects with that message
//   'scanner.browseFolder': apiLoading                     a call that never finishes
// Anything not listed resolves to the default below (an empty list, or nothing).

type Namespace = Exclude<keyof ElectronHandler, 'ipcRenderer'>

/** Every bridge method a story can answer, such as 'db.getConsoles' */
export type ElectronMethod = { [N in Namespace]: `${N}.${keyof ElectronHandler[N] & string}` }[Namespace]

export type ElectronMocks = Partial<Record<ElectronMethod, unknown>>

const defaults: ElectronMocks = {
  'db.getConsoles': [],
  'db.getTrackedGames': [],
  'db.getPlaylists': [],
  'db.getSyncMeta': null,
  'scanner.browseFolder': null,
  'scanner.browseFile': null,
  'scanner.browseExecutable': null,
  'scanner.autoDetectExe': null,
  'scanner.getFolders': [],
  'scanner.getScannedGames': [],
  'scanner.getScannedGamesByFolder': [],
  'scanner.getGameFilePaths': [],
  'scanner.scanFolder': { matched: 0, total: 0 },
  'cache.clearImageCache': 0,
  'emulators.getSettings': [],
  'launcher.launchGame': true,
  'auth.getAccessToken': 'story-token',
  'session.getActive': null,
  'updater.check': null,
  'updater.getVersion': '1.0.0',
}

// The bridge's event subscriptions, and the channel each one listens on
const subscriptions: Record<string, string> = {
  'scanner.onProgress': 'scan:progress',
  'session.onSessionEnded': 'session:ended',
  'updater.onStatus': 'updater:status',
}

/** Every bridge call a component made: `expect(electronCalls).toHaveBeenCalledWith('scanner.removeFolder', path, 4)` */
export const electronCalls = fn().mockName('electron')

let mocks: ElectronMocks = {}
const listeners = new Map<string, Set<(...args: unknown[]) => void>>()

const listen = (channel: string, listener: (...args: unknown[]) => void) => {
  const set = listeners.get(channel) ?? new Set()
  set.add(listener)
  listeners.set(channel, set)
  return () => { set.delete(listener) }
}

/** Sends an event from the "main process", as a story's play function: `emitElectronEvent('scan:progress', { ... })` */
export const emitElectronEvent = (channel: string, ...args: unknown[]) => {
  listeners.get(channel)?.forEach((listener) => listener(...args))
}

const invoke = async (method: string, args: unknown[]) => {
  const mock = method in mocks ? mocks[method as ElectronMethod] : defaults[method as ElectronMethod]
  const value = typeof mock === 'function' ? await mock(...args) : mock

  if (isApiLoading(value)) {
    return new Promise(() => undefined)
  }

  if (isApiError(value)) {
    throw new Error(value.message)
  }

  return value
}

const namespace = (name: string) => new Proxy({}, {
  get: (_target, key) => {
    const method = `${name}.${String(key)}`

    return (...args: unknown[]) => {
      electronCalls(method, ...args)

      if (method in subscriptions) {
        return listen(subscriptions[method], args[0] as (...args: unknown[]) => void)
      }

      return invoke(method, args)
    }
  },
})

const ipcRenderer: ElectronHandler['ipcRenderer'] = {
  sendMessage: (channel, ...args) => { electronCalls('ipcRenderer.sendMessage', channel, ...args) },
  on: (channel, listener) => listen(channel, listener),
  once: (channel, listener) => {
    const stop = listen(channel, (...args) => {
      stop()
      listener(...args)
    })
  },
}

export const installElectron = (next: ElectronMocks | undefined) => {
  mocks = next ?? {}
  listeners.clear()
  electronCalls.mockClear()

  const bridge = new Proxy({ ipcRenderer } as Partial<ElectronHandler>, {
    get: (target, key) => key in target ? target[key as keyof ElectronHandler] : namespace(String(key)),
  })

  window.electron = bridge as ElectronHandler
}
