import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import storiesToDo from './storiesToDo.json'

// Every component is in Storybook, and so is tested: each story renders in Chromium with accessibility checks.
// storiesToDo.json lists the components that were here before Storybook and have no stories yet. A new component needs
// stories straight away, and a component leaves the list in the change that gives it stories.
const componentsFolder = import.meta.dirname

const componentFiles = (folder: string): string[] => readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
  const fullPath = path.join(folder, entry.name)

  if (entry.isDirectory()) {
    return componentFiles(fullPath)
  }

  return entry.name.endsWith('.tsx') && !entry.name.endsWith('.stories.tsx') ? [fullPath] : []
})

const missingStories = () => componentFiles(componentsFolder)
  .filter((file) => !existsSync(file.replace(/\.tsx$/, '.stories.tsx')))
  .map((file) => path.relative(componentsFolder, file).split(path.sep).join('/'))
  .sort()

describe('stories', () => {
  it('cover every component not on the to-do list', () => {
    const notListed = missingStories().filter((file) => !storiesToDo.includes(file))

    expect(notListed, `Components with no <Component>.stories.tsx beside them:\n${notListed.join('\n')}`).toEqual([])
  })

  it('leave no finished component on the to-do list', () => {
    const missing = missingStories()
    const finished = storiesToDo.filter((file) => !missing.includes(file))

    expect(finished, `These have stories now, so take them off src/renderer/components/storiesToDo.json:\n${finished.join('\n')}`).toEqual([])
  })
})
