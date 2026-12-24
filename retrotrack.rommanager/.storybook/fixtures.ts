import type { LibraryTrackedGame } from '../src/renderer/helpers/libraryTypes'
import type { GameDetailData } from '../src/renderer/helpers/useGameDetail'
import { daysAgo } from './dates'

// Sample data the stories share: a small library of scanned and tracked games, as the API and the local database
// return them. Images point at the app's ra-cache:// scheme, which doesn't load in a browser, so stories never depend
// on an image arriving.

export const consoles = [
  { consoleId: 1, consoleName: 'Mega Drive', consoleType: 3 },
  { consoleId: 3, consoleName: 'SNES', consoleType: 0 },
  { consoleId: 12, consoleName: 'PlayStation', consoleType: 1 },
]

const game = (overrides: Partial<LibraryTrackedGame> & Pick<LibraryTrackedGame, 'gameId' | 'title'>): LibraryTrackedGame => ({
  consoleId: 3,
  consoleName: 'SNES',
  imageIcon: `/Images/${overrides.gameId}.png`,
  imageBoxArt: `/Images/${overrides.gameId}_box.png`,
  achievementCount: 0,
  points: 0,
  achievementsEarned: 0,
  percentageComplete: 0,
  highestAward: null,
  lastPlayedUtc: null,
  isTracked: false,
  ...overrides,
})

export const trackedGames: LibraryTrackedGame[] = [
  game({ gameId: 228, title: 'Super Mario World', achievementCount: 96, points: 785, achievementsEarned: 48, percentageComplete: 50, lastPlayedUtc: daysAgo(2), isTracked: true }),
  game({ gameId: 319, title: 'Chrono Trigger', achievementCount: 77, points: 1020, achievementsEarned: 77, percentageComplete: 100, highestAward: 'mastered', lastPlayedUtc: daysAgo(40), isTracked: true }),
  game({ gameId: 1, title: 'Sonic the Hedgehog', consoleId: 1, consoleName: 'Mega Drive', achievementCount: 23, points: 400, achievementsEarned: 5, percentageComplete: 21.7, lastPlayedUtc: daysAgo(10), isTracked: true }),
  game({ gameId: 11255, title: 'Crash Bandicoot', consoleId: 12, consoleName: 'PlayStation', achievementCount: 30, points: 450, isTracked: false }),
]

export const playlists = [
  { playlistId: 'pl-1', name: 'Platformers', gameIds: [228, 1] },
]

/** GET /api/Library/GetUserLibraryData */
export const libraryResponse = {
  consoles,
  trackedGames,
  playlists,
  raUsername: 'RetroBen',
  profileImageUrl: '',
  hardcorePoints: 12345,
  achievementsEarnedHardcore: 678,
}

/** What window.electron.scanner.getScannedGames() resolves to: one row per ROM file found on disk */
export const scannedGames = trackedGames.map(({ gameId, title, consoleId, consoleName, imageIcon, imageBoxArt, achievementCount, points }) => ({
  gameId, title, consoleId, consoleName, imageIcon, imageBoxArt, achievementCount, points,
}))

/** GET /api/Games/GetGameInfoForUser/228 */
export const gameDetail: GameDetailData = {
  gameId: 228,
  title: 'Super Mario World',
  consoleId: 3,
  consoleName: 'SNES',
  gameImage: '/Images/228.png',
  publisher: 'Nintendo',
  developer: 'Nintendo EAD',
  imageInGame: '/Images/228_ingame.png',
  imageTitle: '/Images/228_title.png',
  imageBoxArt: '/Images/228_box.png',
  genre: 'Platformer',
  achievementCount: 3,
  players: 2,
  gameTracked: false,
  achievements: [
    { id: 1, title: 'Yoshi\'s Island', description: 'Beat the first world', points: 5, badgeName: '1', dateEarnedSoftcore: null, dateEarnedHardcore: daysAgo(5), type: 1, achievementOrder: 1 },
    { id: 2, title: 'Cape Feather', description: 'Collect a cape feather', points: 2, badgeName: '2', dateEarnedSoftcore: daysAgo(4), dateEarnedHardcore: null, type: null, achievementOrder: 2 },
    { id: 3, title: 'Bowser Defeated', description: 'Beat the final boss', points: 25, badgeName: '3', dateEarnedSoftcore: null, dateEarnedHardcore: null, type: 2, achievementOrder: 3 },
  ],
  achievementsAwardedSoftcore: 1,
  achievementsAwardedHardcore: 1,
  achievementsAwardedTotal: 2,
  pointsAwardedSoftcore: 2,
  pointsAwardedHardcore: 5,
  pointsAwardedTotal: 7,
  totalGamePoints: 32,
  dateBeatenSoftcore: null,
  dateBeatenHardcore: null,
  dateCompleted: null,
  dateMastered: null,
  userNotes: null,
  playlists: [],
  medianTimeToBeatHardcoreSeconds: null,
  medianTimeToBeatHardcoreFormatted: null,
  medianTimeToMasterSeconds: null,
  medianTimeToMasterFormatted: null,
  subsets: [],
  lastPlayedUtc: daysAgo(2),
  totalSecondsPlayed: 3 * 3600 + 30 * 60,
}
